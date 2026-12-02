# Day 2: Fulminating Farmland. Proof by computation, dependent pairs, and typed paths

**Puzzle.** Waypoints repeat in the color pattern `roygbvroygbv…`. A robot starts at a red
waypoint. Each letter of its program sends it to the *next* waypoint of that color: one step away
at best, six steps if the color is the one it is standing on. How far does it travel in total? For
the program `obbvb` the total is 1 + 3 + 6 + 1 + 5 = 16.

**Plan.**

1. Colors become a datatype, and the pattern becomes a `next` function.
2. Write down *what a correct distance is* (the specification), separately from *how we compute
   it* (a formula). Prove that they agree for every pair of colors.
3. Package each distance with its proof, and chain the legs into a trip whose type rules out
   mis-chained legs.
4. Parse, plan the trip from red, and add up the legs.

Today's ideas:

- **Proof by exhaustive computation.** On a finite type the checker can evaluate every case, so a
  property of a formula is proven by `trivial`, 36 times, at compile time. Day 1's certificate was
  checked at run time on the actual data. This one is checked once, for all inputs.
- **Dependent pairs and erasure.** A distance travels together with its proof, and the proof costs
  nothing at run time (Hitchhiker §10, §23).
- **Indexed families as paths.** `Trip[from]` is a trip that starts at `from`, so legs can only be
  joined end to start (§6).

```
fable run day02/part1.fab day02/example   # 16
fable run day02/part1.fab day02/input
node day02/js/part1.opt.js day02/input    # the optimized build (section 7)
```

`part1.fab` opens with a short reading of the challenge that maps its key sentences to the code.
Each definition carries a `Challenge:` note quoting the sentence that makes it necessary.

---

## 1. Six colors, one cycle

```fable
data Color { R | O | Y | G | B | V } has <Eq>

function index(c : Color) -> Int = switch c { R => 0; O => 1; Y => 2; G => 3; B => 4; V => 5; }

function next(c : Color) -> Color = switch c { R => O; O => Y; Y => G; G => B; B => V; V => R; }
```

A datatype with six nullary constructors is an *enumeration*. It's a small type, and that matters
below: there are exactly six colors, so a property of every color, or of every pair of colors, has
finitely many cases. `= switch …` is an expression body (§4).

`has <Eq>` **derives** an `Eq` instance (§16): the compiler writes `eq` for us, and two colors are
equal exactly when they are the same constructor. There's no hand-written comparison to get wrong.
The derived `eq` is ordinary checked code, so the checker can also *evaluate* it at compile time,
which section 3 depends on.

## 2. Specification vs. formula

The puzzle's rule is "the robot always goes to the *very next* waypoint of the indicated color". The
most literal reading is a walk, one waypoint at a time:

```fable
function arrivesFirst(c : Color, b : Color, n : Nat) -> Bool = switch n {
  Z => false;
  S(m) => eq(next(c), b) ? natIsZero(m) : arrivesFirst(next(c), b, m);
}
```

`arrivesFirst(c, b, n)` says that walking `n` waypoints from `c` lands on `b` *and that no earlier
step did*. That is what "very next" means. `n` is a Peano `Nat`, so the recursion is structural
and obviously terminates. `Z` is never a correct answer, because the robot always moves.

Walking is slow and clumsy, so we compute the distance from the positions instead:

```fable
function dist(a : Color, b : Color) -> Int = (index(b) - index(a) + 5) % 6 + 1
```

It's a typical off-by-one trap. Is it `% 6 + 1` or `% 6`? Does the same color cost 0 or 6? Does
`%` behave on negative numbers? So we don't trust it: we *prove* it agrees with the walk.

## 3. Proof by exhaustive computation

```fable
function distCorrect(a : Color, b : Color) -> IsTrue(arrivesFirst(a, b, intToNat(dist(a, b)))) = switch a {
  R | O | Y | G | B | V => switch b { R | O | Y | G | B | V => trivial; };
}
```

How does this work?

- `IsTrue(x)` (from `fable:prop`, seen on Day 1) is `Truth` when `x` is `true` and `Absurd` when it
  is `false`. Its only proof is `trivial : Truth`.
- With `a` and `b` unknown, the checker can't evaluate `arrivesFirst(a, b, …)`: it is stuck on the
  variables. So we **split on both colors**. In each of the 36 cases they are known constructors,
  say `R` and `B`, and the whole goal is *closed*. The checker then evaluates
  `dist(R, B) = 4`, `intToNat(4) = S(S(S(S(Z))))`, walks four waypoints, gets `true`, and the
  goal becomes `Truth`.
- The **or-patterns** `R | O | Y | G | B | V => …` share one arm text across six constructors, but
  the checker still checks the arm *separately for each alternative*, with the goal refined to that
  constructor. So two lines stand for 36 checked cases.

This is **proof by computation** (also called proof by reflection). There are no lemmas, because
the checker *runs* the specification on every case. It only works because `Color` is finite.
Day 1's `>` on unknown `Int`s could never be handled this way.

If the formula were wrong for even one pair, the error names that pair. For the "obvious"
`(index(b) - index(a) + 6) % 6`:

```
type error: cannot unify Truth with IsTrue(arrivesFirst(R, R, intToNat(dist(R, R))))
  (that is, Absurd, …)
```

It fails at red→red, where that formula gives 0 instead of 6. A test suite might never try that
case, but the proof has to cover it.

## 4. A distance that carries its proof: dependent pairs, and erasure

```fable
data Leg<a : Color, b : Color> { MkLeg(n : Nat, erased ok : IsTrue(arrivesFirst(a, b, n))) }

function leg(a : Color, b : Color) -> Leg<a, b> = MkLeg(intToNat(dist(a, b)), distCorrect(a, b))
```

A `Leg<a, b>` is a **dependent pair**: a number `n`, together with a proof about *that* `n`. The
type of the field `ok` mentions the *value* of the field `n`. So a leg can't hold a distance with a
proof about some other distance. Try `MkLeg(intToNat(dist(a, b) + 6), distCorrect(a, b))`:

```
type error: cannot unify IsTrue(arrivesFirst(a, b, intToNat(dist(a, b))))
  with IsTrue(arrivesFirst(a, b, intToNat((index(b)-index(a)+5)%6+1+6)))
```

**Why a `data` and not the built-in Σ type?** FableScript has dependent pairs built in:
`(n : Nat) * IsTrue(arrivesFirst(a, b, n))`, built with `[n, proof]` and read with `.1`/`.2`
(Hitchhiker §10). That was the first version of this code, and it type-checked. But looking at the
emitted JavaScript (`fable build`) showed:

```
function leg(a, b) {
  return [intToNat(dist(a, b)), distCorrect(a, b)];
}
```

The proof component is a real value at run time: `distCorrect` runs its 36-way switch for every
instruction, only to return `trivial`. In a `data` type the field can be marked `erased` (§23), and
then it disappears from the output:

```
function leg(a, b) {
  return MkLeg(intToNat(dist(a, b)));
}
```

So the guarantee is the same and the cost is zero. The lesson: **check what gets emitted**, because
a proof stored in a Σ pair stays in the program at run time. (The parameters `<a, b>` are implicit:
a constructor with *forced* implicit fields, such as an index `Leg[a, b]`, can't be projected with
`.n`, so `Leg` uses implicit parameters instead.)

## 5. A trip whose legs must join up

Each leg is now certified, but nothing yet checks that the legs are *chained*: each leg must start
where the previous one ended. We tested this with the obvious bug, forgetting to update the
current position in a loop. It compiled and printed **18** for the example instead of 16. So we
put the chaining rule into a type:

```fable
data Trip[from : Color] {
  Done<c : Color> -> Trip[c]
  | Step<a : Color>(to : Color, l : Leg<a, to>, rest : Trip[to]) -> Trip[a]
}
```

`Trip[from]` is a trip *starting at* `from`. `Step` takes a leg from `a` to `to` and a trip
*starting at `to`*, and gives a trip starting at `a`. A trip is a path through the colors, and a
path with a gap has no type.

Building the trip from the program:

```fable
function plan(from : Color, program : List<Color>) -> Trip[from] = switch program {
  Nil => Done;
  Cons(c, rest) => Step(c, leg(from, c), plan(c, rest));
}
```

Now the loop bug is a type error. Write `plan(from, rest)` instead of `plan(c, rest)`:

```
type error: cannot unify Trip[from] with Trip[c]
```

Summing the legs (`l.n` is a leg's distance) is a tail-recursive walk over the trip (a single expression with a tail call, so it compiles to a loop,
§25):

```fable
function distanceAcc<a : Color>(t : Trip[a], acc : Int) -> Int = switch t {
  Done => acc;
  Step(to, l, rest) => distanceAcc(rest, acc + natToInt(l.n));
}
```

## 6. Parsing, and the whole program

`stringSplit(s, "")` splits a string into its characters. Each character must be one of the six
letters, and a single unknown character rejects the whole program (`Option<List<Color>>`), instead
of being skipped silently:

```fable
function parseColor(s : String) -> Option<Color> =
  eq(s, "r") ? Some(R) : eq(s, "o") ? Some(O) : eq(s, "y") ? Some(Y) :
  eq(s, "g") ? Some(G) : eq(s, "b") ? Some(B) : eq(s, "v") ? Some(V) : None
```

```fable
function parseProgram(txt : String) -> Option<List<Color>> {
  let acc : List<Color> = Nil;
  for (ch of stringSplit(trim(txt), "")) {
    switch (parseColor(ch)) {
      None => { return None; }
      Some(c) => { acc = Cons(c, acc); }
    }
  }
  return Some(reverse(acc));
}
```

```fable
function travel(program : List<Color>) -> Int = distanceAcc(plan(R, program), 0)
```

## 7. The generated JavaScript

Two builds are kept in the repository so the output can be read:

```
fable build day02/part1.fab -o day02/js/part1.js            # plain, about 2,200 lines
fable build day02/part1.fab --opt -o day02/js/part1.opt.js  # optimized, about 400 lines
```

`scripts/build-js.py day02` rebuilds both. It runs every case (`example`, `input` and the edge
cases in `day02/cases/`) with `fable run`, `node js/part1.js` and `node js/part1.opt.js`, and writes
the outputs to [`results.md`](results.md), marking every difference from `fable run`.

Things worth looking at in the optimized build:

- `leg` is `return MkLeg(intToNat(dist(a, b)));`. The erased proof is gone (section 4).
  `distCorrect` is still defined, but its body is a placeholder and nothing calls it.
- `Color$whas$wEq$m$eq` is the derived `eq` from section 1: a switch on both colors.
- `arrivesFirst` and `distanceAcc` became `while (true)` loops (tail calls).
- `plan` became a loop too, even though its recursive call sits inside `Step`. The compiler
  builds the list from the front and fills in each `rest` field afterwards (tail recursion modulo
  constructor). So a 200,000-letter program runs without a stack overflow, in both builds.

**A miscompile, kept as a test case.** `parseProgram` does `return None` from inside its `for`
loop. `fable run` and the plain build handle it correctly. The optimizer (fable 0.48.0) misses
that `return`, concludes that `parseProgram` always returns `Some`, and drops the `None` arm, so
`main` becomes

```
const $v = showInt(travel(parseProgram(txt).value));
```

On `cases/not-a-color` (`roxg`) the optimized program crashes with
`TypeError: Cannot read properties of undefined (reading 'tag')` instead of refusing the input.
`results.md` records this. The types and the source are right; the bug is below them, in a stage
the checker doesn't verify.

A tail-recursive `parseProgram` avoids the bug, but FableScript's compiler is under active
development, so we keep the loop on purpose. It is a regression test: when the optimizer is fixed,
`results.md` will show `same` in that row. The lesson is the same as in section 4: **read the
emitted code, and run the build you ship on the refusal cases too**, not only on the input.

## Running it

```
$ fable run day02/part1.fab day02/example
16
```

The other examples from the puzzle (`roygbv` → 11, `vbgyor` → 30, `vvvvvv` → 35) all match, and
`roxg` prints `the program contains a character that is not a color`.

## Try breaking it

All six of these are rejected at compile time. The messages are the real ones from fable 0.48.0.

1. **Off by one in the formula.** `(index(b) - index(a) + 6) % 6`:
   ```
   type error: cannot unify Truth with IsTrue(arrivesFirst(R, R, intToNat(dist(R, R)))) (that is, Absurd, …)
   ```
2. **A leg lies about its distance.** `MkLeg(intToNat(dist(a, b) + 6), distCorrect(a, b))`: see section 4.
3. **The proof forgets a color.** Drop `V` from the outer or-pattern:
   ```
   coverage error: switch is not exhaustive: missing case V
   ```
4. **The trip forgets to move.** `plan(from, rest)`: see section 5.
5. **The cycle skips yellow.** `O => G` in `next`. The specification now disagrees with the
   formula (red→red would take 5 steps, not 6):
   ```
   type error: cannot unify Truth with IsTrue(arrivesFirst(R, R, intToNat(dist(R, R)))) (that is, Absurd, …)
   ```
6. **Skip the case split.** Write `trivial` directly under `switch a`, without splitting on `b`:
   ```
   type error: cannot unify Truth with IsTrue(arrivesFirst(R, b, intToNat(dist(R, b))))
   ```
   With `b` unknown, the goal is stuck and can't be computed.

## What is *not* proven

- **The specification itself is trusted.** `arrivesFirst` and `next` encode our reading of the
  puzzle. If both were wrong in the same way, the proof would happily agree with them. Variant 5
  is caught only because `dist` and `next` disagree. That's why the specification is written as
  literally as possible: a walk, one waypoint at a time.
- **Parsing is trusted.** The letter → color table in `parseColor` is checked only by running the
  examples.
- **The compiler is trusted.** The checker verifies the FableScript, not the JavaScript produced
  from it. Section 7 shows one place where the optimizer gets it wrong.

# Day 4: Perilous Pier. A minimum as a proposition, and a proof that a clash is enough

**Puzzle.** Each line is a barcode of six colors (`r o y g b v`), with `?` where the color can't
be read. A printer takes a list of instructions (colors) and repeats it until the barcode has the
right length, cutting off the rest. For each barcode, find the fewest instructions whose printout
matches every readable color, and add them up. `o??v???y` needs five (`ovyvo` prints `ovyvoovy`),
and `???` needs one.

**Plan.**

1. Colors and smudged spots become datatypes. A program has at least one instruction, and its
   type says so.
2. Write the printer down as a function, literally as the puzzle describes it.
3. State "fewest" literally, as a proposition: the program prints the barcode, and **no program
   with fewer instructions does**. The second half quantifies over all programs, so we can't run
   it; instead we run a cheap test (a **clash** for every shorter length) and *prove* in
   FableScript that the test implies the proposition.
4. Find the program fast: try lengths 1, 2, … and fill the instructions as we go.
5. Release the total only as a plan for exactly these barcodes, each program carrying both
   proofs.

Today's ideas:

- **A minimum is two claims.** "p is the fewest" means "p works" *and* "nothing shorter works".
  The first has a witness, the program, checked by running the printer. The second is about all
  6^q programs of each shorter length q: a Π type, `NoShorter(code, k)`, proven from a clash.
- **Proofs by case split.** The proof is a dozen small `erased function`s. Each takes a `Bool`,
  a `Nat`, a `Color` or a list apart, and the checker evaluates what is left. No tactics, no
  axioms, and no trace of it in the JavaScript.
- **Choose the representation the proof needs.** A first version tested "a multiple of q" with
  `Int` `%`, and argued on paper that a clash rules a length out. Counting instructions with the
  printer's own `Nat` counter turned that argument into a structural induction.
- **Non-empty by the index.** `Vec<Color>[S(k)]` can't be empty, so the printer never has to
  decide what an empty program prints, and a `switch` on it needs only the `VCons` arm.

The code is in [`part1.fab`](part1.fab). Hitchhiker sections: §5 (refinement by `switch`), §6
(indexed families), §7 (Π types), §9 (`Prop`, `IsTrue`), §16 (derived `Eq`), §23 (erasure),
§24 (totality), §28 (`fable:array`, `fable:id`).

## 1. Reading the puzzle as a specification

| The puzzle says | The program has |
|---|---|
| "any of six colors … a question mark (?) is given instead" | `Color`, and `Spot`: `Seen(c)` or `Smudged` |
| "Each instruction consists of a single color" | `Program`: a `Vec<Color>[S(k)]` |
| "repeat that list of instructions until it has produced a barcode of the desired length" | `printsFrom`: the printer, with an instruction counter |
| "matching all of the known colors" | `reprints` |
| "the shortest sequence of instructions possible" | `NoShorter(code, k)`: no program of fewer instructions reprints the barcode |
| "the fewest number of instructions required to reprint each barcode" | `Plan[codes]`: a certified program per barcode |
| "the total number of required instructions" | `planTotal` |

Python, outside FableScript, gives 16 for the example and 8041 for the input: for each length p,
group the positions by `i mod p` and check that each group has at most one readable color. That
is also, in outline, the algorithm (section 5). The specification is written differently.

Two things the puzzle leaves open, and the program refuses: an empty line (is that zero
instructions, or one?), and any character other than the six letters and `?`, including
upper case.

## 2. Barcodes and programs

```fable
data Color { R | O | Y | G | B | V } has <Eq>
```

```fable
data Spot { Seen(c : Color) | Smudged }
```

```fable
data Program { MkProgram(k : Nat, ins : Vec<Color>[S(k)]) }
```

A printer with no instructions has nothing to repeat. Instead of deciding what it prints (an
empty barcode? an error?), we make it impossible to write: the length of `ins` is `S(k)`, at
least one. This is Day 3's dependent record again, with `k` learned at run time; only now the
index says "non-empty" rather than "square". Trying to build `MkProgram(Z, VNil)` fails:

```
type error: cannot unify Vec<Color>[Z] with Vec<Color>[S(Z)]
```

The cost is `S(k)` as an `Int`, counted with an accumulator (`countNat`, a loop; part 2 explains
why not `fable:nat`'s `natToInt`):

```fable
function size(prog : Program) -> Int = countNat(S(prog.k), 0)
```

## 3. The printer and the specification

"It will repeat that list of instructions until it has produced a barcode of the desired length."
The printer works through instruction 0, 1, …, k, then starts again at 0. We write exactly that:
a counter `s`, and the instruction it names.

```fable
function nextSlot(s : Nat, k : Nat) -> Nat = natEq(s, k) ? Z : S(s)
```

```fable
function at<k : Nat>(ins : Vec<Color>[S(k)], s : Nat) -> Color = switch ins {
  VCons(c, more) => switch s {
    Z => c;
    S(t) => switch more { VNil => c; VCons(d, rest) => at(more, t); };
  };
}
```

The outer `switch ins` has a single arm, `VCons`. The checker knows `ins : Vec<Color>[S(k)]`, and
`VNil` only builds `Vec<A>[Z]`, so the case is impossible and may be omitted (§5, refinement by
`switch`). `natEq` is our own structural equality on `Nat`, so that a proof can take it apart.

The printer prints one color per spot, and each must match; a smudged spot accepts any color. It
stops when the barcode does, which is the "cut off":

```fable
function shows(spot : Spot, c : Color) -> Bool = switch spot {
  Seen(d) => eq(d, c);
  Smudged => true;
}
```

```fable
function printsFrom(k : Nat, ins : Vec<Color>[S(k)], s : Nat, code : List<Spot>) -> Bool = switch code {
  Nil => true;
  Cons(spot, rest) => shows(spot, at(ins, s)) && printsFrom(k, ins, nextSlot(s, k), rest);
}
```

```fable
function reprints(prog : Program, code : List<Spot>) -> Bool = switch prog {
  MkProgram(k, ins) => printsFrom(k, ins, Z, code);
}
```

`k` is an explicit parameter of `printsFrom`, although it also appears in the type of `ins`: the
printer needs it at run time to know when to restart, and implicit parameters are erased.

**"Fewest", literally.** `reprints` is a `Bool`: we can run it on the program the algorithm finds.
"No program with fewer instructions reprints the barcode" can't be run: it is about every program
of every shorter length. So we write it as a proposition, a Π type (§7):

```fable
function NoShorter(code : List<Spot>, k : Nat) -> Prop =
  (j : Nat, shorter : IsTrue(natLt(j, k)), ins : Vec<Color>[S(j)]) -> IsFalse(reprints(MkProgram(j, ins), code))
```

Read it as: for every `j` below `k`, and every program `ins` of `S(j)` instructions, `reprints`
is false. A proof of it is a function that, given such a `j` and `ins`, returns a proof that this
particular program fails. Nothing here is a shortcut: the specification of the minimum is now the
puzzle's sentence, not a test we chose.

Enumerating instead of proving would be literal too, but on the input it means 6.1 million
programs (the input has 9 barcodes that need 8 instructions, each with 335,922 shorter programs),
and up to 47 million printed spots. That is the brute force we are supposed to avoid.

**The clash: a cheap reason.** Two readable spots that the printer gives the *same instruction
number* get the same color, whatever the program. If the barcode has two different colors there,
no program of that length prints it. We call that pair a **clash**, and test for it with the
printer's own counter:

```fable
function slotClash(c : Color, s : Nat, rest : List<Spot>, t : Nat, k : Nat) -> Bool = switch rest {
  Nil => false;
  Cons(spot, more) => (natEq(t, s) && differs(c, spot)) || slotClash(c, s, more, nextSlot(t, k), k);
}
```

```fable
function clashesFrom(code : List<Spot>, t : Nat, k : Nat) -> Bool = switch code {
  Nil => false;
  Cons(spot, rest) => switch spot {
    Seen(c) => slotClash(c, t, rest, nextSlot(t, k), k) || clashesFrom(rest, nextSlot(t, k), k);
    Smudged => clashesFrom(rest, nextSlot(t, k), k);
  };
}
```

```fable
function shorterAllClash(code : List<Spot>, k : Nat) -> Bool = switch k {
  Z => true;
  S(j) => clashes(code, j) && shorterAllClash(code, j);
}
```

For a program of `S(k)` instructions, the shorter lengths are `S(j)` for `j` below `k`. Recursing
on the `Nat` `k` makes that range impossible to get wrong by one.

**A smudge doesn't chain.** It is tempting to compare only *neighbouring* spots of a slot and
accept `?` against anything. That is wrong: in `r?g` with one instruction, `r` matches `?` and `?`
matches `g`, yet one instruction can't print both `r` and `g`. Matching with a wildcard is not
transitive. That's why a clash is any two readable spots of the slot, however far apart.
`cases/smudge-is-not-transitive` is that barcode (answer 3), and variant 2 below makes the
mistake.

## 4. The proof: a clash rules a length out

The theorem connects the `Bool` we run to the proposition we promise:

```fable
erased function noShorter(code : List<Spot>, k : Nat, all : IsTrue(shorterAllClash(code, k))) -> NoShorter(code, k) =
  (j : Nat, shorter : IsTrue(natLt(j, k)), ins : Vec<Color>[S(j)]) => clashRulesOut(code, j, clashBelow(code, k, j, all, shorter), ins)
```

It is a function that returns a function, as the Π type asks. Given `j` and `ins`, it finds the
clash for `S(j)` instructions (`clashBelow`) and shows that this clash makes `ins` fail
(`clashRulesOut`). The whole proof is in section 4 of `part1.fab`, and every piece is a case
split.

**Taking `Bool`s apart.** `IsTrue(b)` is `Truth` when `b` is `true` and the empty `Absurd`
otherwise (`fable:prop`). `Bool` has no constructors to `switch` on, but `if (x)` on a `Bool`
*variable* refines the goal in each branch, as `fable:boolprops` does throughout:

```fable
erased function andL(x : Bool, y : Bool, p : IsTrue(x && y)) -> IsTrue(x) {
  if (x) { return trivial; } else { return switch p { }; }
}
```

In the `false` branch, `p : IsTrue(false && y)`, which is `Absurd`, and `switch p { }` (no arms)
proves anything. We call such a lemma with the actual expressions: `andL(shows(spot, at(ins, t)),
printsFrom(…), fits)`. There are seven of these helpers: `andL`, `andR`, `orFalse`, `andFalseBy`,
`bothWays`, `contra` and `byCases`.

**Proof by computation.** The derived `eq` on colors means equality. That is 36 cases, and in the
30 with different colors the hypothesis computes to `IsTrue(false)`:

```fable
erased function colorSound(a : Color, b : Color, p : IsTrue(eq(a, b))) -> Id<Color>[a, b] = switch a {
  R => switch b { R => Refl; O | Y | G | B | V => switch p { }; };
  O => switch b { O => Refl; R | Y | G | B | V => switch p { }; };
  Y => switch b { Y => Refl; R | O | G | B | V => switch p { }; };
  G => switch b { G => Refl; R | O | Y | B | V => switch p { }; };
  B => switch b { B => Refl; R | O | Y | G | V => switch p { }; };
  V => switch b { V => Refl; R | O | Y | G | B => switch p { }; };
}
```

`Id<Color>[a, b]` is the identity type of `fable:id`: its only proof is `Refl`, and a `switch` on
a proof of `Id[a, b]` makes `a` and `b` the same in its arm. `natSound` does the same for `natEq`,
by induction.

**The heart of it** is three lines of reasoning. Spot `a` was printed with instruction `s`, a later
spot with instruction `t`, and the program prints both. If `t` and `s` are the same number
(`natSound`), they are the same instruction `x`, and two readable spots that both show `x` don't
differ:

```fable
erased function agree(a : Color, x : Color, spot : Spot, seen : IsTrue(eq(a, x)), here : IsTrue(shows(spot, x))) -> IsFalse(differs(a, spot)) =
  switch spot {
    Seen(b) => switch colorSound(a, x, seen) { Refl => switch colorSound(b, x, here) { Refl => colorSame(x); }; };
    Smudged => trivial;
  }
```

The rest is bookkeeping by induction: `noSlotClash` walks the spots after `a`, `noClash` walks the
barcode, `clashRulesOut` turns "prints ⇒ no clash" around into "clash ⇒ doesn't print", and
`clashBelow` finds, in `shorterAllClash`'s chain, the clash for a given `j < k`.

**Why the counter, and not `%`.** The first version of this program tested "d positions apart,
d a multiple of q" with `d % q === 0` on `Int`, and argued on paper that such a pair is printed by
one instruction. A proof of that has to connect the printer's restarts with integer division:
`fable:intdiv` does have proven `%` lemmas (from the compiler's division axioms), but the proof
would need "after q steps the printer is back at the same instruction", an induction over the
printer *and* arithmetic about `/` and `%`. With the counter, "the same instruction" *is*
`natEq(t, s)`, by definition of the printer, and the whole proof is structural. The specification
got simpler, and the paper argument became a checked one.

**What the checker refused along the way.** Two things are worth knowing when writing such proofs.

- `true && y` reduces to `y` when the checker evaluates a type, so `IsTrue(true && y)` *is*
  `IsTrue(y)`. But in fable 0.48.0 that conversion fails for a hypothesis that a `switch` has just
  refined. Here, `fits : IsTrue(shows(spot, …) && printsFrom(…))` became `IsTrue(true && …)` in the
  `Smudged` arm, and was refused as the tail:
  ```
  type error: cannot unify IsTrue(shows(spot, at<k>(ins, t))&&printsFrom(k, ins, nextSlot(t, k), rest)) with IsTrue(printsFrom(k, ins, nextSlot(t, k), rest))
  ```
  The message even shows the type before refinement; `fable query goal` with a hole (`?h`) in the
  arm shows the refined one. The workaround: split the conjunction *before* the `switch`
  (`noClash` passes `andL(…)` and `andR(…)` to `noClashAt`), and a lone `IsTrue(shows(spot, …))`
  refines as it should.
- `Bool` is not a datatype: `switch x { true => … }` is
  `` coverage error: `true` is not a constructor ``. Use `if (x)` on a `Bool` variable.

## 5. The algorithm: try lengths 1, 2, …

**Size it first.** The input has 3,983 barcodes of length 2 to 8. The answers are mostly small:
2,179 barcodes need one instruction, 643 need two, and only 9 need eight.

**Naive.** Enumerate programs of length 1, 2, … and print each one: the 47 million spots of
section 3. That is tens of millions of steps for 4,000 short barcodes, far over budget, and
it grows as 6^L.

**The technique.** For a given length p, fill the instructions as you read the barcode: position
i belongs to slot `i % p`; the first readable color fills the slot, and a later different color
in the same slot rules p out. One pass, O(L). Lengths 1, 2, … in turn, so O(L²) per barcode, at
most 36 spot visits for L = 8. Length L always works, so the search ends.

```fable
effect function tryLength(spots : List<Spot>, p : Int) -{IO}-> Option<List<Color>> {
  const slots : Array<Option<Color>> = arrayFill(p, None)!;
  let fine = true;
  let i = 0;
  for (spot of spots) {
    switch spot {
      Seen(c) => {
        switch arrayGetOr(slots, i % p, None)! {
          None => { arraySet(slots, i % p, Some(c))!; }
          Some(d) => { if (!eq(c, d)) { fine = false; } }
        }
      }
      Smudged => { }
    }
    i = i + 1;
  }
  if (!fine) { return None; }
  let ins : List<Color> = Nil;
  for (slot of arrayToList(slots)!) {
    ins = Cons(switch slot { Some(c) => c; None => R; }, ins);
  }
  return Some(reverse(ins));
}
```

The slots are an `Array<Option<Color>>`, the effectful array of `fable:array` (§28). Only its
functions are imported: `Array` itself is a builtin type name, and `import { Array } from
"fable:array"` is refused:

```
scope error: `Array` is a reserved builtin name and cannot be bound by an import alias
```

(There is no alias in that import. The message is about the name, not the alias.)

Turning the list into a `Program` needs no length proof. `fromList(rest)` has type
`Vec<Color>[lengthNat(rest)]`, which is exactly the `k` the record names:

```fable
function asProgram(cols : List<Color>) -> Option<Program> = switch cols {
  Nil => None;
  Cons(c, rest) => Some(MkProgram(lengthNat(rest), VCons(c, fromList(rest))));
}
```

**What about a faster algorithm?** Without smudges, "shortest period" is a classic: the KMP
prefix function finds it in O(L). Its proof uses that equality is transitive (a border of a
border is a border). With `?`, matching is not transitive (section 3), so the prefix function
gives wrong answers. For long barcodes there is an O(L log L) route that respects the clash:
find, for every distance d at once, whether two different readable colors are d apart (an FFT
correlation per color, the standard trick for matching with wildcards); then p works iff no
multiple of p is such a distance, which costs L/p per p and O(L log L) in all. For L ≤ 8 that
would be absurd: O(L²) is a few dozen steps. We keep it in mind for part 2, in case the barcodes
get long.

**The cost of the check.** `reprints` walks the barcode once, and `clashes` for one length looks
at every pair of spots, O(L²); `shorterAllClash` does that for p − 1 lengths. One more factor
comes from the proof-friendly representation: instruction numbers are unary `Nat`s, so
`nextSlot`'s `natEq(s, k)` and the clash's `natEq(t, s)` cost O(p) each. In all O(p²·L²) in the
worst case: at most 7 × 28 pairs of numbers below 8 here, nothing. With an `Int` counter and `%`
the check would be a factor p cheaper, and the proof much harder (section 4).

The proof itself costs nothing at run time: it is erased.

Both bundles run the input in 60–65 ms, of which node's start-up is about 29. On generated
inputs, with 60% smudges and random periods, all checked against Python:

| barcodes | length | first version (`Int` `%`, clash trusted) | now (`Nat`, clash proven) |
|---|---|---|---|
| 3,983 | 2–8 (the input) | 62 ms | 60 ms |
| 4,000 | 16 | 109 ms | 104 ms |
| 4,000 | 32 | 225 ms | 248 ms |
| 4,000 | 64 | 567 ms | 1,033 ms |
| 1,000 | 128 | 553 ms | 1,510 ms |

The number of barcodes scales linearly: the input repeated 10 times (39,830 barcodes) takes
219 ms, and 100 times 2.2 s.

The unary numbers start to show at length 64. If part 2 brings long barcodes, the counter is the
first thing to change: for example a countdown to the next restart (O(1) per step), compared with
a per-pair distance check that the algorithm hands over as a witness.

## 6. The certified answer: a plan indexed by the barcodes

```fable
data Plan[codes : List<List<Spot>>] {
    Done -> Plan[Nil]
  | Next<code : List<Spot>, rest : List<List<Spot>>>(prog : Program,
      erased prints : IsTrue(reprints(prog, code)), erased fewest : NoShorter(code, prog.k),
      more : Plan[rest]) -> Plan[Cons(code, rest)]
}
```

A `Plan[codes]` is a list that runs alongside `codes`, one entry per barcode, and the index says
so: `Next` for `code` can only be put in front of a plan for the rest. A plan for another list,
or one that skips a barcode, doesn't type-check. Each entry carries the program and its two
proofs, erased. Days 1 to 3 certified one value; this is a *list* of certified values, and the
indexed family is how its type talks about every element.

The answer is a function of the plan alone:

```fable
function planTotal<codes : List<List<Spot>>>(plan : Plan[codes], acc : Int) -> Int = switch plan {
  Done => acc;
  Next(prog, prints, fewest, more) => planTotal(more, acc + size(prog));
}
```

Adding one barcode runs the two checks, and `noShorter` turns the second one into the
proposition:

```fable
function certifyOne<done : List<List<Spot>>>(code : List<Spot>, prog : Program, plan : Plan[done]) -> Option<Plan[Cons(code, done)]> =
  whenTrue(reprints(prog, code),
    (prints) => whenTrue(shorterAllClash(code, prog.k),
      (clash) => Some(Next(prog, prints, noShorter(code, prog.k, clash), plan)),
      None),
    None)
```

**Building it without a deep stack.** `Next` goes in front of the plan for the barcodes *after*
it, so the natural recursion checks the last barcode first, on the way back from one call per
barcode. That is fine for 3,983 barcodes in node, but the input repeated three times overflowed
the stack, in `fable run` and in both bundles (`Maximum call stack size exceeded`). (A first
attempt recursed from inside the `whenTrue` callbacks, several frames per barcode, and `fable run`
overflowed even on the input.)

The fix is a tail call over the reversed list. The plan's index then says which barcodes it covers
so far, `revOnto(back, done)`, and that is exactly what the definition of `revOnto` computes one
step later, so each step type-checks without a lemma:

```fable
function certifyBack<done : List<List<Spot>>>(back : List<List<Spot>>, progs : List<Program>, plan : Plan[done]) -> Option<Plan[revOnto(back, done)]> =
  switch back {
    Nil => switch progs { Nil => Some(plan); Cons(p, rest) => None; };
    Cons(code, rest) => switch progs {
      Nil => None;
      Cons(prog, more) => switch certifyOne(code, prog, plan) {
        None => None;
        Some(next) => certifyBack(rest, more, next);
      };
    };
  }
```

At the end we hold a `Plan[revOnto(revOnto(codes, Nil), Nil)]` and want a `Plan[codes]`. A
four-line induction, `revRev`, proves the two lists equal, and `castPlan` uses the proof: a
`switch` on `Refl` makes the two indices one. One catch: `castPlan` runs, so its proof can't be
`erased` (`` quantity error: `same` is erased (0 runtime uses) but is used 1 time ``), and the
library's transports (`substInt`, `substBool`, …) are erased functions. So `revRev` is an ordinary
function: one more loop over the list, returning `Refl`. Dropping a barcode on the way
(`certifyBack(rest, more, plan)` instead of `next`) is a type error:

```
type error: cannot unify Option<Plan[revOnto<List<Spot>>(rest, done)]> with Option<Plan[revOnto<List<Spot>>(Cons<List<Spot>>(code, rest), done)]>
```

In the JavaScript, the proofs are gone: `const Next = (prog, more) => ({ tag: "Next", prog,
more });`, and no `noShorter`, `colorSound` or `natSound` is emitted. `printsFrom`, `slotClash`,
`clashesFrom`, `revOnto`, `revRev` and `certifyBack` are `while (true)` loops.

## Running it

```
$ fable run day04/part1.fab day04/example
16
$ fable run day04/part1.fab day04/input
8041
$ scripts/run.sh 4 1
```

`day04/cases/` has the edge cases: an empty file (0), an empty line and unknown characters
(refused), one smudge (1), `r?g` (3), `roygbvro` (6: the program wraps once), and a long
one-color barcode (1). `results.md` shows all three ways of running agree.

## Try breaking it

Each variant is one `sed` away from `part1.fab`. Bugs in the algorithm are refused at run time:

1. **Start the search at 2** (`let p = 2;`). Every one-instruction barcode gets a two-instruction
   program; length 1 doesn't clash, so `no certified answer` for the example and the input. (`r?g`
   still prints 3, correctly.)
2. **Let a smudge reset the slot** (`Smudged => { arraySet(slots, i % p, None)!; }`): the "only
   neighbours" mistake of section 3. `r?g` gets one instruction, `g`, which doesn't reprint it:
   `no certified answer`, everywhere.
3. **A program one too long** (`asProgram(Cons(R, cols))`): the extra first instruction shifts
   the rest, so it usually doesn't print the barcode, and when it does (`???`), length 1 doesn't
   clash: refused.
4. **Print the program twice** (`asProgram(appendList(cols, cols))`). It still prints the
   barcode, but the true length is shorter and doesn't clash: refused.

Cheating, and bugs in the clash test, are refused by the checker:

5. **Fake the proof** (`Next(prog, prints, trivial, plan)`):
   ```
   type error: cannot unify Truth with NoShorter(code, prog.k)
   ```
6. **Skip the clash check** (`noShorter(code, prog.k, trivial)`):
   ```
   type error: cannot unify Truth with IsTrue(shorterAllClash(code, prog.k))
   ```
7. **An empty program** (`Nil => Some(MkProgram(Z, VNil))`):
   ```
   type error: cannot unify Vec<Color>[Z] with Vec<Color>[S(Z)]
   ```
8. **Forget "the same instruction"** in the clash (`differs(c, spot)` alone, any two different
   colors). In the first version of this program this was a bug in trusted code. Alone it changed
   nothing, but together with variant 4 it certified `r?g` as **6**. Now the proof doesn't go
   through:
   ```
   type error: cannot unify IsFalse(natEq(t, s)&&differs(a, spot)||slotClash(a, s, more, nextSlot(t, k), k)) with IsFalse(slotClash(a, s, Cons<Spot>(spot, more), t, k))
   ```
9. **Check one length too few** (`S(j) => shorterAllClash(code, j);`, dropping `clashes(code, j)`):
   `clashBelow` no longer finds a clash for `j = k − 1`, and is refused.
10. **Skip a barcode** while building the plan (section 6): a type error, from the index.

And one in the specification, which no certificate can catch:

11. **A printer that never restarts** (`nextSlot` returns `S(s)` always; `at` past the end gives
    the last instruction). The proof still goes through, since it is about whatever the printer
    does. The answers are refused anyway, but only because the algorithm, written independently,
    disagrees with this printer.

## What is *not* proven

- **The specification is trusted**: that `printsFrom` with its counter is the puzzle's printer,
  that `shows` is "matching the known colors", that `NoShorter` and `Plan` say "fewest, for each
  barcode", and that `planTotal` adds them up. Variant 11 is what a mistake there looks like.
  Everything else about the minimum is proven: the clash test is a means, not a promise.
- **Parsing is trusted**, beyond refusing unknown characters and empty lines.
- **The compiler and node** are trusted to run what the checker accepted, and the checker to be
  sound.

# Part 2: one giant barcode

**Puzzle.** The document was never a list: remove the newlines, and it is one barcode. Find the
fewest instructions that reprint it. The puzzle's new example (`cases/example-part2`, 70 spots)
needs 16. Our input becomes a barcode of 20,000 spots, 6,654 of them readable, and a few lines of
Python (try p = 1, 2, … as in part 1) answer **1601**.

**What changes, and what breaks.** The question is part 1's question, so part 1's printer
(`reprints`) and its specification (`NoShorter(code, k)`, "no program of fewer instructions
reprints the barcode") are imported unchanged. What breaks is the *size*. Part 1's run-time test,
`shorterAllClash`, looks for a clash among pairs of spots for each of the p − 1 shorter lengths,
and counts instructions in unary: a test written for barcodes of 8 spots. Part 1's program run
as it is on this barcode (the whole input on one line) takes **7.4 s**, search and certificate
together, against a budget well under one second.

So part 2 changes the *certificate* and keeps the theorem: the algorithm hands over, for each
shorter length, the clash it found, and the checker only verifies it. That needs one new lemma
about the printer, proven in FableScript like the rest (`CLAUDE.md`, strategy step 7).

The code is in [`part2.fab`](part2.fab). New ideas today: a **witness** for each case of a
universal claim, and a proof that the printer is **periodic**, by structural induction and
without arithmetic.

## 7. The witness

A length p = S(j) is ruled out by two readable spots of different colors, a whole number of
lengths apart: both are printed by the same instruction, which can't show two colors. The search
finds such a pair anyway (it is the moment it gives up on p), so it can hand it over:

```fable
data Clash { MkClash(a : Nat, m : Nat) }
```

`MkClash(a, m)` says: spot `a`, and the spot S(m) · S(j) further on. Both numbers are `Nat`s:
the test walks to them with `dropN`, and the proof follows the same walk.

```fable
function dropN(n : Nat, xs : List<Spot>) -> List<Spot> = switch n {
  Z => xs;
  S(m) => switch xs { Nil => Nil; Cons(x, rest) => dropN(m, rest); };
}

function dropPeriods(m : Nat, q : Nat, xs : List<Spot>) -> List<Spot> = switch m {
  Z => dropN(q, xs);
  S(m1) => dropPeriods(m1, q, dropN(q, xs));
}

function clashPair(here : List<Spot>, m : Nat, q : Nat) -> Bool = switch here {
  Nil => false;
  Cons(spot, rest) => switch spot {
    Seen(c) => firstDiffers(c, dropPeriods(m, q, here));
    Smudged => false;
  };
}

function witnessed(code : List<Spot>, j : Nat, w : Clash) -> Bool =
  clashPair(dropN(w.a, code), w.m, S(j))
```

There is no multiplication: "S(m) · q further on" is "drop q spots, S(m) times". That keeps the
proof structural. With `natMul` and a `drop` by a product, it would need lemmas about
multiplication first. `allWitnessed(code, k, ws)` asks for one witness per shorter length, the
longest first, the same shape as part 1's `shorterAllClash`.

**Cost.** One witness costs a + S(m) · S(j) list steps: the position of the far spot. On the
input the witnesses together walk 1.3 million steps, about as many spots as the search visits
(the clash usually comes early). Part 1's test, by contrast, looks for a clash itself, and
compares instruction numbers in unary at each step.

## 8. The proof: the printer is periodic

Part 1's proof follows the printer one spot at a time. A witness skips S(m) · S(j) spots, so the
proof needs one new fact: **after S(k) steps, the printer's counter is back where it was.** On
paper this is "i mod q is periodic"; it would be easy to leave it at that. Here it is a chain of
lemmas about part 1's own counter, `nextSlot(s, k) = natEq(s, k) ? Z : S(s)`, and the counter
after n steps:

```fable
function stepN(n : Nat, s : Nat, k : Nat) -> Nat = switch n {
  Z => s;
  S(n1) => stepN(n1, nextSlot(s, k), k);
}
```

**Printing survives a drop.** If the program prints `xs` from instruction `s`, it prints
`dropN(n, xs)` from `stepN(n, s, k)`. By induction on n, taking one spot off with `andR`:

```fable
erased function printsDrop(k : Nat, ins : Vec<Color>[S(k)], n : Nat, s : Nat, xs : List<Spot>,
    fits : IsTrue(printsFrom(k, ins, s, xs))) -> IsTrue(printsFrom(k, ins, stepN(n, s, k), dropN(n, xs))) =
```

**The period, without arithmetic.** The obvious proof counts: from s, k − s steps up to k, one
wrap to 0, s steps back up to s, and k − s + 1 + s = S(k). That needs subtraction, addition and
commutativity. A detour avoids all of them:

1. `stepLast`: one extra step can be taken first or last, `stepN(n, nextSlot(s, k), k)` =
   `nextSlot(stepN(n, s, k), k)`. By induction on n, and each case is the definition.
2. `stepSwap`: so n steps and a steps commute, by induction on a, using `stepLast`:

   ```fable
   erased function stepSwap(n : Nat, a : Nat, s : Nat, k : Nat) -> Id<Nat>[stepN(n, stepN(a, s, k), k), stepN(a, stepN(n, s, k), k)] =
     switch a {
       Z => Refl;
       S(a1) => trans(stepSwap(n, a1, nextSlot(s, k), k), cong((t : Nat) => stepN(a1, t, k), stepLast(n, s, k)));
     }
   ```

3. `stepUp`: from 0 the counter counts up, `stepN(n, Z, k) = n` for n ≤ k. Each step is
   `nextSlot(n1, k)` with n1 < k, where `natEq(n1, k)` is `false` (`ltNotEq`).
4. `backToStart`: `stepN(S(k), Z, k) = Z`: k steps up to k, then `natEq(k, k)` is `true`
   (`eqSelf`) and the counter wraps.
5. `periodic`: every counter the printer reaches is `stepN(a, Z, k)` for some a, and

   ```fable
   erased function periodic(k : Nat, a : Nat) -> Id<Nat>[stepN(S(k), stepN(a, Z, k), k), stepN(a, Z, k)] =
     trans(stepSwap(S(k), a, Z, k), cong((t : Nat) => stepN(a, t, k), backToStart(k)))
   ```

   Swap the a steps and the S(k) steps, and the S(k) steps from 0 come back to 0.

The trick is to state periodicity only for counters reached *from 0*, which is all the printer
ever uses. Then "back to the start" (step 4) is a fact about one starting point, and `stepSwap`
moves it to every other.

`trans` and `cong` come from `fable:id` (HANDBOOK §9): `trans(p, q)` chains two equalities, and
`cong(f, p)` applies `f` to both sides. Their endpoints are implicit, read off the proofs' types,
so a chain names only its steps.

Rewriting a `Bool` inside a type: `natEq(n1, k)` is not a variable, so `if` can't refine it.
Instead, a lemma proves `Id<Bool>[natEq(n1, k), false]` by induction, and `cong` with a lambda
substitutes it into the condition of `nextSlot`'s ternary:

```fable
    S(n1) => trans(stepLast(n1, Z, k),
      trans(cong((t : Nat) => nextSlot(t, k), stepUp(n1, k, leDown(n1, k, le))),
        cong((c : Bool) => c ? Z : S(n1), ltNotEq(n1, k, le))));
```

The checker unfolds `nextSlot(n1, k)` to `natEq(n1, k) ? Z : S(n1)`, which is the lambda applied
to `natEq(n1, k)`, so the last `cong` turns it into `false ? Z : S(n1)`, which is `S(n1)`. This is
how to rewrite with an equation about an expression in FableScript: prove the equation, then
`cong` with the context as a lambda.

**From period to witness.** `oneRound` puts `printsDrop` and `periodic` together: one period
further on, the printer is at the same instruction. `printsPeriods` repeats it S(m) times, by
induction on m. Then `farAgrees` uses part 1's `agree`: the far spot is printed by the same
instruction as spot `a`, so it can't differ from it. That gives the counterpart of part 1's
`clashRulesOut`:

```fable
erased function witnessRulesOut(code : List<Spot>, j : Nat, w : Clash, ok : IsTrue(witnessed(code, j, w)),
    ins : Vec<Color>[S(j)]) -> IsFalse(reprints(MkProgram(j, ins), code)) =
```

and the same theorem as part 1, from a cheaper test:

```fable
erased function noShorterBy(code : List<Spot>, k : Nat, ws : List<Clash>, all : IsTrue(allWitnessed(code, k, ws))) -> NoShorter(code, k) =
  (j : Nat, shorter : IsTrue(natLt(j, k)), ins : Vec<Color>[S(j)]) => witnessBelow(code, k, ws, all, j, shorter, ins)
```

`witnessBelow` is part 1's `clashBelow` with a list of witnesses alongside the induction on k.
The whole proof is 20 erased functions, and the checker accepted it on the first try. Planning it before the code
helped: each lemma's type was written first, and the representation (a `Nat` walk instead of a
product) was chosen so that each one is an induction over one argument.

## 9. The algorithm, and the certified answer

`tryLength` is part 1's, with two changes. It stops at the first clash, and it remembers where
each slot's first color came from, so the clash comes out as a witness:

```fable
  if (b >= 0) { return Clashes(MkClash(intToNat(a), intToNat((b - a) / p - 1))); }
  return Fits(arrayToList(color)!);
```

`(b - a) / p` is a whole number by construction (the two spots share the slot `i % p`), and
`- 1` because the witness counts S(m) periods. An off-by-one here does not give a wrong answer:
the witness check fails, and the answer is refused (variant 6 below).

`search` tries p = 1, 2, … and collects the witnesses, newest first, which is the order
`allWitnessed` wants. The early stop matters: the search visits 1.3 million spots on the input,
where scanning the whole barcode for each of 1,601 lengths would be 32 million.

The answer carries part 1's two proofs about one barcode:

```fable
data Fewest(code : List<Spot>) {
  MkFewest(prog : Program, erased prints : IsTrue(reprints(prog, code)), erased fewest : NoShorter(code, prog.k))
}
```

`main` also computes part 1's answer through `search` and `noShorterBy`, line by line, as a
cross-check: the input gives 8041, as part 1's own certificate does.

**Timing.** Both bundles, on the input and on bigger barcodes (all checked against Python):

| barcode | spots | answer | time |
|---|---|---|---|
| the input | 20,000 | 1,601 | 263–283 ms |
| the input, extended with spots printed by its own program | 60,000 | 1,601 | 0.47 s |
| the same | 200,000 | 1,601 | 1.1 s (`fable run`: 3.4 s) |
| the input repeated 3 times | 60,000 | 20,000 | 18 s (`fable run`: 20 s) |
| the input repeated 10 times | 200,000 | 20,000 | 25 s |
| part 1's program, the input on one line | 20,000 | 1,601 | 7.4 s |

On the input, the profile gives `reprints` 28% and the search about 45%; the witnesses, 1.3
million list steps, take 1–2%. The rest is start-up, parsing and garbage collection. The repeated inputs are a different problem: the barcode no longer has a
short program, the answer jumps to 20,000, and both the search and `reprints` are
O(L · answer). `reprints` costs that because the specification's printer counts in unary:
`at(ins, s)` and `natEq(s, k)` are O(s). The fix for the search is the O(L log L) FFT route
described in part 1's section 5, which also yields the witnesses (for each ruled-out p, one
multiple of p at which two colors clash). The fix for `reprints` would be a printer that walks the
instruction vector, with a proof that it agrees with `printsFrom`. Neither is worth it for an
answer of 1,601, so we stop here and say so.

**A stack overflow on the way.** The repeated inputs first crashed in `size`: `fable:nat`'s
`natToInt` is `1 + natToInt(p)`, which is not a tail call, and node's stack gives out around
10,000. Part 1's `size` now uses `countNat(n, acc)`, an accumulator version that compiles to a
loop.

## Running part 2

```
$ fable run day04/part2.fab day04/cases/example-part2
16 (part 1 via witnesses: 31)
$ fable run day04/part2.fab day04/input
1601 (part 1 via witnesses: 8041)
$ scripts/run.sh 4 2
```

`day04/example` is part 1's example; as one barcode it needs 29. The new cases are
`example-part2` (16), `wrap-across-lines` (`rg`, `rg`, `r`: 2 as one barcode, 5 as three),
`all-smudged` (1) and `crlf` (refused: `\r` is not a color, as in part 1). Newlines are skipped
anywhere, so `empty-line` is fine in part 2 (4), and `empty` is an empty barcode: one instruction
(a program can't have zero). `results.md` shows all three ways of running agree.

## Try breaking part 2

Variants 1–5 and 9 attack the proof; each is a type error. Variants 6–8, 10 and 11 attack the
algorithm; each gives `no certified answer`, for part 2 and for the part 1 cross-check.

1. **Fake the proof**: `MkFewest(code, found.prog, prints, trivial)`:
   ```
   type error: cannot unify Truth with NoShorter(code, found.prog.k)
   ```
2. **Skip the witness test**: `whenTrue(true, (all) => …)`:
   ```
   type error: cannot unify IsTrue(true) (that is, Truth, within the printer's evaluation budget) with IsTrue(allWitnessed(code, found.prog.k, found.ws))
   ```
3. **Witnesses that are not a multiple apart**: `witnessed` uses `S(S(j))` instead of `S(j)`
   (two spots p + 1 apart prove nothing about p). `witnessRulesOut` no longer checks:
   ```
   type error: cannot unify IsFalse(clashPair(dropN(w.a, code), w.m, S(j))) with IsFalse(witnessed(code, j, w))
   ```
4. **Compare a spot with itself**: `dropPeriods`'s base case drops nothing (`Z => xs`):
   ```
   type error: cannot unify IsTrue(printsFrom(k, ins, stepN(a, Z, k), dropN(S(k), xs))) with IsTrue(printsFrom(k, ins, stepN(a, Z, k), dropPeriods(Z, S(k), xs)))
   ```
5. **Assume the period** instead of proving it: `Refl` in place of `periodic(k, a)`:
   ```
   type error: cannot unify Id<Nat>[stepN(S(k), stepN(a, Z, k), k), stepN(S(k), stepN(a, Z, k), k)] with Id<Nat>[stepN(S(k), stepN(a, Z, k), k), stepN(a, Z, k)]
   ```
   The checker does not evaluate `stepN(S(k), …)` for an unknown k: the period is a theorem,
   not a computation.
6. **Witness off by one**: `(b - a) / p` without `- 1`. The far spot is one period too far.
7. **Start the search at length 2**: no witness for length 1, so `allWitnessed` runs out.
8. **Witnesses in the wrong order**: `reverse(ws)`. Each witness is checked against the wrong
   length.
9. **One length too few**: `allWitnessed` stops at length 2, never asking about length 1. The
   induction in `witnessBelow` can't close the case it skipped:
   ```
   coverage error: empty switch: only an empty scrutinee type — `Never`, or a proposition with no constructor at these indices — makes zero arms exhaustive
   ```
10. **Let every spot overwrite its slot** (`if (f < 0 || true)`): the search never sees a clash,
    accepts length 1, and `reprints` refuses it.
11. **Point the witness at the wrong spot** (`a + 1`): the two spots it names need not clash,
    and for some length they don't, so `allWitnessed` is false.

**A compiler bug found on the way.** The variants were first saved as `6-witness-off-by-one.fab`
and so on. Those failed with only `Invalid or unexpected token`. When a file defines a function
whose name an imported module also uses (`tryLength`, here and in part 1), the compiler prefixes
the local one with the file name, and `6-witness…$m$tryLength` is not a JavaScript identifier.
`fable run` and the plain build fail; `--opt` works. Start such file names with a letter.

## What is *not* proven in part 2

- **The specification is part 1's** (`reprints`, `NoShorter`) and trusted in the same way, plus
  one new line: that "removing all of the newlines" is `barcodeAcc` skipping `"\n"`.
- **Nothing between the test and the specification.** That witnesses rule lengths out, including
  the periodicity of the printer, is proven (section 8). Part 1's clash argument isn't used.
- **The algorithm is checked, not proven**: a bug gives a refusal (variants 6–8, 10, 11).
- **What happens after the proof is trusted.** `fewestOf` returns `size(f.prog)` as an
  `Option<Int>`; `size(f.prog) + 1` would compile. The trusted code is that one line of
  counting, and part 1's `size`.
- **Not certified: the speed.** On the repeated inputs (answer 20,000) part 2 is
  O(L · answer); section 9 says what would fix it.
- **Parsing, the compiler and node** are trusted as in part 1, and all three ways of running
  agree.

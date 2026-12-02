# Day 1: Dusty Shed. A length-indexed leaderboard and a certified answer

**Puzzle.** Given a list of container IDs, find the three IDs that occur most often and multiply
them together. For the example the answer is `76 × 57 × 43 = 186276`.

**Plan.**

1. Parse the lines and count each ID. This gives a `List<Entry>` of `(id, count)` pairs.
2. Rank the entries into a leaderboard of exactly three places.
3. Check that the leaderboard really is the unique top three. Only a passing check allows the
   product to be computed.

Step 1 is ordinary effectful code. Steps 2 and 3 are where the types do the work. Today's two ideas
are:

- **Indexed families.** `Vec<A>[n]` is a vector whose length `n` is part of its type
  (Hitchhiker §6, §19). The *type* guarantees the leaderboard always has three places.
- **Certifying algorithms.** The ranking code isn't proven correct. Instead, its *output* is
  checked against the puzzle's specification, and the check produces a proof, `IsTrue(…)`. The
  answer can only be computed when given that proof (Hitchhiker §9, §23).

```
fable run day01/part1.fab day01/example   # 186276
fable run day01/part1.fab day01/input
```

`part1.fab` opens with a short reading of the challenge that maps its key sentences to the code. Each
definition carries a `Challenge:` note quoting the sentence that makes it necessary.

---

## 1. A board that cannot change size

```fable
data Entry { MkEntry(id : Int, count : Int) }

const Three : Nat = S(S(S(Z)));
function Board() -> Type { return Vec<Entry>[Three]; }
```

Two things to notice:

- `Nat` is Peano: `Z`, `S(Z)`, `S(S(Z))`, … We use `Nat` instead of `Int` because the checker can
  *refute* `Z = S(k)`, a constructor clash. Over `Int` the equation `n + 1 = 0` has the solution
  `n = -1`, so the checker can never rule a case out (Hitchhiker §6, "`Int` vs `Nat`").
- `Board` is a **function that returns a type**. Types are ordinary values, and the checker
  unfolds `Board()` to `Vec<Entry>[S(S(S(Z)))]` whenever it compares types. This is conversion by
  evaluation (§7).

### Inserting while keeping the length

When a new entry beats someone, everyone below moves down one place and the last one falls off.
That step is `push`: put `x` at the front and drop the last element.

```fable
function push<k : Nat>(x : Entry, v : Vec<Entry>[k]) -> Vec<Entry>[k] {
  return switch v {
    VNil => VNil;                                // k = Z: nothing to keep, x falls off
    VCons(h, t) => VCons(x, push(h, t));         // k = S(m): x takes h's slot, h moves down
  };
}
```

The signature `Vec<Entry>[k] -> Vec<Entry>[k]` is a promise that the length doesn't change, and
the checker holds each arm to it:

- In the `VNil` arm the checker learns `k = Z`, so the goal becomes `Vec<Entry>[Z]`, and `VNil`
  has that type.
- In the `VCons(h, t)` arm it learns `k = S(m)`, where `t : Vec<Entry>[m]`. Recursively,
  `push(h, t)` has length `m`, so `VCons(x, …)` has length `S(m)`, which is exactly the goal.

This is **refinement by pattern matching** (§6): each arm narrows what the index is, and the goal
type is narrowed along with it.

`insert` walks down the board. It either takes the current place, pushing everyone below it down,
or moves on to the next place. `rank` folds `insert` over all the entries:

```fable
function insert<k : Nat>(e : Entry, v : Vec<Entry>[k]) -> Vec<Entry>[k] {
  return switch v {
    VNil => VNil;
    VCons(h, t) => beats(e, h) ? VCons(e, push(h, t)) : VCons(h, insert(e, t));
  };
}

function rank(es : List<Entry>) -> Board() {
  return foldl((bd : Board(), e : Entry) => insert(e, bd), replicate(Three, MkEntry(0, 0)), es);
}
```

`k` is written in angle brackets, so it is an **implicit** argument (§18). The checker infers it
at each call, and it is erased at emit. In the generated JavaScript a `Vec` is the same cons-cell
structure as a `List`. The length guarantee is checked once, when the program is compiled, and
costs nothing when it runs.

## 2. Counting: plain effectful code

Not everything needs to be certified. Counting uses the mutable `HashMap` from `fable:hashmap`.
All of its operations are `-{IO}->`, so every call takes a `!` (§20, §28):

```fable
effect function countIds(ids : List<Int>) -{IO}-> List<Entry> {
  const counts = hashMapNew<Int, Int>()!;
  for (id of ids) {
    hashMapSet(counts, id, hashMapGetOr(counts, id, 0)! + 1)!;
  }
  let es : List<Entry> = Nil;
  for (id of hashMapKeys(counts)!) {
    es = Cons(MkEntry(id, hashMapGetOr(counts, id, 0)!), es);
  }
  return es;
}
```

Notice the boundary between the two parts: the effectful code produces a plain `List<Entry>`, and
everything after it is **pure**. That matters for section 4, where the checker reasons about calls
like `rank(es)` inside a type.

## 3. Total `head` and `tail`

Reading the places back is easy, because `fable:vec`'s `head` and `tail` are **total**:

```fable
function first(b : Board()) -> Entry  { return head(b); }
function second(b : Board()) -> Entry { return head(tail(b)); }
function third(b : Board()) -> Entry  { return head(tail(tail(b))); }
```

Their library signatures are:

```fable
function head<A, k : Nat>(xs : Vec<A>[S(k)]) -> A
function tail<A, k : Nat>(xs : Vec<A>[S(k)]) -> Vec<A>[k]
```

`head` only accepts a vector of length `S(k)`, i.e. a non-empty one. Inside `head`, the `VNil`
case isn't handled with a default value. It is *refuted*, because `Z` can never equal `S(k)`. So
`head` returns an `A`, not an `Option<A>`, and the caller never has to unwrap anything. Each
`tail` peels one `S` off the length, and after two `tail`s there is still one element left for
`head`.

## 4. The certificate: the board really is the top three

The types guarantee *three places*. They don't guarantee that those three places are the *right*
ones: a buggy `insert` could keep the length and still lose an entry. Rather than prove `insert`
correct, we write down **what a correct answer is** and check the output against it:

```fable
function isTopThree(es : List<Entry>, b : Board()) -> Bool {
  const a = first(b);
  const c2 = second(b);
  const c3 = third(b);
  const genuine = occursIn(a, es) && occursIn(c2, es) && occursIn(c3, es);
  const distinct = a.id !== c2.id && a.id !== c3.id && c2.id !== c3.id;
  const floor = a.count < c2.count ? (a.count < c3.count ? a.count : c3.count)
                                   : (c2.count < c3.count ? c2.count : c3.count);
  const beaten = all((e : Entry) => onPodium(e, b) || e.count < floor, es);
  return genuine && distinct && beaten;
}
```

This is the puzzle statement in code: three different IDs taken from the input, and every other ID
occurs *strictly* less often than all three. "Strictly" also covers the tie case: if third place
were tied, "the three most common IDs" would not be well defined, and the check fails.

Now make that statement a **precondition in the type** of the function that computes the answer:

```fable
function podiumProduct(es : List<Entry>, b : Board(), erased ok : IsTrue(isTopThree(es, b))) -> Int {
  return first(b).id * second(b).id * third(b).id;
}
```

`IsTrue` (from `fable:prop`) turns a `Bool` into a proposition:

```fable
function IsTrue(b : Bool) -> Prop { return b ? Truth : Absurd; }
```

`Truth` has one proof, `trivial`, and `Absurd` has none. So a value of type
`IsTrue(isTopThree(es, b))` can exist only if the check evaluates to `true` *for these particular
`es` and `b`*. The type of `ok` mentions the *values* of the earlier parameters. That is the
dependent function type at work (§7). The parameter is `erased` (§23), so the proof is removed
from the emitted code and costs nothing at runtime.

How do we get such a proof? `podiumProduct(es, b, trivial)` doesn't type-check, because `es` is a
variable and the checker can't evaluate the check to `true`. The only way is to run the check and
keep its outcome, and `whenTrue` does that:

```fable
function answer(es : List<Entry>) -> Option<Int> {
  const b = rank(es);
  return whenTrue(isTopThree(es, b), (ok) => Some(podiumProduct(es, b, ok)), None);
}
```

Inside `whenTrue` the condition is a `Bool` *variable*. Branching on it refines `IsTrue(b)` to
`Truth` in the `true` branch, and that is where `trivial` is passed to our continuation. The proof
can only be produced in the branch where the check succeeded.

This is a **certifying algorithm**. The algorithm itself (`rank`) is trusted for speed but not for
correctness. The small, readable checker (`isTopThree`) is what the answer depends on, and the
type system makes sure no code path can skip it.

## Running it

```
$ fable run day01/part1.fab day01/example
57 x6
43 x5
76 x4
186276
```

On a tied input (`1 1 2 2 3 4`: IDs 3 and 4 tie for third place) the program prints
`no certified answer: the board is not the unique top three` instead of an arbitrary product.

## Try breaking it

The messages below are the real ones from fable 0.48.0.

1. **Fake the proof.** In `answer`, replace the `whenTrue` call with
   `Some(podiumProduct(es, b, trivial))`:
   ```
   type error: cannot unify Truth with IsTrue(isTopThree(es, rank(es)))
   ```
   The checker unfolded the local `b` to `rank(es)`, then got stuck: it can't run `rank` on an
   unknown list.
2. **Forget to drop the last element.** In `push`, write
   `VCons(h, t) => VCons(x, VCons(h, t))`:
   ```
   type error: cannot unify Vec<Entry>[S(m)] with Vec<Entry>[m]
   ```
   The board would grow by one, and the type catches it at compile time.
3. **Read past the end.** Define `third` with one `tail` too many,
   `head(tail(tail(tail(b))))`:
   ```
   type error: cannot unify Z with S(?k)
   ```
4. **A bug the types can't see.** In `insert`, write `VCons(e, t)` instead of
   `VCons(e, push(h, t))`. The length is still right, so it **compiles**, but the displaced entry
   is lost. On the example the output happens to stay correct. On the input `3 2 2 1 1 1` the
   board ends up as `1 x3, 0 x0, 0 x0`, and the certificate refuses: the placeholder `0` entries
   are not `genuine`. The program answers "no certified answer" instead of printing a wrong
   number.

The first three are caught at compile time by types. The fourth is caught at run time by the
certificate. Between them, a wrong answer can't get through silently.

## What is *not* proven

Nothing proves that `rank` always passes the check. A buggy `rank` leads to a refusal, never to a
wrong answer. Proving `rank` correct would take order lemmas about `Int` comparisons (`a > b`
implies …). The checker evaluates `>` only on known numbers and has no built-in facts about it on
unknowns. We may build that machinery on a later day.

---

# Part 2: the three *least* common IDs

**Puzzle.** The same list, but now multiply the three IDs that occur *least* often. For the example
these are 55 (once), 45 (twice) and 78 (three times): `55 × 45 × 78 = 193050`.

```
fable run day01/part2.fab day01/example   # 193050
fable run day01/part2.fab day01/input
```

Today's new ideas:

- **Functions as parameters, inside types.** The order becomes an argument, and it shows up in the
  type of the proof.
- **Growing a vector's length on purpose.** `Vec[k] → Vec[S(k)]` and back, with the
  type checker tracking the length at each step.

## Why part 1's code doesn't just flip

The obvious change is to replace `>` with `<` in `beats`. That gives the wrong answer, because part
1's board starts out as three placeholders with count 0:

```fable
replicate(Three, MkEntry(0, 0))   // part 1
```

When looking for the *most* common IDs, every real ID (count ≥ 1) beats a placeholder. When looking
for the *least* common, nothing beats count 0, so the placeholders keep their places. Part 1's
certificate would then refuse, because the placeholders aren't `genuine`. So we would get no answer
rather than a wrong one, but still no answer.

Part 2 therefore removes placeholders altogether. The board is built from real entries only, and
the order is a parameter so that the same code serves both parts.

## Reuse: importing from part 1

`part1.fab` exports what both parts share, and `part2.fab` imports it (Hitchhiker §13):

```fable
import { Entry, MkEntry, Board, parseIds, countIds, first, second, third, occursIn } from "./part1.fab"
```

`first`, `second` and `third` are still the total readers from part 1. They work on any `Board()`,
no matter how it was built.

## The order is a parameter

```fable
function fewer(a : Int, b : Int) -> Bool { return a < b; }   // part 2
function more(a : Int, b : Int) -> Bool  { return a > b; }   // part 1, as a check
```

Everything below takes `better : (Int, Int) -> Bool`. `main` runs the same code with `more` and
prints part 1's answer next to part 2's, as a cross-check.

## `grow`: a vector one longer

To seed the board without placeholders, we need to insert into a board that isn't full yet, so
that it gets longer:

```fable
function grow<k : Nat>(better : (Int, Int) -> Bool, e : Entry, v : Vec<Entry>[k]) -> Vec<Entry>[S(k)] {
  return switch v {
    VNil => VCons(e, VNil);
    VCons(h, t) => better(e.count, h.count) ? VCons(e, v) : VCons(h, grow(better, e, t));
  };
}
```

The result type `Vec<Entry>[S(k)]` promises exactly one more element. In the `VNil` arm the goal
refines to `Vec<Entry>[S(Z)]`, a single element. In the `VCons` arm, `grow(better, e, t)` has
length `S(m)`, and putting `h` in front makes it `S(S(m))`, which is `S(k)` because `k = S(m)` in
that arm.

## `dropLast`, and insertion as "grow, then drop"

```fable
function dropLast<k : Nat>(v : Vec<Entry>[S(k)]) -> Vec<Entry>[k] {
  return switch v {
    VCons(h, t) => switch t {
      VNil => VNil;                              // k = Z: h was the last one
      VCons(h2, t2) => VCons(h, dropLast(t));    // k = S(m): keep h, drop from the rest
    };
  };
}

function insert<k : Nat>(better : (Int, Int) -> Bool, e : Entry, v : Vec<Entry>[k]) -> Vec<Entry>[k] {
  return dropLast(grow(better, e, v));
}
```

`dropLast` accepts only a vector of length `S(k)`. The outer `switch` therefore has no `VNil` arm:
the checker *refutes* it, just as inside `head`. Part 1 needed a special `push` helper to keep the
length fixed. Here `insert` is a one-line composition, and its correctness *as far as length goes*
is plain from the types: `S(k)` after `grow`, `k` after `dropLast`.

(No nested patterns in FableScript, so `dropLast` uses a `switch` inside a `switch`.)

## Seeding: counting to three in the type

```fable
function rank(better : (Int, Int) -> Bool, es : List<Entry>) -> Option<Board()> {
  return switch es {
    Nil => None;
    Cons(e0, r0) => switch r0 {
      Nil => None;
      Cons(e1, r1) => switch r1 {
        Nil => None;
        Cons(e2, rest) => Some(foldl(
          (bd : Board(), e : Entry) => insert(better, e, bd),
          grow(better, e2, grow(better, e1, grow(better, e0, VNil))),
          rest));
      };
    };
  };
}
```

`VNil` has length `Z`. Three `grow`s give `S(S(S(Z)))`, which the checker confirms equals
`Board()` by unfolding `Board` and `Three` (conversion by evaluation, §7). From then on, `insert`
keeps the length at three. With fewer than three distinct IDs there's nothing to rank, and the
`Option` says so honestly.

## The specification, generic over the order

```fable
function isBestThree(better : (Int, Int) -> Bool, es : List<Entry>, b : Board()) -> Bool {
  const a = first(b);
  const c2 = second(b);
  const c3 = third(b);
  const genuine = occursIn(a, es) && occursIn(c2, es) && occursIn(c3, es);
  const distinct = a.id !== c2.id && a.id !== c3.id && c2.id !== c3.id;
  const strict = !better(a.count, a.count) && !better(c2.count, c2.count) && !better(c3.count, c3.count);
  const beaten = all((e : Entry) => onPodium(e, b)
                       || (better(a.count, e.count) && better(c2.count, e.count) && better(c3.count, e.count)),
                     es);
  return genuine && distinct && strict && beaten;
}
```

This is part 1's check, rephrased: "each podium entry is strictly *better* than every other entry",
rather than "every other count is below the floor". There is one new condition, `strict`, discussed
below.

The proof now names the order:

```fable
function podiumProduct(better : (Int, Int) -> Bool, es : List<Entry>, b : Board(),
                       erased ok : IsTrue(isBestThree(better, es, b))) -> Int {
  return first(b).id * second(b).id * third(b).id;
}
```

`ok`'s type mentions the *function* `better`. A proof that `b` is the top three by `more` is a
different type from a proof that it is the top three by `fewer`, and one can't be passed where the
other is expected (see "Try breaking it" below).

## The `strict` condition, and what we can't prove

The certificate relies on `better` being *strict*: false when the counts are equal. Otherwise a
tie for third place passes `beaten`. We tested this by changing `fewer` to `<=` *before* adding
`strict`. On the input `1 2 3 4 5 5`, where 1, 2, 3 and 4 all occur once, the program printed
`24`. That is an arbitrary pick among the tied IDs, reported as if it were the answer.

The best fix would be a proof: `erased irrefl : (n : Int) -> IsFalse(better(n, n))`. But the checker
evaluates `<` only on known numbers:

```
type error: cannot unify Truth with IsFalse(fewer(n, n))
```

So instead we *check* strictness at the three podium counts. That is exactly where it matters: a
tie means some other entry has the same count as a podium entry. With the check in place, the `<=`
mistake produces `no certified answer` on every input instead of a wrong number.

## Running it

```
$ fable run day01/part2.fab day01/example
55 x1
45 x2
78 x3
193050
(part 1 via the same code: 186276)
```

## Try breaking it

The messages below are the real ones from fable 0.48.0.

1. **`grow` forgets to grow.** Write `VNil => VNil;`:
   ```
   type error: cannot unify Vec<Entry>[Z] with Vec<Entry>[S(Z)]
   ```
2. **`insert` forgets to drop.** Write `return grow(better, e, v);`:
   ```
   type error: cannot unify Vec<Entry>[S(k)] with Vec<Entry>[k]
   ```
3. **Seed with only two entries.** Drop the `e2` `grow` from `rank`:
   ```
   type error: cannot unify Vec<Entry>[S(S(Z))] with Board() (that is, Vec<Entry>[S(S(S(Z)))], …)
   ```
4. **Check by one order, answer by another.** In `answer`, test `isBestThree(more, es, b)` but
   call `podiumProduct(better, es, b, ok)`:
   ```
   type error: cannot unify IsTrue(isBestThree(more, es, b)) with IsTrue(isBestThree(better, es, b))
   ```
5. **A non-strict order.** Change `fewer` to `a <= b`. It compiles, but the `strict` check refuses
   every board: `no certified answer`.

## What is *not* proven

The same as in part 1: nothing proves that `rank` passes the check. A bug there gives a refusal,
never a wrong answer. Part 2 adds one more limit: strictness of `better` is checked at run time,
on the counts involved, not proven once for all inputs.

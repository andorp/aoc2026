# Day 1: Dusty Shed. A length-indexed leaderboard and a certified answer

**Puzzle.** Given a list of container IDs, find the three IDs that occur most often and multiply
them together. For the example the answer is `76 × 57 × 43 = 186276`.

**Plan.**

1. Parse the lines into a list of IDs, refusing any line that isn't a number.
2. Count each ID with a `HashMap`, and rank the counts into a leaderboard of exactly three places.
3. Check the leaderboard against the puzzle's definition of "the three most common IDs", stated
   about the **ID list itself**. Only a passing check allows the product to be computed.

Steps 1 and 2 are ordinary code, and step 2 isn't trusted at all. Step 3 is where the types do the
work. Today's two ideas are:

- **Indexed families.** `Vec<A>[n]` is a vector whose length `n` is part of its type
  (Hitchhiker §6, §19). The *type* guarantees the leaderboard always has three places.
- **Certifying algorithms.** The counting and ranking code isn't proven correct. Instead, its
  *output* is checked against the puzzle's specification, and the check produces a proof,
  `IsTrue(…)`. The answer can only be computed when given that proof (Hitchhiker §9, §23). The
  important design question is *what the specification talks about*: here, the input, not our own
  intermediate results.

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
function Board() -> Type = Vec<Entry>[Three]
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
function push<k : Nat>(x : Entry, v : Vec<Entry>[k]) -> Vec<Entry>[k] = switch v {
  VNil => VNil;                                // k = Z: nothing to keep, x falls off
  VCons(h, t) => VCons(x, push(h, t));         // k = S(m): x takes h's slot, h moves down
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
or moves on to the next place:

```fable
function insert<k : Nat>(e : Entry, v : Vec<Entry>[k]) -> Vec<Entry>[k] = switch v {
  VNil => VNil;
  VCons(h, t) => beats(e, h) ? VCons(e, push(h, t)) : VCons(h, insert(e, t));
}
```

`k` is written in angle brackets, so it is an **implicit** argument (§18). The checker infers it
at each call, and it is erased at emit. In the generated JavaScript a `Vec` is the same cons-cell
structure as a `List`. The length guarantee is checked once, when the program is compiled, and
costs nothing when it runs.

### Filling the board: counting to three in the type

`insert` keeps a full board full. To fill it in the first place, we need to add an entry to a
board that *isn't* full yet, so that it gets longer:

```fable
function grow<k : Nat>(e : Entry, v : Vec<Entry>[k]) -> Vec<Entry>[S(k)] = switch v {
  VNil => VCons(e, VNil);
  VCons(h, t) => beats(e, h) ? VCons(e, v) : VCons(h, grow(e, t));
}
```

The result type `Vec<Entry>[S(k)]` promises exactly one more element. In the `VNil` arm the goal
refines to `Vec<Entry>[S(Z)]`, a single element. In the `VCons` arm, `grow(e, t)` has length
`S(m)`, and putting `h` in front makes it `S(S(m))`, which is `S(k)` because `k = S(m)` in that
arm.

`rank` grows the board from the first three entries, then inserts the rest:

```fable
function rank(es : List<Entry>) -> Option<Board()> = switch es {
  Nil => None;
  Cons(e0, r0) => switch r0 {
    Nil => None;
    Cons(e1, r1) => switch r1 {
      Nil => None;
      Cons(e2, rest) => Some(foldl((bd : Board(), e : Entry) => insert(e, bd),
                                   grow(e2, grow(e1, grow(e0, VNil))), rest));
    };
  };
}
```

`VNil` has length `Z`. Three `grow`s give `S(S(S(Z)))`, which the checker confirms equals `Board()`
by unfolding `Board` and `Three` (conversion by evaluation, §7). Seed with only two, and:

```
type error: cannot unify Vec<Entry>[S(S(Z))] with Board() (that is, Vec<Entry>[S(S(S(Z)))], …)
```

With fewer than three different IDs there is nothing to rank, and the `Option` says so.
(FableScript has no nested patterns, so the three cells are matched with nested `switch`es.)

**A first attempt, and why it went.** The first version of this code started from a board of
three *placeholders*, `replicate(Three, MkEntry(0, 0))`, which every real ID beats. It is shorter,
and it gave the right answer. But a placeholder is a made-up entry: an ID 0 that occurs 0 times.
It is a wrong state that the types allowed us to write, and it would come back to bite in part 2,
where the *least* common IDs win and a count of 0 beats everything. Building the board from real
entries only removes the possibility.

## 2. Parsing, and counting: plain code

**Parsing.** `parseIntStr` from `fable:int` never fails: it reads any non-digit as 0, so
`"5x7"` would silently become the ID 507. We accept a line only if printing the number back gives
the same text, a round trip through `showInt`:

```fable
function parseId(s : String) -> Option<Int> = eq(showInt(parseIntStr(s)), s) ? Some(parseIntStr(s)) : None
```

`parseLines` applies it to every non-blank line, and a single bad line refuses the whole list
(`cases/not-a-number`). It is structurally recursive with one tail call, so it runs as a loop.

**Counting.** Not everything needs to be certified. Counting uses the mutable `HashMap` from
`fable:hashmap`. All of its operations are `-{IO}->`, so every call takes a `!` (§20, §28):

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
everything after it is **pure**. That matters for section 4, where the specification appears
inside a type. And `countIds` is not trusted: section 4's specification never looks at its result.

## 3. Total `head` and `tail`

Reading the places back is easy, because `fable:vec`'s `head` and `tail` are **total**:

```fable
function first(b : Board()) -> Entry  = head(b)
function second(b : Board()) -> Entry = head(tail(b))
function third(b : Board()) -> Entry  = head(tail(tail(b)))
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
ones: a buggy `insert` could keep the length and still lose an entry, and a buggy `countIds` could
count wrong. Rather than prove that code correct, we write down **what a correct answer is** and
check the output against it.

**What should the specification talk about?** Our first version checked the board against the
count table `es` that `countIds` produced: "every entry in `es` has a lower count". That reads
well, but it trusts `countIds`. We tested it: make `countIds` count ID 45 nine times per
occurrence, and the program printed a *certified* `110295` for the example (the right answer is
186276). The certificate was checking our own intermediate result against itself.

So the specification talks about the **ID list itself**, as the puzzle does. How often an ID
appears is counted in the most literal way, by walking the list:

```fable
function occurrencesAcc(ids : List<Int>, x : Int, acc : Int) -> Int = switch ids {
  Nil => acc;
  Cons(i, rest) => occurrencesAcc(rest, x, i === x ? acc + 1 : acc);
}
```

```fable
function counted(ids : List<Int>, e : Entry) -> Bool = e.count > 0 && e.count === occurrences(ids, e.id)
```

`counted` says an entry's count is the true one, and not 0, so its ID really is in the list.
(This is also why `Entry.count` can stay an `Int`, although a count can't be negative: entries
come from untrusted code anyway, and every count that matters is checked against the list.) Then
the puzzle's sentence, "the three IDs which appear most often":

```fable
function isTopThree(ids : List<Int>, b : Board()) -> Bool {
  const a = first(b).count;
  const c2 = second(b).count;
  const c3 = third(b).count;
  const floor = a < c2 ? (a < c3 ? a : c3) : (c2 < c3 ? c2 : c3);
  return counted(ids, first(b)) && counted(ids, second(b)) && counted(ids, third(b))
      && differentIds(b) && everyRun(ids, (x : Int, n : Int) => onPodium(x, b) || n < floor);
}
```

Three IDs from the list with their true counts, three *different* IDs, and every other ID in the
list occurs *strictly* less often than all three. "Strictly" also covers the tie case: if third
place were tied, "the three most common IDs" would not be well defined, and the check fails.

`everyRun(ids, ok)` says that `ok(id, count)` holds for every distinct ID in the list, with its
true count. The first version said it the most literal way, `all((x : Int) => onPodium(x, b) ||
occurrences(ids, x) < floor, ids)`: count again for every ID. That is O(n²); section 5 explains
why we replaced it, and how `everyRun` counts instead. The fast `HashMap` count is still what
finds the board.

Now make the answer a value that **carries** that statement. `IsTrue` (from `fable:prop`) turns a
`Bool` into a proposition:

```fable
function IsTrue(b : Bool) -> Prop { return b ? Truth : Absurd; }
```

`Truth` has one proof, `trivial`, and `Absurd` has none. So a value of type
`IsTrue(isTopThree(ids, b))` can exist only if the check evaluates to `true` *for these particular
`ids` and `b`*. We pair the board with such a proof in a datatype:

```fable
data TopThree(ids : List<Int>) { MkTopThree(board : Board(), erased ok : IsTrue(isTopThree(ids, board))) }
```

`TopThree(ids)` is "a top three of *this* list". The list is a **value parameter** of the type,
and the type of the field `ok` mentions both it and the earlier field `board`: a dependent record
(§11). The field is `erased` (§23), so the proof is removed from the emitted code and costs nothing
at runtime: in `js/part1.js`, `MkTopThree = (board) => ({ tag: "MkTopThree", board })`.

The product is the last sentence of the puzzle, so it belongs to the specification too:

```fable
function product(b : Board()) -> Int = first(b).id * second(b).id * third(b).id
```

How do we get a proof? `MkTopThree(ids, b, trivial)` doesn't type-check, because `ids` is a
variable and the checker can't evaluate the check to `true`. The only way is to run the check and
keep its outcome, and `whenTrue` does that:

```fable
function answer(ids : List<Int>, es : List<Entry>) -> Option<TopThree(ids)> = switch rank(es) {
  None => None;
  Some(b) => whenTrue(isTopThree(ids, b), (ok) => Some(MkTopThree(ids, b, ok)), None);
}
```

`main` prints `product(top.board)` for `Some(top)`. Why not let `answer` return the number? An
earlier version did: `answer` returned `Option<Int>`, through a function
`podiumProduct(ids, b, erased ok : IsTrue(isTopThree(ids, b))) -> Int`. The proof was demanded as a
*parameter*, but nothing tied the `Int` that came out to it: `answer` could have been `Some(42)`
and it would have compiled. With the proof in the *result*, the type `Option<TopThree(ids)>` says
what was checked, and `Some(186276)` is
`type error: cannot unify Int with TopThree(ids)`. (Day 3 found this gap the hard way.)

Inside `whenTrue` the condition is a `Bool` *variable*. Branching on it refines `IsTrue(b)` to
`Truth` in the `true` branch, and that is where `trivial` is passed to our continuation. The proof
can only be produced in the branch where the check succeeded.

This is a **certifying algorithm**. The algorithm (`countIds` and `rank`) is trusted for speed but
not for correctness: the count table `es` is only a *hint* for finding the board. The small,
readable checker (`isTopThree`) is what the answer depends on, its type mentions only the input
`ids`, and the type system makes sure no code path can skip it. With the check moved to the ID
list, the counting bug above prints `no certified answer`.

## 5. What it costs

Advent of Code inputs grow quickly, so each part gets a cost estimate, in the way a competitive
programmer would do it before writing a line: input size, operations, budget (well under a
second).

**The algorithm.** n = 2,033 IDs, u distinct ones.

- *Naive:* for each distinct ID, scan the list to count it: O(n · u), here up to 4 million steps.
  Then sort the u entries: O(u log u).
- *Ours:* a `HashMap` counts in one pass, O(n) expected. Then `rank` keeps a **top-k buffer**: a
  board of k = 3 entries, sorted, into which each entry is inserted in at most 3 steps. That is
  O(u · k) instead of sorting everything, and the standard way to get "the k largest" from a
  stream. The `Vec<Entry>[Three]` type keeps the buffer at exactly three.

**The check, first version.** `isTopThree` must run on every input too. `counted` costs 3 · O(n).
The literal "every other ID occurs less often" called `occurrences(ids, x)` for every `x` in the
list: O(n²), about 4 million steps, 30 ms of work on the input. That fits. But we timed the
optimized build (best of three) on copies of the input, same top three, with node's start-up
(about 29 ms, the 7-line example) subtracted:

| input | lines | time | work (minus 29 ms) | work ratio |
|---|---|---|---|---|
| ×1 | 2,033 | 58 ms | 29 ms | 1 |
| ×3 | 6,099 | 194 ms | 165 ms | 5.7 |
| ×5 | 10,165 | 418 ms | 389 ms | 13 |
| ×10 | 20,330 | 1,492 ms | 1,463 ms | 50 |

O(n²) predicts 9, 25 and 100. The measured ratios are lower because the O(n) parts (parsing, the
hash count, `counted`) still weigh at small n, and they climb toward n² as n grows: from ×5 to
×10 the work grows 3.8 times, close to the 4 that n² predicts. So the check, not the algorithm,
was the first thing that would fail on a bigger input.

**The check, now: sort, then count runs.** Sorted, a list puts all copies of an ID next to each
other, so every ID's count is the length of its run. One O(n log n) sort and one O(n) pass give
all the counts:

```fable
function everyRun(ids : List<Int>, ok : (Int, Int) -> Bool) -> Bool = switch sortInts(ids) {
  Nil => true;
  Cons(x, rest) => runsOk(rest, x, 1, ok);
}
```

```fable
function runsOk(xs : List<Int>, cur : Int, len : Int, ok : (Int, Int) -> Bool) -> Bool = switch xs {
  Nil => ok(cur, len);
  Cons(x, rest) => x === cur ? runsOk(rest, cur, len + 1, ok) : ok(cur, len) && runsOk(rest, x, 1, ok);
}
```

`runsOk` carries the run in progress (`cur`, `len`), checks it when a different ID starts, and
checks the last run at `Nil`. Both the `&&` and the `?:` arms end in tail calls, so it is a loop.

**A sort a type can call.** `fable:list` has a merge sort, but the specification can't use it:

```
totality error: `isTopThree` may not terminate, so it cannot appear in a type: it reaches
`sortBy`, whose recursion has no argument that gets structurally smaller.
```

`sortBy` splits the list into alternate elements and recurses on the halves. They are shorter, but
the size-change checker only sees descent into sub-terms, and the result of a call
(`alternate(xs)`) isn't one. For such cases FableScript has the **`decreasing` clause** (§24): a
measure, a parameter you name after the return type, that the checker verifies goes down on every
recursive call. It accepts two kinds of descent: structural, and `Int` arithmetic like `n - 1`
under a guard that bounds `n` below. It does *not* accept a descent that follows from a fact
about a call (`length(alternate(xs)) < length(xs)`), and it doesn't accept halving either:
`n / 2` is refused, even under `if (n <= 0) return …`.

So the measure is a **budget**, `fuel`, one less per level of recursion:

```fable
function msort(fuel : Int, xs : List<Int>) -> List<Int> decreasing (fuel) {
  if (fuel <= 0) { return xs; }
  return switch xs {
    Nil => Nil;
    Cons(h, t) => switch t {
      Nil => xs;
      Cons(h2, t2) => merge(msort(fuel - 1, alternate(xs)), msort(fuel - 1, alternate(t)));
    };
  };
}
```

```fable
function sortInts(xs : List<Int>) -> List<Int> = msort(length(xs), xs)
```

```fable
function merge(xs : List<Int>, ys : List<Int>) -> List<Int> = switch xs {
  Nil => ys;
  Cons(x, xr) => switch ys {
    Nil => xs;
    Cons(y, yr) => x <= y ? Cons(x, merge(xr, ys)) : Cons(y, merge(xs, yr));
  };
}
```

The guard `fuel <= 0` is what makes `fuel - 1` acceptable: without it, the checker refuses the
clause (variant 11), because an `Int` has no bottom. The guard's branch never runs: the halves
of a list of length n have lengths ⌈n/2⌉ and ⌊n/2⌋, so the depth is ⌈log₂ n⌉, and `sortInts`
starts the budget at n. That argument is ours, not the checker's: a budget that is too small
returns part of the list unsorted (variant 10). `merge` needs no clause: each call takes one
element off one list, which is structural.

Day 3 met the same restriction when building a balanced search tree, and solved it bottom-up
(pairs of equal-sized trees merged like a binary carry), which is structural and needs no budget.
The same trick sorts too, and we tried it here: equally fast, but twice as long and harder to read.
The textbook merge sort with a budget won.

In the JavaScript, `merge` is a loop (its recursive call sits right under `Cons`), and `msort`
recurses only about log₂ n deep, so 200,000 IDs don't overflow the stack.

| input | lines | before | now |
|---|---|---|---|
| ×1 | 2,033 | 58 ms | 38 ms |
| ×10 | 20,330 | 1,492 ms | 86 ms |
| ×100 | 203,300 | not run (n² predicts about 2.5 min) | 553 ms |

**The price.** The literal check trusted only `occurrences`, a five-line walk. The new one also
trusts `sortInts` (with its budget argument) and `runsOk`, and they matter. Variants 7 to 10 below
break them: each makes a tie for third place pass, and the program certifies a wrong answer. Before
switching, the old and the new check gave the same output on every case, the input and 60 random
lists (31 of them refused, with ties).

## Running it

```
$ fable run day01/part1.fab day01/example
57 x6
43 x5
76 x4
186276
```

The edge cases are in `day01/cases/`, and all of them refuse: a tie for third place (`tie`,
`1 2 3 4`) prints `no certified answer: there is no unique top three` instead of an arbitrary
product; `too-few` and `empty` print `fewer than three different IDs` first; `not-a-number`
prints `the list contains a line that is not an ID`. [`results.md`](results.md) has every case
under `fable run` and both JavaScript builds.

## Try breaking it

The messages below are the real ones from fable 0.48.0.

1. **Fake the proof.** In `answer`, replace the `whenTrue` call with
   `Some(MkTopThree(ids, b, trivial))` (and import `trivial`):
   ```
   type error: cannot unify Truth with IsTrue(isTopThree(ids, b))
   ```
   The checker can't run `isTopThree` on an unknown list, so it can't reduce the goal to `Truth`.
2. **A proof about another list.** Pass `Nil` instead of `ids` to `MkTopThree`:
   ```
   type error: cannot unify IsTrue(isTopThree(ids, b)) with IsTrue(isTopThree(Nil<Int>, b))
   ```
   The proof is about *these* IDs and no others.
3. **Forget to drop the last element.** In `push`, write
   `VCons(h, t) => VCons(x, VCons(h, t))`:
   ```
   type error: cannot unify Vec<Entry>[S(m)] with Vec<Entry>[m]
   ```
   The board would grow by one, and the type catches it at compile time.
4. **Read past the end.** Define `third` with one `tail` too many,
   `head(tail(tail(tail(b))))`:
   ```
   type error: cannot unify Z with S(?k)
   ```
5. **A ranking bug the types can't see.** In `insert`, write `VCons(e, t)` instead of
   `VCons(e, push(h, t))`. The length is still right, so it **compiles**, but the displaced entry
   is lost. On the example the board becomes `57 x6, 76 x4, 45 x2` and the certificate refuses:
   `no certified answer`.
6. **A counting bug.** Make `countIds` count ID 45 nine times per occurrence. It compiles, and
   the board puts 45 first with a count of 18. `counted` sees that 45 occurs only twice:
   `no certified answer`. (Before the specification was moved to the ID list, this printed a
   certified wrong answer, see section 4.)

The first four are caught at compile time by types. The last two are caught at run time by the
certificate. Between them, a wrong answer can't get through silently.

The next four break the *specification*'s sort-and-runs counting (section 5). We ran each on the
cases, the input and 60 random lists, and compared with the literal O(n²) check:

7. **Forget the last run.** `Nil => true` instead of `Nil => ok(cur, len)` in `runsOk`. The
   largest ID is never checked. Three random lists with a tie now print a certified product
   instead of a refusal.
8. **Skip the sort.** `switch ids` instead of `switch sortInts(ids)`. Copies of an ID that aren't
   neighbours become several short runs, so counts come out too low and ties slip through: five
   wrong certified answers.
9. **A merge that drops elements.** `Nil => Nil` instead of `Nil => xs` in `merge`. Lost copies
   mean lower counts: six wrong certified answers.
10. **Too small a budget.** `msort(2, xs)` instead of `msort(length(xs), xs)`. It compiles (the
    clause only asks that the budget go down), sorts two levels deep and stops: three wrong
    certified answers. The budget's size is our argument, not the checker's.

And one the checker refuses:

11. **Drop the guard** `if (fuel <= 0) { return xs; }`:
    ```
    totality error: the `decreasing` measure does not strictly decrease on every recursive call of `msort` — the checker sees no structural (case-tree) descent, and no guard-refined arithmetic descent, in the measured argument(s). An arithmetic descent (`n - 1`) discharges only when a fall-through guard lower-bounds the measure (`if (n <= 0) return ...;`, so the recursive call runs under `n > 0`); …
    ```

Variants 7 to 10 are bugs in trusted code, so the certificate can't catch them: the specification is
what it checks *against*. (A merge that *duplicates* equal elements only raises counts, and
every output stayed the same: harmless here, because higher counts only cause refusals.)

## What is *not* proven

- **That the algorithm succeeds.** Nothing proves that `countIds` and `rank` always pass the check.
  A bug there leads to a refusal, never to a wrong answer. Proving `rank` correct would take order
  lemmas about `Int` comparisons (`a > b` implies …). The checker evaluates `>` only on known
  numbers and has no built-in facts about it on unknowns.
- **The specification is trusted.** `isTopThree` is our reading of the puzzle, written about the ID
  list. It counts the podium by walking the list, and every other ID by sorting and reading off
  runs, so `sortInts` (and the argument that its budget suffices) and `runsOk` are trusted too
  (variants 7 to 10). They were checked against the literal O(n²) count on the cases, the input and
  60 random lists.
- **Parsing is trusted.** The round trip only proves that each accepted line is the canonical text
  of the number we read, not that the file is what the puzzle meant.
- **The compiler is trusted.** The checker verifies the FableScript, not the emitted JavaScript;
  `results.md` compares the builds.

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
- **Composing length changes.** `Vec[k] → Vec[S(k)] → Vec[k]`: insertion as "grow, then drop",
  with the checker tracking the length at each step.

## What changes

Part 1 has "more often" built in twice: in `beats` (the ranking) and in `floor` (the
specification). Part 2 makes the order a **parameter**, so the same code answers both parts. Part
1's decision to build the board from real entries only pays off here: with placeholders of count
0, "least often" would have put the placeholders on the podium.

## Reuse: importing from part 1

`part1.fab` exports what both parts share, and `part2.fab` imports it (Hitchhiker §13):

```fable
import { Entry, MkEntry, Board, parseIds, countIds, first, second, third,
         counted, differentIds, onPodium, everyRun, product, showBoard } from "./part1.fab"
```

`first`, `second` and `third` are still the total readers from part 1. They work on any `Board()`,
no matter how it was built. `occurrences`, `counted`, `differentIds` and `onPodium` are part 1's
specification helpers, and they don't depend on the order.

## The order is a parameter

```fable
function fewer(a : Int, b : Int) -> Bool = a < b   // part 2
function more(a : Int, b : Int) -> Bool  = a > b   // part 1, as a check
```

Everything below takes `better : (Int, Int) -> Bool`. `main` runs the same code with `more` and
prints part 1's answer next to part 2's, as a cross-check.

## `grow`, with the order as a parameter

Part 1's `grow`, with `better` in place of `beats`:

```fable
function grow<k : Nat>(better : (Int, Int) -> Bool, e : Entry, v : Vec<Entry>[k]) -> Vec<Entry>[S(k)] = switch v {
  VNil => VCons(e, VNil);
  VCons(h, t) => better(e.count, h.count) ? VCons(e, v) : VCons(h, grow(better, e, t));
}
```

## `dropLast`, and insertion as "grow, then drop"

```fable
function dropLast<k : Nat>(v : Vec<Entry>[S(k)]) -> Vec<Entry>[k] = switch v {
  VCons(h, t) => switch t {
    VNil => VNil;                              // k = Z: h was the last one
    VCons(h2, t2) => VCons(h, dropLast(t));    // k = S(m): keep h, drop from the rest
  };
}

function insert<k : Nat>(better : (Int, Int) -> Bool, e : Entry, v : Vec<Entry>[k]) -> Vec<Entry>[k] =
  dropLast(grow(better, e, v))
```

`dropLast` accepts only a vector of length `S(k)`. The outer `switch` therefore has no `VNil` arm:
the checker *refutes* it, just as inside `head`. Part 1 needed a special `push` helper to keep the
length fixed. Here `insert` is a one-line composition, and its correctness *as far as length goes*
is plain from the types: `S(k)` after `grow`, `k` after `dropLast`.

(No nested patterns in FableScript, so `dropLast` uses a `switch` inside a `switch`.)

## Seeding, as in part 1

```fable
function rank(better : (Int, Int) -> Bool, es : List<Entry>) -> Option<Board()> = switch es {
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
}
```

Three `grow`s from `VNil` make a `Board()`, exactly as in part 1; from then on, `insert` keeps the
length at three.

## The specification, generic over the order

```fable
function beatsAll(better : (Int, Int) -> Bool, b : Board(), n : Int) -> Bool =
  better(first(b).count, n) && better(second(b).count, n) && better(third(b).count, n)
```

```fable
function isBestThree(better : (Int, Int) -> Bool, ids : List<Int>, b : Board()) -> Bool {
  const strict = !better(first(b).count, first(b).count) && !better(second(b).count, second(b).count)
              && !better(third(b).count, third(b).count);
  return counted(ids, first(b)) && counted(ids, second(b)) && counted(ids, third(b))
      && differentIds(b) && strict && everyRun(ids, (x : Int, n : Int) => onPodium(x, b) || beatsAll(better, b, n));
}
```

This is part 1's check, rephrased: "each podium ID is strictly *better* than every other ID in
the list", rather than "every other count is below the floor". There is one new condition,
`strict`, discussed below.

`counted` matters more here than in part 1. For "least often", a made-up entry with count 0 would
beat every real ID. We tested it: let `countIds` add an entry `MkEntry(99, 0)`. With `counted`, the
answer is `no certified answer`. Without it, the example printed a certified `245025`.

The certified board now names the order, as a second value parameter:

```fable
data BestThree(better : (Int, Int) -> Bool, ids : List<Int>) {
  MkBestThree(board : Board(), erased ok : IsTrue(isBestThree(better, ids, board)))
}
```

`ok`'s type mentions the *function* `better`. A proof that `b` is the top three by `more` is a
different type from a proof that it is the top three by `fewer`, and one can't be passed where the
other is expected (see "Try breaking it" below). `showAnswer` prints part 1's `product` of the
certified board.

## The `strict` condition, and what we can't prove

The certificate relies on `better` being *strict*: false when the counts are equal. Otherwise a
tie for third place passes the run check. We tested this by changing `fewer` to `<=` *without*
`strict`. On the input `1 2 3 4 5 5`, where 1, 2, 3 and 4 all occur once, the program printed
`6`. That is an arbitrary pick among the tied IDs, reported as if it were the answer.

The best fix would be a proof: `erased irrefl : (n : Int) -> IsFalse(better(n, n))`. But the checker
evaluates `<` only on known numbers:

```
type error: cannot unify Truth with IsFalse(fewer(n, n))
```

So instead we *check* strictness at the three podium counts. That is exactly where it matters: a
tie means some other ID has the same count as a podium ID. With the check in place, the `<=`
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

The edge cases in `day01/cases/` refuse here too.

The costs are part 1's (section 5): an O(n) count, an O(u · 3) top-3 buffer, and an O(n log n)
check (part 1's `everyRun`), run twice, once per order. About 42 ms in node, 108 ms for ten times
the input.

## Try breaking it

The messages below are the real ones from fable 0.48.0.

1. **`grow` forgets to grow.** Write `VNil => VNil;`:
   ```
   type error: cannot unify Vec<Entry>[Z] with Vec<Entry>[S(Z)]
   ```
2. **`insert` forgets to drop.** Write `grow(better, e, v)` instead of `dropLast(grow(better, e, v))`:
   ```
   type error: cannot unify Vec<Entry>[S(k)] with Vec<Entry>[k]
   ```
3. **Seed with only two entries.** Drop the `e2` `grow` from `rank`:
   ```
   type error: cannot unify Vec<Entry>[S(S(Z))] with Board() (that is, Vec<Entry>[S(S(S(Z)))], …)
   ```
4. **Check by one order, answer by another.** In `answer`, test `isBestThree(more, ids, b)` but
   build `MkBestThree(better, ids, b, ok)`:
   ```
   type error: cannot unify IsTrue(isBestThree(more, ids, b)) with IsTrue(isBestThree(better, ids, b))
   ```
5. **A non-strict order.** Change `fewer` to `a <= b`. It compiles, but the `strict` check refuses
   every board: `no certified answer`.
6. **A made-up entry.** Let `countIds` add `MkEntry(99, 0)`. It compiles, the board puts 99 first,
   and `counted` refuses: `no certified answer`.

## What is *not* proven

The same as in part 1: nothing proves that counting and ranking pass the check (a bug there gives
a refusal, never a wrong answer), and the specification, parsing and compiler are trusted. Part 2
adds one more limit: strictness of `better` is checked at run time, on the counts involved, not
proven once for all inputs.

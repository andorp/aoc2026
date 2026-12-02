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

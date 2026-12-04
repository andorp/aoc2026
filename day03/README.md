# Day 3: Foggy Forest. A square map by construction, and a certified count

**Puzzle.** The map is a grid of trees (`#`) and ground (`.`). Count the grid-aligned squares
whose four corners are all trees. Nothing else about the square matters: its edges and inside
may hold anything. The full 5 × 5 map below has 16 + 9 + 4 + 1 = 30 of them, and this one has 5
(four small, one large):

```
#.#.#
.....
#.#.#
.....
#.#.#
```

**Plan.**

1. Cells become a two-constructor datatype. The map is square: `n` rows of `n` cells, and the
   type says so.
2. Write down what the count *is* (the specification): two rows `side` apart, two columns `side`
   apart, a tree at each crossing.
3. Count fast with a different method: from pairs of trees in one row, look up the other two
   corners in a hash set.
4. Release the fast count only with a proof that it equals the specification's count.

Today's ideas:

- **A shared index makes a shape.** `Vec<Vec<Cell>[n]>[n]` is `n` rows that all have width `n`,
  so a ragged or oblong map can't be represented. The size lives in a dependent record, because
  we only learn it from the input.
- **Certifying a count.** Day 1 and Day 2 certified answers that came with a small witness (a
  board, a rearranged program). A count doesn't: to show that *nothing was missed*, you have to
  look everywhere again. We discuss what that costs, and why it is still worth it here.

```
fable run day03/part1.fab day03/example   # 5
fable run day03/part1.fab day03/input
node day03/js/part1.opt.js day03/input    # the optimized build
```

`part1.fab` opens with a short reading of the challenge that maps its key sentences to the code.
Each definition carries a `Challenge:` note quoting the sentence that makes it necessary.

---

## 1. Reading the puzzle as a specification

Two words in the puzzle sentence carry the specification: "four trees occur **exactly at the four
corners** of a **grid-aligned** square".

- *Grid-aligned*: the sides are horizontal and vertical. Tilted squares don't count. The 30 for
  the full 5 × 5 map confirms this: tilted squares would make it larger.
- *Exactly at the four corners*: the four corners are trees. Nothing is said about the other
  cells, so the full map counts every square, including overlapping ones.
- A square has a side of at least 1. A single tree is not a square of side 0.

A square is then a top-left corner `(r, c)` and a side `k ≥ 1`, with trees at `(r, c)`,
`(r, c+k)`, `(r+k, c)` and `(r+k, c+k)`, all inside the map. Python checks this reading in
five lines (`for r, for c, for k`): it gives the stated counts for all ten maps in the puzzle, and
**277** for the input.

(The fourth example map in `part1.md` comes with a starred copy next to it, showing where the one
square is. Only the left five columns are the map. As a whole, the block is not a map at all, and
the program refuses it: that is `cases/not-a-map`.)

The puzzle also assumes, without saying so, that the map is a grid of `#` and `.`, and every map
it gives is **square**: the examples are 5 × 5 and 7 × 7, the input 141 × 141. We don't assume
either: we make the types require both, and the parser refuses anything else.

## 2. A map that can only be square

```fable
data Cell { Tree | Ground }
```

```fable
data Forest { MkForest(n : Nat, rows : Vec<Vec<Cell>[n]>[n]) }
```

`Vec<Cell>[n]` (from `fable:vec`, Day 1) is a row of exactly `n` cells, and there are exactly `n`
rows. One index for both, so **every value of type `Forest` is a square**. Code that builds a
ragged or an oblong map doesn't compile (see "Try breaking it"), and code that *reads* a map
never has to ask what a missing cell means, or which of two sizes bounds a coordinate.

Why a record field and not a type parameter, `Forest[n]`? We learn `n` from the file, at run
time, and the rest of the program shouldn't care what it is. `MkForest(n, rows)` packs the size
together with rows of that size: the type of the second field *depends on the value of the
first*. That is a dependent record, the `data` form of a Σ type (Hitchhiker §10, §11).

The size is not `erased`: the fast algorithm (section 5) reads `forest.n` at run time. Note the
type that projection has: `forest.rows : Vec<Vec<Cell>[forest.n]>[forest.n]`, still tied to the
same size. Where a plain list of rows is easier to walk, `toList(forest.rows)` gives one.

### Parsing into the type: `toVec`

The parser reads a line into a `List<Cell>`, and must turn it into a `Vec<Cell>[w]` for the `w`
taken from the first line. `fable:vec`'s `fromList` returns `Vec<A>[lengthNat(xs)]`, a vector
indexed by the list's own length. To use it at `w`, we would need a proof that
`lengthNat(xs)` *is* `w`. Instead we recurse on `w` itself:

```fable
function toVec<A>(w : Nat, xs : List<A>) -> Option<Vec<A>[w]> = switch w {
  Z => switch xs { Nil => Some(VNil); Cons(x, rest) => None; };
  S(k) => switch xs {
    Nil => None;
    Cons(x, rest) => switch toVec(k, rest) { None => None; Some(v) => Some(VCons(x, v)); };
  };
}
```

In the `Z` arm the checker knows `w = Z`, so `VNil : Vec<A>[Z]` has the right type. In the
`S(k)` arm it knows `w = S(k)`, and `VCons(x, v)` with `v : Vec<A>[k]` has type `Vec<A>[S(k)]`.
That is refinement by `switch` (§5, §6) again. There is no length comparison anywhere: the check
*is* the construction. A line that is too short runs out at `Nil` while `w` is still `S(k)`; a
line that is too long still has cells when `w` reaches `Z`. Either way the result is `None`, and
the whole map is refused:

```fable
function rowsAcc(w : Nat, lines : List<String>, acc : List<Vec<Cell>[w]>) -> Option<List<Vec<Cell>[w]>> =
  switch lines {
    Nil => Some(reverse(acc));
    Cons(line, rest) => switch cellsAcc(stringSplit(line, ""), Nil) {
      None => None;
      Some(cells) => switch toVec(w, cells) {
        None => None;
        Some(row) => rowsAcc(w, rest, Cons(row, acc));
      };
    };
  }
```

This is the "parse, don't validate" idea in its dependent form. A validator answers `true` and
forgets; `toVec` answers with a value whose *type* remembers what was checked.

`parseForest` takes `n` from the first line (`lengthNat(stringSplit(first, ""))`) and hands it to
`rowsAcc`. Then the same `toVec` turns the list of rows into a `Vec<…>[n]`: exactly `n` lines, or
`None`. The one function checks both directions of the square. An empty file is the 0 × 0 map,
`MkForest(Z, VNil)`, with zero squares.

```fable
  return switch rowsAcc(n, lines, Nil) {
    None => None;
    Some(rows) => switch toVec(n, rows) { None => None; Some(square) => Some(MkForest(n, square)); };
  };
```

## 3. The specification: rows apart, columns apart

The specification must be *obviously* right, total (it will appear in a type), and fast enough
to run on the real input. The literal `for r, for c, for k` with a cell lookup per corner is
obviously right, but a pure lookup in a list is linear, so that would be around 10⁸ steps. We
keep the same reading and organize the loops around rows instead.

Fix two rows, `top` and `bottom`, `side` rows apart. They are the top and bottom edges of a
square exactly when there are two columns, also `side` apart, where both rows have a tree. So:
pair the rows up column by column, and mark each column whose two cells are trees:

```fable
function bothTrees(top : Cell, bottom : Cell) -> Bool = switch top {
  Tree => switch bottom { Tree => true; Ground => false; };
  Ground => false;
}
```

```fable
function squaresBetween<w : Nat>(top : Vec<Cell>[w], bottom : Vec<Cell>[w], gap : Nat) -> Int {
  const cols = toList(zipWith(bothTrees, top, bottom));
  return count(pairIsTrue, zip(cols, skip(S(gap), cols)));
}
```

`gap` is the number of rows *between* `top` and `bottom`, so the side is `S(gap)`: at least 1.
A caller can't ask for a side of zero, which would count every single tree as a square.

Two different `zip`s, chosen on purpose:

- `zipWith` here is **`fable:vec`'s**. Both rows are `Vec<Cell>[w]`, so it has no "one side ran
  out" case: the library comment calls `zip` the clearest illustration of what the index buys.
  With rows as lists, a short bottom row would silently drop columns.
- `zip(cols, skip(S(gap), cols))` is **`fable:list`'s**, and there we *want* it to stop at the
  shorter list. It pairs column `c` with column `c + S(gap)` for every `c` where that column is
  still inside the map. That is exactly the bound on the right-hand corner. `count` (from
  `fable:list`) counts the pairs where both columns are marked.

The two helpers are part of the specification too, so here they are. `skip` is our own `drop`
by a `Nat` (`fable:list`'s `drop` takes an `Int`, and a negative count means nothing here):

```fable
function skip<A>(n : Nat, xs : List<A>) -> List<A> = switch n {
  Z => xs;
  S(m) => switch xs { Nil => Nil; Cons(x, rest) => skip(m, rest); };
}
```

```fable
function pairIsTrue(p : Pair<Bool, Bool>) -> Bool = p.fst && p.snd
```

Then every row below `top` is a possible bottom edge:

```fable
function squaresBelow<w : Nat>(top : Vec<Cell>[w], below : List<Vec<Cell>[w]>, gap : Nat, acc : Int) -> Int =
  switch below {
    Nil => acc;
    Cons(bottom, rest) => squaresBelow(top, rest, S(gap), acc + squaresBetween(top, bottom, gap));
  }
```

The row right below `top` has no rows in between: `gap = Z`, side `S(Z)`, one.

```fable
function squaresFrom<w : Nat>(rows : List<Vec<Cell>[w]>, acc : Int) -> Int = switch rows {
  Nil => acc;
  Cons(top, below) => squaresFrom(below, squaresBelow(top, below, Z, acc));
}
```

```fable
function squares(forest : Forest) -> Int = switch forest {
  MkForest(n, rows) => squaresFrom(toList(rows), 0);
}
```

Every square has exactly one top row, one bottom row and one left column, so it is counted once.
All of this is structural recursion on lists and `Nat`s, so it is total, and `squares` may appear
in a type (§24). Each function is a single `switch` with its recursive call in tail position, so
the JavaScript has loops, not recursion (§25).

**Cost.** For 141 rows there are 141 · 140 / 2 = 9,870 pairs of rows, and 141 columns each:
about **1.4 million** column checks. Under `fable run` the whole program takes about 1.7 s, most
of it start-up. The JS bundles take about 80 ms.

## 4. Why a count needs a recount

Days 1 and 2 checked an answer against a *witness*: three podium places, a rearranged program.
Checking a witness is usually much cheaper than finding it. What would a witness for "there are
277 squares" be?

- **The list of squares.** Checking that each listed square has four trees in its corners is cheap
  (four lookups each), and a strictly sorted list has no duplicates. That proves *at least* 277.
- **Nothing missed.** Showing that no other square exists means looking at every possible square
  again, which is the specification's whole cost.

So a count's certificate is a recount. Soundness ("every counted square is real") is cheap;
completeness ("every real square is counted") is not, unless it is *proven* for the algorithm
once and for all. That proof is about a hash-set traversal with `Int` arithmetic, which is far
from what the checker can reduce (Day 1, "facts about `<` on unknown `Int`s"). Instead we pay the
recount at run time, as Day 1 paid its 4 million steps. Doing so is only worth it if the two
counts **can't share a mistake**. That is why the algorithm below is written differently in
every respect.

## 5. The algorithm: from pairs of trees

A square's top edge is two trees in one row, at columns `c1 < c2`. That fixes the side,
`c2 - c1`, and so the row of the bottom edge. Only two cells are left to look up:

```fable
effect function fastCount(forest : Forest) -{IO}-> Int {
  const size = natToInt(forest.n);
  const trees = hashSetNew()!;
  let byRow : List<List<Int>> = Nil;
  let r = 0;
  for (row of toList(forest.rows)) {
    const cols = treeColumns(row);
    for (c of cols) { hashSetAdd(trees, r * size + c)!; }
    byRow = Cons(cols, byRow);
    r = r + 1;
  }
```

```fable
  let n = 0;
  r = 0;
  for (cols of reverse(byRow)) {
    let rest = cols;
    while (true) {
      switch rest {
        Nil => break;
        Cons(c1, more) => {
          for (c2 of more) {
            const bottom = r + (c2 - c1);
            const left = hashSetHas(trees, bottom * size + c1)!;
            const right = hashSetHas(trees, bottom * size + c2)!;
            if (left && right) { n = n + 1; }
          }
          rest = more;
        }
      }
    }
    r = r + 1;
  }
  return n;
}
```

On the real input that is 6,511 pairs of trees and 13,022 hash lookups. It shares nothing with
the specification: it walks trees instead of rows, uses `Int` positions, and a `HashSet` from
`fable:hashset` (every operation is `-{IO}->`, so each call takes `!`). A bottom row below the map
needs no bounds check: its keys are simply not in the set.

FableScript details in this function:

- `for (x of xs)` walks a `List` (§25), and a statement `switch` *inside a loop* may let its arms
  fall through (`Ground => { }` in `treeColumns`). Outside a loop it would be refused (see the
  gotchas in `CLAUDE.md`).
- The pairs `c1 < c2` are "each element, then every element after it": the `while (true)` walks
  the tails of `cols`, and `break` leaves it at `Nil`.
- Each `hashSetHas(…)!` is bound to a `const` before the `if`, so the condition is a plain `Bool`.

**What it costs**, for an R × W map with T trees:

- *Naive:* try every square: every top-left corner and every side, O(R · W · min(R, W)), about
  924,000 candidates here, each with four lookups.
- *The specification:* every pair of rows, zipped column by column: O(R² · W), about 1.4 million
  column checks. Written for clarity, and still fine at this size.
- *The algorithm:* fix the **anchor**. Two trees in one row determine the whole square, so we
  enumerate pairs of trees in a row, O(Σ kᵣ²) for kᵣ trees in row r, and do two O(1) hash lookups
  for each. On a sparse map (here 1,290 trees in 19,881 cells) that is 6,511 pairs, two orders of
  magnitude fewer than the specification's work. On a full map it is O(R · W²), no better than
  the specification, but such a map has a square at nearly every pair anyway.

The whole program, check included, takes about 80 ms in node. Tiling the input 2 × 2 (282 × 282)
takes 0.37 s and 3 × 3 takes 1.9 s: both the specification and the algorithm grow with the cube
of the side here, and the specification is the larger term. If a part 2 had made the map much
bigger, the check would have been the first thing to rewrite.

This function is **not trusted**, and it isn't proven: the next section checks its result.

## 6. The certified answer: a count that carries its proof

```fable
data AlignedCount(forest : Forest) { MkAlignedCount(n : Int, erased ok : IsTrue(n === squares(forest))) }
```

```fable
function answer(forest : Forest, n : Int) -> Option<AlignedCount(forest)> =
  whenTrue(n === squares(forest), (ok) => Some(MkAlignedCount(forest, n, ok)), None)
```

The check is Day 1's (Day 1, section 4): `whenTrue` runs the comparison, and only when it
succeeds does it hand over a proof `ok : IsTrue(n === squares(forest))`. What is new is *where
the proof goes*. An `AlignedCount(forest)` is a number **for this map**, packed with the proof
that it is the specification's count for this map. `forest` is a parameter of the type
(`data AlignedCount(forest : Forest)`, a value parameter, §6), and the proof is an `erased`
field (§23).

So the type of `answer` says what it returns, not only what it checks. To put a number into an
`AlignedCount(forest)`, you need the proof for *that* number: `MkAlignedCount(forest, n + 1, ok)`
is a type error (variant 6 below).

Our first version used the form Days 1 and 2 had at the time, a gate function:

```
function certified(forest : Forest, n : Int, erased ok : IsTrue(n === squares(forest))) -> Int = n
```

It demands the proof, but its result is a plain `Int`, and nothing ties that `Int` to the proof.
A body of `n + 1` compiles. We found this while breaking part 2, where the program then printed a
"certified" 1104 instead of 1103. Days 1 and 2 have since moved to the proof-carrying form too.
There the proof is about a board and a route, not about the printed number, so what they certify
is the board (`TopThree`) or the route (`Rearranged`), and a specification function (`product`,
part 1's `travel`) turns it into the answer. Here the answer *is* the checked number, so the type
carries the number itself all the way out.

The constructor takes its data parameter explicitly, `MkAlignedCount(forest, n, ok)` (§6), and
`count.n` projects the number (`main` prints `showInt(count.n)`). In the generated JavaScript,
both the parameter and the proof are gone:

```js
const MkAlignedCount = (n) => ({ tag: "MkAlignedCount", n });

function answer(forest, n) {
  return whenTrue(n === squares(forest), (ok) => Some(MkAlignedCount(n)), None);
}
```

`squaresBelow` and `squaresFrom` became `while (true)` loops, and `forest.n` stays in the
record because `fastCount` reads it.

## Running it

```
$ fable run day03/part1.fab day03/example
5
$ fable run day03/part1.fab day03/input
277
```

All ten maps from the puzzle are in `cases/` (`one-corners` … `thirty-full`) and give the
puzzle's counts. `ragged`, `not-a-map`, `not-square-wide` (2 × 7) and `not-square-tall` (4 × 2)
print `the map is not a square of '#' and '.'`. `empty` and `one-tree` give 0. `results.md` has every case under `fable run` and both JavaScript builds: they agree.

## Try breaking it

The messages are the real ones from fable 0.48.0. Variants 1 to 4 are bugs that the types can't
see. The certificate turns each of them into a refusal:

1. **Count a tree with itself.** In `fastCount`, `for (c2 of cols)` instead of `more`: every
   tree pairs with itself (side 0) and with the trees to its left (negative sides). Example and
   input: `no certified answer`.
2. **Off by one in the specification.** `skip(gap, cols)` instead of `skip(S(gap), cols)` in
   `squaresBetween`: rows one apart are paired with columns zero apart. The `gap` parameter keeps
   callers from asking for side zero, but it can't stop the body itself from getting the side
   wrong. `no certified answer`. The specification is
   caught only because the algorithm is independent of it. Had both used one shared helper, they
   would agree on the wrong number.
3. **Forget the left edge.** `if (left && right && c1 > 0)`. `no certified answer`.
4. **A key that collides.** Replace `* size +` by `* 100 +` in all three places. The puzzle's maps
   are at most 7 wide, so all of them still give the right count. The 141-wide input doesn't:
   a cell in column 120 gets the same key as column 20 of the next row. The buggy count is **293**
   (computed outside FableScript), and the program prints `no certified answer`. This is the
   kind of bug a certificate exists for: every example passes, and only the real input shows it.

Variants 5 and 6 don't compile:

5. **A ragged map, and an oblong one.** A 2 × 2 map whose first row has 1 cell:
   ```
   type error: cannot unify Vec<Cell>[Z] with Vec<Cell>[S(Z)]
   const bad : Forest = MkForest(S(S(Z)), VCons(VCons(Tree, VNil), VCons(VCons(Tree, VCons(Ground, VNil)), VNil)));
                                                            ^^^^
   ```
   The checker unfolds `Vec<Cell>[S(S(Z))]` through the one `VCons` and finds that the tail
   must be `Vec<Cell>[S(Z)]`, not `VNil : Vec<Cell>[Z]`. Two rows of width 1:
   ```
   type error: cannot unify Vec<Vec<Cell>[S(Z)]>[S(Z)] with Vec<Vec<Cell>[S(Z)]>[Z]
   const bad : Forest = MkForest(S(Z), VCons(VCons(Tree, VNil), VCons(VCons(Tree, VNil), VNil)));
                                                                ^^^^^
   ```
   The second row is one too many: after one row, the rest must be a vector of length `Z`.
6. **Put another number in the count.** `MkAlignedCount(forest, n + 1, ok)`:
   ```
   type error: cannot unify IsTrue(n===squares(forest)) with IsTrue(n+1===squares(forest))
   ```
   And faking it with `trivial`, as on Day 1:
   ```
   type error: cannot unify Truth with IsTrue(n===squares(forest))
   ```
   `squares(forest)` is stuck on an unknown map, so the checker can't decide the comparison.

## What is *not* proven

- **The specification is trusted.** `squares` is our reading of "four trees at the four corners
  of a grid-aligned square". It agrees with a five-line Python reading and with all ten maps in
  the puzzle, but nothing proves it. A mistake shared by the specification and the algorithm
  would be certified. Variant 2 is caught only because the two are written differently.
- **The algorithm is not proven, only checked.** `fastCount` may be wrong on some map; then that
  map gets no answer. The certificate never gives a wrong number, but it doesn't promise an
  answer either.
- **Parsing is trusted, within its types.** The types guarantee a square of trees and ground.
  They don't guarantee that `#` became `Tree` and not `Ground`. Only the examples check that.
- **The compiler is trusted.** The checker verifies the FableScript, not the JavaScript produced
  from it. Here, all three ways of running agree on every case.

---

# Part 2: squares at any rotation

**Puzzle.** The trees need not be planted grid-aligned, so a square may be rotated. Count the
squares with trees at all four corners, at any rotation. A full 7 × 7 map has 196, the puzzle
says. Our `day03/example`, part 1's 5 × 5 lattice, now has 6 by our reference count: part 1's
five, plus the diamond through the middle of each edge.

```
fable run day03/part2.fab day03/example   # 6 (part 1, grid-aligned only: 5)
fable run day03/part2.fab day03/input
```

**What carries over, and what breaks.** The map, its parser and its guarantee (a square of `#`
and `.`) carry over unchanged: `part2.fab` imports them from `part1.fab`. Part 1's specification
does not. It was built entirely on grid alignment: "two rows `side` apart, two columns `side`
apart". A rotated square has its corners in up to four different rows, so there is no pair of rows
to start from. Part 2 gets a new specification and a new algorithm.

We could have made the orientation a parameter of the new specification (a predicate on the side
vector: "grid-aligned only" or "any") and derived part 1's count from it, as Day 1 did with its
order. We didn't, on purpose. Part 1 already has a specification written from a different
reading (rows and columns, not sides and turns). Certifying the grid-aligned subcount with
*that* one checks the algorithm against two independent readings, where a parameter would check
it twice against the same one.

Today's ideas:

- **Count every representation, then divide by the multiplicity, in the proof.** The
  specification counts every *side* of every square, which finds each square exactly four times.
  The algorithm picks one canonical side per square. The certificate states the relation between
  the two, `4 * n === sides(forest)`, without dividing anything.
- **`Int` where negative is meaningful.** The corner of a rotated square can lie off the map,
  above it or to its left. Here a negative coordinate is a real point that the specification must
  talk about (and reject), so a point is a pair of `Int`s, not `Nat`s.
- **A count that carries its proof**, `SquareCount(forest)`, as in part 1 (section 6). Breaking
  this part is how we found that a gate function wasn't enough.

## 7. A side and a quarter turn

```fable
data Pos { MkPos(r : Int, c : Int) } has <Eq>
```

A square at any rotation is one *side*, from a tree `p` to a tree `q`, and the same side turned a
quarter turn. With the side vector `(dr, dc) = q - p`, a quarter turn to the left is
`(-dc, dr)`. So the two other corners, on the left of the side, are `q + (-dc, dr)` and
`p + (-dc, dr)`:

```fable
function leftOf(base : Pos, p : Pos, q : Pos) -> Pos = MkPos(base.r - (q.c - p.c), base.c + (q.r - p.r))
```

For `p = (0, 0)` and `q = (0, 1)`, a side pointing right, `leftOf` gives `(-1, 1)` and `(-1, 0)`:
the square above it, which is on the left when you face right. That square is off the map. In
part 1 every corner we asked about lay inside the map; here negative and too-large coordinates are
ordinary values, which is why `Pos` holds `Int`s and not `Nat`s.

`data Pos … has <Eq>` derives `eq` on points (§16), comparing both `Int` fields.

## 8. The specification: every side of every square

```fable
function squareOnLeft(trees : PosSet, p : Pos, q : Pos) -> Bool =
  !eq(p, q) && member(trees, leftOf(q, p, q)) && member(trees, leftOf(p, p, q))
```

The side from tree `p` to tree `q` has a square of trees on its left: both turned corners are in
the set of trees (`PosSet`, below). A corner off the map is simply not in the set, so there are no
bounds to compute and none to get wrong. `p` and `q` must differ: from `p` to `p` the vector is
zero, both "turned" corners are `p` again, and every tree would count as a square of side 0. The
specification then looks at every *ordered* pair of trees:

```fable
function sidesFrom(set : PosSet, p : Pos, qs : List<Pos>, acc : Int) -> Int = switch qs {
  Nil => acc;
  Cons(q, rest) => sidesFrom(set, p, rest, squareOnLeft(set, p, q) ? acc + 1 : acc);
}
```

```fable
function sidesAcc(set : PosSet, ps : List<Pos>, all : List<Pos>, acc : Int) -> Int = switch ps {
  Nil => acc;
  Cons(p, rest) => sidesAcc(set, rest, all, sidesFrom(set, p, all, acc));
}
```

```fable
function sides(forest : Forest) -> Int {
  const ts = trees(forest);
  return sidesAcc(posSet(ts), ts, ts, 0);
}
```

(`trees` lists the tree positions in reading order, row by row, by structural recursion over the
rows and cells.) The set is built **here, from the map**. The algorithm has a set of trees too,
but handing that one in would let the specification trust the algorithm's work: Day 1's first
certificate made that mistake with a count table.

**Why each square is counted exactly four times.** Walk around a square keeping its inside on
your left. You walk its four sides, each from one corner to the next, and each of those ordered
pairs `(p, q)` passes `squareOnLeft`. Any other ordered pair of its corners either is a diagonal
or walks a side the other way, with the inside on the *right*. So the square contributes exactly
four. This holds for every rotation, which is why the specification needs no notion of "the"
side of a square, no quadrant and no tie-breaking. That makes it hard to get wrong.

So the claim to check is `4 * n === sides(forest)`, not `n === sides(forest) / 4`. `/` on `Int`
truncates (§3), and a count that isn't a multiple of 4 would quietly round down. As a
multiplication, the claim is exact.

### The cost of the check, and a pure search tree

A certificate runs on every input, so it has a time budget like the algorithm. What does it cost?

- **The pairs.** 1,290 trees give 1,664,100 ordered pairs. Could a cleverer check avoid them? Not
  for a *count*. A list of the squares found would be a cheap witness that they exist, but only a
  recount shows that none is missing. So O(T²) pairs is the floor, and the algorithm pays it too.
  The constant per pair is what we can choose.
- **The lookups, first version.** "Is there a tree at `p`?" walked down `r` rows of the map and
  along `c` cells: up to 141 + 141 steps, for up to two lookups per pair. That took **1.5 s** in
  node and 3.7 s under `fable run`, nearly all of it the specification. The library has no pure
  structure with fast lookup: `Array` and `HashSet` are `-{IO}->`, and a type can't call them.
- **The lookups, now.** A balanced binary search tree of the tree positions answers in about
  log₂ 1290 ≈ 11 comparisons. The whole program now takes **0.3 s**, 5 times faster, and the
  specification is still pure and total.
- **Scaling.** Algorithm and check are both O(T²) in the number of trees. Tiling the input
  2 × 2 gives 4 times the trees and takes 4.0 s, 13 times longer, close to the 16 that T² predicts.
  A much bigger map would need a better idea for *both*, not just the check.

```fable
data PosSet { Empty | Split(below : PosSet, at : Pos, above : PosSet) }
```

```fable
function member(s : PosSet, p : Pos) -> Bool = switch s {
  Empty => false;
  Split(below, at, above) => eq(p, at) ? true : before(p, at) ? member(below, p) : member(above, p);
}
```

`before` is reading order, row first: `a.r < b.r || (a.r === b.r && a.c < b.c)`. It compares
whole points, so unlike the algorithm's `r * size + c` there is no key to collide.

Building a balanced tree usually means "take the middle element, recurse on both halves". But
`sides` appears in a type, so it must be **total** (§24). A half of a list, found by counting,
isn't a sub-term, so the size-change checker can't see the descent, and a `decreasing` clause
doesn't accept halving a length either (`n / 2` is refused; Day 1's merge sort works around that
with a budget that drops by one per level). A structural construction from a *sorted* list
exists, needs no budget, and works like counting in binary:

```fable
data Pending { MkPending(height : Int, set : PosSet, next : Pos) }
```

```fable
function carry(e : Pending, stack : List<Pending>) -> List<Pending> = switch stack {
  Nil => Cons(e, Nil);
  Cons(top, rest) => top.height === e.height
    ? carry(MkPending(e.height + 1, Split(top.set, top.next, e.set), e.next), rest)
    : Cons(e, stack);
}
```

The stack holds perfect trees of decreasing height, each followed by one more position, `next`,
which is above everything in its tree and below everything after it. A new position arrives as an
empty tree followed by itself. Whenever the two top trees have the same height, they become one
tree, one level higher, with the lower tree's `next` at the root, exactly like a carry in binary
addition. Each recursive call is on `rest` (or, in `stackUp`, on the rest of the list), so the
checker sees the descent. At the end, `foldStack` joins the at most log₂ T leftover trees from
the top: the depth stays within 2 log₂ T, about 22 here. It is O(T) to build.

**Making the set exact without proving it.** `member` says "yes" only when it meets `p` itself,
and the set holds exactly the positions from `trees`. So even a set built in the *wrong* order
can't invent a tree; it can only miss one, when the search turns the wrong way. That half is
true by construction. The other half, "it finds every tree", would need a proof about `carry`
and sorted lists. Instead we **check it, for this map**, in O(T log T):

```fable
function findsEveryTree(forest : Forest) -> Bool {
  const ts = trees(forest);
  const set = posSet(ts);
  return all((p : Pos) => member(set, p), ts);
}
```

If every tree is found and nothing else ever is, then `member(set, p)` is exactly "there is a
tree at `p`" for every `p` we could ask about. The check goes into the certified condition
(section 10), so the search tree joins the things that are checked, not trusted. It's the same move
as Day 1 part 2's `strict`: a fact we can't prove in general, checked on the data where it matters.

(`all` from `fable:list` is used here although `fastCount` has a variable `all`, and `sidesAcc` a
parameter `all`. That is fine: a local name hides the imported one only in its own scope.)

FableScript detail: `lower` is a reserved builtin name. `Split(lower, at, higher) => …` fails with
`` type error: `lower` is a reserved builtin name and cannot be redefined ``, hence `below` and
`above`.

## 9. The algorithm: one canonical side

```fable
effect function treeAt(set : HashSet<Int>, size : Int, r : Int, c : Int) -{IO}-> Bool {
  if (r < 0 || r >= size || c < 0 || c >= size) { return false; }
  return hashSetHas(set, r * size + c)!;
}
```

The four sides of a square are one vector turned 0, 1, 2 and 3 quarter turns, and exactly one of
those points right and not up (`dc > 0`, `dr >= 0`). `fastCount` counts only that side, so each
square once, and turns *right*, `(dr, dc) -> (dc, -dr)`, to find the other corners:

```fable
  for (p of ts) {
    for (q of ts) {
      const dr = q.r - p.r;
      const dc = q.c - p.c;
      if (dc > 0 && dr >= 0) {
        const nearQ = treeAt(set, size, q.r + dc, q.c - dr)!;
        const nearP = treeAt(set, size, p.r + dc, p.c - dr)!;
        if (nearQ && nearP) {
          all = all + 1;
          if (dr === 0) { aligned = aligned + 1; }
        }
      }
    }
  }
```

It shares no logic with the specification, only the `Pos` type. It uses a canonical side
instead of all four, turns right instead of left, and looks corners up in a hash set under the key
`r * size + c` instead of a search tree ordered by `(r, c)`. (Turning
right is a choice, not a necessity: variant 5 shows that turning left works too.)

The bounds check in `treeAt` is not optional this time. In part 1 every looked-up column lay
between two trees of the same row, so it was always inside the map. Here a turned corner can lie
off the map, and the key `r * size + c` is unique only for `0 <= c < size`: on a 3 × 3 map the
point `(3, -1)` has key `8`, which is the cell `(2, 2)`. See variant 6. The square map gives one
size for both bounds; with an oblong map there were two, `height` and `width`, to keep apart.

`fastCount` also counts the grid-aligned squares (`dr === 0`), which gives a free cross-check
with part 1.

## 10. Two certified answers

```fable
function isSquareCount(forest : Forest, n : Int) -> Bool = findsEveryTree(forest) && 4 * n === sides(forest)
```

```fable
data SquareCount(forest : Forest) { MkSquareCount(n : Int, erased ok : IsTrue(isSquareCount(forest, n))) }
```

```fable
function answer(forest : Forest, n : Int) -> Option<SquareCount(forest)> =
  whenTrue(isSquareCount(forest, n), (ok) => Some(MkSquareCount(forest, n, ok)), None)
```

This is part 1's pattern (section 6), with this part's specification: four sides per square, and
a lookup that is exact for this map. The grid-aligned count goes
to **part 1's** `answer`, imported under another name, so it is certified by part 1's row-pair
specification:

```fable
import { Cell, Tree, Ground, Forest, MkForest, AlignedCount, parseForest, answer as alignedAnswer } from "./part1.fab"
```

```fable
function report(forest : Forest, counts : Counts) -> String =
  strcat(shown(forest, answer(forest, counts.all)),
    strcat(" (part 1, grid-aligned only: ", strcat(shownAligned(forest, alignedAnswer(forest, counts.aligned)), ")")))
```

So one run checks the algorithm against two specifications that were written independently, for
different puzzles. A bug that loses grid-aligned squares fails both (variant 3).

In the JavaScript, `MkSquareCount = (n) => ({ tag: "MkSquareCount", n })`: the map parameter and
the proof are gone, as in part 1. The specification's walks (`sidesFrom`, `sidesAcc`,
`stackUp`, `foldStack`, `member`) are all `while (true)` loops. `carry` is too.

A FableScript detail from writing this: an *expression* `switch` arm can't be a block.
`MkForest(n, rows) => { const ts = …; return …; }` is refused with
``parse error: expected `|` between tags, or `}` to close the variant type``. The parser reads the
`{` as the start of a variant type, unlike a block lambda, where a statement keyword after `{`
opens a block. Move the block into a helper function (that is why `sides` is one), or use a
statement `switch`.

## Running part 2

```
$ fable run day03/part2.fab day03/example
6 (part 1, grid-aligned only: 5)
$ fable run day03/part2.fab day03/input
1103 (part 1, grid-aligned only: 277)
```

The answer matches two Python readings: one counting canonical sides, one counting all ordered
pairs and dividing by 4. Part 2's eight maps from the puzzle are in `cases/` (`rotated-…`, plus
`one-corners` and `one-in-a-thicket`, which are part 1 maps reused). They give the puzzle's counts:
1, 1, 1, 1, 6, 6, 5 and 196. Part 1's maps give their rotated counts too (`thirty-full`: 50 =
30 + 20 tilted). `rotated-wraps-around` is a 3 × 3 map with four trees and no square, for
variant 6.
Every case agrees across `fable run` and both JavaScript builds (`results.md`).

## Try breaking part 2

Real outputs and messages, fable 0.48.0. Variants 1 to 4, 6 and 10 are bugs the types can't see:

1. **The specification forgets `p ≠ q`.** Drop `!eq(p, q) &&`: every tree is a side of a square
   of size 0, and the count grows by 1,290. Example, `rotated-full-7x7` and input:
   `no certified answer`.
2. **The specification turns right for one corner.** Replace `leftOf(p, p, q)` by
   `MkPos(p.r + (q.c - p.c), p.c - (q.r - p.r))`. That shape is a parallelogram, not a square.
   `no certified answer`.
3. **The canonical side misses the grid-aligned squares.** `dr > 0` instead of `dr >= 0`:
   ```
   no certified answer (part 1, grid-aligned only: no certified answer)
   ```
   Both certificates refuse. Part 1's specification knows nothing about part 2, and still catches
   it. (`rotated-six-tilted`, which has no grid-aligned square, still prints a certified 6. That
   is right: on that map the bug changes nothing.)
4. **Two canonical sides.** `dc >= 0` instead of `dc > 0` lets the side pointing straight down
   count too, so every grid-aligned square is counted twice. Worse, it lets `p = q` through
   (`dr = dc = 0`), and then both "corners" are `p` itself: every tree counts as a square, in
   `all` and in `aligned`. Refused everywhere, by both certificates, even on
   `rotated-six-tilted`, which has no grid-aligned square at all.
5. **Turn the wrong way in the algorithm.** `q.r - dc, q.c + dr` (left) instead of
   `q.r + dc, q.c - dr` (right), in both lookups. This one is *not* a bug: every case, and the
   input, still give certified counts, 1103 included. Every square also has exactly one side in
   the canonical quadrant *when walked with its inside on the right*, so turning left from the
   canonical side finds each square once too, from its other side. The certificate doesn't mind
   how the algorithm gets there (compare Day 2's "forget to move").

Variant 6 is the instructive one:

6. **Drop the bounds check in `treeAt`.** Every example map from the puzzle still gives the
   right count, including the example. The 7 × 7 map, the input and `rotated-wraps-around` give
   `no certified answer`. On that 3 × 3 map,
   ```
   ##.
   ...
   .##
   ```
   the side from `(0, 0)` to `(2, 1)` turns to `(1, -2)` and `(3, -1)`, whose keys 1 and 8 are
   the trees `(0, 1)` and `(2, 2)`. The unchecked algorithm counts a square that isn't there. This is part 1's key
   collision again, from a different direction: the map is small, the key is "right", and only
   the off-map corner is new.

These don't compile:

7. **Tamper with the count.** `MkSquareCount(forest, n + 1, ok)`:
   ```
   type error: cannot unify IsTrue(isSquareCount(forest, n)) with IsTrue(isSquareCount(forest, n+1))
   ```
   With the earlier gate function, `certified(…) -> Int = n + 1` compiled, and the input printed
   a "certified" **1104**. This experiment is what moved the proof into the result's type, in
   both parts (section 6).
8. **Check something else.** `whenTrue(4 * n === sides(forest), …)`, the condition without the
   exactness check:
   ```
   type error: cannot unify IsTrue(4*n===sides(forest)) with IsTrue(isSquareCount(forest, n))
   ```
   The proof must be for the condition the type names, not a similar one.
9. **Fake it.** `MkSquareCount(forest, n, trivial)` (with `trivial` imported):
   ```
   type error: cannot unify Truth with IsTrue(isSquareCount(forest, n))
   ```

And two in the specification's search tree:

10. **Order the set by column.** `before` compares `c` first, while `trees` still lists the
    positions in reading order. It compiles, and the tree is no longer a search tree for its own
    order: `member` turns the wrong way and misses trees. The example, the 7 × 7 map,
    `rotated-six-tilted` and the input give `no certified answer`. On `rotated-wraps-around`,
    four trees, the misordered tree still happens to find all of them, and the certified 0 is
    right.
11. **Drop the exactness check** (`isSquareCount` without `findsEveryTree`). Harmless with a
    correct set: every case and the input give the same certified answers. Combined with
    variant 10, the example, the 7 × 7 map and the input are *still* refused, because a broken
    set only makes the
    specification count fewer squares than the (correct) algorithm. What `findsEveryTree`
    buys is not a caught bug here, but one less thing to trust: a broken set and an algorithm
    that undercounts in the same way can no longer agree.

## What is *not* proven in part 2

- **The specification is trusted**, including the argument that each square has exactly four
  sides with its inside on the left. The argument is short, and two Python readings, the puzzle's
  maps and part 1's independent count of the grid-aligned squares all agree with it. But it is an
  argument, not a proof the checker has seen.
- **The search tree is checked, not proven.** Nothing proves that `posSet` builds a search tree.
  But `member` can't invent a tree (by construction), and `findsEveryTree` checks that it finds
  each one, on this map, as part of the certified condition. So the lookup is exact for every
  map that gets an answer. Before switching, the old walking lookup and the tree also gave the
  same `sides` on every case, the example, the input and 40 random maps.
- **The algorithm is checked, not proven**, as in part 1: a bug gives a refusal.
- **What happens after `.n` is trusted.** The type follows the number up to `count.n`. Printing
  `showInt(count.n + 1)` compiles and prints 1104. The trusted code shrinks to one line of
  printing, but it isn't empty.
- **Parsing and the compiler** are trusted as in part 1, and all three ways of running agree.

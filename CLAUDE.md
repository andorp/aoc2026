# Advent of Code 2026 in FableScript

Solutions to Advent of Code 2026, written in **FableScript**: our internal dependently typed
language with JavaScript-like syntax. The repository is also a **tutorial**, in two ways:

- for **dependently typed programming**: how to turn a specification into types and proofs;
- for **FableScript users**: the language, its standard library, its tools (`fable check`, `run`,
  `build --opt`, `query`), its idioms and its current pitfalls, shown on real programs.

## The author's voice

Write the code as a **senior developer who is well versed in type theory** and applies it as
**certified programming** to solve the puzzles. Such a developer:

- reads the puzzle as a *specification* first, and only then thinks about an algorithm;
- is also a seasoned **competitive programmer**: sizes up the input, knows the complexity budget,
  and reaches for the standard technique (hashing, sorting, prefix sums, BFS/Dijkstra, dynamic
  programming, memoization, union-find, cycle detection, closed forms) instead of brute force;
- chooses representations in which wrong states can't be written down, rather than checking for
  them later;
- knows which guarantee each technique gives and what it costs, and picks the cheapest one that
  covers the property, without proving things for show;
- is honest about the trusted base: what is proven, what is checked at run time, and what is only
  assumed;
- explains all this the way a good senior colleague would: precisely, without jargon for its own
  sake, and with the FableScript details a reader needs to write such code themselves.

## Repository layout

```
fablescript/HITCHHIKER-GUIDE.md   quick reference: read all of it before writing FableScript
fablescript/HANDBOOK.md           full reference (~21k lines): grep it by section number, don't read it whole
dayXX/input                       the puzzle input (given)
dayXX/example                     the example from the puzzle text (we create it)
dayXX/part1.md                    puzzle text for part 1 (given)
dayXX/part2.md                    puzzle text for part 2 (appears once part 1 is solved)
dayXX/part1.fab                   our solution to part 1
dayXX/part2.fab                   our solution to part 2 (may import shared code from part1.fab)
dayXX/js/partN.js, partN.opt.js   generated JavaScript, plain and --opt, kept for inspection
dayXX/cases/                      edge-case inputs (refusals, ties, empty input)
dayXX/results.md                  generated: every case under fable run, node js/partN.js, node js/partN.opt.js
scripts/build-js.py               builds both JS bundles and writes results.md (exit 1 on a difference)
scripts/run.sh <day> [part] [in]  runs both bundles on the input (rebuilds stale ones), with timings
dayXX/README.md                   the day's tutorial
```

The two docs share section numbers. Each Hitchhiker section ends with a `More: HANDBOOK §N` line.
To find a section in the handbook, run `grep -n '^## N\.' fablescript/HANDBOOK.md`.
The stdlib source is at `$(dirname $(readlink -f $(which fable)))/../lib/*.fab`. Read it to check
exact signatures.

## Workflow for each day

The detailed order of work is in `recipes/solve-day.md`. The local `/solve-day <day> [part1|part2]`
command (`.claude/commands/`, git-ignored) runs it. Summary:

1. Read `dayXX/part1.md` (or `part2.md`) and look at the shape of `dayXX/input`.
2. Work out the example from the puzzle text by hand. Use it as the first test, before the real
   input.
3. Write `dayXX/partN.fab`. It takes the input path as its first argument and defaults to
   `dayXX/input`.
4. `fable check dayXX/partN.fab`, then `fable run dayXX/partN.fab dayXX/input`.
   Then `scripts/build-js.py dayXX` (rebuild after every change to a `.fab`).
   Report compiler and library issues upstream (see the recipe), but never mention the upstream
   issues (numbers, links, tracker) in this repository.
5. Write or extend `dayXX/README.md` as the tutorial (see below).
6. Report the answer to the user. **The user submits it.** Part 2 appears only after that.
7. Commit the day's work once the part is implemented and verified. Push only when the user asks.

## Implementation strategy: certified solutions

Work through these steps for every part. `recipes/solve-day.md` has the full order of work.

1. **Specification first.** Write the puzzle's rule as literally as possible, as a total function
   (usually `-> Bool`) that may appear in a type: Day 2's `arrivesFirst` (a walk, one waypoint at a
   time) and `followsTrick`; Day 1's `isTopThree`. A specification should be *obviously* right
   before it is fast, but it also runs as the run-time check, so it must fit the budget (step 5).
   It must talk about the **input**, not about the program's intermediate results: Day 1's first
   certificate checked our own count table, and a counting bug was certified.
2. **Make wrong states unrepresentable.** Pick types so that invalid values can't be built:
   - a finite `data` for a fixed set of values (`Color`), with derived `Eq`/`Finite`;
   - `Nat`, not `Int`, for anything that can't be negative (Day 2's `Bag`); decrease it by matching
     `S(k)`;
   - indexed families for sizes and shapes: `Vec<A>[n]` (Day 1's board), a typed path `Trip[from]`
     whose legs must join (Day 2);
   - a `data` with an `erased` proof field to pair a value with its proof (Day 2's `Leg`).
3. **Choose how each property is established**, preferring the earlier options:
   1. *by construction*, from the types in step 2;
   2. *by computation at compile time*, when the domain is finite: split on every variable and
      let the checker evaluate (Day 2's `distCorrect`, `noTies`);
   3. *by proof*, with lemmas, structural recursion and `Id`, when it is worth the effort.
      A good split: run a cheap test, and prove once that it implies the literal statement
      (Day 4: a clash for every shorter length proves `NoShorter`, "no shorter program works").
      If the literal statement ranges over too much to test (all programs, all paths), write it
      as a Π type into `Prop`, not a `Bool`, and prove it from the cheap test;
   4. *by a run-time certificate*: a **certifying algorithm**. The answer is a proof-carrying
      value, `data Answer(input) { MkAnswer(x, erased ok : IsTrue(spec(input, x))) }`, and
      `whenTrue` produces the proof. A bug then gives a refusal, never a wrong number. Put the
      proof in the *result* (`Option<Answer(input)>`), not only in a parameter of a function
      returning `Int`, whose body nothing checks. Certify what the specification talks about: the
      count itself (Day 3's `SquareCount`), or the board or route that a spec function then turns
      into the number (Day 1's `TopThree` with `product`, Day 2 part 2's `Rearranged` with `travel`).
4. **Keep the algorithm independent of the specification.** If both call the same helper, the
   certificate checks the helper against itself. Day 2 part 2's `firstInBag` walks the cycle
   backwards; `followsTrick` compares distances.
5. **Make it fast: competitive-programming practice.** Advent of Code inputs grow quickly, and a
   naive algorithm stops finishing after the first week. Before writing the algorithm:
   - **Size the input** (`wc`, counts of items, value ranges, a part 2 that says "now 1000 times")
     and set a budget: well under a second for both bundles in node (`scripts/run.sh`).
   - **Estimate the complexity** of the obvious approach in operations (n², n·m, 2ⁿ) and compare it
     with the budget. If it doesn't fit, pick the standard technique that does: a hash set or map
     instead of a search, sorting and two pointers, prefix sums, binary search, BFS/Dijkstra/A* on
     graphs and grids, DP or memoization for overlapping subproblems, union-find, cycle detection
     plus arithmetic for "after 10⁹ steps", coordinate compression, closed-form maths, bit tricks.
   - **The certificate must be cheap too.** It runs at run time, so a brute-force specification
     can cost more than a clever algorithm saves. Day 3 part 2's first spec walked the map for
     each of ~2M lookups and took 1.5 s; a pure balanced search tree (`PosSet`) made it 0.3 s.
     Day 1's first, O(n²) check took 1.5 s at ten times the input; sorting and counting runs made it
     86 ms (at the price of trusting the sort). Prefer checks that are easier than solving: verify a
     witness (a path, an assignment, a cut) instead of searching for one, check local conditions
     of an optimum (each edge relaxed, each choice the trick's), recount in linear time. When even
     that is too slow, prove the property instead, or certify a smaller statement and say in "What
     is *not* proven" what was given up.
   - State the complexity of the algorithm **and** of the checker in the code notes, and measure.
6. **Make proofs free.** Erased proofs must vanish from the JavaScript. Check the emitted code
   (`dayXX/js/`): a proof in a built-in Σ pair is *not* erased.
7. **No paper proofs: translate them into FableScript.** Whenever the design relies on an
   argument made in prose (in a comment, the README or the design notes: "a clash rules this
   length out", "this test implies the spec", "the loop keeps this invariant"), that argument is
   a lemma to write as an `erased function`, not a sentence to trust. A paper argument that links
   the run-time check to the specification is the weakest point of a certificate: if it is wrong,
   the program certifies wrong answers. Day 4's first version argued on paper that a clash rules a
   length out, and nothing actually stood in the way of proving it. To translate one:
   - state each step of the argument as a type: a Π type for "for all", `IsTrue`/`IsFalse` for
     `Bool` facts, `Id` for equalities, and write the theorem's type before its proof;
   - if the proof gets stuck on the representation, **change the representation**, not the
     goal: Day 4 replaced `Int` `%` with the printer's own `Nat` counter, and the arithmetic
     argument became a structural induction. The spec must stay obviously the puzzle's rule;
   - prove it with small lemmas over variables (`andL`, `contra`, `byCases`), splitting by
     `if`/`switch`, and explore goals with holes (`?name`, `fable query goal`);
   - only if it is truly impractical (a library axiom is missing, the checker refuses it), keep
     the argument, say so in "What is *not* proven" with the reason, and report the missing piece
     upstream.
8. **Name the trusted base.** Each README ends with "What is *not* proven": the specification
   itself, parsing, the compiler, and nothing else unless a step above explains why. Re-read the
   README and the code comments for "argued", "clearly", "it follows", "on paper": each one is
   either a proof in the `.fab` file or an entry here.
9. **Break it on purpose** and keep what the experiments teach, including the cases where a
   "bug" is harmless (Day 2's "forget to move").

Stay pragmatic. Parsing and heavy I/O can stay in plain effectful code (`-{IO}->`, `Array`,
`HashMap`, `Heap`): that is where the fast algorithm usually lives. Keep the solution fast enough
for the real input (step 5). If a proof would be impractical, say why in the tutorial rather than
faking it, or leaving it as a paper argument (step 7).

The toolbox so far: indexed families (`Vec<A>[n]`, `Fin[n]`; §6, §19), `prop` proofs and
`Id<A>[x, y]` (§9), Π types into `Prop` for "for all" claims and `IsTrue` lemmas proven by case
split (§7, §9; Day 4), refinement by `switch` so impossible cases are omitted (§5), structural
recursion and `decreasing` for totality (§24, §25), `Dec(b)` for decisions with evidence, derived
instances (§16), erasure (§23).

### Solution file format (`dayXX/partN.fab`)

Follow `day01/part1.fab`:

- A short header: what the part computes, and how to run it on the example and the input.
- A `READING THE CHALLENGE` comment block. It maps the puzzle's key sentences (quoted) to the parts
  of the code that handle them, and notes any assumption the puzzle makes that the program checks
  instead. Don't paste the full puzzle text into the file.
- Above each definition, a `Challenge:` note quoting the sentence that makes it necessary, or
  saying it is a helper the challenge doesn't ask for directly.

- **Style: a function whose body is a single `return` is written with `=`**, not a block:
  `function next(c : Color) -> Color = switch c { … }`, `function more(a : Int, b : Int) -> Bool = a > b`.
  If the header is long, break the line after `=` and indent the expression by two spaces. Use a
  `{ … }` block only when there are several statements.

### Tutorial style (`dayXX/README.md`)

- Open with the puzzle in a sentence or two, then the plan.
- Build the solution step by step. Show each code piece, then explain the dependent-types idea it
  uses: what the type guarantees, and what the checker evaluates or refines.
- **Teach the algorithm too, competitive-programming style.** For each technique: the naive
  approach and why it fails, with numbers (input size, operation count, or a measured time); the
  key idea; its complexity; how it is written in FableScript (which structures: `HashMap`,
  `Array`, `Heap`, loops vs. tail recursion); and its pitfalls (off-by-one, overflow-free `Int`,
  key collisions). Also the cost of the certificate, and why it is cheaper than solving (or why
  it isn't, and what that costs).
- Introduce one or two new concepts per day, building on earlier days. Link back to earlier days
  rather than repeating them.
- Point to the relevant `HITCHHIKER-GUIDE.md` / `HANDBOOK.md` sections.
- Teach FableScript too, not only the theory: the syntax and library functions used, the tools
  (`fable check`/`run`/`build --opt`/`query`), the real error messages, and the pitfalls hit.
- End with how to run it, and what to try (e.g. a deliberately broken variant and the error it
  gives).
- The code in the README must match the `.fab` file that actually runs.

## FableScript gotchas we've hit (verified with fable 0.48.0)

- `===` is refused on `String` (`cannot unify String with Int`). Use `eq(a, b)` (prelude) or
  `isEmptyStr` (`fable:string`).
- `Int` is a BigInt (exact). Write `5`, never `5n`. `Number` is a double, and the two never mix
  in one operator.
- Every function needs full parameter annotations. If you omit `-> R` the return type is `Unit`.
- `_` is not a name. Every binder must be named, including pattern binders.
- A nullary constructor is a bare value: `Nil`, not `Nil()`.
- Statement `if` outside a loop must `return` on every branch. Use the ternary to produce values.
- `Array`/`HashMap`/`HashSet`/`Heap` operations are all `-{IO}->`, so call them with `!`.
- A function becomes a loop (no stack growth) when its body is a single expression (`= …`) whose
  recursive calls are tail calls. Otherwise use loops or accumulators for long inputs. (A
  recursive call directly under a constructor, like Day 2's `plan`, is also turned into a loop.)
- No nested patterns: `VCons(a, VCons(b, t))` is a parse error. Use nested `switch`es, or the
  total `head`/`tail` from `fable:vec`.
- A statement `switch` whose arms fall through (e.g. each arm only `print`s) is refused outside a
  loop. Use an expression `switch`, e.g. `print(switch x { … })`.
- `showInt` must be imported (`fable:int`). Only `print`, `strcat` and the four prelude traits
  need no import.
- `<`, `>` etc. on an unknown `Int` don't reduce, so e.g. `IsFalse(n < n)` can't be proven. For
  facts like that, check at run time and carry `IsTrue`, or index by `Nat`.
- A proof inside a built-in Σ pair `[n, proof]` is **not** erased: it runs at run time. To make it
  free, use a `data` with an `erased` proof field. Use implicit parameters
  (`data Leg<a, b> { MkLeg(n, erased ok : …) }`): a constructor with forced implicit fields (an
  indexed `Leg[a, b]`) can't be projected with `.n`. Check the output with
  `fable build f.fab -o <scratch>.js`.
- Proof by computation over a finite `data` works: split on each variable with or-patterns
  (`R | O | … => switch b { R | O | … => trivial; }`). Each alternative is checked separately with
  the goal evaluated, and a failing case is named in the error.
- `stringSplit(s, "")` splits a string into its characters.
- `parseIntStr` never fails: a non-digit counts as 0 (`"5x7"` gives 507, `""` gives 0). Guard it with
  a round trip, `eq(showInt(parseIntStr(s)), s)` (Day 1's `parseId`).
- A top-level `const` needs a closing `;`. An `=` function body doesn't (`function f(…) -> T = e`).
- `has <Finite>` on an enumeration (`import { Finite } from "fable:finite"`) gives
  `has Finite(Color).all()`, every constructor in declaration order. It computes in types too.
  Derived instances travel with the type across `import`: part 2 needs no re-derive.
- A recursive call at the end of `a && b && f(…)` counts as a tail call: it becomes a loop.
- A count that can't be negative should be a `Nat` field, not `Int`: then a negative value can't
  be written (`cannot unify Int with Nat`). Decrement by matching (`switch n { Z => …; S(k) => … k … }`),
  never by subtracting. Adding/removing one `S` is O(1), so Peano counts are cheap for that.
- **`--opt` miscompiles an early `return` inside a `for` loop** (0.48.0). It treats
  `for (…) { … return None; } return Some(…)` as always returning `Some` and drops the caller's
  `None` arm. Depending on the caller, the optimized JS crashes or silently
  gives a wrong answer where `fable run` is right. The compiler is under active
  development: **don't work around compiler bugs**. Keep the code, add a case in `dayXX/cases/`
  that triggers it, and let `results.md` record it (Day 2's `parseProgram`, `cases/not-a-color`).
- For equality on your own `data`, derive it (`data Color { … } has <Eq>`, no import) and use
  `eq(a, b)` instead of comparing hand-written indices. The derived `eq` still reduces in types,
  so proofs by computation go through it.
- A part can reuse another part's code: `export { … }` in `part1.fab`, then
  `import { … } from "./part1.fab"`.
- Use typed holes (`?name`) and `fable query goal file.fab@?name` to explore a goal.
- A size learned at run time goes in an explicit field that a later field's type names:
  `data Forest { MkForest(n : Nat, rows : Vec<Vec<Cell>[n]>[n]) }` (Day 3, a square map). `.n`
  and `.rows` project fine, unlike forced implicit fields:
  `forest.rows : Vec<Vec<Cell>[forest.n]>[forest.n]`. The same `toVec` checks rows and columns.
- A local variable or parameter may shadow an imported function (`let all = 0` next to
  `fable:list`'s `all`): the local name hides the import only in its own scope.
- `fable:vec`'s `fromList` gives `Vec<A>[lengthNat(xs)]`, not `Vec<A>[w]` for a `w` you already
  have. Write `toVec(w : Nat, xs) -> Option<Vec<A>[w]>` that recurses on `w`: no length proof
  needed (Day 3).
- `fable:list`'s `zip` stops at the shorter list (use it for "c and c + k inside the row");
  `fable:vec`'s `zip`/`zipWith` can't, since both sides share the index.
- Inside a loop, a statement `switch` arm may fall through, even as an empty block
  (`Ground => { }`).
- An **expression** `switch` arm can't be a block: `T => { const x = 1; return x; };` is
  ``parse error: expected `|` between tags, or `}` to close the variant type`` (the `{` is read
  as a variant type). Move the block into a helper function, or use a statement `switch`.
- **Put the proof in the result, not only in a parameter.** A gate function
  `certified(…, erased ok : IsTrue(spec)) -> Int = n` compiles with the body `n + 1`. Return a
  `data Count(forest : Forest) { MkCount(n : Int, erased ok : IsTrue(… n … forest …)) }` instead:
  a value parameter and an erased field, both gone from the JS (`MkCount = (n) => …`), and
  `count.n` projects. Day 3.
- A type's value parameter may be a function: `data BestThree(better : (Int, Int) -> Bool, ids : List<Int>)`
  (Day 1 part 2). A function that takes an `Option<BestThree(better, ids)>` must take `better` and
  `ids` too, so they are in scope for its type.
- A specification needs fast lookup but `Array`/`HashMap`/`HashSet` are `-{IO}->`: build a pure
  balanced search tree (Day 3 part 2's `PosSet`), built from a *sorted* list with a stack of
  perfect trees, merging equal heights like a binary carry (`carry`, `stackUp`, `foldStack`):
  structural, no measure needed.
- **`decreasing (m)`** (HANDBOOK §24, after the return type) proves termination the size-change
  checker can't see. It accepts structural descent and `Int` descent like `n - 1` or `n - 2` under
  a lower-bound guard (`if (n <= 0) { return …; }`; without the guard it is refused). It refuses
  halving (`n / 2`, `idiv(n, 2)`) and descent through a call (`length(rest) < length(xs)`). For
  divide and conquer, measure a budget that drops by one per level: Day 1's
  `msort(fuel, xs) decreasing (fuel)`, started at `length(xs)`.
- `fable:list`'s `sort`/`sortBy` can't be reached from a type: `totality error: … it reaches
  `sortBy`, whose recursion has no argument that gets structurally smaller`. Use Day 1's
  `sortInts` (merge sort with a `decreasing (fuel)` budget).
- `Array`, `HashMap` (and `String`, `Map`, …) are builtin type names: import only their functions.
  `import { Array, arrayFill } from "fable:array"` is refused with the misleading
  `` scope error: `Array` is a reserved builtin name and cannot be bound by an import alias ``
  (there is no alias). Day 4.
- A non-empty `Vec<A>[S(k)]` needs only the `VCons` arm in a `switch` (§5): the type of the
  printer program in Day 4 (`data Program { MkProgram(k : Nat, ins : Vec<Color>[S(k)]) }`) makes
  "zero instructions" unwritable. Build one from a list with `VCons(c, fromList(rest))` and
  `k = lengthNat(rest)`: the types line up with no proof.
- **Proving with `IsTrue`** (Day 4's section 4): `Bool` has no constructors, so
  `switch x { true => … }` is `` coverage error: `true` is not a constructor ``. Split with
  `if (x)` on a `Bool` *variable* (it refines the goal per branch), and close an `IsTrue(false)`
  hypothesis with `switch p { }`. Write small lemmas over variables (`andL`, `andR`, `orFalse`,
  `contra`, `byCases`) and call them with the real expressions. Soundness of a derived `eq` is a
  proof by computation (`colorSound`, 36 cases with or-patterns).
- A universally quantified claim is a Π type into `Prop`:
  `function NoShorter(code, k) -> Prop = (j : Nat, …, ins : Vec<Color>[S(j)]) -> IsFalse(…)`. A
  proof is an `erased function` returning a lambda. It can be an `erased` field of a `data`.
- Prefer representations that make the proof structural: Day 4 replaced `d % q === 0` on `Int`
  with the printer's own `Nat` counter, and "the same instruction" became `natEq(t, s)`.
- **Checker problem (0.48.0):** after a `switch` refines a hypothesis to `IsTrue(true && y)`, it is
  not accepted as `IsTrue(y)` (it is accepted without the `switch`), and the error prints the
  *unrefined* type. `fable query goal` on a hole shows the refined one. Workaround: split the
  `&&` with `andL`/`andR` before the `switch` (Day 4's `noClash`/`noClashAt`).
- A list of certified values: an inductive family indexed by the input list,
  `data Plan[codes] { Done -> Plan[Nil] | Next<code, rest>(prog, erased …, more : Plan[rest]) -> Plan[Cons(code, rest)] }`.
  Build it back to front in a **tail call** over the reversed list, indexed by
  `revOnto(back, done)` (Day 4's `certifyBack`), then cast with a reverse-twice lemma. Plain
  recursion overflowed node's stack at ~12,000 elements, and recursing inside `whenTrue` callbacks
  overflowed `fable run` at 4,000.
- A run-time value can't be transported along an **erased** `Id` (`` quantity error: `same` is
  erased (0 runtime uses) but is used 1 time ``), and the library's `substInt`/`substBool` are
  erased. Make the equality lemma an ordinary function (Day 4's `revRev`: a loop returning `Refl`).
- **`fable:nat`'s `natToInt` overflows node's stack** around 10,000 (`1 + natToInt(p)` is not a
  tail call). Count with an accumulator, `countNat(n, acc)` (Day 4's `size`). `intToNat` is fine.
- **A file name starting with a digit breaks `fable run` and the plain build** (0.48.0) when the
  file defines a function that an imported module also defines: the local one is prefixed with
  the file name (`6-x…$m$tryLength`), not a JS identifier, and the only message is
  `Invalid or unexpected token`. `--opt` works. Name scratch variants `v6-…`, not `6-…`.
- **Rewriting with an equation about an expression.** `if`/`switch` refine only variables. Prove
  `Id<Bool>[natEq(n, k), false]` by induction, then substitute it through a lemma over variables:
  `pick(b, v, same : Id<Bool>[b, v], x, y) -> Id<Nat>[b ? x : y, v ? x : y] = switch same { Refl => Refl; }`.
  Chain equalities with `fable:id`'s `trans`/`cong` (implicit endpoints). Day 4 part 2.
- **Periodicity without arithmetic** (Day 4 part 2): for a step function iterated by `stepN`,
  prove "one step first or last" (`stepLast`), then "n and a steps commute" (`stepSwap`), then
  the period from 0 only (`backToStart`); `stepSwap` carries it to every reachable state. No
  `+`, `-` or commutativity lemmas needed.
- **A witness per case of a "for all"**: a `Nat`-walk witness (`MkClash(a, m)`: spot a and the
  spot S(m) periods on, found by dropping, not by `natMul`) is cheap to check and keeps the proof
  structural. Day 4 part 2: part 1's program took 7.4 s on the long barcode, part 2's 0.27 s.
- `lower` is a reserved builtin name: a binder `lower` is
  `` type error: `lower` is a reserved builtin name and cannot be redefined ``.
- A `HashSet<Int>` key `r * width + c` is unique only for `0 <= c < width`: bounds-check every
  looked-up point that can lie off the map (Day 3 part 2's `treeAt`).
- `import { answer as alignedAnswer } from "./part1.fab"` reuses a function whose name the
  importing file also defines.

Working input skeleton:

```fable
import { readText } from "fable:fs"
import { args } from "fable:env"
import { stringSplit, trim, isEmptyStr } from "fable:string"
import { parseIntStr } from "fable:int"
import { List, Cons, Nil } from "fable:list"
import { Option, None, Some } from "fable:option"

effect function main() -{IO}-> Unit {
  const path = switch args()! { Cons(p, rest) => p; Nil => "day01/input"; };
  const txt = switch readText(path)! { Some(t) => t; None => ""; };
  const lines = stringSplit(txt, "\n");   // last element may be "" (trailing newline)
  // ...
}
```

Add new gotchas to this section as we find them.

# Advent of Code 2026 in FableScript

Solutions to [Advent of Code 2026](https://adventofcode.com/2026), written in **FableScript**: a
dependently typed language with JavaScript-like syntax that compiles to JavaScript.

## Why this repository exists

Each puzzle is solved as **certified programming**: the puzzle's rule is written down as a
specification, and the types make sure that the program meets it. If the code has a bug, it
doesn't compile, or it refuses to answer. It never prints a wrong number.

The solutions are written the way a senior developer well versed in type theory would write them:

- **specification first**: the puzzle's rule, written as literally as possible;
- **types that rule out wrong states**: finite types, `Nat` counts that can't go negative, vectors
  indexed by their length, typed paths whose steps must connect;
- **the cheapest guarantee that covers each property**: by construction, by letting the checker
  compute every case at compile time, by proof, or by a run-time certificate;
- **honest limits**: each day says what is proven, what is checked at run time, and what is only
  assumed.

So the repository is also a **tutorial**, in two ways:

- for **dependently typed programming**: how to turn a specification into types and proofs, one
  or two new ideas per day, each building on the days before;
- for **FableScript users**: the language, its standard library, its tools (`fable check`, `run`,
  `build --opt`, `query`), real error messages, and the pitfalls we hit, all on real programs.

It doubles as a **test bed for the compiler**, which is under active development. Every solution
is also run as plain and as optimized JavaScript, and the results are compared. Compiler problems
found along the way are reported upstream and kept here as regression tests.

## The days

Start with each day's `README.md`, the tutorial. The `.fab` files are commented, and each one
opens with a "READING THE CHALLENGE" block that maps the puzzle's sentences to the code.

| Day | Tutorial | Ideas |
|---|---|---|
| 1 | [Dusty Shed](day01/README.md) | length-indexed vectors (`Vec<A>[n]`), total `head`/`tail`, certifying algorithms (`IsTrue`, `whenTrue`), a specification stated about the input rather than our own intermediate results, a ranking generic over the order |
| 2 | [Fulminating Farmland](day02/README.md) | proof by computation over a finite type, dependent pairs and erasure, a typed path `Trip[from]`, derived `Eq`/`Finite`, a bag that is well formed by construction, a run-time certificate for a greedy algorithm |
| 3 | [Foggy Forest](day03/README.md) | a square map by construction (a size field that a later field's type names), a certified count instead of a gate function, squares at any rotation by their sides, a pure balanced search tree for a fast specification |
| 4 | [Perilous Pier](day04/README.md) | "fewest" as a proposition (a Π type into `Prop`), proofs by case split over `IsTrue`, choosing the representation the proof needs (a `Nat` counter, not `%`), a list of certified results indexed by the input; part 2: a witness per shorter length, and a proof that the printer is periodic, by induction without arithmetic |

## Running a solution

You need the `fable` compiler (and `node` for the JavaScript builds). The FableScript reference
(`HITCHHIKER-GUIDE.md`, `HANDBOOK.md`) is not part of this repository: the solutions expect a local
copy in `fablescript/`, which git ignores.

```
fable run day02/part1.fab day02/example     # the puzzle's example
fable run day02/part1.fab day02/input       # the real input (the default)
scripts/run.sh 2 1                          # both JavaScript builds on the input, with timings
scripts/build-js.py                         # rebuild all JavaScript and the results tables
```

## Layout

```
dayXX/part1.md, part2.md    the puzzle text
dayXX/input, example        the puzzle input and the puzzle's example
dayXX/cases/                edge-case inputs: refusals, ties, empty input, more examples
dayXX/part1.fab, part2.fab  the solutions
dayXX/README.md             the day's tutorial
dayXX/js/                   the generated JavaScript: partN.js (plain) and partN.opt.js (--opt)
dayXX/results.md            every case under fable run and both JavaScript builds, compared
recipes/solve-day.md        the order of work for solving a day
scripts/                    build-js.py (builds and compares), run.sh (runs both builds)
CLAUDE.md                   project rules: file format, style, implementation strategy, pitfalls
```

## Note

The puzzle texts and inputs belong to Advent of Code. The solutions are written with Claude Code,
following `CLAUDE.md` and `recipes/solve-day.md`.

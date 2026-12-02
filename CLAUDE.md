# Advent of Code 2026 in FableScript

Solutions to Advent of Code 2026, written in **FableScript**: our internal dependently typed
language with JavaScript-like syntax. Each solution also works as a **tutorial in dependently typed
programming**.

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
5. Write or extend `dayXX/README.md` as the tutorial (see below).
6. Report the answer to the user. **The user submits it.** Part 2 appears only after that.
7. Commit the day's work when the user asks.

## Teaching goals: certified solutions

Write certified solutions wherever that is reasonable. Let the types carry the invariants instead
of runtime checks:

- Indexed families (`Vec<A>[n]`, `Fin[n]`) for fixed sizes and safe indexing (§6, §19).
- `prop` proofs and `Id<A>[x, y]` (`fable:id`) for properties of the result, e.g. sortedness,
  bounds, or the fact that a count is a permutation (§9).
- Refinement by `switch`, so impossible cases are `impossible` or omitted, not `fail` (§5).
- `decreasing` measures and structural recursion to show totality (§24, §25).
- `Dec(b)` (`fable:dec`) for decisions that carry evidence.

Stay pragmatic. Parsing and heavy I/O can stay in plain effectful code (`-{IO}->`, `Array`,
`HashMap`). Certify the core algorithm, and keep the solution fast enough to run on the real
input. If a proof would be impractical, say why in the tutorial rather than faking it.

### Solution file format (`dayXX/partN.fab`)

Follow `day01/part1.fab`:

- A short header: what the part computes, and how to run it on the example and the input.
- A `READING THE CHALLENGE` comment block. It maps the puzzle's key sentences (quoted) to the parts
  of the code that handle them, and notes any assumption the puzzle makes that the program checks
  instead. Don't paste the full puzzle text into the file.
- Above each definition, a `Challenge:` note quoting the sentence that makes it necessary, or
  saying it is a helper the challenge doesn't ask for directly.

### Tutorial style (`dayXX/README.md`)

- Open with the puzzle in a sentence or two, then the plan.
- Build the solution step by step. Show each code piece, then explain the dependent-types idea it
  uses: what the type guarantees, and what the checker evaluates or refines.
- Introduce one or two new concepts per day, building on earlier days. Link back to earlier days
  rather than repeating them.
- Point to the relevant `HITCHHIKER-GUIDE.md` / `HANDBOOK.md` sections.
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
- A function becomes a loop (no stack growth) only when its body is exactly one `return` with
  tail calls. Otherwise use loops or accumulators for long inputs.
- No nested patterns: `VCons(a, VCons(b, t))` is a parse error. Use nested `switch`es, or the
  total `head`/`tail` from `fable:vec`.
- A statement `switch` whose arms fall through (e.g. each arm only `print`s) is refused outside a
  loop. Use an expression `switch`, e.g. `print(switch x { … })`.
- `showInt` must be imported (`fable:int`). Only `print`, `strcat` and the four prelude traits
  need no import.
- `<`, `>` etc. on an unknown `Int` don't reduce, so e.g. `IsFalse(n < n)` can't be proven. For
  facts like that, check at run time and carry `IsTrue`, or index by `Nat`.
- A part can reuse another part's code: `export { … }` in `part1.fab`, then
  `import { … } from "./part1.fab"`.
- Use typed holes (`?name`) and `fable query goal file.fab@?name` to explore a goal.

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

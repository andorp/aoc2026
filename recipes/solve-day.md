# Recipe: solving a day (part 1 and part 2)

The workflow we used for Day 1, written down so every day goes the same way. `CLAUDE.md` holds the
project rules: layout, file format and FableScript gotchas. This recipe is the *order of work*.
Day 1 (`day01/`) is the worked example for every step.

---

## Part 1

### 1. Read and get a reference answer

1. Read `dayXX/part1.md`, and look at the input: `head dayXX/input`, `wc -l`, the trailing newline.
2. Save the puzzle's example as `dayXX/example`, exactly as the puzzle text gives it.
3. **Compute a reference answer outside FableScript** when it is cheap (shell, `awk`, a few lines of
   Python). Day 1 used `sort | uniq -c | sort -rn`. The reference answer lets us trust the
   FableScript result, and it shows edge cases early. Day 1's reference showed whether third place
   was tied.
4. Look for what the puzzle *assumes* but doesn't say: ties, empty input, fewer elements than
   asked for, uniqueness. Those assumptions are what the certificate will check.

### 2. Design: decide what the types guarantee

Design as the author described in `CLAUDE.md` ("The author's voice") would: specification first,
then representations that rule out wrong states, then for each property the cheapest way to
establish it (by construction, by compile-time computation over a finite domain, by proof, or by a
run-time certificate). See "Implementation strategy" in `CLAUDE.md`.

Split the program in two:

- **Plain effectful code** (`-{IO}->`, `HashMap`, `Array`) for parsing and counting. Nothing there
  needs a proof.
- **A pure, certified core.** Ask which invariants we can put in the types:
  - **Fixed sizes as indices.** If the puzzle fixes a number ("the three …"), use `Vec<A>[n]` with
    a `Nat` index (`const Three : Nat = S(S(S(Z)))`, `function Board() -> Type`). Use `Nat`, not
    `Int`: only `Nat` lets the checker refute impossible cases. With a `Nat` index, `head`/`tail`
    are total.
  - **The answer as a certified value.** Write the puzzle's question as a `Bool` check on the
    result (`isTopThree(ids, b)`). Make the answer a datatype indexed by the input that holds the
    result and an erased proof, `data TopThree(ids : List<Int>) { MkTopThree(board : Board(),
    erased ok : IsTrue(isTopThree(ids, board))) }`, and build it with
    `whenTrue(check, (ok) => Some(MkTopThree(ids, b, ok)), None)`. Don't return a bare `Int` from a
    function that only takes the proof as a parameter: its body is unchecked (`n + 1` compiles).
    The algorithm itself can stay unproven: a bug in it gives a refusal (`None`), never a wrong
    number. This is a **certifying algorithm**.
  - **State the check about the input, not about intermediate results.** Day 1's first certificate
    checked the board against our own count table, so a counting bug was certified. The check
    must mention only the parsed input (Day 1's `ids`); everything computed from it is a hint.
    A literal, slow specification is fine if it runs in time, but measure it on a bigger input:
    Day 1's first check was O(n²), 30 ms on the input and 1.5 s at ten times it.
  - **Finite domains: proof by computation.** If a property ranges over a small `data` type,
    split on every variable with or-patterns and close each case with `trivial` (Day 2's
    `distCorrect`, 36 cases; `noTies`, 216 cases).
  - **Well-formed by construction.** Counts that can't be negative are `Nat` (Day 2's `Bag`).
    Sequences whose steps must connect are an indexed path (Day 2's `Trip[from]`).
  - **Independent algorithm.** Write the algorithm differently from the specification, so the
    certificate isn't checking a helper against itself.
  - **A fast algorithm, and a cheap check** (strategy step 5 in `CLAUDE.md`). Size the input,
    estimate the obvious approach in operations, and if it doesn't fit well under a second, use
    the competitive-programming technique that does. Then estimate the certificate the same way:
    a check that is as slow as brute force defeats the purpose. Prefer verifying a witness or
    local conditions over recomputing; if no cheap check exists, prove the property or certify
    less and say so.
  - **No paper proofs.** Write down every argument the design relies on ("a clash rules this
    length out", "the cheap test implies the spec"). Each one is a lemma: state it as a type
    (a Π type into `Prop` for "for all"), then prove it in the `.fab` file as an `erased
    function` (`CLAUDE.md` strategy step 7). Choose the representation with that proof in mind:
    Day 4's printer counts instructions with a `Nat` counter instead of `Int` `%`, so "the same
    instruction" is `natEq(t, s)` and the proof is structural. Plan the proof in the design, not
    after the code works: an argument that stays in prose is a hole in the certificate.
  - **What can't be proven:** facts about `<`/`>` on unknown `Int`s don't reduce. Check them at run
    time inside the certificate instead (Day 1 part 2's `strict`).

### 3. Write `dayXX/part1.fab`

Use the format in `CLAUDE.md` ("Solution file format"):

1. Header: what it computes, and how to run it on `dayXX/example` and `dayXX/input`.
2. A `READING THE CHALLENGE (dayXX/part1.md)` block that maps the quoted key sentences to the
   code sections, and names each assumption the program checks. Don't paste the full puzzle text.
3. A `Challenge:` note above every definition, quoting the sentence that makes it necessary (or
   saying it is a helper the puzzle doesn't ask for directly).
4. `main` takes the input path as its first argument and defaults to `dayXX/input`.

Write the proof section as part of the file, not as a later improvement: the theorem's type
first (with a hole, `?proof`, and `fable query goal dayXX/part1.fab@?proof` to see the goal), then
small lemmas over variables. `CLAUDE.md`'s gotchas list the `IsTrue` idioms (`if` on a `Bool`
variable, `switch p { }` on `IsTrue(false)`).

Iterate with `fable check dayXX/part1.fab`. When the checker refuses something, look it up in
`fablescript/HITCHHIKER-GUIDE.md`, then the same section number in `HANDBOOK.md`. Things we hit on
Day 1: no nested patterns, no `===` on `String`, a statement `switch` can't fall through outside a
loop, `showInt` needs an import.

### 4. Verify

1. `fable run dayXX/part1.fab dayXX/example` must print the puzzle's example answer.
2. `fable run dayXX/part1.fab dayXX/input` must match the reference answer from step 1.
3. Run edge-case inputs in the scratchpad (a tie, too few elements). They must give a refusal, not
   a number.
4. Save the edge cases as files in `dayXX/cases/` (one input per file, named after what it tests),
   then run `scripts/build-js.py dayXX`. It writes `dayXX/js/partN.js` (plain) and
   `dayXX/js/partN.opt.js` (`--opt`), runs every case with `fable run` and both bundles, and writes
   `dayXX/results.md`. Read the emitted code for the core functions: is each erased proof gone,
   and did each tail call become a loop? If a bundle differs from `fable run`, that is a compiler
   bug: don't work around it. Keep the code as a test case, describe it in the README, and leave
   the difference in `results.md`.
   To run both bundles on a single input, use `scripts/run.sh <day> [part] [input]`.
   **Report compiler issues upstream.** Any miscompile, checker bug, misleading error or doc
   mismatch is reported to the FableScript maintainers, with a minimal reproducer, control cases
   and the fable version. So is anything missing from the libraries that would have been
   convenient: a missing **function** (e.g. a parser that returns `Option`), a missing **library**
   (a data structure, grids, graphs), or a missing **certified part** of an existing library (a
   lemma, a proven property, a proof-carrying variant). Where and how to report is in the local
   `/solve-day` command, not in this repository. **Never mention the upstream issues (numbers,
   links, tracker) in this repository**: describe the problem itself instead.
5. **Time it.** `scripts/run.sh <day> <part>` on the input: both bundles should finish well under a
   second. If not, find whether the algorithm or the checker is the cost, and fix that (step 2).
   Always try a larger input too (the real one repeated ×3 and ×10): Day 4's certified list
   overflowed node's stack at ×3 although the input itself ran fine. Every recursion over the
   input, including the one that builds the certified answer, must be a loop or a tail call.
6. **Break it on purpose.** Run three to five broken variants with `sed` into the scratchpad, for
   example: fake the proof with `trivial`, break a length invariant, read past the end of a vector,
   introduce a logic bug that the types can't see. Record the *real* error messages for the
   tutorial. If a variant gives a wrong answer silently, that is a gap: strengthen the certificate
   and run the variant again. Day 1 part 2 found its `strict` condition this way.
   Include variants that attack the proof: skip the run-time test the proof relies on, weaken
   it (Day 4: a clash at any distance, one length too few), or hand `trivial` to the theorem.
   Each must be a **type error**, not a refusal at run time; if one compiles, a step of the
   argument is not in the proof yet. In the README, say for each variant which of the two
   caught it: the checker or the certificate.

### 5. Write the tutorial: `dayXX/README.md`

Follow the "Tutorial style" section of `CLAUDE.md`: the puzzle in one or two sentences, the plan,
and today's one or two dependent-types ideas. Build up the code step by step and explain what each
type guarantees. Teach the algorithm as well: the naive approach and why it is too slow (with
numbers), the technique, its complexity, how it looks in FableScript, and what the certificate
costs. Then running it, "Try breaking it" with the real messages, and "What is *not*
proven", stated honestly.

Teach the proof as well: the theorem's type and what it says in words, the key lemma in full, and
the representation choice that made it structural. Before handing over, search the README and the
`.fab` comments for prose arguments ("argued", "clearly", "it follows", "on paper", "because …
always"). Each must point to a proof in the code; if one doesn't, translate it into FableScript
(part 1, step 2) or list it under "What is *not* proven" with the reason. Check factual claims in
comments by running them too: Day 4 once claimed that reading past the end gives the first
instruction, and it gives the last.

Every ```` ```fable ```` snippet must be a copy of the running code. Check it with a script: every
non-blank snippet line must appear in the `.fab` file (Day 1 used a short Python loop).

### 6. Hand over

Add any new FableScript gotchas to `CLAUDE.md`. Update the project's `README.md`: add or extend
the day's row in "The days" (the title, linked to `dayXX/README.md`, and the day's ideas), and fix
anything else the day made out of date. Then commit the day's work (`dayXX/`, `CLAUDE.md` and
`README.md`) in one commit. Report the answer, and remind the user that **they** submit it. Push
only when asked.

---

## Part 2

`dayXX/part2.md` appears after part 1 is submitted.

### 1. Read and get a reference answer

Same as part 1: the example answer from the text, plus a reference from the shell.

### 2. Find what changes, and what breaks

Part 2 is usually part 1 with one thing changed: the order, the size, or the rule. Before editing,
ask **which of part 1's design choices relied on the thing that changed**. On Day 1, "more
often" was built into both the ranking and the specification, so part 2 made the order a
parameter. (Day 1's first draft also used placeholder entries of count 0, which only worked for
"most common": a wrong state the types allowed, and one reason they were removed.)

### 3. Reuse, and make the changed thing a parameter

- Add `export { … }` at the end of `part1.fab` for the shared pieces (parsing, data types, total
  readers), and `import { … } from "./part1.fab"` in `part2.fab`. Part 1 must keep compiling and
  giving the same answer.
- Make the thing that changed a **parameter** (Day 1: `better : (Int, Int) -> Bool`). The
  certificate takes the parameter too, so the proof's type names it, and a proof for one setting
  can't be used for another.
- As a cross-check, let `part2.fab`'s `main` also compute part 1's answer through the generic code.

### 4. Write, verify, break, document

Repeat part 1's steps 3–5 for `part2.fab`, including the proofs: a part 1 lemma that still
applies is imported, not re-argued, and a new argument is proven, not written in prose. Part 2 often scales the problem (more steps, a bigger
grid, a longer run): re-estimate the complexity of both the algorithm and the checker first.

- The same file format, with its own `READING THE CHALLENGE (dayXX/part2.md)` block.
- Run it on the example, the input (matching the reference), the edge cases, and broken variants.
- Append a `# Part 2` section to `dayXX/README.md`. Explain why part 1 didn't carry over directly,
  what is new in the types, the breakage experiments, and the limits.

### 5. Hand over

Update `CLAUDE.md` with new gotchas and the day's row in `README.md` with part 2's ideas, commit
the day's work, and report the answer for the user to
submit. Push only when asked. `origin` uses the `github-andorp` SSH alias.

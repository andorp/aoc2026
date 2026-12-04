# Day 4: Perilous Pier. A printer as a function, and a minimum with two witnesses

**Puzzle.** Each line is a barcode of six colors (`r o y g b v`), with `?` where the color can't
be read. A printer takes a list of instructions (colors) and repeats it until the barcode has the
right length, cutting off the rest. For each barcode, find the fewest instructions whose printout
matches every readable color, and add them up. `o??v???y` needs five (`ovyvo` prints `ovyvoovy`),
and `???` needs one.

**Plan.**

1. Colors and smudged spots become datatypes. A program has at least one instruction, and its
   type says so.
2. Write the printer down as a function, literally as the puzzle describes it.
3. Specify "fewest" with two kinds of evidence: the program itself (it prints the barcode), and
   for every shorter length a **clash**, two readable spots that no program of that length can
   print both.
4. Find the program fast: try lengths 1, 2, … and fill the instructions as we go.
5. Release the total only with a proof that every program meets the specification.

Today's ideas:

- **A minimum is two claims.** "p is the fewest" means "p works" *and* "nothing shorter works".
  The first has a witness (the program). The second is a statement about all 6^q programs of each
  shorter length q, and the certificate replaces it with a cheap reason: a clash.
- **Non-empty by the index.** `Vec<Color>[S(k)]` can't be empty, so the printer never has to
  decide what an empty program prints, and a `switch` on it needs only the `VCons` arm.

The code is in [`part1.fab`](part1.fab). Hitchhiker sections: §5 (refinement by `switch`), §6
(indexed families), §9 (`IsTrue`), §16 (derived `Eq`), §20 (effects), §23 (erasure), §28 (the
standard library: `fable:array`).

## 1. Reading the puzzle as a specification

| The puzzle says | The program has |
|---|---|
| "any of six colors … a question mark (?) is given instead" | `Color`, and `Spot`: `Seen(c)` or `Smudged` |
| "Each instruction consists of a single color" | `Program`: a `Vec<Color>[S(k)]` |
| "repeat that list of instructions until it has produced a barcode of the desired length" | `printed`: the printer as a function |
| "matching all of the known colors" | `reprints` |
| "the shortest sequence of instructions possible" | `isFewest`: it reprints, and every shorter length clashes |
| "the total number of required instructions" | `Reprint(codes)`, and `total` |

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

The cost is `S(k)` as an `Int`:

```fable
function size(prog : Program) -> Int = natToInt(S(prog.k))
```

## 3. The printer, as the puzzle describes it

"It will repeat that list of instructions until it has produced a barcode of the desired length."
Here is that sentence as a function. `left` is what remains of the current pass. When it runs
out, the printer starts again from the first instruction:

```fable
function printFrom<k : Nat>(ins : Vec<Color>[S(k)], left : List<Color>, n : Nat) -> List<Color> = switch n {
  Z => Nil;
  S(m) => switch left {
    Nil => switch ins { VCons(c, more) => Cons(c, printFrom(ins, toList(more), m)); };
    Cons(c, more) => Cons(c, printFrom(ins, more, m));
  };
}
```

The `switch ins` has a single arm, `VCons`. The checker knows `ins : Vec<Color>[S(k)]`, and
`VNil` only builds `Vec<A>[Z]`, so the case is impossible and may be omitted (§5, refinement by
`switch`). That is the non-empty index paying off: the restart can always find a first
instruction.

`printFrom` is total in a plain way: every call takes one step off `n`. "Cut off" is free,
because the output is exactly `n` colors long, whatever is left in `left`.

Matching is spot by spot, and a smudged spot accepts any color:

```fable
function shows(spot : Spot, c : Color) -> Bool = switch spot {
  Seen(d) => eq(d, c);
  Smudged => true;
}
```

```fable
function reprints(prog : Program, code : List<Spot>) -> Bool = fits(code, printed(prog, lengthNat(code)))
```

`fits` walks the barcode and the printout together, and is `false` if their lengths differ.

## 4. The specification: no shorter program works

`reprints` is the witness that p instructions are *enough*. "Fewest" also says that fewer are
*not* enough, and literally that is a statement about every program of each shorter length:
6 + 36 + … + 6^(p−1) of them. Checking it by enumeration on the input means 6.1 million programs
(the input has 9 barcodes that need 8 instructions, each with 335,922 shorter programs), and up to
47 million printed spots. That is the brute force we are supposed to avoid, so we need a cheaper
*reason* that no program of length q works.

**The clash.** A program of length q prints position i with instruction `i mod q`. Take two
readable spots, d positions apart, with d a multiple of q. They are printed by the *same*
instruction, so they get the same color. If the barcode has two different colors there, no
program of length q can print it. That pair is a **clash** for q:

```fable
function clashFrom(c : Color, rest : List<Spot>, d : Int, q : Int) -> Bool = switch rest {
  Nil => false;
  Cons(spot, more) => (d % q === 0 && differs(c, spot)) || clashFrom(c, more, d + 1, q);
}
```

```fable
function clashes(code : List<Spot>, q : Int) -> Bool = switch code {
  Nil => false;
  Cons(spot, rest) => switch spot {
    Seen(c) => clashFrom(c, rest, 1, q) || clashes(rest, q);
    Smudged => clashes(rest, q);
  };
}
```

Is the converse true too: if q has no clash, does a program of length q exist? Yes: each group
of positions `i mod q` has at most one readable color, so give each instruction its group's color
(any color for an all-smudged group). That is why the shortest program is the shortest length
without a clash, and the algorithm below relies on it. But the *specification* only needs the
first direction.

**A smudge doesn't chain.** It is tempting to compare only *neighbouring* positions of a group,
spot i with spot i + q, and accept `?` against anything. That is wrong: in `r?g` with q = 1,
`r` matches `?` and `?` matches `g`, yet one instruction can't print both `r` and `g`. Matching
with a wildcard is not transitive. That's why a clash is any two readable spots of the group,
however far apart. `cases/smudge-is-not-transitive` is that barcode (answer 3), and variant 2
below makes the mistake.

For a program of length `S(k)`, the shorter lengths are `k`, `k − 1`, …, 1. Recursing on the
`Nat` `k` makes that range impossible to get wrong by one: `Z` means there is no shorter length,
and `S(j)` checks length `k` and moves on to `j`.

```fable
function shorterAllClash(code : List<Spot>, k : Nat) -> Bool = switch k {
  Z => true;
  S(j) => clashes(code, natToInt(k)) && shorterAllClash(code, j);
}
```

```fable
function isFewest(code : List<Spot>, prog : Program) -> Bool =
  reprints(prog, code) && shorterAllClash(code, prog.k)
```

The specification for the whole list is `allFewest(codes, progs)`: the two lists have the same
length, and each program is the fewest for its barcode.

## 5. The algorithm: try lengths 1, 2, …

**Size it first.** The input has 3,983 barcodes of length 2 to 8. The answers are mostly small:
2,179 barcodes need one instruction, 643 need two, and only 9 need eight.

**Naive.** Enumerate programs of length 1, 2, … and print each one: the 47 million spots of
section 4. That is tens of millions of steps for 4,000 short barcodes, far over budget, and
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
border is a border). With `?`, matching is not transitive (section 4), so the prefix function
gives wrong answers. For long barcodes there is an O(L log L) route that respects the clash:
find, for every distance d at once, whether two different readable colors are d apart (an FFT
correlation per color, the standard trick for matching with wildcards); then p works iff no
multiple of p is such a distance, which costs L/p per p and O(L log L) in all. For L ≤ 8 that
would be absurd: O(L²) is a few dozen steps. We keep it in mind for part 2, in case the barcodes
get long.

**The cost of the check.** `reprints` is O(L). `clashes` for one length looks at every pair of
spots, O(L²), and `shorterAllClash` does it for p − 1 lengths: O(p·L²), at most 7 × 28 pairs
here. That is more than the algorithm, but small. The certificate could be made O(p·L) by having
the algorithm hand over the clashing pair for each length, as a witness to check instead of to
search for. At this size the simpler specification wins.

Both bundles run the input in 62–67 ms, of which node's start-up is about 29. On generated
inputs, with 60% smudges and random periods, checked against Python:

| barcodes | length | `part1.opt.js` |
|---|---|---|
| 3,983 | 2–8 (the input) | 62 ms |
| 4,000 | 16 | 109 ms |
| 4,000 | 32 | 225 ms |
| 4,000 | 64 | 567 ms |
| 1,000 | 128 | 553 ms |

Per barcode, doubling L costs about 2.5 to 4 times more, between the algorithm's L² and the
check's p·L².

## 6. The certified answer

```fable
data Reprint(codes : List<List<Spot>>) { MkReprint(progs : List<Program>, erased ok : IsTrue(allFewest(codes, progs))) }
```

```fable
function answer(codes : List<List<Spot>>, progs : List<Program>) -> Option<Reprint(codes)> =
  whenTrue(allFewest(codes, progs), (ok) => Some(MkReprint(codes, progs, ok)), None)
```

As on Days 1 and 2, we certify the *witness* (the programs) and let a specification function
turn it into the number: `main` prints `total(r.progs)`, the sum of the `size`s. In the
JavaScript the proof is gone (`const MkReprint = (progs) => ({ tag: "MkReprint", progs });`), and
`printFrom`, `fits`, `clashFrom`, `clashes` and `allFewest` are all `while (true)` loops.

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

Each variant is one `sed` away from `part1.fab`. The first five are bugs in the algorithm or
attempts to cheat, and the certificate or the checker stops them:

1. **Start the search at 2** (`let p = 2;`). Every one-instruction barcode gets a two-instruction
   program; length 1 doesn't clash, so `no certified answer` for the example and the input. (`r?g`
   still prints 3, correctly.)
2. **Let a smudge reset the slot** (`Smudged => { arraySet(slots, i % p, None)!; }`): the "only
   neighbours" mistake of section 4. `r?g` gets one instruction, `g`, which doesn't reprint it:
   `no certified answer`, everywhere.
3. **A program one too long** (`asProgram(Cons(R, cols))`): the extra first instruction shifts
   the rest, so it usually doesn't print the barcode, and when it does (`???`), length 1 doesn't
   clash: refused.
4. **Fake the proof** with `trivial`:
   ```
   type error: cannot unify Truth with IsTrue(allFewest(codes, progs))
   ```
5. **An empty program** (`Nil => Some(MkProgram(Z, VNil))`):
   ```
   type error: cannot unify Vec<Color>[Z] with Vec<Color>[S(Z)]
   ```
6. **Print the program twice** (`asProgram(appendList(cols, cols))`). Twice the instructions
   print the same barcode, so `reprints` passes, but the true length is shorter and doesn't
   clash: refused.

The last two break the *specification*:

7. **Forget "a multiple of q"** in `clashFrom` (`differs(c, spot)` alone). Alone, it changes
   nothing: the algorithm is right, so the specification is never asked about a wrong program.
   Now any two different readable colors are a "clash" for every length.
8. **Together with variant 6**: `r?g` is certified as **6**, not 3. The doubled program prints
   it, and the broken clash rules out every length below 6. The example and the input are still
   refused (`???` has no readable spot, so nothing clashes), which is luck, not protection.

A bug in the specification is a bug in what we promise, and no certificate can catch it. Section
4's argument and the `r?g` case are how we convince ourselves the clash is right.

## What is *not* proven

- **That a clash rules a length out.** "Positions d apart, d a multiple of q, are printed by the
  same instruction" is the paper argument in section 4. The program checks the clash, but not
  this step: stating it in FableScript means quantifying over all programs of length q and
  reasoning about `mod` on `Int`, which the standard library has no lemmas for. If the argument
  were wrong, a certified answer could be too small.
- **The specification is trusted** (variant 8): the printer as written is our reading of
  "repeat … until … the desired length", and `fits` of "matching all of the known colors".
- **Parsing is trusted**, beyond refusing unknown characters and empty lines.
- **The compiler and node** are trusted to run what the checker accepted.

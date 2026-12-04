const $hostListDir = (d) => { try { return '+' + globalThis.process.getBuiltinModule('node:fs').readdirSync(d).join('\0'); } catch (e) { if (e && e.code === 'ENOENT') return ''; throw e; } };
const $hostPathKind = (p) => { try { const $s = globalThis.process.getBuiltinModule('node:fs').statSync(p); return $s.isFile() ? 1n : $s.isDirectory() ? 2n : 3n; } catch (e) { if (e && e.code === 'ENOENT') return 0n; throw e; } };
const $hostMakeDir = (d) => typeof globalThis.process.getBuiltinModule('node:fs').mkdirSync(d, { recursive: true }) === 'string';
const $u8is = (() => { const $a = globalThis.Reflect.apply, $g = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype), globalThis.Symbol.toStringTag).get; return (v) => $a($g, v, []) === 'Uint8Array'; })();
const $ffiBad = (f, w, r, d) => { throw new Error('foreign function `' + f + '`: ' + w + ' (it is ' + (d !== undefined ? d : r === undefined ? 'undefined' : r === null ? 'null' : typeof r === 'function' ? 'a function' : typeof r === 'object' ? 'an object' : 'the ' + typeof r + ' ' + String(r)) + ')'); };
const $ffiGlobal = (n) => { const $v = globalThis[n]; return typeof $v === 'function' ? $v : $ffiBad(n, 'it must name a function of the JavaScript global scope', $v); };
const $ffiNode = (m, n) => { const $v = globalThis.process.getBuiltinModule(m)[n]; return typeof $v === 'function' ? $v : $ffiBad(n, 'it must name a function exported by ' + m, $v); };
const $ffiOutInt = (f, w, x) => x >= -9007199254740991n && x <= 9007199254740991n ? Number(x) : $ffiBad(f, w + ' must fit a JavaScript number exactly, within +/-(2^53 - 1)', x, String(x));
const $ffiInInt = (f, r) => typeof r === 'bigint' ? r : Number.isInteger(r) ? BigInt(r) : $ffiBad(f, 'its result must be an Int, an integral JavaScript number', r);
const $ffiInStr = (f, r) => typeof r === 'string' ? r : $ffiBad(f, 'its result must be a String', r);
const $ffiInBool = (f, r) => typeof r === 'boolean' ? r : $ffiBad(f, 'its result must be a Bool', r);
const $ffiInBytes = (f, r) => $u8is(r) ? r : $ffiBad(f, 'its result must be Bytes, a Uint8Array', r);
const $irr = () => $irr;

const $v$IO$0 = { tag: "IO" };
const None = { tag: "None" };
const Some = (value) => ({ tag: "Some", value });

const Z = { tag: "Z" };
const S = (pred) => ({ tag: "S", pred });

const Nil = { tag: "Nil" };
const Cons = (head, tail) => ({ tag: "Cons", head, tail });

const VNil = { tag: "VNil" };
const VCons = (head, tail) => ({ tag: "VCons", head, tail });

const Refl = { tag: "Refl" };

const Color = "Color";
const R = { tag: "R" };
const O = { tag: "O" };
const Y = { tag: "Y" };
const G = { tag: "G" };
const B = { tag: "B" };
const V = { tag: "V" };

const Spot = "Spot";
const Seen = (c) => ({ tag: "Seen", c });
const Smudged = { tag: "Smudged" };

const Program = "Program";
const MkProgram = (k, ins) => ({ tag: "MkProgram", k, ins });

const Plan = (codes) => "Plan";
const Done = { tag: "Done" };
const Next = (prog, more) => ({ tag: "Next", prog, more });

const String$whas$wEq = { eq: ($x0, $x1) => $x0 === $x1 };

function showInt(n) {
  return n < 0n ? "-" + showIntGo(0n - n, 0n - n) : showIntGo(n, n);
}

function showIntGo(n, fuel) {
  return n < 10n || fuel <= 0n ? digit(n) : showIntGo(idiv(n, 10n), fuel - 1n) + digit(n % 10n);
}

function idiv(n, d) {
  {
    const $a = n - (d === 0n ? 0n : n % d);
    return d === 0n ? 0n : $a / d;
  }
}

function digit(d) {
  return "0123456789".slice(Number(d), Number(d + 1n));
}

function lengthAcc($p0, $p1) {
  while (true) {
    let xs = $p0;
    let acc = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return acc; }
      default: { let t = $v.tail; $p0 = t; $p1 = acc + 1n; continue; }
    }
  }
}

function lengthNat($p0) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let xs = $p0;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { let $b = Z; if ($t === undefined) {
  return $b;
} else {
  $t.pred = $b;
  return $h;
} }
      default: { let t = $v.tail; let $n = S(undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.pred = $n;
} $t = $n; $p0 = t; continue; }
    }
  }
}

function reverseOnto($p0, $p1) {
  while (true) {
    let xs = $p0;
    let acc = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return acc; }
      default: { let h = $v.head; let t = $v.tail; $p0 = t; $p1 = Cons(h, acc); continue; }
    }
  }
}

const fsExists = (path) => $ffiInBool("fsExists", $ffiNode("node:fs", "existsSync")(path));

const fsReadText = (path, encoding) => $ffiInStr("fsReadText", $ffiNode("node:fs", "readFileSync")(path, encoding));

const fsReadBytes = (path) => $ffiInBytes("fsReadBytes", $ffiNode("node:fs", "readFileSync")(path));

const fsWriteText = (path, s) => void $ffiNode("node:fs", "writeFileSync")(path, s);

const fsWriteBytes = (path, b) => void $ffiNode("node:fs", "writeFileSync")(path, b);

const fsUnlink = (path) => void $ffiNode("node:fs", "unlinkSync")(path);

function readText(path) {
  const here = fsExists(path);
  if (!here) {
    return None;
  } else {
}
  const t = fsReadText(path, "utf8");
  return Some(t);
}

function args() {
  const n = BigInt(process.argv.length - 2);
  let acc = Nil;
  {
    let i = n - 1n;
    let $forfirst = true;
    while (true) {
      if (!$forfirst) {
        i = i - 1n;
      } else {
}
      $forfirst = false;
      if (!((i >= 0n))) {
        break;
      } else {
}
      acc = Cons(process.argv[Number(i) + 2], acc);
    }
  }
  return acc;
}

function stringSplit(s, sep) {
  return s.split(sep).reduceRight(($x5, $x6) => Cons($x6, $x5), Nil);
}

function isSpace(c) {
  return c === " " || c === "\t" || c === "\n" || c === "\r";
}

function trimStart(s) {
  return trimStartAt(s, 0n, BigInt(s.length));
}

function trimStartAt($p0, $p1, $p2) {
  while (true) {
    let s = $p0;
    let i = $p1;
    let rem = $p2;
    if (rem <= 0n) {
      return "";
    } else {
      if (isSpace(s.charAt(Number(i)))) {
        $p0 = s;
        $p1 = i + 1n;
        $p2 = rem - 1n;
        continue;
      } else {
        return s.slice(Number(i), Number(BigInt(s.length)));
      }
    }
  }
}

function trimEnd(s) {
  const $cse0 = BigInt(s.length);
  return trimEndAt(s, $cse0, $cse0);
}

function trimEndAt($p0, $p1, $p2) {
  while (true) {
    let s = $p0;
    let j = $p1;
    let rem = $p2;
    if (rem <= 0n) {
      return "";
    } else {
      if (isSpace(s.charAt(Number(j - 1n)))) {
        $p0 = s;
        $p1 = j - 1n;
        $p2 = rem - 1n;
        continue;
      } else {
        return s.slice(Number(0n), Number(j));
      }
    }
  }
}

function fromList($p0) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let xs = $p0;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { let $b = VNil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; let $n = VCons(h, undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.tail = $n;
} $t = $n; $p0 = t; continue; }
    }
  }
}

function arrayFill(n, x) {
  const a = [];
  {
    let i = 0n;
    let $forfirst = true;
    while (true) {
      if (!$forfirst) {
        i = i + 1n;
      } else {
}
      $forfirst = false;
      if (!((i < n))) {
        break;
      } else {
}
      {
        const $x1 = a;
        const $x2 = x;
        $x1.push($x2);
      }
    }
  }
  return a;
}

function arrayGetOr(a, i, d) {
  return i >= 0n && Number(i) < a.length ? a[Number(i)] : d;
}

function arrayToList(a) {
  let acc = Nil;
  const n = BigInt(a.length);
  {
    let i = n - 1n;
    let $forfirst = true;
    while (true) {
      if (!$forfirst) {
        i = i - 1n;
      } else {
}
      $forfirst = false;
      if (!((i >= 0n))) {
        break;
      } else {
}
      acc = ((($x2, $x4) => $x2 >= 0n && Number($x2) < a.length ? Cons(a[Number($x2)], acc) : $x4))(i, acc);
    }
  }
  return acc;
}

function whenTrue(b, k, no) {
  return b ? k($irr) : no;
}

function Color$whas$wEq$m$eq($a, $b) {
  const $s = $a;
  switch ($s.tag) {
    case "R": { const $s$1 = $b; switch ($s$1.tag) {
  case "R": { return true; }
  case "O":
  case "Y":
  case "G":
  case "B":
  default: return false;
} }
    case "O": { const $s$1 = $b; switch ($s$1.tag) {
  case "R": { return false; }
  case "O": { return true; }
  case "Y":
  case "G":
  case "B":
  default: return false;
} }
    case "Y": { const $s$1 = $b; switch ($s$1.tag) {
  case "R":
  case "O": { return false; }
  case "Y": { return true; }
  case "G":
  case "B":
  default: return false;
} }
    case "G": { const $s$1 = $b; switch ($s$1.tag) {
  case "R":
  case "O":
  case "Y": { return false; }
  case "G": { return true; }
  case "B":
  default: return false;
} }
    case "B": { const $s$1 = $b; switch ($s$1.tag) {
  case "R":
  case "O":
  case "Y":
  case "G": { return false; }
  case "B": { return true; }
  default: return false;
} }
    default: { const $s$1 = $b; switch ($s$1.tag) {
  case "R":
  case "O":
  case "Y":
  case "G":
  case "B": { return false; }
  default: return true;
} }
  }
}

function countNat($p0, $p1) {
  while (true) {
    let n = $p0;
    let acc = $p1;
    let $v = n;
    switch ($v.tag) {
      case "Z": { return acc; }
      default: { let p = $v.pred; $p0 = p; $p1 = acc + 1n; continue; }
    }
  }
}

function size(prog) {
  return countNat(S(prog.k), 0n);
}

function natEq($p0, $p1) {
  while (true) {
    let a = $p0;
    let b = $p1;
    let $v = a;
    switch ($v.tag) {
      case "Z": { let $v1 = b; switch ($v1.tag) {
  case "Z": { return true; }
  default: return false;
} }
      default: { let p = $v.pred; let $v1 = b; switch ($v1.tag) {
  case "Z": { return false; }
  default: { let q = $v1.pred; $p0 = p; $p1 = q; continue; }
} }
    }
  }
}

function nextSlot(s, k) {
  return natEq(s, k) ? Z : S(s);
}

function at($p0, $p1) {
  while (true) {
    let ins = $p0;
    let s = $p1;
    let $v = ins;
    {
      let c = $v.head;
      let more = $v.tail;
      let $v1 = s;
      switch ($v1.tag) {
        case "Z": { return c; }
        default: { let t = $v1.pred; let $v2 = more; switch ($v2.tag) {
  case "VNil": { return c; }
  default: { $p0 = more; $p1 = t; continue; }
} }
      }
    }
  }
}

function shows(spot, c) {
  const $s = spot;
  switch ($s.tag) {
    case "Seen": { return Color$whas$wEq$m$eq($s.c, c); }
    default: return true;
  }
}

function printsFrom($p0, $p1, $p2, $p3) {
  while (true) {
    let k = $p0;
    let ins = $p1;
    let s = $p2;
    let code = $p3;
    let $v = code;
    switch ($v.tag) {
      case "Nil": { return true; }
      default: { let spot = $v.head; let rest = $v.tail; if (shows(spot, at(ins, s))) {
  $p0 = k;
  $p1 = ins;
  $p2 = nextSlot(s, k);
  $p3 = rest;
  continue;
} else {
  return false;
} }
    }
  }
}

function reprints(prog, code) {
  return printsFrom(prog.k, prog.ins, Z, code);
}

function NoShorter(code, k) {
  return "(j : Nat, IsTrue(natLt(j, k)), ins : Vec<Color>(S(j))) -> IsFalse(reprints(MkProgram(j, ins), code))";
}

function differs(c, spot) {
  const $s = spot;
  switch ($s.tag) {
    case "Seen": { return !Color$whas$wEq$m$eq(c, $s.c); }
    default: return false;
  }
}

function slotClash($p0, $p1, $p2, $p3, $p4) {
  while (true) {
    let c = $p0;
    let s = $p1;
    let rest = $p2;
    let t = $p3;
    let k = $p4;
    let $v = rest;
    switch ($v.tag) {
      case "Nil": { return false; }
      default: { let spot = $v.head; let more = $v.tail; if (natEq(t, s) && differs(c, spot)) {
  return true;
} else {
  $p0 = c;
  $p1 = s;
  $p2 = more;
  $p3 = nextSlot(t, k);
  $p4 = k;
  continue;
} }
    }
  }
}

function clashesFrom($p0, $p1, $p2) {
  while (true) {
    let code = $p0;
    let t = $p1;
    let k = $p2;
    let $v = code;
    switch ($v.tag) {
      case "Nil": { return false; }
      default: { let spot = $v.head; let rest = $v.tail; let $v1 = spot; switch ($v1.tag) {
  case "Seen": { let c = $v1.c; if (slotClash(c, t, rest, nextSlot(t, k), k)) {
  return true;
} else {
  $p0 = rest;
  $p1 = nextSlot(t, k);
  $p2 = k;
  continue;
} }
  default: { $p0 = rest; $p1 = nextSlot(t, k); $p2 = k; continue; }
} }
    }
  }
}

function clashes(code, k) {
  return clashesFrom(code, Z, k);
}

function shorterAllClash($p0, $p1) {
  while (true) {
    let code = $p0;
    let k = $p1;
    let $v = k;
    switch ($v.tag) {
      case "Z": { return true; }
      default: { let j = $v.pred; if (clashesFrom(code, Z, j)) {
  $p0 = code;
  $p1 = j;
  continue;
} else {
  return false;
} }
    }
  }
}

function tryLength(spots, p) {
  const slots = arrayFill(p, None);
  let fine = true;
  let i = 0n;
  {
    let $forcur = spots;
    while (true) {
      if ($forcur.tag === "Nil") {
        break;
      } else {
}
      const spot = $forcur.head;
      $forcur = $forcur.tail;
      {
        {
          const $s = spot;
          if ($s.tag === "Seen") {
            const c = $s.c;
            {
              const $s = arrayGetOr(slots, ((($a) => p === 0n ? 0n : $a % p))(i), None);
              if ($s.tag === "None") {
                {
                  const $x1 = slots;
                  const $x2 = ((($a) => p === 0n ? 0n : $a % p))(i);
                  const $x3 = Some(c);
                  if ($x2 >= 0n && Number($x2) < $x1.length) {
                    $x1[Number($x2)] = $x3;
                  } else {
}
                }
              } else {
                {
                  const d = $s.value;
                  if (!Color$whas$wEq$m$eq(c, d)) {
                    fine = false;
                  } else {
}
                }
              }
            }
          } else {
            {
}
          }
        }
        i = i + 1n;
      }
    }
  }
  if (!fine) {
    return None;
  } else {
}
  let ins = Nil;
  {
    let $forcur = arrayToList(slots);
    while (true) {
      if ($forcur.tag === "Nil") {
        break;
      } else {
}
      const slot = $forcur.head;
      $forcur = $forcur.tail;
      {
        ins = Cons(((($sw) => {
  switch ($sw.tag) {
    case "Some": { return $sw.value; }
    default: return R;
  }
}))(slot), ins);
      }
    }
  }
  return Some(reverseOnto(ins, Nil));
}

function asProgram(cols) {
  const $s = cols;
  switch ($s.tag) {
    case "Nil": { return None; }
    default: { let c = $s.head; let rest = $s.tail; return Some(MkProgram(lengthNat(rest), VCons(c, fromList(rest)))); }
  }
}

function fewest(spots) {
  const n = lengthAcc(spots, 0n);
  let p = 1n;
  while (true) {
    if (!((p <= n))) {
      break;
    } else {
}
    {
      const $s = tryLength(spots, p);
      if ($s.tag === "Some") {
        return asProgram($s.value);
      } else {
        {
}
      }
    }
    p = p + 1n;
  }
  return None;
}

function fewestAll(codes) {
  let progs = Nil;
  let failed = false;
  {
    let $forcur = codes;
    while (true) {
      if ($forcur.tag === "Nil") {
        break;
      } else {
}
      const code = $forcur.head;
      $forcur = $forcur.tail;
      {
        {
          const $s = fewest(code);
          if ($s.tag === "Some") {
            const prog = $s.value;
            progs = Cons(prog, progs);
          } else {
            {
              failed = true;
            }
          }
        }
      }
    }
  }
  return failed ? None : Some(reverseOnto(progs, Nil));
}

function spotOf(ch) {
  return String$whas$wEq.eq(ch, "r") ? Some(Seen(R)) : String$whas$wEq.eq(ch, "o") ? Some(Seen(O)) : String$whas$wEq.eq(ch, "y") ? Some(Seen(Y)) : String$whas$wEq.eq(ch, "g") ? Some(Seen(G)) : String$whas$wEq.eq(ch, "b") ? Some(Seen(B)) : String$whas$wEq.eq(ch, "v") ? Some(Seen(V)) : String$whas$wEq.eq(ch, "?") ? Some(Smudged) : None;
}

function spotsAcc($p0, $p1) {
  while (true) {
    let chars = $p0;
    let acc = $p1;
    let $v = chars;
    switch ($v.tag) {
      case "Nil": { return Some(reverseOnto(acc, Nil)); }
      default: { let ch = $v.head; let rest = $v.tail; let $v1 = spotOf(ch); switch ($v1.tag) {
  case "None": { return None; }
  default: { let s = $v1.value; $p0 = rest; $p1 = Cons(s, acc); continue; }
} }
    }
  }
}

function barcodeOf(line) {
  return BigInt(line.length) === 0n ? None : spotsAcc(stringSplit(line, ""), Nil);
}

function barcodesAcc($p0, $p1) {
  while (true) {
    let lines = $p0;
    let acc = $p1;
    let $v = lines;
    switch ($v.tag) {
      case "Nil": { return Some(reverseOnto(acc, Nil)); }
      default: { let line = $v.head; let rest = $v.tail; let $v1 = barcodeOf(line); switch ($v1.tag) {
  case "None": { return None; }
  default: { let code = $v1.value; $p0 = rest; $p1 = Cons(code, acc); continue; }
} }
    }
  }
}

function parseBarcodes(txt) {
  const body = trimEnd(trimStart(txt));
  return BigInt(body.length) === 0n ? Some(Nil) : barcodesAcc(stringSplit(body, "\n"), Nil);
}

function planTotal($p0, $p1) {
  while (true) {
    let plan = $p0;
    let acc = $p1;
    let $v = plan;
    switch ($v.tag) {
      case "Done": { return acc; }
      default: { let prog = $v.prog; let more = $v.more; $p0 = more; $p1 = acc + size(prog); continue; }
    }
  }
}

function certifyOne(code, prog, plan) {
  return whenTrue(reprints(prog, code), (prints) => whenTrue(shorterAllClash(code, prog.k), (clash) => Some(Next(prog, plan)), None), None);
}

function revOnto($p0, $p1) {
  while (true) {
    let xs = $p0;
    let ys = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return ys; }
      default: { let x = $v.head; let rest = $v.tail; $p0 = rest; $p1 = Cons(x, ys); continue; }
    }
  }
}

function revRev($p0, $p1) {
  while (true) {
    let xs = $p0;
    let ys = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return Refl; }
      default: { let x = $v.head; let rest = $v.tail; $p0 = rest; $p1 = Cons(x, ys); continue; }
    }
  }
}

function certifyBack($p0, $p1, $p2) {
  while (true) {
    let back = $p0;
    let progs = $p1;
    let plan = $p2;
    let $v = back;
    switch ($v.tag) {
      case "Nil": { let $v1 = progs; switch ($v1.tag) {
  case "Nil": { return Some(plan); }
  default: return None;
} }
      default: { let code = $v.head; let rest = $v.tail; let $v1 = progs; switch ($v1.tag) {
  case "Nil": { return None; }
  default: { let prog = $v1.head; let more = $v1.tail; let $v2 = certifyOne(code, prog, plan); switch ($v2.tag) {
  case "None": { return None; }
  default: { let next = $v2.value; $p0 = rest; $p1 = more; $p2 = next; continue; }
} }
} }
    }
  }
}

function castOption(same, found) {
  const $s = found;
  switch ($s.tag) {
    case "None": { return None; }
    default: return Some($s.value);
  }
}

function certify(codes, progs) {
  return castOption(revRev(codes, Nil), certifyBack(revOnto(codes, Nil), revOnto(progs, Nil), Done));
}

function main() {
  const path = ((($sw) => {
  switch ($sw.tag) {
    case "Cons": { return $sw.head; }
    default: return "day04/input";
  }
}))(args());
  const txt = ((($sw) => {
  switch ($sw.tag) {
    case "Some": { return $sw.value; }
    default: return "";
  }
}))(readText(path));
  ((($v) => console.log(typeof $v === "bigint" ? $v.toString() : $v)))(((($sw) => {
  switch ($sw.tag) {
    case "Some": { let codes = $sw.value; {
  const $sw = fewestAll(codes);
  switch ($sw.tag) {
    case "Some": { let progs = $sw.value; {
  const $sw = certify(codes, progs);
  switch ($sw.tag) {
    case "Some": { let plan = $sw.value; return showInt(planTotal(plan, 0n)); }
    default: return "no certified answer";
  }
} }
    default: return "no certified answer";
  }
} }
    default: return "not a list of barcodes of r, o, y, g, b, v and '?'";
  }
}))(parseBarcodes(txt)));
}
main();

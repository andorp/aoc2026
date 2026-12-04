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
const Option = () => "Option";
const None = { tag: "None" };
const Some = (value) => ({ tag: "Some", value });

const Nat = "Nat";
const Z = { tag: "Z" };
const S = (pred) => ({ tag: "S", pred });

const Pair = () => "Pair";
const MkPair = (fst, snd) => ({ tag: "MkPair", fst, snd });

const List = () => "List";
const Nil = { tag: "Nil" };
const Cons = (head, tail) => ({ tag: "Cons", head, tail });

const PathKind = "PathKind";
const Missing = { tag: "Missing" };
const File = { tag: "File" };
const Dir = { tag: "Dir" };
const Other = { tag: "Other" };

const Absurd = "Absurd";

const Truth = "Truth";

const Color = "Color";
const R = { tag: "R" };
const O = { tag: "O" };
const Y = { tag: "Y" };
const G = { tag: "G" };
const B = { tag: "B" };
const V = { tag: "V" };

const Leg = () => "Leg";
const MkLeg = (n) => ({ tag: "MkLeg", n });

const Trip = (from) => "Trip";
const Done = { tag: "Done" };
const Step = (to, l, rest) => ({ tag: "Step", to, l, rest });

const Bag = "Bag";
const MkBag = (r, o, y, g, b, v) => ({ tag: "MkBag", r, o, y, g, b, v });

const Pick = "Pick";
const MkPick = (color, left) => ({ tag: "MkPick", color, left });

const Rearranged = (program) => "Rearranged";
const MkRearranged = (out) => ({ tag: "MkRearranged", out });

const Eq = (A) => "{ eq : (A, A) -> Bool }";

const Ord = (A) => "{ cmp : (A, A) -> Int }";

const Show = (A) => "{ show : (A) -> String }";

const Append = (L) => "{ append : (L, L) -> L }";

const ToString = (A) => "{ toString : (A) -> String }";

const String$whas$wEq = { eq: ($x0, $x1) => $x0 === $x1 };

const String$whas$wOrd = { cmp: strCmp };

const String$whas$wShow = { show: (s) => s };

const String$whas$wAppend = { append: ($x0, $x1) => $x0 + $x1 };

const Int$whas$wEq = { eq: (x, y) => x === y };

const Int$whas$wOrd = { cmp: (x, y) => x - y };

const Int$whas$wShow = { show: (x) => showInt(x) };

const Bool$whas$wEq = { eq: (x, y) => x ? y : !y };

const Bool$whas$wOrd = { cmp: (x, y) => x ? y ? 0n : 1n : y ? 0n - 1n : 0n };

const Bool$whas$wShow = { show: (b) => b ? "true" : "false" };

const String$whas$wToString = { toString: (s) => s };

const Int$whas$wToString = { toString: (x) => showInt(x) };

const Bool$whas$wToString = { toString: (b) => b ? "true" : "false" };

function showInt(n) {
  return n < 0n ? "-" + showIntGo(0n - n, 0n - n) : showIntGo(n, n);
}

function showIntGo(n, fuel) {
  return n < 10n || fuel <= 0n ? digit(n) : showIntGo(idiv(n, 10n), fuel - 1n) + digit(((($a, $b) => $b === 0n ? 0n : $a % $b))(n, 10n));
}

function idiv(n, d) {
  return ((($a, $b) => $b === 0n ? 0n : $a / $b))(n - ((($a, $b) => $b === 0n ? 0n : $a % $b))(n, d), d);
}

function digit(d) {
  return "0123456789".slice(Number(d), Number(d + 1n));
}

function strCmp(a, b) {
  return a === b ? 0n : a <= b ? 0n - 1n : 1n;
}

function Option$x$u$x$whas$wEq($d$Eq$A) {
  return { eq: ($a, $b) => Option$x$u$x$whas$wEq$m$eq($d$Eq$A, $a, $b) };
}

function Option$x$u$x$whas$wEq$m$eq($d$Eq$A, $a, $b) {
  {
    const $sw = $a;
    switch ($sw.tag) {
      case "None": { {
  const $sw = $b;
  switch ($sw.tag) {
    case "None": { return true; }
    default: return false;
  }
} }
      default: { let $a0 = $sw.value; {
  const $sw = $b;
  switch ($sw.tag) {
    case "None": { return false; }
    default: { let $b0 = $sw.value; return $d$Eq$A.eq($a0, $b0); }
  }
} }
    }
  }
}

function Option$x$u$x$whas$wShow($d$Show$A) {
  return { show: ($a) => Option$x$u$x$whas$wShow$m$show($d$Show$A, $a) };
}

function Option$x$u$x$whas$wShow$m$show($d$Show$A, $a) {
  {
    const $sw = $a;
    switch ($sw.tag) {
      case "None": { return "None"; }
      default: { let $a0 = $sw.value; return "Some(" + ($d$Show$A.show($a0) + ")"); }
    }
  }
}

function Option$x$u$x$whas$wOrd($d$Ord$A) {
  return { cmp: ($a, $b) => Option$x$u$x$whas$wOrd$m$cmp($d$Ord$A, $a, $b) };
}

function Option$x$u$x$whas$wOrd$m$cmp($d$Ord$A, $a, $b) {
  {
    const $sw = $a;
    switch ($sw.tag) {
      case "None": { {
  const $sw = $b;
  switch ($sw.tag) {
    case "None": { return 0n; }
    default: return 0n - 1n;
  }
} }
      default: { let $a0 = $sw.value; {
  const $sw = $b;
  switch ($sw.tag) {
    case "None": { return 1n; }
    default: { let $b0 = $sw.value; return $d$Ord$A.cmp($a0, $b0); }
  }
} }
    }
  }
}

function isSome(o) {
  {
    const $sw = o;
    switch ($sw.tag) {
      case "None": { return false; }
      default: return true;
    }
  }
}

function isNone(o) {
  {
    const $sw = o;
    switch ($sw.tag) {
      case "None": { return true; }
      default: return false;
    }
  }
}

function withDefault(d, o) {
  {
    const $sw = o;
    switch ($sw.tag) {
      case "None": { return d; }
      default: return $sw.value;
    }
  }
}

function optionMap(f, o) {
  {
    const $sw = o;
    switch ($sw.tag) {
      case "None": { return None; }
      default: { let a = $sw.value; return Some(f(a)); }
    }
  }
}

function optionThen(o, f) {
  {
    const $sw = o;
    switch ($sw.tag) {
      case "None": { return None; }
      default: { let a = $sw.value; return f(a); }
    }
  }
}

function optionOr(o, alt) {
  {
    const $sw = o;
    switch ($sw.tag) {
      case "None": { return alt; }
      default: return o;
    }
  }
}

function optionCase(none, some, o) {
  {
    const $sw = o;
    switch ($sw.tag) {
      case "None": { return none; }
      default: { let a = $sw.value; return some(a); }
    }
  }
}

function Nat$whas$wEq$m$eq($p0, $p1) {
  while (true) {
    let $a = $p0;
    let $b = $p1;
    let $v = $a;
    switch ($v.tag) {
      case "Z": { let $v1 = $b; switch ($v1.tag) {
  case "Z": { return true; }
  default: return false;
} }
      default: { let $a0 = $v.pred; let $v1 = $b; switch ($v1.tag) {
  case "Z": { return false; }
  default: { let $b0 = $v1.pred; $p0 = $a0; $p1 = $b0; continue; }
} }
    }
  }
}

const Nat$whas$wEq = { eq: Nat$whas$wEq$m$eq };

function Nat$whas$wShow$m$show($a) {
  {
    const $sw = $a;
    switch ($sw.tag) {
      case "Z": { return "Z"; }
      default: { let $a0 = $sw.pred; return "S(" + (Nat$whas$wShow$m$show($a0) + ")"); }
    }
  }
}

const Nat$whas$wShow = { show: Nat$whas$wShow$m$show };

function Nat$whas$wOrd$m$cmp($p0, $p1) {
  while (true) {
    let $a = $p0;
    let $b = $p1;
    let $v = $a;
    switch ($v.tag) {
      case "Z": { let $v1 = $b; switch ($v1.tag) {
  case "Z": { return 0n; }
  default: return 0n - 1n;
} }
      default: { let $a0 = $v.pred; let $v1 = $b; switch ($v1.tag) {
  case "Z": { return 1n; }
  default: { let $b0 = $v1.pred; $p0 = $a0; $p1 = $b0; continue; }
} }
    }
  }
}

const Nat$whas$wOrd = { cmp: Nat$whas$wOrd$m$cmp };

function natAdd($p0, $p1) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let a = $p0;
    let b = $p1;
    let $v = a;
    switch ($v.tag) {
      case "Z": { let $b = b; if ($t === undefined) {
  return $b;
} else {
  $t.pred = $b;
  return $h;
} }
      default: { let p = $v.pred; let $n = S(undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.pred = $n;
} $t = $n; $p0 = p; $p1 = b; continue; }
    }
  }
}

function natMul($p0, $p1) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let a = $p0;
    let b = $p1;
    let $v = a;
    switch ($v.tag) {
      case "Z": { let $b = Z; if ($t === undefined) {
  return $b;
} else {
  $t.pred = $b;
  return $h;
} }
      default: { let p = $v.pred; let $ap = b; while (true) {
  if ($ap.tag !== "S") {
    break;
  } else {
}
  let $an = S(undefined);
  if ($t === undefined) {
    $h = $an;
  } else {
    $t.pred = $an;
  }
  $t = $an;
  $ap = $ap.pred;
} $p0 = p; $p1 = b; continue; }
    }
  }
}

function natSub($p0, $p1) {
  while (true) {
    let a = $p0;
    let b = $p1;
    let $v = b;
    switch ($v.tag) {
      case "Z": { return a; }
      default: { let q = $v.pred; let $v1 = a; switch ($v1.tag) {
  case "Z": { return Z; }
  default: { let p = $v1.pred; $p0 = p; $p1 = q; continue; }
} }
    }
  }
}

function natLeq($p0, $p1) {
  while (true) {
    let a = $p0;
    let b = $p1;
    let $v = a;
    switch ($v.tag) {
      case "Z": { return true; }
      default: { let p = $v.pred; let $v1 = b; switch ($v1.tag) {
  case "Z": { return false; }
  default: { let q = $v1.pred; $p0 = p; $p1 = q; continue; }
} }
    }
  }
}

function natLt(a, b) {
  return natLeq(S(a), b);
}

function natMax(a, b) {
  return natLeq(a, b) ? b : a;
}

function natMin(a, b) {
  return natLeq(a, b) ? a : b;
}

function natIsZero(n) {
  {
    const $sw = n;
    switch ($sw.tag) {
      case "Z": { return true; }
      default: return false;
    }
  }
}

function natToInt(n) {
  {
    const $sw = n;
    switch ($sw.tag) {
      case "Z": { return 0n; }
      default: { let p = $sw.pred; return 1n + natToInt(p); }
    }
  }
}

const Nat$whas$wToString = { toString: (n) => showInt(natToInt(n)) };

function intToNat($p0) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let n = $p0;
    if (n <= 0n) {
      let $b = Z;
      if ($t === undefined) {
        return $b;
      } else {
        $t.pred = $b;
        return $h;
      }
    } else {
      let $n = S(undefined);
      if ($t === undefined) {
        $h = $n;
      } else {
        $t.pred = $n;
      }
      $t = $n;
      $p0 = n - 1n;
      continue;
    }
  }
}

function Pair$x$u$c$w$u$x$whas$wEq($d$Eq$A, $d$Eq$B) {
  return { eq: ($a, $b) => Pair$x$u$c$w$u$x$whas$wEq$m$eq($d$Eq$A, $d$Eq$B, $a, $b) };
}

function Pair$x$u$c$w$u$x$whas$wEq$m$eq($d$Eq$A, $d$Eq$B, $a, $b) {
  {
    const $sw = $a;
    let $a0 = $sw.fst;
    let $a1 = $sw.snd;
    {
      const $sw = $b;
      let $b0 = $sw.fst;
      let $b1 = $sw.snd;
      return $d$Eq$A.eq($a0, $b0) && $d$Eq$B.eq($a1, $b1);
    }
  }
}

function Pair$x$u$c$w$u$x$whas$wShow($d$Show$A, $d$Show$B) {
  return { show: ($a) => Pair$x$u$c$w$u$x$whas$wShow$m$show($d$Show$A, $d$Show$B, $a) };
}

function Pair$x$u$c$w$u$x$whas$wShow$m$show($d$Show$A, $d$Show$B, $a) {
  {
    const $sw = $a;
    let $a0 = $sw.fst;
    let $a1 = $sw.snd;
    return "MkPair(" + ($d$Show$A.show($a0) + (", " + ($d$Show$B.show($a1) + ")")));
  }
}

function Pair$x$u$c$w$u$x$whas$wOrd($d$Ord$A, $d$Ord$B) {
  return { cmp: ($a, $b) => Pair$x$u$c$w$u$x$whas$wOrd$m$cmp($d$Ord$A, $d$Ord$B, $a, $b) };
}

function Pair$x$u$c$w$u$x$whas$wOrd$m$cmp($d$Ord$A, $d$Ord$B, $a, $b) {
  {
    const $sw = $a;
    let $a0 = $sw.fst;
    let $a1 = $sw.snd;
    {
      const $sw = $b;
      let $b0 = $sw.fst;
      let $b1 = $sw.snd;
      return ((($c) => $c !== 0n ? $c : $d$Ord$B.cmp($a1, $b1)))($d$Ord$A.cmp($a0, $b0));
    }
  }
}

function fst(p) {
  {
    const $sw = p;
    return $sw.fst;
  }
}

function snd(p) {
  {
    const $sw = p;
    return $sw.snd;
  }
}

function swap(p) {
  {
    const $sw = p;
    let a = $sw.fst;
    let b = $sw.snd;
    return MkPair(b, a);
  }
}

function uncurry(f, p) {
  {
    const $sw = p;
    let a = $sw.fst;
    let b = $sw.snd;
    return f(a, b);
  }
}

function curry(f, a, b) {
  return f(MkPair(a, b));
}

function mapFst(f, p) {
  {
    const $sw = p;
    let a = $sw.fst;
    let b = $sw.snd;
    return MkPair(f(a), b);
  }
}

function mapSnd(f, p) {
  {
    const $sw = p;
    let a = $sw.fst;
    let b = $sw.snd;
    return MkPair(a, f(b));
  }
}

function List$x$u$x$whas$wEq($d$Eq$A) {
  return { eq: ($a, $b) => List$x$u$x$whas$wEq$m$eq($d$Eq$A, $a, $b) };
}

function List$x$u$x$whas$wEq$m$eq($p0, $p1, $p2) {
  while (true) {
    let $d$Eq$A = $p0;
    let $a = $p1;
    let $b = $p2;
    let $v = $a;
    switch ($v.tag) {
      case "Nil": { let $v1 = $b; switch ($v1.tag) {
  case "Nil": { return true; }
  default: return false;
} }
      default: { let $a0 = $v.head; let $a1 = $v.tail; let $v1 = $b; switch ($v1.tag) {
  case "Nil": { return false; }
  default: { let $b0 = $v1.head; let $b1 = $v1.tail; if ($d$Eq$A.eq($a0, $b0)) {
  $p0 = $d$Eq$A;
  $p1 = $a1;
  $p2 = $b1;
  continue;
} else {
  return false;
} }
} }
    }
  }
}

function List$x$u$x$whas$wShow($d$Show$A) {
  return { show: ($a) => List$x$u$x$whas$wShow$m$show($d$Show$A, $a) };
}

function List$x$u$x$whas$wShow$m$show($d$Show$A, $a) {
  {
    const $sw = $a;
    switch ($sw.tag) {
      case "Nil": { return "Nil"; }
      default: { let $a0 = $sw.head; let $a1 = $sw.tail; return "Cons(" + ($d$Show$A.show($a0) + (", " + (List$x$u$x$whas$wShow$m$show($d$Show$A, $a1) + ")"))); }
    }
  }
}

function List$x$u$x$whas$wOrd($d$Ord$A) {
  return { cmp: ($a, $b) => List$x$u$x$whas$wOrd$m$cmp($d$Ord$A, $a, $b) };
}

function List$x$u$x$whas$wOrd$m$cmp($d$Ord$A, $a, $b) {
  {
    const $sw = $a;
    switch ($sw.tag) {
      case "Nil": { {
  const $sw = $b;
  switch ($sw.tag) {
    case "Nil": { return 0n; }
    default: return 0n - 1n;
  }
} }
      default: { let $a0 = $sw.head; let $a1 = $sw.tail; {
  const $sw = $b;
  switch ($sw.tag) {
    case "Nil": { return 1n; }
    default: { let $b0 = $sw.head; let $b1 = $sw.tail; return ((($c) => $c !== 0n ? $c : List$x$u$x$whas$wOrd$m$cmp($d$Ord$A, $a1, $b1)))($d$Ord$A.cmp($a0, $b0)); }
  }
} }
    }
  }
}

function List$x$u$x$whas$wAppend() {
  return { append: appendList };
}

function appendList($p0, $p1) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let xs = $p0;
    let ys = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { let $b = ys; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; let $n = Cons(h, undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.tail = $n;
} $t = $n; $p0 = t; $p1 = ys; continue; }
    }
  }
}

function singleton(x) {
  return Cons(x, Nil);
}

function replicate($p0, $p1) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let n = $p0;
    let x = $p1;
    let $v = n;
    switch ($v.tag) {
      case "Z": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let k = $v.pred; let $n = Cons(x, undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.tail = $n;
} $t = $n; $p0 = k; $p1 = x; continue; }
    }
  }
}

function range(lo, hi) {
  return rangeFrom(lo, intToNat(hi - lo));
}

function rangeFrom($p0, $p1) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let lo = $p0;
    let count = $p1;
    let $v = count;
    switch ($v.tag) {
      case "Z": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let k = $v.pred; let $n = Cons(lo, undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.tail = $n;
} $t = $n; $p0 = lo + 1n; $p1 = k; continue; }
    }
  }
}

function iterateN($p0, $p1, $p2) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let n = $p0;
    let f = $p1;
    let x = $p2;
    let $v = n;
    switch ($v.tag) {
      case "Z": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let k = $v.pred; let $n = Cons(x, undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.tail = $n;
} $t = $n; $p0 = k; $p1 = f; $p2 = f(x); continue; }
    }
  }
}

function fable$nlist$m$isEmpty(xs) {
  {
    const $sw = xs;
    switch ($sw.tag) {
      case "Nil": { return true; }
      default: return false;
    }
  }
}

function length(xs) {
  return lengthAcc(xs, 0n);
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

function head(xs) {
  {
    const $sw = xs;
    switch ($sw.tag) {
      case "Nil": { return None; }
      default: { let h = $sw.head; return Some(h); }
    }
  }
}

function tail(xs) {
  {
    const $sw = xs;
    switch ($sw.tag) {
      case "Nil": { return None; }
      default: { let t = $sw.tail; return Some(t); }
    }
  }
}

function last($p0) {
  while (true) {
    let xs = $p0;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return None; }
      default: { let h = $v.head; let t = $v.tail; let $v1 = t; switch ($v1.tag) {
  case "Nil": { return Some(h); }
  default: { $p0 = t; continue; }
} }
    }
  }
}

function nth($p0, $p1) {
  while (true) {
    let i = $p0;
    let xs = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return None; }
      default: { let h = $v.head; let t = $v.tail; if (i <= 0n) {
  return Some(h);
} else {
  $p0 = i - 1n;
  $p1 = t;
  continue;
} }
    }
  }
}

function map($p0, $p1) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let f = $p0;
    let xs = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; let $n = Cons(f(h), undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.tail = $n;
} $t = $n; $p0 = f; $p1 = t; continue; }
    }
  }
}

function mapIndexed(f, xs) {
  return mapIndexedFrom(0n, f, xs);
}

function mapIndexedFrom($p0, $p1, $p2) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let i = $p0;
    let f = $p1;
    let xs = $p2;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; let $n = Cons(f(i, h), undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.tail = $n;
} $t = $n; $p0 = i + 1n; $p1 = f; $p2 = t; continue; }
    }
  }
}

function filter($p0, $p1) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let p = $p0;
    let xs = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; if (p(h)) {
  let $n = Cons(h, undefined);
  if ($t === undefined) {
    $h = $n;
  } else {
    $t.tail = $n;
  }
  $t = $n;
  $p0 = p;
  $p1 = t;
  continue;
} else {
  $p0 = p;
  $p1 = t;
  continue;
} }
    }
  }
}

function reject(p, xs) {
  return filter((x) => !p(x), xs);
}

function filterMap($p0, $p1) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let f = $p0;
    let xs = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; let $v1 = f(h); switch ($v1.tag) {
  case "None": { $p0 = f; $p1 = t; continue; }
  default: { let b = $v1.value; let $n = Cons(b, undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.tail = $n;
} $t = $n; $p0 = f; $p1 = t; continue; }
} }
    }
  }
}

function catOptions(xs) {
  return filterMap((o) => o, xs);
}

function reverse(xs) {
  return reverseOnto(xs, Nil);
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

function concat($p0) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let xss = $p0;
    let $v = xss;
    switch ($v.tag) {
      case "Nil": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; let $ap = h; while (true) {
  if ($ap.tag !== "Cons") {
    break;
  } else {
}
  let $an = Cons($ap.head, undefined);
  if ($t === undefined) {
    $h = $an;
  } else {
    $t.tail = $an;
  }
  $t = $an;
  $ap = $ap.tail;
} $p0 = t; continue; }
    }
  }
}

function concatMap(f, xs) {
  return concat(map(f, xs));
}

function intersperse(sep, xs) {
  {
    const $sw = xs;
    switch ($sw.tag) {
      case "Nil": { return Nil; }
      default: { let h = $sw.head; let t = $sw.tail; return Cons(h, prependEach(sep, t)); }
    }
  }
}

function prependEach(sep, xs) {
  {
    const $sw = xs;
    switch ($sw.tag) {
      case "Nil": { return Nil; }
      default: { let h = $sw.head; let t = $sw.tail; return Cons(sep, Cons(h, prependEach(sep, t))); }
    }
  }
}

function foldr(f, z, xs) {
  {
    const $sw = xs;
    switch ($sw.tag) {
      case "Nil": { return z; }
      default: { let h = $sw.head; let t = $sw.tail; return f(h, foldr(f, z, t)); }
    }
  }
}

function foldl($p0, $p1, $p2) {
  while (true) {
    let f = $p0;
    let z = $p1;
    let xs = $p2;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return z; }
      default: { let h = $v.head; let t = $v.tail; $p0 = f; $p1 = f(z, h); $p2 = t; continue; }
    }
  }
}

function foldAppend($d$Append$A, z, xs) {
  return foldl((acc, x) => $d$Append$A.append(acc, x), z, xs);
}

function sum(xs) {
  return foldl((a, b) => a + b, 0n, xs);
}

function product(xs) {
  return foldl((a, b) => a * b, 1n, xs);
}

function any($p0, $p1) {
  while (true) {
    let p = $p0;
    let xs = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return false; }
      default: { let h = $v.head; let t = $v.tail; if (p(h)) {
  return true;
} else {
  $p0 = p;
  $p1 = t;
  continue;
} }
    }
  }
}

function all($p0, $p1) {
  while (true) {
    let p = $p0;
    let xs = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return true; }
      default: { let h = $v.head; let t = $v.tail; if (p(h)) {
  $p0 = p;
  $p1 = t;
  continue;
} else {
  return false;
} }
    }
  }
}

function fable$nlist$m$count(p, xs) {
  return length(filter(p, xs));
}

function find($p0, $p1) {
  while (true) {
    let p = $p0;
    let xs = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return None; }
      default: { let h = $v.head; let t = $v.tail; if (p(h)) {
  return Some(h);
} else {
  $p0 = p;
  $p1 = t;
  continue;
} }
    }
  }
}

function findIndex(p, xs) {
  return findIndexFrom(0n, p, xs);
}

function findIndexFrom($p0, $p1, $p2) {
  while (true) {
    let i = $p0;
    let p = $p1;
    let xs = $p2;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return None; }
      default: { let h = $v.head; let t = $v.tail; if (p(h)) {
  return Some(i);
} else {
  $p0 = i + 1n;
  $p1 = p;
  $p2 = t;
  continue;
} }
    }
  }
}

function take($p0, $p1) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let n = $p0;
    let xs = $p1;
    if (n <= 0n) {
      let $b = Nil;
      if ($t === undefined) {
        return $b;
      } else {
        $t.tail = $b;
        return $h;
      }
    } else {
      let $v = xs;
      switch ($v.tag) {
        case "Nil": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
        default: { let h = $v.head; let t = $v.tail; let $n = Cons(h, undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.tail = $n;
} $t = $n; $p0 = n - 1n; $p1 = t; continue; }
      }
    }
  }
}

function drop($p0, $p1) {
  while (true) {
    let n = $p0;
    let xs = $p1;
    if (n <= 0n) {
      return xs;
    } else {
      let $v = xs;
      switch ($v.tag) {
        case "Nil": { return Nil; }
        default: { let t = $v.tail; $p0 = n - 1n; $p1 = t; continue; }
      }
    }
  }
}

function takeWhile($p0, $p1) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let p = $p0;
    let xs = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; if (p(h)) {
  let $n = Cons(h, undefined);
  if ($t === undefined) {
    $h = $n;
  } else {
    $t.tail = $n;
  }
  $t = $n;
  $p0 = p;
  $p1 = t;
  continue;
} else {
  let $b = Nil;
  if ($t === undefined) {
    return $b;
  } else {
    $t.tail = $b;
    return $h;
  }
} }
    }
  }
}

function dropWhile($p0, $p1) {
  while (true) {
    let p = $p0;
    let xs = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return Nil; }
      default: { let h = $v.head; let t = $v.tail; if (p(h)) {
  $p0 = p;
  $p1 = t;
  continue;
} else {
  return xs;
} }
    }
  }
}

function span(p, xs) {
  return MkPair(takeWhile(p, xs), dropWhile(p, xs));
}

function partition(p, xs) {
  return MkPair(filter(p, xs), reject(p, xs));
}

function zip(xs, ys) {
  return zipWith((a, b) => MkPair(a, b), xs, ys);
}

function zipWith($p0, $p1, $p2) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let f = $p0;
    let xs = $p1;
    let ys = $p2;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let a = $v.head; let as = $v.tail; let $v1 = ys; switch ($v1.tag) {
  case "Nil": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
  default: { let b = $v1.head; let bs = $v1.tail; let $n = Cons(f(a, b), undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.tail = $n;
} $t = $n; $p0 = f; $p1 = as; $p2 = bs; continue; }
} }
    }
  }
}

function unzip(ps) {
  return MkPair(map(fst, ps), map(snd, ps));
}

function elem($d$Eq$A, x, xs) {
  return any((y) => $d$Eq$A.eq(x, y), xs);
}

function nub($d$Eq$A, xs) {
  return nubSeen($d$Eq$A, xs, Nil);
}

function nubSeen($p0, $p1, $p2) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let $d$Eq$A = $p0;
    let xs = $p1;
    let seen = $p2;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; if (elem($d$Eq$A, h, seen)) {
  $p0 = $d$Eq$A;
  $p1 = t;
  $p2 = seen;
  continue;
} else {
  let $n = Cons(h, undefined);
  if ($t === undefined) {
    $h = $n;
  } else {
    $t.tail = $n;
  }
  $t = $n;
  $p0 = $d$Eq$A;
  $p1 = t;
  $p2 = Cons(h, seen);
  continue;
} }
    }
  }
}

function without($d$Eq$A, xs, ys) {
  return filter((x) => !elem($d$Eq$A, x, ys), xs);
}

function overlaps($d$Eq$A, xs, ys) {
  return any((x) => elem($d$Eq$A, x, ys), xs);
}

function lookup($p0, $p1, $p2) {
  while (true) {
    let $d$Eq$K = $p0;
    let k = $p1;
    let kvs = $p2;
    let $v = kvs;
    switch ($v.tag) {
      case "Nil": { return None; }
      default: { let p = $v.head; let rest = $v.tail; if ($d$Eq$K.eq(k, fst(p))) {
  return Some(snd(p));
} else {
  $p0 = $d$Eq$K;
  $p1 = k;
  $p2 = rest;
  continue;
} }
    }
  }
}

function sort($d$Ord$A, xs) {
  return sortBy((a, b) => $d$Ord$A.cmp(a, b), xs);
}

function sortBy(c, xs) {
  {
    const $sw = xs;
    switch ($sw.tag) {
      case "Nil": { return Nil; }
      default: { let t = $sw.tail; {
  const $sw = t;
  switch ($sw.tag) {
    case "Nil": { return xs; }
    default: return mergeBy(c, sortBy(c, alternate(xs)), sortBy(c, alternate(t)));
  }
} }
    }
  }
}

function alternate($p0) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let xs = $p0;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; let $v1 = t; switch ($v1.tag) {
  case "Nil": { let $b = Cons(h, Nil); if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
  default: { let t2 = $v1.tail; let $n = Cons(h, undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.tail = $n;
} $t = $n; $p0 = t2; continue; }
} }
    }
  }
}

function mergeBy($p0, $p1, $p2) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let c = $p0;
    let xs = $p1;
    let ys = $p2;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { let $b = ys; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let a = $v.head; let as = $v.tail; let $v1 = ys; switch ($v1.tag) {
  case "Nil": { let $b = xs; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
  default: { let b = $v1.head; let bs = $v1.tail; if (c(a, b) <= 0n) {
  let $n = Cons(a, undefined);
  if ($t === undefined) {
    $h = $n;
  } else {
    $t.tail = $n;
  }
  $t = $n;
  $p0 = c;
  $p1 = as;
  $p2 = ys;
  continue;
} else {
  let $n = Cons(b, undefined);
  if ($t === undefined) {
    $h = $n;
  } else {
    $t.tail = $n;
  }
  $t = $n;
  $p0 = c;
  $p1 = xs;
  $p2 = bs;
  continue;
} }
} }
    }
  }
}

function maximum($d$Ord$A, xs) {
  {
    const $sw = xs;
    switch ($sw.tag) {
      case "Nil": { return None; }
      default: { let h = $sw.head; let t = $sw.tail; return Some(foldl((m, x) => $d$Ord$A.cmp(x, m) > 0n ? x : m, h, t)); }
    }
  }
}

function minimum($d$Ord$A, xs) {
  {
    const $sw = xs;
    switch ($sw.tag) {
      case "Nil": { return None; }
      default: { let h = $sw.head; let t = $sw.tail; return Some(foldl((m, x) => $d$Ord$A.cmp(x, m) < 0n ? x : m, h, t)); }
    }
  }
}

function isSorted($p0, $p1) {
  while (true) {
    let $d$Ord$A = $p0;
    let xs = $p1;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return true; }
      default: { let h = $v.head; let t = $v.tail; let $v1 = t; switch ($v1.tag) {
  case "Nil": { return true; }
  default: { let h2 = $v1.head; if ($d$Ord$A.cmp(h, h2) <= 0n) {
  $p0 = $d$Ord$A;
  $p1 = t;
  continue;
} else {
  return false;
} }
} }
    }
  }
}

function joinWith(sep, xs) {
  {
    const $sw = xs;
    switch ($sw.tag) {
      case "Nil": { return ""; }
      default: { let h = $sw.head; let t = $sw.tail; return joinAcc(sep, t, h); }
    }
  }
}

function joinAcc($p0, $p1, $p2) {
  while (true) {
    let sep = $p0;
    let xs = $p1;
    let acc = $p2;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return acc; }
      default: { let h = $v.head; let t = $v.tail; $p0 = sep; $p1 = t; $p2 = acc + (sep + h); continue; }
    }
  }
}

function showList($d$Show$A, xs) {
  return "[" + (joinWith(", ", map((x) => $d$Show$A.show(x), xs)) + "]");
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

function writeText(path, s) {
  return fsWriteText(path, s);
}

function readBytes(path) {
  const here = fsExists(path);
  if (!here) {
    return None;
  } else {
}
  const b = fsReadBytes(path);
  return Some(b);
}

function writeBytes(path, b) {
  return fsWriteBytes(path, b);
}

function listDir(dir) {
  const l = $hostListDir(dir);
  return BigInt(l.length) === 0n ? None : Some(namesOf(l));
}

function namesOf(listing) {
  const n = BigInt(listing.length);
  let acc = Nil;
  let end = n;
  {
    let i = n - 1n;
    let $forfirst = true;
    while (true) {
      if (!$forfirst) {
        i = i - 1n;
      } else {
}
      $forfirst = false;
      if (!((i >= 1n))) {
        break;
      } else {
}
      if (BigInt(listing.charAt(Number(i)).charCodeAt(0) || 0) === 0n) {
        acc = Cons(listing.slice(Number(i + 1n), Number(end)), acc);
        end = i;
      } else {
}
    }
  }
  return n <= 1n ? Nil : Cons(listing.slice(Number(1n), Number(end)), acc);
}

function pathKind(path) {
  const k = $hostPathKind(path);
  return k === 0n ? Missing : k === 1n ? File : k === 2n ? Dir : Other;
}

function makeDir(dir) {
  return $hostMakeDir(dir);
}

function removeFile(path) {
  const here = fsExists(path);
  if (!here) {
    return false;
  } else {
}
  fsUnlink(path);
  return true;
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

function parseIntStr(s) {
  return s.charAt(Number(0n)) === "-" ? 0n - parseIntFrom(s, 1n, BigInt(s.length) - 1n, 0n) : parseIntFrom(s, 0n, BigInt(s.length), 0n);
}

function parseIntFrom($p0, $p1, $p2, $p3) {
  while (true) {
    let s = $p0;
    let i = $p1;
    let rem = $p2;
    let acc = $p3;
    if (rem <= 0n) {
      return acc;
    } else {
      $p0 = s;
      $p1 = i + 1n;
      $p2 = rem - 1n;
      $p3 = acc * 10n + digitVal(s.charAt(Number(i)));
      continue;
    }
  }
}

function digitVal(c) {
  return c === "1" ? 1n : c === "2" ? 2n : c === "3" ? 3n : c === "4" ? 4n : c === "5" ? 5n : c === "6" ? 6n : c === "7" ? 7n : c === "8" ? 8n : c === "9" ? 9n : 0n;
}

function abs(n) {
  return n < 0n ? 0n - n : n;
}

function negate(n) {
  return 0n - n;
}

function signum(n) {
  return n < 0n ? 0n - 1n : n > 0n ? 1n : 0n;
}

function even(n) {
  return ((($a, $b) => $b === 0n ? 0n : $a % $b))(n, 2n) === 0n;
}

function odd(n) {
  return !((((($a, $b) => $b === 0n ? 0n : $a % $b))(n, 2n) === 0n));
}

function gcd(a, b) {
  return gcdGo(abs(a), abs(b), abs(b));
}

function gcdGo($p0, $p1, $p2) {
  while (true) {
    let a = $p0;
    let b = $p1;
    let fuel = $p2;
    if (b <= 0n || fuel <= 0n) {
      return a;
    } else {
      $p0 = b;
      $p1 = ((($a, $b) => $b === 0n ? 0n : $a % $b))(a, b);
      $p2 = fuel - 1n;
      continue;
    }
  }
}

function lcm(a, b) {
  return a === 0n || b === 0n ? 0n : abs(idiv(a * b, gcd(a, b)));
}

function min(a, b) {
  return b < a ? b : a;
}

function max(a, b) {
  return a < b ? b : a;
}

function emod(a, d) {
  return ((($a, $b) => $b === 0n ? 0n : $a % $b))(a, d) < 0n ? ((($a, $b) => $b === 0n ? 0n : $a % $b))(a, d) + abs(d) : ((($a, $b) => $b === 0n ? 0n : $a % $b))(a, d);
}

function ediv(a, d) {
  return ((($a, $b) => $b === 0n ? 0n : $a % $b))(a, d) < 0n ? d < 0n ? ((($a, $b) => $b === 0n ? 0n : $a / $b))(a, d) + 1n : ((($a, $b) => $b === 0n ? 0n : $a / $b))(a, d) - 1n : ((($a, $b) => $b === 0n ? 0n : $a / $b))(a, d);
}

function pow(base, k) {
  return k <= 0n ? 1n : base * pow(base, k - 1n);
}

function intToOpt(i) {
  return i < 0n ? None : Some(i);
}

function IsTrue(b) {
  return b ? Truth : Absurd;
}

function IsFalse(b) {
  return IsTrue(!b);
}

function whenTrue(b, k, no) {
  return b ? k($irr) : no;
}

function whenFalse(b, k, no) {
  return b ? no : k($irr);
}

function whenTrueElse(b, k, no) {
  return b ? k($irr) : no();
}

const Finite = (A) => "{ all : () -> List<A> }";

function stringCodeAt(s, i) {
  return ((($x1, $x2, $x3, $x4) => $x2 >= 0n && $x2 < BigInt($x1.length) ? $x3(BigInt($x1.charCodeAt(Number($x2)))) : $x4))(s, i, (c) => Some(c), None);
}

function stringFromCode(c) {
  return ((($x1, $x2, $x3) => $x1 >= 0n && $x1 <= 65535n ? $x2(String.fromCharCode(Number($x1))) : $x3))(c, (x) => Some(x), None);
}

function stringSplit(s, sep) {
  return ((($x1, $x2, $x3, $x4) => $x1.split($x2).reduceRight(($x5, $x6) => $x4($x6, $x5), $x3)))(s, sep, Nil, (p, rest) => Cons(p, rest));
}

function isDigit(c) {
  return "0" <= c && c <= "9";
}

function isAlpha(c) {
  return "a" <= c && c <= "z" || "A" <= c && c <= "Z" || c === "_";
}

function isAlphaNum(c) {
  return isAlpha(c) || isDigit(c);
}

function isSpace(c) {
  return c === " " || c === "\t" || c === "\n" || c === "\r";
}

function isEmptyStr(s) {
  return BigInt(s.length) === 0n;
}

function startsWith(s, p) {
  return BigInt(s.length) >= BigInt(p.length) && s.slice(Number(0n), Number(BigInt(p.length))) === p;
}

function endsWith(s, p) {
  return BigInt(s.length) >= BigInt(p.length) && s.slice(Number(BigInt(s.length) - BigInt(p.length)), Number(BigInt(s.length))) === p;
}

function indexOf(hay, needle) {
  return indexOfFrom(hay, needle, 0n, BigInt(hay.length) - BigInt(needle.length) + 1n);
}

function indexOfFrom($p0, $p1, $p2, $p3) {
  while (true) {
    let hay = $p0;
    let needle = $p1;
    let i = $p2;
    let rem = $p3;
    if (rem <= 0n) {
      return 0n - 1n;
    } else {
      if (hay.slice(Number(i), Number(i + BigInt(needle.length))) === needle) {
        return i;
      } else {
        $p0 = hay;
        $p1 = needle;
        $p2 = i + 1n;
        $p3 = rem - 1n;
        continue;
      }
    }
  }
}

function containsStr(hay, needle) {
  return indexOf(hay, needle) >= 0n;
}

function repeatStr(s, n) {
  return n <= 0n ? "" : s + repeatStr(s, n - 1n);
}

function padLeft(s, width, fill) {
  return repeatStr(fill, width - BigInt(s.length)) + s;
}

function padRight(s, width, fill) {
  return s + repeatStr(fill, width - BigInt(s.length));
}

function trim(s) {
  return trimEnd(trimStart(s));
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
  return trimEndAt(s, BigInt(s.length), BigInt(s.length));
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

function indexOfOpt(hay, needle) {
  return intToOpt(indexOf(hay, needle));
}

function Color$whas$wEq$m$eq($a, $b) {
  {
    const $sw = $a;
    switch ($sw.tag) {
      case "R": { {
  const $sw = $b;
  switch ($sw.tag) {
    case "R": { return true; }
    case "O": { return false; }
    case "Y": { return false; }
    case "G": { return false; }
    case "B": { return false; }
    default: return false;
  }
} }
      case "O": { {
  const $sw = $b;
  switch ($sw.tag) {
    case "R": { return false; }
    case "O": { return true; }
    case "Y": { return false; }
    case "G": { return false; }
    case "B": { return false; }
    default: return false;
  }
} }
      case "Y": { {
  const $sw = $b;
  switch ($sw.tag) {
    case "R": { return false; }
    case "O": { return false; }
    case "Y": { return true; }
    case "G": { return false; }
    case "B": { return false; }
    default: return false;
  }
} }
      case "G": { {
  const $sw = $b;
  switch ($sw.tag) {
    case "R": { return false; }
    case "O": { return false; }
    case "Y": { return false; }
    case "G": { return true; }
    case "B": { return false; }
    default: return false;
  }
} }
      case "B": { {
  const $sw = $b;
  switch ($sw.tag) {
    case "R": { return false; }
    case "O": { return false; }
    case "Y": { return false; }
    case "G": { return false; }
    case "B": { return true; }
    default: return false;
  }
} }
      default: {
  const $sw = $b;
  switch ($sw.tag) {
    case "R": { return false; }
    case "O": { return false; }
    case "Y": { return false; }
    case "G": { return false; }
    case "B": { return false; }
    default: return true;
  }
}
    }
  }
}

const Color$whas$wEq = { eq: Color$whas$wEq$m$eq };

const Color$whas$wFinite = { all: () => Cons(R, Cons(O, Cons(Y, Cons(G, Cons(B, Cons(V, Nil)))))) };

function index(c) {
  {
    const $sw = c;
    switch ($sw.tag) {
      case "R": { return 0n; }
      case "O": { return 1n; }
      case "Y": { return 2n; }
      case "G": { return 3n; }
      case "B": { return 4n; }
      default: return 5n;
    }
  }
}

function next(c) {
  {
    const $sw = c;
    switch ($sw.tag) {
      case "R": { return O; }
      case "O": { return Y; }
      case "Y": { return G; }
      case "G": { return B; }
      case "B": { return V; }
      default: return R;
    }
  }
}

function arrivesFirst($p0, $p1, $p2) {
  while (true) {
    let c = $p0;
    let b = $p1;
    let n = $p2;
    let $v = n;
    switch ($v.tag) {
      case "Z": { return false; }
      default: { let m = $v.pred; if (Color$whas$wEq.eq(next(c), b)) {
  return natIsZero(m);
} else {
  $p0 = next(c);
  $p1 = b;
  $p2 = m;
  continue;
} }
    }
  }
}

function dist(a, b) {
  return ((($a, $b) => $b === 0n ? 0n : $a % $b))(index(b) - index(a) + 5n, 6n) + 1n;
}

function distCorrect(a, b) {
  {
    const $sw = a;
    switch ($sw.tag) {
      case "R": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
      case "O": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
      case "Y": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
      case "G": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
      case "B": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
      default: {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
}
    }
  }
}

function leg(a, b) {
  return MkLeg(intToNat(dist(a, b)));
}

function parseColor(s) {
  return String$whas$wEq.eq(s, "r") ? Some(R) : String$whas$wEq.eq(s, "o") ? Some(O) : String$whas$wEq.eq(s, "y") ? Some(Y) : String$whas$wEq.eq(s, "g") ? Some(G) : String$whas$wEq.eq(s, "b") ? Some(B) : String$whas$wEq.eq(s, "v") ? Some(V) : None;
}

function parseProgram(txt) {
  let acc = Nil;
  {
    let $forcur = stringSplit(trim(txt), "");
    while (true) {
      if ($forcur.tag === "Nil") {
        break;
      } else {
}
      const ch = $forcur.head;
      $forcur = $forcur.tail;
      {
        {
          const $s = parseColor(ch);
          if ($s.tag === "None") {
            return None;
          } else {
            {
              const c = $s.value;
              acc = Cons(c, acc);
            }
          }
        }
      }
    }
  }
  return Some(reverse(acc));
}

function plan($p0, $p1) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let from = $p0;
    let program = $p1;
    let $v = program;
    switch ($v.tag) {
      case "Nil": { let $b = Done; if ($t === undefined) {
  return $b;
} else {
  $t.rest = $b;
  return $h;
} }
      default: { let c = $v.head; let rest = $v.tail; let $n = Step(c, leg(from, c), undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.rest = $n;
} $t = $n; $p0 = c; $p1 = rest; continue; }
    }
  }
}

function distanceAcc($p0, $p1) {
  while (true) {
    let t = $p0;
    let acc = $p1;
    let $v = t;
    switch ($v.tag) {
      case "Done": { return acc; }
      default: { let l = $v.l; let rest = $v.rest; $p0 = rest; $p1 = acc + natToInt(l.n); continue; }
    }
  }
}

function travel(program) {
  return distanceAcc(plan(R, program), 0n);
}

function part1$m$main() {
  const path = ((($sw) => {
  switch ($sw.tag) {
    case "Cons": { return $sw.head; }
    default: return "day02/input";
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
    case "Some": { let program = $sw.value; return showInt(travel(program)); }
    default: return "the program contains a character that is not a color";
  }
}))(parseProgram(txt)));
}

function part2$m$count(bag, c) {
  {
    const $sw = c;
    switch ($sw.tag) {
      case "R": { return bag.r; }
      case "O": { return bag.o; }
      case "Y": { return bag.y; }
      case "G": { return bag.g; }
      case "B": { return bag.b; }
      default: return bag.v;
    }
  }
}

function set(bag, c, n) {
  {
    const $sw = c;
    switch ($sw.tag) {
      case "R": { return MkBag(n, bag.o, bag.y, bag.g, bag.b, bag.v); }
      case "O": { return MkBag(bag.r, n, bag.y, bag.g, bag.b, bag.v); }
      case "Y": { return MkBag(bag.r, bag.o, n, bag.g, bag.b, bag.v); }
      case "G": { return MkBag(bag.r, bag.o, bag.y, n, bag.b, bag.v); }
      case "B": { return MkBag(bag.r, bag.o, bag.y, bag.g, n, bag.v); }
      default: return MkBag(bag.r, bag.o, bag.y, bag.g, bag.b, n);
    }
  }
}

function bagOfAcc($p0, $p1) {
  while (true) {
    let program = $p0;
    let acc = $p1;
    let $v = program;
    switch ($v.tag) {
      case "Nil": { return acc; }
      default: { let c = $v.head; let rest = $v.tail; $p0 = rest; $p1 = set(acc, c, S(part2$m$count(acc, c))); continue; }
    }
  }
}

function bagOf(program) {
  return bagOfAcc(program, MkBag(Z, Z, Z, Z, Z, Z));
}

const colors = Color$whas$wFinite.all();

function part2$m$isEmpty(bag) {
  return all((c) => natIsZero(part2$m$count(bag, c)), colors);
}

function furthest(pos, bag, c) {
  return all((x) => natIsZero(part2$m$count(bag, x)) || dist(pos, x) <= dist(pos, c), colors);
}

function followsTrick($p0, $p1, $p2) {
  while (true) {
    let pos = $p0;
    let bag = $p1;
    let out = $p2;
    let $v = out;
    switch ($v.tag) {
      case "Nil": { return part2$m$isEmpty(bag); }
      default: { let c = $v.head; let rest = $v.tail; let $v1 = part2$m$count(bag, c); switch ($v1.tag) {
  case "Z": { return false; }
  default: { let k = $v1.pred; if (furthest(pos, bag, c)) {
  $p0 = c;
  $p1 = set(bag, c, k);
  $p2 = rest;
  continue;
} else {
  return false;
} }
} }
    }
  }
}

function noTies(p, a, b) {
  {
    const $sw = p;
    switch ($sw.tag) {
      case "R": { {
  const $sw = a;
  switch ($sw.tag) {
    case "R": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "O": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "Y": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "G": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "B": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    default: {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
}
  }
} }
      case "O": { {
  const $sw = a;
  switch ($sw.tag) {
    case "R": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "O": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "Y": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "G": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "B": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    default: {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
}
  }
} }
      case "Y": { {
  const $sw = a;
  switch ($sw.tag) {
    case "R": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "O": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "Y": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "G": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "B": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    default: {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
}
  }
} }
      case "G": { {
  const $sw = a;
  switch ($sw.tag) {
    case "R": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "O": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "Y": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "G": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "B": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    default: {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
}
  }
} }
      case "B": { {
  const $sw = a;
  switch ($sw.tag) {
    case "R": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "O": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "Y": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "G": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "B": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    default: {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
}
  }
} }
      default: {
  const $sw = a;
  switch ($sw.tag) {
    case "R": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "O": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "Y": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "G": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    case "B": { {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
} }
    default: {
  const $sw = b;
  switch ($sw.tag) {
    case "R": { return $irr; }
    case "O": { return $irr; }
    case "Y": { return $irr; }
    case "G": { return $irr; }
    case "B": { return $irr; }
    default: return $irr;
  }
}
  }
}
    }
  }
}

function prev(c) {
  {
    const $sw = c;
    switch ($sw.tag) {
      case "R": { return V; }
      case "O": { return R; }
      case "Y": { return O; }
      case "G": { return Y; }
      case "B": { return G; }
      default: return B;
    }
  }
}

const Six = S(S(S(S(S(S(Z))))));

function firstInBag($p0, $p1, $p2) {
  while (true) {
    let bag = $p0;
    let c = $p1;
    let tries = $p2;
    let $v = tries;
    switch ($v.tag) {
      case "Z": { return None; }
      default: { let t = $v.pred; let $v1 = part2$m$count(bag, c); switch ($v1.tag) {
  case "Z": { $p0 = bag; $p1 = prev(c); $p2 = t; continue; }
  default: return Some(MkPick(c, set(bag, c, $v1.pred)));
} }
    }
  }
}

function rearrangeAcc($p0, $p1, $p2, $p3) {
  while (true) {
    let pos = $p0;
    let bag = $p1;
    let fuel = $p2;
    let acc = $p3;
    let $v = fuel;
    switch ($v.tag) {
      case "Nil": { return reverse(acc); }
      default: { let rest = $v.tail; let $v1 = firstInBag(bag, pos, Six); switch ($v1.tag) {
  case "None": { return reverse(acc); }
  default: { let p = $v1.value; $p0 = p.color; $p1 = p.left; $p2 = rest; $p3 = Cons(p.color, acc); continue; }
} }
    }
  }
}

function rearrange(program) {
  return rearrangeAcc(R, bagOf(program), program, Nil);
}

function answer(program) {
  const out = rearrange(program);
  return whenTrue(followsTrick(R, bagOf(program), out), (ok) => Some(MkRearranged(out)), None);
}

function shown(program, r) {
  {
    const $sw = r;
    switch ($sw.tag) {
      case "Some": { let route = $sw.value; return showInt(travel(route.out)) + (" (part 1, not rearranged: " + (showInt(travel(program)) + ")")); }
      default: return "no certified answer";
    }
  }
}

function part2$m$main() {
  const path = ((($sw) => {
  switch ($sw.tag) {
    case "Cons": { return $sw.head; }
    default: return "day02/input";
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
    case "Some": { let program = $sw.value; return shown(program, answer(program)); }
    default: return "the program contains a character that is not a color";
  }
}))(parseProgram(txt)));
}
part2$m$main();

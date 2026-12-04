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

const MkPair = (fst, snd) => ({ tag: "MkPair", fst, snd });

const Nil = { tag: "Nil" };
const Cons = (head, tail) => ({ tag: "Cons", head, tail });

const VNil = { tag: "VNil" };
const VCons = (head, tail) => ({ tag: "VCons", head, tail });

const KeyInt = { tag: "KeyInt" };

const MkHashSet = (keys) => ({ tag: "MkHashSet", keys });

const Cell = "Cell";
const Tree = { tag: "Tree" };
const Ground = { tag: "Ground" };

const Forest = "Forest";
const MkForest = (n, rows) => ({ tag: "MkForest", n, rows });

const AlignedCount = (forest) => "AlignedCount";
const MkAlignedCount = (n) => ({ tag: "MkAlignedCount", n });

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

function natToInt(n) {
  const $s = n;
  switch ($s.tag) {
    case "Z": { return 0n; }
    default: return 1n + natToInt($s.pred);
  }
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

function fable$nlist$m$zip(xs, ys) {
  return fable$nlist$m$zipWith((a, b) => MkPair(a, b), xs, ys);
}

function fable$nlist$m$zipWith($p0, $p1, $p2) {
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

function toList($p0) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let xs = $p0;
    let $v = xs;
    switch ($v.tag) {
      case "VNil": { let $b = Nil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; let $n = Cons(h, undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.tail = $n;
} $t = $n; $p0 = t; continue; }
    }
  }
}

function fable$nvec$m$zipWith($p0, $p1, $p2) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let f = $p0;
    let xs = $p1;
    let ys = $p2;
    let $v = xs;
    switch ($v.tag) {
      case "VNil": { let $v1 = ys; {
  let $b = VNil;
  if ($t === undefined) {
    return $b;
  } else {
    $t.tail = $b;
    return $h;
  }
} }
      default: { let h = $v.head; let t = $v.tail; let $v1 = ys; {
  let h2 = $v1.head;
  let t2 = $v1.tail;
  let $n = VCons(f(h, h2), undefined);
  if ($t === undefined) {
    $h = $n;
  } else {
    $t.tail = $n;
  }
  $t = $n;
  $p0 = f;
  $p1 = t;
  $p2 = t2;
  continue;
} }
    }
  }
}

const Int$whas$wHashKey = { keyIs: () => KeyInt };

function hashMapHas($d$HashKey$K, m, k) {
  return m.has(k) ? (((v) => true))(m.get(k)) : false;
}

function hashSetNew($d$HashKey$K) {
  const m = new Map();
  return MkHashSet(m);
}

function hashSetHas($d$HashKey$K, s, k) {
  return hashMapHas($d$HashKey$K, s.keys, k);
}

function hashSetAdd($d$HashKey$K, s, k) {
  return addKey($d$HashKey$K, s.keys, k);
}

function addKey($d$HashKey$K, m, k) {
  if (hashMapHas($d$HashKey$K, m, k)) {
    return false;
  } else {
}
  {
    const $x1 = m;
    const $x2 = k;
    const $x3 = true;
    $x1.set($x2, $x3);
  }
  return true;
}

function whenTrue(b, k, no) {
  return b ? k($irr) : no;
}

function bothTrees(top, bottom) {
  const $s = top;
  switch ($s.tag) {
    case "Tree": { const $s$1 = bottom; switch ($s$1.tag) {
  case "Tree": { return true; }
  default: return false;
} }
    default: return false;
  }
}

function skip($p0, $p1) {
  while (true) {
    let n = $p0;
    let xs = $p1;
    let $v = n;
    switch ($v.tag) {
      case "Z": { return xs; }
      default: { let m = $v.pred; let $v1 = xs; switch ($v1.tag) {
  case "Nil": { return Nil; }
  default: { let rest = $v1.tail; $p0 = m; $p1 = rest; continue; }
} }
    }
  }
}

function pairIsTrue(p) {
  return p.fst && p.snd;
}

function squaresBetween(top, bottom, gap) {
  const cols = toList(fable$nvec$m$zipWith(bothTrees, top, bottom));
  const xs = fable$nlist$m$zip(cols, skip(S(gap), cols));
  const xs$1 = filter(pairIsTrue, xs);
  return lengthAcc(xs$1, 0n);
}

function squaresBelow($p0, $p1, $p2, $p3) {
  while (true) {
    let top = $p0;
    let below = $p1;
    let gap = $p2;
    let acc = $p3;
    let $v = below;
    switch ($v.tag) {
      case "Nil": { return acc; }
      default: { let bottom = $v.head; let rest = $v.tail; $p0 = top; $p1 = rest; $p2 = S(gap); $p3 = acc + squaresBetween(top, bottom, gap); continue; }
    }
  }
}

function squaresFrom($p0, $p1) {
  while (true) {
    let rows = $p0;
    let acc = $p1;
    let $v = rows;
    switch ($v.tag) {
      case "Nil": { return acc; }
      default: { let top = $v.head; let below = $v.tail; $p0 = below; $p1 = squaresBelow(top, below, Z, acc); continue; }
    }
  }
}

function squares(forest) {
  return squaresFrom(toList(forest.rows), 0n);
}

function cellOf(ch) {
  return String$whas$wEq.eq(ch, "#") ? Some(Tree) : String$whas$wEq.eq(ch, ".") ? Some(Ground) : None;
}

function cellsAcc($p0, $p1) {
  while (true) {
    let chars = $p0;
    let acc = $p1;
    let $v = chars;
    switch ($v.tag) {
      case "Nil": { return Some(reverseOnto(acc, Nil)); }
      default: { let ch = $v.head; let rest = $v.tail; let $v1 = cellOf(ch); switch ($v1.tag) {
  case "None": { return None; }
  default: { let c = $v1.value; $p0 = rest; $p1 = Cons(c, acc); continue; }
} }
    }
  }
}

function toVec(w, xs) {
  const $s = w;
  switch ($s.tag) {
    case "Z": { const $s$1 = xs; switch ($s$1.tag) {
  case "Nil": { return Some(VNil); }
  default: return None;
} }
    default: { const $s$1 = xs; switch ($s$1.tag) {
  case "Nil": { return None; }
  default: { let x = $s$1.head; const $s$2 = toVec($s.pred, $s$1.tail); switch ($s$2.tag) {
  case "None": { return None; }
  default: return Some(VCons(x, $s$2.value));
} }
} }
  }
}

function rowsAcc($p0, $p1, $p2) {
  while (true) {
    let w = $p0;
    let lines = $p1;
    let acc = $p2;
    let $v = lines;
    switch ($v.tag) {
      case "Nil": { return Some(reverseOnto(acc, Nil)); }
      default: { let line = $v.head; let rest = $v.tail; let $v1 = cellsAcc(stringSplit(line, ""), Nil); switch ($v1.tag) {
  case "None": { return None; }
  default: { let cells = $v1.value; let $v2 = toVec(w, cells); switch ($v2.tag) {
  case "None": { return None; }
  default: { let row = $v2.value; $p0 = w; $p1 = rest; $p2 = Cons(row, acc); continue; }
} }
} }
    }
  }
}

function parseForest(txt) {
  const body = trimEnd(trimStart(txt));
  if (BigInt(body.length) === 0n) {
    return Some(MkForest(Z, VNil));
  } else {
}
  const lines = stringSplit(body, "\n");
  const n = ((($sw) => {
  switch ($sw.tag) {
    case "Nil": { return Z; }
    default: { let first = $sw.head; return lengthNat(stringSplit(first, "")); }
  }
}))(lines);
  const $s = rowsAcc(n, lines, Nil);
  switch ($s.tag) {
    case "None": { return None; }
    default: { const $s$1 = toVec(n, $s.value); switch ($s$1.tag) {
  case "None": { return None; }
  default: return Some(MkForest(n, $s$1.value));
} }
  }
}

function treeColumns(row) {
  let cols = Nil;
  let c = 0n;
  {
    let $forcur = toList(row);
    while (true) {
      if ($forcur.tag === "Nil") {
        break;
      } else {
}
      const cell = $forcur.head;
      $forcur = $forcur.tail;
      {
        {
          const $s = cell;
          if ($s.tag === "Tree") {
            cols = Cons(c, cols);
          } else {
            {
}
          }
        }
        c = c + 1n;
      }
    }
  }
  return reverseOnto(cols, Nil);
}

function fastCount(forest) {
  const size = natToInt(forest.n);
  const trees = hashSetNew(Int$whas$wHashKey);
  let byRow = Nil;
  let r = 0n;
  {
    let $forcur = toList(forest.rows);
    while (true) {
      if ($forcur.tag === "Nil") {
        break;
      } else {
}
      const row = $forcur.head;
      $forcur = $forcur.tail;
      {
        const cols = treeColumns(row);
        {
          let $forcur = cols;
          while (true) {
            if ($forcur.tag === "Nil") {
              break;
            } else {
}
            const c = $forcur.head;
            $forcur = $forcur.tail;
            {
              hashSetAdd(Int$whas$wHashKey, trees, r * size + c);
            }
          }
        }
        byRow = Cons(cols, byRow);
        r = r + 1n;
      }
    }
  }
  let n = 0n;
  r = 0n;
  {
    let $forcur = reverseOnto(byRow, Nil);
    while (true) {
      if ($forcur.tag === "Nil") {
        break;
      } else {
}
      const cols = $forcur.head;
      $forcur = $forcur.tail;
      {
        let rest = cols;
        while (true) {
          {
            const $s = rest;
            if ($s.tag === "Nil") {
              break;
            } else {
              {
                const c1 = $s.head;
                const more = $s.tail;
                {
                  let $forcur = more;
                  while (true) {
                    if ($forcur.tag === "Nil") {
                      break;
                    } else {
}
                    const c2 = $forcur.head;
                    $forcur = $forcur.tail;
                    {
                      const bottom = r + (c2 - c1);
                      const left = hashSetHas(Int$whas$wHashKey, trees, bottom * size + c1);
                      const right = hashSetHas(Int$whas$wHashKey, trees, bottom * size + c2);
                      if (left && right) {
                        n = n + 1n;
                      } else {
}
                    }
                  }
                }
                rest = more;
              }
            }
          }
        }
        r = r + 1n;
      }
    }
  }
  return n;
}

function answer(forest, n) {
  return whenTrue(n === squares(forest), (ok) => Some(MkAlignedCount(n)), None);
}

function main() {
  const path = ((($sw) => {
  switch ($sw.tag) {
    case "Cons": { return $sw.head; }
    default: return "day03/input";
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
    case "Some": { let forest = $sw.value; {
  const $sw = answer(forest, fastCount(forest));
  switch ($sw.tag) {
    case "Some": { let count = $sw.value; return showInt(count.n); }
    default: return "no certified answer";
  }
} }
    default: return "the map is not a square of '#' and '.'";
  }
}))(parseForest(txt)));
}
main();

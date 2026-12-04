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

const Vec = (n) => "Vec";
const VNil = { tag: "VNil" };
const VCons = (head, tail) => ({ tag: "VCons", head, tail });

const KeyInt = { tag: "KeyInt" };

const Entry = "Entry";
const MkEntry = (id, count) => ({ tag: "MkEntry", id, count });

const MkTopThree = (board) => ({ tag: "MkTopThree", board });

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

function fable$nlist$m$foldl($p0, $p1, $p2) {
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

const Int$whas$wHashKey = { keyIs: () => KeyInt };

function hashMapGetOr($d$HashKey$K, m, k, d) {
  return m.has(k) ? m.get(k) : d;
}

function hashMapKeys($d$HashKey$K, m) {
  const xs = ((($x1, $x2, $x3) => {
  let $x4 = $x2;
  $x1.forEach(($x5, $x6) => {
  $x4 = $x3($x4, $x6);
});
  return $x4;
}))(m, Nil, (acc, k) => Cons(k, acc));
  return reverseOnto(xs, Nil);
}

function whenTrue(b, k, no) {
  return b ? k($irr) : no;
}

const Three = S(S(S(Z)));

function Board() {
  return Vec(Three);
}

function beats(e, h) {
  return e.count > h.count;
}

function push($p0, $p1) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let x = $p0;
    let v = $p1;
    let $v = v;
    switch ($v.tag) {
      case "VNil": { let $b = VNil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; let $n = VCons(x, undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.tail = $n;
} $t = $n; $p0 = h; $p1 = t; continue; }
    }
  }
}

function insert($p0, $p1) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let e = $p0;
    let v = $p1;
    let $v = v;
    switch ($v.tag) {
      case "VNil": { let $b = VNil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; if (beats(e, h)) {
  let $b = VCons(e, push(h, t));
  if ($t === undefined) {
    return $b;
  } else {
    $t.tail = $b;
    return $h;
  }
} else {
  let $n = VCons(h, undefined);
  if ($t === undefined) {
    $h = $n;
  } else {
    $t.tail = $n;
  }
  $t = $n;
  $p0 = e;
  $p1 = t;
  continue;
} }
    }
  }
}

function grow($p0, $p1) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let e = $p0;
    let v = $p1;
    let $v = v;
    switch ($v.tag) {
      case "VNil": { let $b = VCons(e, VNil); if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; if (beats(e, h)) {
  let $b = VCons(e, v);
  if ($t === undefined) {
    return $b;
  } else {
    $t.tail = $b;
    return $h;
  }
} else {
  let $n = VCons(h, undefined);
  if ($t === undefined) {
    $h = $n;
  } else {
    $t.tail = $n;
  }
  $t = $n;
  $p0 = e;
  $p1 = t;
  continue;
} }
    }
  }
}

function rank(es) {
  const $s = es;
  switch ($s.tag) {
    case "Nil": { return None; }
    default: { let e0 = $s.head; const $s$1 = $s.tail; switch ($s$1.tag) {
  case "Nil": { return None; }
  default: { let e1 = $s$1.head; const $s$2 = $s$1.tail; switch ($s$2.tag) {
  case "Nil": { return None; }
  default: return Some(fable$nlist$m$foldl((bd, e) => insert(e, bd), grow($s$2.head, grow(e1, grow(e0, VNil))), $s$2.tail));
} }
} }
  }
}

function parseId(s) {
  return String$whas$wEq.eq(showInt(parseIntStr(s)), s) ? Some(parseIntStr(s)) : None;
}

function parseLines($p0, $p1) {
  while (true) {
    let lines = $p0;
    let acc = $p1;
    let $v = lines;
    switch ($v.tag) {
      case "Nil": { return Some(reverseOnto(acc, Nil)); }
      default: { let line = $v.head; let rest = $v.tail; if (BigInt(trimEnd(trimStart(line)).length) === 0n) {
  $p0 = rest;
  $p1 = acc;
  continue;
} else {
  let $v1 = parseId(trimEnd(trimStart(line)));
  switch ($v1.tag) {
    case "None": { return None; }
    default: { let id = $v1.value; $p0 = rest; $p1 = Cons(id, acc); continue; }
  }
} }
    }
  }
}

function parseIds(txt) {
  return parseLines(stringSplit(txt, "\n"), Nil);
}

function countIds(ids) {
  const counts = new Map();
  {
    let $forcur = ids;
    while (true) {
      if ($forcur.tag === "Nil") {
        break;
      } else {
}
      const id = $forcur.head;
      $forcur = $forcur.tail;
      {
        {
          const v = hashMapGetOr(Int$whas$wHashKey, counts, id, 0n) + 1n;
          ((($x1, $x2, $x3) => {
  $x1.set($x2, $x3);
}))(counts, id, v);
        }
      }
    }
  }
  let es = Nil;
  {
    let $forcur = hashMapKeys(Int$whas$wHashKey, counts);
    while (true) {
      if ($forcur.tag === "Nil") {
        break;
      } else {
}
      const id = $forcur.head;
      $forcur = $forcur.tail;
      {
        es = Cons(MkEntry(id, hashMapGetOr(Int$whas$wHashKey, counts, id, 0n)), es);
      }
    }
  }
  return es;
}

function first(b) {
  return b.head;
}

function second(b) {
  return b.tail.head;
}

function third(b) {
  return b.tail.tail.head;
}

function occurrencesAcc($p0, $p1, $p2) {
  while (true) {
    let ids = $p0;
    let x = $p1;
    let acc = $p2;
    let $v = ids;
    switch ($v.tag) {
      case "Nil": { return acc; }
      default: { let i = $v.head; let rest = $v.tail; $p0 = rest; $p1 = x; $p2 = i === x ? acc + 1n : acc; continue; }
    }
  }
}

function occurrences(ids, x) {
  return occurrencesAcc(ids, x, 0n);
}

function counted(ids, e) {
  return e.count > 0n && e.count === occurrencesAcc(ids, e.id, 0n);
}

function differentIds(b) {
  return b.head.id !== b.tail.head.id && b.head.id !== b.tail.tail.head.id && b.tail.head.id !== b.tail.tail.head.id;
}

function onPodium(x, b) {
  return x === b.head.id || x === b.tail.head.id || x === b.tail.tail.head.id;
}

function merge($p0, $p1) {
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
      default: { let x = $v.head; let xr = $v.tail; let $v1 = ys; switch ($v1.tag) {
  case "Nil": { let $b = xs; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
  default: { let y = $v1.head; let yr = $v1.tail; if (x <= y) {
  let $n = Cons(x, undefined);
  if ($t === undefined) {
    $h = $n;
  } else {
    $t.tail = $n;
  }
  $t = $n;
  $p0 = xr;
  $p1 = ys;
  continue;
} else {
  let $n = Cons(y, undefined);
  if ($t === undefined) {
    $h = $n;
  } else {
    $t.tail = $n;
  }
  $t = $n;
  $p0 = xs;
  $p1 = yr;
  continue;
} }
} }
    }
  }
}

function part1$m$alternate($p0) {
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

function msort(fuel, xs) {
  if (fuel <= 0n) {
    return xs;
  } else {
}
  const $s = xs;
  switch ($s.tag) {
    case "Nil": { return Nil; }
    default: { let t = $s.tail; const $s$1 = t; switch ($s$1.tag) {
  case "Nil": { return xs; }
  default: return merge(msort(fuel - 1n, part1$m$alternate(xs)), msort(fuel - 1n, part1$m$alternate(t)));
} }
  }
}

function runsOk($p0, $p1, $p2, $p3) {
  while (true) {
    let xs = $p0;
    let cur = $p1;
    let len = $p2;
    let ok = $p3;
    let $v = xs;
    switch ($v.tag) {
      case "Nil": { return ok(cur, len); }
      default: { let x = $v.head; let rest = $v.tail; if (x === cur) {
  $p0 = rest;
  $p1 = cur;
  $p2 = len + 1n;
  $p3 = ok;
  continue;
} else {
  if (ok(cur, len)) {
    $p0 = rest;
    $p1 = x;
    $p2 = 1n;
    $p3 = ok;
    continue;
  } else {
    return false;
  }
} }
    }
  }
}

function everyRun(ids, ok) {
  const $s = msort(lengthAcc(ids, 0n), ids);
  switch ($s.tag) {
    case "Nil": { return true; }
    default: return runsOk($s.tail, $s.head, 1n, ok);
  }
}

function isTopThree(ids, b) {
  const a = b.head.count;
  const c2 = b.tail.head.count;
  const c3 = b.tail.tail.head.count;
  const floor = a < c2 ? a < c3 ? a : c3 : c2 < c3 ? c2 : c3;
  return counted(ids, b.head) && counted(ids, b.tail.head) && counted(ids, b.tail.tail.head) && differentIds(b) && everyRun(ids, (x, n) => onPodium(x, b) || n < floor);
}

function part1$m$product(b) {
  return b.head.id * b.tail.head.id * b.tail.tail.head.id;
}

function answer(ids, es) {
  const $s = rank(es);
  switch ($s.tag) {
    case "None": { return None; }
    default: { let b = $s.value; return whenTrue(isTopThree(ids, b), (ok) => Some(MkTopThree(b)), None); }
  }
}

function showBoard(r) {
  {
    const $s = r;
    if ($s.tag === "None") {
      console.log(typeof "fewer than three different IDs" === "bigint" ? "fewer than three different IDs".toString() : "fewer than three different IDs");
      return {};
    } else {
      {
        const b = $s.value;
        {
          let $forcur = toList(b);
          while (true) {
            if ($forcur.tag === "Nil") {
              break;
            } else {
}
            const e = $forcur.head;
            $forcur = $forcur.tail;
            {
              {
                const $v = showInt(e.id) + " x" + showInt(e.count);
                console.log(typeof $v === "bigint" ? $v.toString() : $v);
              }
            }
          }
        }
        return {};
      }
    }
  }
}

function main() {
  const path = ((($sw) => {
  switch ($sw.tag) {
    case "Cons": { return $sw.head; }
    default: return "day01/input";
  }
}))(args());
  const txt = ((($sw) => {
  switch ($sw.tag) {
    case "Some": { return $sw.value; }
    default: return "";
  }
}))(readText(path));
  {
    const $s = parseIds(txt);
    if ($s.tag === "None") {
      console.log(typeof "the list contains a line that is not an ID" === "bigint" ? "the list contains a line that is not an ID".toString() : "the list contains a line that is not an ID");
      return {};
    } else {
      {
        const ids = $s.value;
        const es = countIds(ids);
        showBoard(rank(es));
        ((($v) => console.log(typeof $v === "bigint" ? $v.toString() : $v)))(((($sw) => {
  switch ($sw.tag) {
    case "Some": { let top = $sw.value; return showInt(part1$m$product(top.board)); }
    default: return "no certified answer: there is no unique top three";
  }
}))(answer(ids, es)));
        return {};
      }
    }
  }
}
main();

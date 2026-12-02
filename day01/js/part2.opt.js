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

const KeyInt = { tag: "KeyInt" };

const MkEntry = (id, count) => ({ tag: "MkEntry", id, count });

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

function fable$nlist$m$any($p0, $p1) {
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

function fable$nlist$m$all($p0, $p1) {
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

function whenTrue(b, k, no) {
  return b ? k($irr) : no;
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

const Three = S(S(S(Z)));

function parseIds(txt) {
  let acc = Nil;
  {
    let $forcur = stringSplit(txt, "\n");
    while (true) {
      if ($forcur.tag === "Nil") {
        break;
      } else {
}
      const line = $forcur.head;
      $forcur = $forcur.tail;
      {
        const s = trimEnd(trimStart(line));
        if (BigInt(s.length) === 0n) {
          continue;
        } else {
}
        acc = Cons(parseIntStr(s), acc);
      }
    }
  }
  return acc;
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

function sameEntry(x, y) {
  return x.id === y.id && x.count === y.count;
}

function occursIn(x, es) {
  return fable$nlist$m$any((e) => sameEntry(x, e), es);
}

function fewer(a, b) {
  return a < b;
}

function more(a, b) {
  return a > b;
}

function grow($p0, $p1, $p2) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let better = $p0;
    let e = $p1;
    let v = $p2;
    let $v = v;
    switch ($v.tag) {
      case "VNil": { let $b = VCons(e, VNil); if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
      default: { let h = $v.head; let t = $v.tail; if (better(e.count, h.count)) {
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
  $p0 = better;
  $p1 = e;
  $p2 = t;
  continue;
} }
    }
  }
}

function dropLast($p0) {
  let $h = undefined;
  let $t = undefined;
  while (true) {
    let v = $p0;
    let $v = v;
    {
      let h = $v.head;
      let t = $v.tail;
      let $v1 = t;
      switch ($v1.tag) {
        case "VNil": { let $b = VNil; if ($t === undefined) {
  return $b;
} else {
  $t.tail = $b;
  return $h;
} }
        default: { let $n = VCons(h, undefined); if ($t === undefined) {
  $h = $n;
} else {
  $t.tail = $n;
} $t = $n; $p0 = t; continue; }
      }
    }
  }
}

function part2$m$insert(better, e, v) {
  return dropLast(grow(better, e, v));
}

function part2$m$rank(better, es) {
  const $s = es;
  switch ($s.tag) {
    case "Nil": { return None; }
    default: { let e0 = $s.head; const $s$1 = $s.tail; switch ($s$1.tag) {
  case "Nil": { return None; }
  default: { let e1 = $s$1.head; const $s$2 = $s$1.tail; switch ($s$2.tag) {
  case "Nil": { return None; }
  default: return Some(fable$nlist$m$foldl((bd, e) => part2$m$insert(better, e, bd), grow(better, $s$2.head, grow(better, e1, grow(better, e0, VNil))), $s$2.tail));
} }
} }
  }
}

function part2$m$onPodium(e, b) {
  return e.id === b.head.id || e.id === b.tail.head.id || e.id === b.tail.tail.head.id;
}

function isBestThree(better, es, b) {
  const a = b.head;
  const c2 = b.tail.head;
  const c3 = b.tail.tail.head;
  const genuine = occursIn(a, es) && occursIn(c2, es) && occursIn(c3, es);
  const distinct = a.id !== c2.id && a.id !== c3.id && c2.id !== c3.id;
  const strict = !better(a.count, a.count) && !better(c2.count, c2.count) && !better(c3.count, c3.count);
  const beaten = fable$nlist$m$all((e) => part2$m$onPodium(e, b) || better(a.count, e.count) && better(c2.count, e.count) && better(c3.count, e.count), es);
  return genuine && distinct && strict && beaten;
}

function part2$m$podiumProduct(better, es, b) {
  return b.head.id * b.tail.head.id * b.tail.tail.head.id;
}

function part2$m$answer(better, es) {
  const $s = part2$m$rank(better, es);
  switch ($s.tag) {
    case "None": { return None; }
    default: { let b = $s.value; return whenTrue(isBestThree(better, es, b), (ok) => Some(part2$m$podiumProduct(better, es, b)), None); }
  }
}

function showAnswer(r) {
  const $s = r;
  switch ($s.tag) {
    case "Some": { return showInt($s.value); }
    default: return "no certified answer";
  }
}

function part2$m$showBoard(r) {
  {
    const $s = r;
    if ($s.tag === "None") {
      console.log(typeof "fewer than three distinct IDs" === "bigint" ? "fewer than three distinct IDs".toString() : "fewer than three distinct IDs");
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

function part2$m$main() {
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
  const es = countIds(parseIds(txt));
  part2$m$showBoard(part2$m$rank(fewer, es));
  {
    const $v = showAnswer(part2$m$answer(fewer, es));
    console.log(typeof $v === "bigint" ? $v.toString() : $v);
  }
  {
    const $v = "(part 1 via the same code: " + (showAnswer(part2$m$answer(more, es)) + ")");
    console.log(typeof $v === "bigint" ? $v.toString() : $v);
  }
}
part2$m$main();

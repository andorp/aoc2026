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

function index(c) {
  const $s = c;
  switch ($s.tag) {
    case "R": { return 0n; }
    case "O": { return 1n; }
    case "Y": { return 2n; }
    case "G": { return 3n; }
    case "B": { return 4n; }
    default: return 5n;
  }
}

function next(c) {
  const $s = c;
  switch ($s.tag) {
    case "R": { return O; }
    case "O": { return Y; }
    case "Y": { return G; }
    case "G": { return B; }
    case "B": { return V; }
    default: return R;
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
      default: { let m = $v.pred; if (Color$whas$wEq$m$eq(next(c), b)) {
  {
    const $sw = m;
    switch ($sw.tag) {
      case "Z": { return true; }
      default: return false;
    }
  }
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
  return ((index(b) - index(a) + 5n)) % 6n + 1n;
}

function distCorrect(a, b) {
  const $s = a;
  {
    {
      return $irr;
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
    let $forcur = stringSplit(trimEnd(trimStart(txt)), "");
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
  return Some(reverseOnto(acc, Nil));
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

function main() {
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
  {
    const $v = showInt(travel(parseProgram(txt).value));
    console.log(typeof $v === "bigint" ? $v.toString() : $v);
  }
}
main();

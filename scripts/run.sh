#!/usr/bin/env bash
# Run a day's solution as plain and as optimized JavaScript, on the input.
#
#   scripts/run.sh 2              # day02/part1 on day02/input
#   scripts/run.sh 1 2            # day01/part2
#   scripts/run.sh 2 1 day02/example
#
# A bundle is rebuilt first when it is missing or older than its .fab file.
set -u
cd "$(dirname "$0")/.."

day=$(printf 'day%02d' "${1:?usage: scripts/run.sh <day> [part] [input]}")
part="$day/part${2:-1}"
out="$day/js/part${2:-1}"
input="${3:-$day/input}"

[ -f "$part.fab" ] || { echo "no such solution: $part.fab" >&2; exit 2; }

build() {  # build <out.js> [--opt]
  mkdir -p "$day/js"
  if [ ! -f "$1" ] || [ "$part.fab" -nt "$1" ]; then
    fable build "$part.fab" ${2:-} -o "$1" >/dev/null || { echo "fable build ${2:-} failed" >&2; exit 1; }
  fi
}
build "$out.js"
build "$out.opt.js" --opt

for js in "$out.js" "$out.opt.js"; do
  echo "== node $js $input"
  start=$(date +%s%N)
  node "$js" "$input"
  status=$?
  echo "-- exit $status, $(( ($(date +%s%N) - start) / 1000000 )) ms"
done

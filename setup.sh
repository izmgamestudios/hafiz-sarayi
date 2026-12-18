#!/usr/bin/env bash
# setup.sh — 114 surenin Türkçe ve İngilizce verisini data/ altına indirir (quran-json@3.1.2, CC BY 4.0)
set -euo pipefail
cd "$(dirname "$0")"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

npm pack quran-json@3.1.2 --pack-destination "$tmp" --silent >/dev/null 2>&1
tar xzf "$tmp/quran-json-3.1.2.tgz" -C "$tmp"

mkdir -p data/tr data/en
cp "$tmp"/package/dist/chapters/tr/*.json data/tr/
cp "$tmp"/package/dist/chapters/en/*.json data/en/

# Bütünlük kontrolü: 114 sure, 6236 ayet
node -e '
const fs = require("fs");
let n = 0;
for (let i = 1; i <= 114; i++) n += JSON.parse(fs.readFileSync(`data/tr/${i}.json`)).verses.length;
if (n !== 6236) { console.error("HATA: ayet sayısı " + n); process.exit(1); }
console.log("Tamam: 114 sure, " + n + " ayet");
'

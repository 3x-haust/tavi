#!/usr/bin/env bash
# Types the demo sentences into the real TaviCore engine and records what it shows after every key.
set -euo pipefail
site="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/Sources/Frames"
cp -R "$site/../Sources/TaviCore" "$work/Sources/"
cat > "$work/Package.swift" <<'SWIFT'
// swift-tools-version: 6.0
import PackageDescription
let package = Package(name: "Frames", platforms: [.macOS(.v14)],
  targets: [.target(name: "TaviCore", resources: [.process("Resources")]),
            .executableTarget(name: "Frames", dependencies: ["TaviCore"])],
  swiftLanguageModes: [.v5])
SWIFT
cat > "$work/Sources/Frames/main.swift" <<'SWIFT'
import Foundation
import TaviCore

func type(_ line: String, _ engine: inout CompositionEngine) -> [[String: Any]] {
  var words: [[String: Any]] = []
  for word in line.split(separator: " ") {
    var frames: [String] = []
    for key in word { engine.append(String(key)); frames.append(engine.text) }
    words.append(["keys": String(word), "frames": frames, "out": engine.commit(learn: false).text])
  }
  return words
}
let args = CommandLine.arguments
var ko = CompositionEngine()
var en = CompositionEngine()
let hero: [String: Any] = ["ko": type(args[2], &ko), "en": type(args[3], &en)]
var engine = CompositionEngine()
var lines: [[[String: Any]]] = []
for line in args.dropFirst(4) {
  lines.append(type(line, &engine))
}
var toggles: [[String]] = []
for word in CommandLine.arguments[1].split(separator: " ") {
  var e = CompositionEngine()
  for key in word { e.append(String(key)) }
  let auto = e.text
  e.sourceChanged(to: .korean)
  toggles.append([String(word), auto, e.text])
}
let data = try JSONSerialization.data(withJSONObject: ["hero": hero, "lines": lines, "toggles": toggles], options: [.sortedKeys])
FileManager.default.createFile(atPath: "out.json", contents: data)
SWIFT
cd "$work"
swift build -c release -q
./.build/release/Frames "so go" \
  "gksdud zl, dlwp dks snffjeh ehody" \
  "Put down the language key." \
  "dhsmf 3tldp Figmafh qhkdy" \
  "APIfmf ajswj rhclfrpdy" \
  "push gkrh dusfkrgkfrpdy" \
  "PDFvkdlf qhsofrpdy"
cp out.json "$site/src/frames.json"
echo "wrote site/src/frames.json"

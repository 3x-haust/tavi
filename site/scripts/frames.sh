#!/usr/bin/env bash
# Types the page's examples into the real TaviCore engine and records what it shows after every key.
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

var engine = CompositionEngine()
var lines: [[[String: Any]]] = []
var examples: [[String]] = []
for word in CommandLine.arguments[1].split(separator: " ") {
  var e = CompositionEngine()
  for key in word { e.append(String(key)) }
  examples.append([String(word), e.commit(learn: false).text])
}
for line in CommandLine.arguments.dropFirst(3) {
  var words: [[String: Any]] = []
  for word in line.split(separator: " ") {
    var frames: [String] = []
    for key in word { engine.append(String(key)); frames.append(engine.text) }
    words.append(["keys": String(word), "frames": frames, "out": engine.commit(learn: false).text])
  }
  lines.append(words)
}
var toggles: [[String]] = []
for word in CommandLine.arguments[2].split(separator: " ") {
  var e = CompositionEngine()
  for key in word { e.append(String(key)) }
  let auto = e.text
  e.sourceChanged(to: .korean)
  toggles.append([String(word), auto, e.text])
}
let data = try JSONSerialization.data(withJSONObject: ["lines": lines, "toggles": toggles, "words": examples], options: [.sortedKeys])
FileManager.default.createFile(atPath: "out.json", contents: data)
SWIFT
cd "$work"
swift build -c release -q
./.build/release/Frames "APIfmf PDFvkdlf 3ro 10dlf gksdudwjsghks deploy 5km README.md github.com/3x-haust goTo" \
  "so go" \
  "dkssudgktpdy"
cp out.json "$site/src/frames.json"
echo "wrote site/src/frames.json"

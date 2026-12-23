#!/bin/bash
# Crea Patrimonio.app a partir de dist/. Uso: npm run app
set -euo pipefail
cd "$(dirname "$0")/.."
A="Patrimonio.app"; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
mkdir -p "$T/$A/Contents/MacOS" "$T/$A/Contents/Resources" "$T/i.iconset"
cp -R dist "$T/$A/Contents/Resources/juego"
python3 mac/icono.py "$T/i.png"
for s in 16 32 128 256 512; do sips -z $s $s "$T/i.png" --out "$T/i.iconset/icon_${s}x${s}.png" >/dev/null; sips -z $((s*2)) $((s*2)) "$T/i.png" --out "$T/i.iconset/icon_${s}x${s}@2x.png" >/dev/null; done
iconutil -c icns "$T/i.iconset" -o "$T/$A/Contents/Resources/icono.icns"
cat > "$T/$A/Contents/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict><key>CFBundleName</key><string>Patrimonio</string><key>CFBundleDisplayName</key><string>Patrimonio</string><key>CFBundleIdentifier</key><string>local.patrimonio.juego</string><key>CFBundleExecutable</key><string>Patrimonio</string><key>CFBundleIconFile</key><string>icono</string><key>CFBundlePackageType</key><string>APPL</string><key>CFBundleShortVersionString</key><string>0.1</string><key>CFBundleVersion</key><string>1</string><key>CFBundleDevelopmentRegion</key><string>es</string><key>LSMinimumSystemVersion</key><string>14.0</string><key>LSApplicationCategoryType</key><string>public.app-category.simulation-games</string><key>NSHighResolutionCapable</key><true/><key>NSSupportsAutomaticTermination</key><false/><key>NSSupportsSuddenTermination</key><false/></dict></plist>
P
swiftc -O -swift-version 5 -target arm64-apple-macos14.0 mac/Patrimonio.swift -o "$T/$A/Contents/MacOS/Patrimonio" -framework Cocoa -framework WebKit
codesign --force --sign - "$T/$A" 2>/dev/null
rm -rf "./$A"; mv "$T/$A" "./$A"
echo "Lista: $PWD/$A ($(du -sh "$A" | cut -f1 | tr -d ' '))"

#!/bin/bash
# Reparte los negocios en cuatro procesos para acabar antes. Uso: calibrar.sh [partidas] [años]
cd "$(dirname "$0")/.."; T=$(mktemp -d)
i=0; for n in ${3:-moda cosmetica hogar nutricion saaspyme app ia agencia consultora reformas alquiler flip gestora}; do node --experimental-strip-types --no-warnings herramientas/calibrar.ts ${1:-30} ${2:-6} 7 $n > $T/$n.txt 2>&1 & i=$((i+1)); [ $((i%5)) = 0 ] && wait; done; wait
for f in $T/*.txt; do grep -E "abren|Error|error" "$f" | grep -v TODOS; done; rm -r $T

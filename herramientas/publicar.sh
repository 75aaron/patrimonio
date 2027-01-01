#!/bin/bash
# Publica el juego en https://75aaron.github.io/patrimonio/ : pasa las pruebas, compila, sube el resultado a la rama «gh-pages»
# y espera a que el enlace sirva la versión nueva. No toca ni los archivos de trabajo ni la rama en la que estés.
set -euo pipefail
cd "$(dirname "$0")/.."
URL=https://75aaron.github.io/patrimonio REPO=75aaron/patrimonio T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
[ -z "$(git status --porcelain)" ] || { echo "Hay cambios sin guardar en git. Haz commit antes de publicar."; git status --short; exit 1; }
git() { command git -c credential.helper= -c credential.helper='!gh auth git-credential' "$@"; }

# el repositorio es público: que no salga ningún correo personal en los commits
case "$(command git config user.email)$(command git log -1 --format=%ae%ce)" in *@[!u]*|"") echo "El autor de git no usa el correo anónimo de GitHub (…@users.noreply.github.com). Cámbialo con git config user.email antes de publicar."; exit 1;; esac

echo "1. Pruebas"
E='node --experimental-strip-types --no-warnings'; P=()
npx tsc --noEmit >"$T/tipos" 2>&1 & P+=("$!:tipos")
for p in repara acciones mesa equipo deshacer nuevo aguanta; do $E "herramientas/$p.ts" >"$T/$p" 2>&1 & P+=("$!:$p"); done
$E herramientas/humo.ts 2 >"$T/humo" 2>&1 & P+=("$!:humo")
for x in "${P[@]}"; do wait "${x%%:*}" || { echo "Falla la prueba «${x#*:}»: no se publica."; tail -20 "$T/${x#*:}"; exit 1; }; done

echo "2. Compilar"
npx vite build >"$T/build" 2>&1 || { tail -20 "$T/build"; exit 1; }
touch dist/.nojekyll; V=$(cat dist/version.json)

echo "3. Subir"
git push -q origin HEAD
export GIT_INDEX_FILE="$T/indice"; PADRE=()
if git fetch -q origin gh-pages 2>/dev/null; then PADRE=(-p FETCH_HEAD); git read-tree FETCH_HEAD; fi
G=$PWD/.git; (cd dist && git --git-dir="$G" --work-tree=. add -A -f .)
# los archivos de las cuatro versiones anteriores se quedan: quien tenga el juego abierto sin actualizar los sigue encontrando
if [ ${#PADRE[@]} -gt 0 ]; then for v in $(git log --first-parent -4 --format=%H FETCH_HEAD); do git show "$v:sw.js" 2>/dev/null | grep -oE '"(assets|ciudad)/[^"]+"' | tr -d '"' | sort -u | while read -r r; do
  [ -n "$(git ls-files -- "$r")" ] && continue; h=$(git rev-parse -q --verify "$v:$r") && git update-index --add --cacheinfo "100644,$h,$r" || true; done || true; done; fi
ARBOL=$(git write-tree); unset GIT_INDEX_FILE
C=$(git commit-tree "$ARBOL" ${PADRE[@]+"${PADRE[@]}"} -m "Versión $(date '+%Y-%m-%d %H:%M'), desde $(git rev-parse --short HEAD)")
git push -q origin "$C:refs/heads/gh-pages"
gh api "repos/$REPO/pages" >/dev/null 2>&1 || gh api -X POST "repos/$REPO/pages" -f 'source[branch]=gh-pages' -f 'source[path]=/' >/dev/null

echo "4. Esperar a que salga"
for _ in $(seq 60); do [ "$(curl -fs "$URL/version.json?$RANDOM" || true)" = "$V" ] && { echo "Publicado: $URL/"; exit 0; }; sleep 5; done
echo "Subido, pero el enlace todavía sirve la versión anterior. Mira https://github.com/$REPO/deployments"; exit 1

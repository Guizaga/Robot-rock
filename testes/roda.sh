#!/bin/bash
# Provas da troca de versões. Precisa de JDK, node, git, playwright e Chrome.
#   bash testes/roda.sh [PASTA_PARA_FOTOS]
set -e
R=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/org/json" "$T/c"

# o mesmo org.json do Android 14, sem as anotações internas
for f in JSONObject JSONArray JSONTokener JSONStringer JSONException JSON; do
  curl -sf -o "$T/org/json/$f.java" "https://raw.githubusercontent.com/AndroidSDKSources/android-sdk-sources-for-api-level-34/master/org/json/$f.java"
done
python3 - "$T" <<'FIM'
import re, glob, sys
for f in glob.glob(sys.argv[1] + '/org/json/*.java'):
    s = open(f).read()
    s = re.sub(r'^import (static )?(android|libcore|dalvik)\..*?;\n', '', s, flags=re.M)
    s = re.sub(r'@SystemApi\([^)]*\)|@UnsupportedAppUsage(\([^)]*\))?|@NonNull|@Nullable', '', s)
    open(f, 'w').write(s)
FIM

P=android/src/br/quatrosemanas/calistenia; cd "$R"
javac -nowarn -encoding UTF-8 -d "$T/c" "$T"/org/json/*.java $P/Versao.java $P/Loja.java $P/RedeWeb.java $P/Agenda.java $P/Copias.java testes/ProvaLoja.java testes/Banco.java
java -cp "$T/c" br.quatrosemanas.calistenia.ProvaLoja
python3 testes/atualizacao.py "$T/c" "$1"

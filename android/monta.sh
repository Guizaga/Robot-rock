#!/bin/bash
# Monta e assina o aplicativo Android com as telas que estão em www/.
#   bash android/monta.sh SAIDA.apk
# Precisa de: aapt, zipalign, apksigner, dalvik-exchange e um JDK (no Debian ou Ubuntu: apt install aapt zipalign apksigner dalvik-exchange default-jdk-headless),
# do android.jar da API 34 em $ANDROID_JAR e da chave em $CHAVE, com a senha em $CHAVE_SENHA. A chave não fica no repositório.
set -e
A=$(cd "$(dirname "$0")" && pwd); R=$(dirname "$A"); SAIDA=${1:?diga onde salvar o apk}; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
: "${ANDROID_JAR:?caminho do android.jar da API 34}" "${CHAVE:?caminho da chave}" "${CHAVE_SENHA:?senha da chave}"
unset JAVA_TOOL_OPTIONS _JAVA_OPTIONS
python3 "$R/ferramentas/publica.py" --confere
mkdir -p "$T/assets" "$T/gen" "$T/c"; cp -r "$R/www" "$T/assets/www"
aapt package -f -m -J "$T/gen" -M "$A/AndroidManifest.xml" -S "$A/res" -A "$T/assets" -I "$ANDROID_JAR" --min-sdk-version 26 --target-sdk-version 34 -0 mp4 -0 woff2 -0 arsc -F "$T/a.apk"
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$ANDROID_JAR" -Xlint:-options -d "$T/c" $(find "$A/src" "$T/gen" -name '*.java')
dalvik-exchange --dex --min-sdk-version=26 --output="$T/classes.dex" "$T/c"
(cd "$T" && aapt add a.apk classes.dex >/dev/null)
zipalign -f -p 4 "$T/a.apk" "$T/b.apk"
apksigner sign --ks "$CHAVE" --ks-pass env:CHAVE_SENHA --ks-key-alias app --min-sdk-version 26 --out "$SAIDA" "$T/b.apk"
rm -f "$SAIDA.idsig"; ls -la "$SAIDA"

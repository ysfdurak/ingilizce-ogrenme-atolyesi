#!/usr/bin/env bash
# Kurum paketi: iç ağdaki bir web sunucusuna kopyalanacak statik dosyaları zip'ler.
# Kullanım: bash kurulum/paketle.sh [çıktı.zip]   (varsayılan: ingilizce-atolyesi-kurum.zip)
# .assetsignore'daki dosyalar (testler, araçlar, belgeler) pakete girmez; canlı sitede yayınlananla aynı küme.
set -euo pipefail
KOK="$(cd "$(dirname "$0")/.." && pwd)"
CIKTI="$(realpath -m "${1:-ingilizce-atolyesi-kurum.zip}")"
command -v zip >/dev/null || { echo "zip bulunamadı: sudo apt install zip"; exit 1; }
cd "$KOK"
HARIC=()
while IFS= read -r s; do [ -n "$s" ] && HARIC+=(-x "$s" -x "$s/*"); done < .assetsignore
rm -f "$CIKTI"
zip -qr "$CIKTI" . -x 'kurulum/paketle.sh' -x '*.zip' "${HARIC[@]}"
# Kurulum örnekleri pakette kalır (nginx.conf, web.config, KURULUM.md); paketleme betiği kalmaz.
echo "Hazır: $CIKTI ($(du -h "$CIKTI" | cut -f1), $(unzip -Z1 "$CIKTI" | wc -l) dosya)"

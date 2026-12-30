#!/usr/bin/env bash
# Kurum paketinin etiketini seçer. Çıktı: yeni etiket ya da boş (bu commit zaten paketlenmiş).
# Kullanım: bash .github/betik/paket-etiketi.sh <commit> [YYYY-AA-GG]
# Neden (28 Aralık 2026): son paketin tarihi commit tarihiyle karşılaştırılıyordu; Release'in createdAt'i zaten o commit'in
# tarihi olduğundan "değişiklik yok" hiç yakalanmadı, aynı koddan ikinci paket çıktı. Aynı gün ikinci koşu da işi kırmızı bıraktı.
set -euo pipefail
COMMIT="$1"; GUN="${2:-$(TZ=Europe/Istanbul date +%F)}"
# Atama, boru hattı düşerse (uzak depoya ulaşılamadı) betiği durdurur; boş liste "hiç paket yok" sanılmaz.
LISTE="$(git ls-remote --tags origin 'refs/tags/kurum-*')"
if grep -q "^$COMMIT" <<<"$LISTE"; then exit 0; fi
T="kurum-$GUN"; N=1
while grep -Eq "refs/tags/$T(\^\{\})?$" <<<"$LISTE"; do N=$((N+1)); T="kurum-$GUN-$N"; done
echo "$T"

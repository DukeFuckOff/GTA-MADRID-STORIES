#!/bin/bash
# Pasa el zip de base.py por el instalador de verdad del J7 (es ARM: usa qemu) sobre discos de mentira.
#   sudo prueba.sh salida.zip [carpeta]     deja en la carpeta SYSTEM, VENDOR y BOOT ya instalados
# apt install qemu-user-static busybox-static. No sustituye a probar en el móvil: aquí no arranca nada.
set -euo pipefail
Z=$(realpath "$1"); W=$(mktemp -d -p "$(dirname "$Z")"); O=${2:-$W/disco}; mkdir -p "$O"; O=$(realpath "$O"); J=$W/j; L=()
trap 'for l in "${L[@]}"; do losetup -d "$l"; done; rm -rf "$W"' EXIT
D=$J/dev/block/platform/13540000.dwmmc0/by-name; mkdir -p "$D" "$J"/{tmp,cache/recovery,system,vendor,sbin,bin}
cp /usr/bin/qemu-aarch64-static "$(command -v busybox)" "$J/bin/"; for c in sh cp grep find mount umount readlink cut mkdir chmod rm sort; do ln -s /bin/busybox "$J/sbin/$c"; ln -s /bin/busybox "$J/bin/$c"; done
for n in null zero urandom; do cp -a /dev/$n "$J/dev/"; done
# se quita solo la comprobación del modelo, que aquí no hay móvil al que preguntar
python3 -I - "$Z" "$J/tmp/z.zip" <<'P'
import shutil, sys, zipfile
a = zipfile.ZipFile(sys.argv[1])
with zipfile.ZipFile(sys.argv[2], 'w') as b:
    for i in a.infolist():
        if i.filename.endswith('updater-script'): s = a.read(i).decode(); k = s.index('ui_print('); assert s.startswith('assert(') and 'j7y17lte' in s[:k]; b.writestr(i.filename, s[k:])
        else:
            with a.open(i) as x, b.open(i.filename, 'w') as y: shutil.copyfileobj(x, y, 1 << 20)
P
unzip -q -j "$Z" META-INF/com/google/android/update-binary boot.img -d "$J/tmp"; chmod 755 "$J/tmp/update-binary"
# discos llenos de basura, para ver que borra lo que tiene que borrar
pon() { [ ! -e "$O/$1" ] || { echo "ya existe $O/$1"; exit 1; }; head -c $(($2 * 4096)) /dev/zero | tr '\0' '\377' >"$O/$1"; l=$(losetup -f --show "$O/$1"); L+=("$l"); cp -a "$l" "$D/$1"; }
pon SYSTEM 627753; pon VENDOR 76805; pon BOOT 8192
unshare -m chroot "$J" /bin/qemu-aarch64-static /tmp/update-binary 3 1 /tmp/z.zip >"$W/log" 2>&1 || { tail "$W/log"; echo MAL; exit 1; }
grep "expected" "$W/log"; sync; for l in "${L[@]}"; do blockdev --flushbufs "$l"; done
cmp -n "$(stat -c %s "$J/tmp/boot.img")" "$J/tmp/boot.img" "$O/BOOT"; for p in SYSTEM VENDOR; do e2fsck -fn "$O/$p" 2>/dev/null | tail -1; done; echo BIEN

#!/bin/bash
# Prueba el instalador sobre sistemas de mentira, con las shells que lleva un recovery. No sustituye a probar en un móvil.
cd "$(dirname "$0")"; Z=$PWD/$(ls PalOS-ROM-*.zip | tail -1); Q=$PWD/PalOS-quitar.zip; W=$(mktemp -d); trap 'rm -rf "$W"' EXIT; F=0
VER=$(unzip -p "$Z" version)
ok() { if eval "$2"; then echo "  ok   $1"; else echo "  MAL  $1"; F=1; fi; }
sis() { rm -rf "$W/s"; mkdir -p "$W/s/media" "$W/s/addon.d" "$W/s/priv-app"; printf 'ro.build.version.sdk=%s\nro.build.version.release=x\n%s' "$1" "$2" >"$W/s/build.prop"; echo original >"$W/s/media/bootanimation.zip"; }
corre() { unzip -p "$1" META-INF/com/google/android/update-binary >"$W/ub"; mkdir -p "$W/t"; PALOS_TMP=$W/t PALOS_SYS=$W/s PALOS_ANCHO=${A:-720} $SH "$W/ub" 3 1 "$1" >"$W/log" 2>&1; R=$?; }
foto() { (cd "$W/s" && find . -type f | sort | xargs md5sum); }
for SH in "mksh" "busybox ash" "dash"; do echo "[$SH]"
  sis 29; A=1080; foto >"$W/antes"; corre "$Z"
  ok "instala" '[ $R = 0 ] && unzip -p "$Z" PalOS.apk | cmp -s - "$W/s/priv-app/PalOS/PalOS.apk"'
  ok "animación de 1080" 'unzip -p "$Z" arranque-1080.zip | cmp -s - "$W/s/media/bootanimation.zip"'
  A=720; corre "$Z"; ok "instalar dos veces no duplica ni pierde el original" '[ $R = 0 ] && [ $(grep -c ro.palos "$W/s/build.prop") = 1 ] && grep -q original "$W/s/media/bootanimation.palos-orig"'
  ok "animación de 720" 'unzip -p "$Z" arranque-720.zip | cmp -s - "$W/s/media/bootanimation.zip"'
  corre "$Q"; sed -i -e '$a\' "$W/s/build.prop"; ok "quitar lo deja como estaba" '[ $R = 0 ] && [ "$(foto | grep -v build.prop)" = "$(grep -v build.prop "$W/antes")" ] && ! grep -qi palos "$W/s/build.prop"'
  sis 30; rm "$W/s/media/bootanimation.zip"; corre "$Z"; corre "$Q"; ok "sin animación de serie" '[ ! -e "$W/s/media/bootanimation.zip" ]'
  sis 19; corre "$Z"; ok "Android 4 no" '[ $R = 1 ] && [ ! -d "$W/s/priv-app/PalOS" ]'
  sis 27 "ro.build.PDA=J710FXXU"; corre "$Z"; ok "Android de Samsung no" '[ $R = 1 ] && [ ! -d "$W/s/priv-app/PalOS" ]'
  sis 29; cp "$Z" "$W/roto.zip"; printf x | dd of="$W/roto.zip" bs=1 seek=300000 conv=notrunc 2>/dev/null; unzip -p "$Z" META-INF/com/google/android/update-binary >"$W/ub"
  PALOS_TMP=$W/t PALOS_SYS=$W/s $SH "$W/ub" 3 1 "$W/roto.zip" >"$W/log" 2>&1; R=$?; ok "zip dañado no" '[ $R = 1 ] && [ ! -d "$W/s/priv-app/PalOS" ]'
  # actualización de LineageOS: copia, sistema nuevo, repone
  sis 29; corre "$Z"; C=$W/c; rm -rf "$C"; cat >"$W/bt" <<X
C=$C; S=$W/s
backup_file() { mkdir -p "\$C/\$(dirname \$1)"; cp -p "\$1" "\$C/\$1"; }
restore_file() { mkdir -p "\$(dirname \$1)"; cp -p "\$C/\$1" "\$1"; }
X
  sed "s#/tmp/backuptool.functions#$W/bt#" "$W/s/addon.d/70-palos.sh" >"$W/ad"; $SH "$W/ad" backup; sis 29; $SH "$W/ad" restore; $SH "$W/ad" post-restore
  ok "aguanta una actualización" '[ -f "$W/s/priv-app/PalOS/PalOS.apk" ] && [ -f "$W/s/etc/preferred-apps/palos.xml" ] && grep -q "ro.palos.version=$VER" "$W/s/build.prop" && grep -q original "$W/s/media/bootanimation.palos-orig"'
  # partición de verdad, demasiado pequeña
  if [ "$(id -u)" = 0 ] && truncate -s 9M "$W/i" && mkfs.ext4 -qF "$W/i" && rm -rf "$W/s" && mkdir "$W/s" && mount -o loop "$W/i" "$W/s" 2>/dev/null; then
    printf 'ro.build.version.sdk=29\n' >"$W/s/build.prop"; corre "$Z"; ok "sin sitio no toca nada" '[ $R = 1 ] && grep -q "no cabe" "$W/log" && [ ! -d "$W/s/priv-app" ]'; umount "$W/s"
  else echo "  --   sin sitio: aquí no puedo montar particiones"; fi
done
for n in 720 1080; do unzip -p "$Z" arranque-$n.zip >"$W/a.zip"; ok "animación $n sin comprimir" '! unzip -v "$W/a.zip" | grep -q Defl'; unzip -p "$W/a.zip" desc.txt; done
ok "xml de inicio válido" 'python3 -c "import sys,xml.dom.minidom as m;m.parse(sys.argv[1])" capa/etc/palos.xml'
[ $F = 0 ] && echo "TODO BIEN" || { echo "HAY FALLOS"; tail -5 "$W/log"; exit 1; }

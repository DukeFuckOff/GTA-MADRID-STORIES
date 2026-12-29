#!/bin/bash
# Prueba el instalador sobre sistemas de mentira, con las shells que lleva un recovery. No sustituye a probar en un móvil.
# ./prueba.sh [system.img de una ROM de verdad, sin comprimir]
cd "$(dirname "$0")"; IMG=${1:+$(realpath "$1")}; Z=$PWD/$(ls PalOS-ROM-*.zip | tail -1); Q=$PWD/PalOS-quitar.zip; W=$(mktemp -d); trap 'rm -rf "$W"' EXIT; F=0
VER=$(unzip -p "$Z" version)
ok() { if eval "$2"; then echo "  ok   $1"; else echo "  MAL  $1"; F=1; fi; }
sis() { rm -rf "$W/s"; mkdir -p "$W/s/media" "$W/s/addon.d" "$W/s/priv-app"; printf 'ro.build.version.sdk=%s\nro.build.version.release=x\n%s' "$1" "$2" >"$W/s/build.prop"; echo original >"$W/s/media/bootanimation.zip"; }
corre() { unzip -p "$1" META-INF/com/google/android/update-binary >"$W/ub"; mkdir -p "$W/t"; PALOS_TMP=$W/t PALOS_SYS=$W/s PALOS_ANCHO=${A:-720} $SH "$W/ub" 3 1 "$1" >"$W/log" 2>&1; R=$?; }
foto() { (cd "$W/s" && find . -type f | sort | xargs md5sum); }
una() { SH=$1; W=$W/$2; mkdir -p "$W"; echo "[$SH]"
  sis 29; A=1080; foto >"$W/antes"; corre "$Z"
  ok "instala" '[ $R = 0 ] && unzip -p "$Z" PalOS.apk | cmp -s - "$W/s/priv-app/PalOS/PalOS.apk"'
  ok "animación de 1080" 'unzip -p "$Z" arranque-1080.zip | cmp -s - "$W/s/media/bootanimation.zip"'
  ok "botón secreto con sus permisos, e inicio de serie" '[ -f "$W/s/priv-app/PalOSCambio/PalOSCambio.apk" ] && [ -f "$W/s/etc/permissions/privapp-permissions-palos.xml" ] && [ -f "$W/s/etc/init/palos.rc" ] && [ -f "$W/s/etc/palos/inicio.sh" ]'
  ok "antivirus con sus permisos" 'unzip -p "$Z" PalOSGuardia.apk | cmp -s - "$W/s/priv-app/PalOSGuardia/PalOSGuardia.apk" && grep -q com.armpal.guardia "$W/s/etc/permissions/privapp-permissions-palos.xml" "$W/s/etc/sysconfig/palos.xml"'
  A=720; corre "$Z"; ok "instalar dos veces no duplica ni pierde el original" '[ $R = 0 ] && [ $(grep -c ro.palos "$W/s/build.prop") = 1 ] && grep -q original "$W/s/media/bootanimation.palos-orig"'
  ok "animación de 720" 'unzip -p "$Z" arranque-720.zip | cmp -s - "$W/s/media/bootanimation.zip"'
  corre "$Q"; sed -i -e '$a\' "$W/s/build.prop"; ok "quitar lo deja como estaba" '[ $R = 0 ] && [ "$(foto | grep -v build.prop)" = "$(grep -v build.prop "$W/antes")" ] && ! grep -qi palos "$W/s/build.prop"'
  sis 30; rm "$W/s/media/bootanimation.zip"; corre "$Z"; corre "$Q"; ok "sin animación de serie" '[ ! -e "$W/s/media/bootanimation.zip" ]'
  sis 28; corre "$Z"; ok "en Android 9 no hace falta el gestor de roles" '[ $R = 0 ] && [ ! -e "$W/s/etc/init/palos.rc" ]'
  sis 19; corre "$Z"; ok "Android 4 no" '[ $R = 1 ] && [ ! -d "$W/s/priv-app/PalOS" ]'
  sis 27 "ro.build.PDA=J710FXXU"; corre "$Z"; ok "Android de Samsung no" '[ $R = 1 ] && [ ! -d "$W/s/priv-app/PalOS" ]'
  sis 29; cp "$Z" "$W/roto.zip"; printf DESTROZO | dd of="$W/roto.zip" bs=1 seek=300000 conv=notrunc 2>/dev/null; unzip -p "$Z" META-INF/com/google/android/update-binary >"$W/ub"
  PALOS_TMP=$W/t PALOS_SYS=$W/s $SH "$W/ub" 3 1 "$W/roto.zip" >"$W/log" 2>&1; R=$?; ok "zip dañado no" '[ $R = 1 ] && [ ! -d "$W/s/priv-app/PalOS" ]'
  # actualización de LineageOS: copia, sistema nuevo, repone
  sis 29; corre "$Z"; C=$W/c; rm -rf "$C"; cat >"$W/bt" <<X
C=$C; S=$W/s
backup_file() { mkdir -p "\$C/\$(dirname \$1)"; cp -p "\$1" "\$C/\$1"; }
restore_file() { mkdir -p "\$(dirname \$1)"; cp -p "\$C/\$1" "\$1"; }
X
  sed "s#/tmp/backuptool.functions#$W/bt#" "$W/s/addon.d/70-palos.sh" >"$W/ad"; $SH "$W/ad" backup; sis 29; $SH "$W/ad" restore; $SH "$W/ad" post-restore
  ok "aguanta una actualización" '[ -f "$W/s/priv-app/PalOS/PalOS.apk" ] && [ -f "$W/s/etc/preferred-apps/palos.xml" ] && grep -q "ro.palos.version=$VER" "$W/s/build.prop" && [ -f "$W/s/priv-app/PalOSCambio/PalOSCambio.apk" ] && [ -f "$W/s/priv-app/PalOSGuardia/PalOSGuardia.apk" ] && [ -f "$W/s/etc/sysconfig/palos.xml" ] && [ -f "$W/s/etc/permissions/privapp-permissions-palos.xml" ] && [ -f "$W/s/etc/init/palos.rc" ] && grep -q original "$W/s/media/bootanimation.palos-orig"'
  # copia de seguridad: particiones de mentira y una microSD de mentira
  copia() { unzip -p PalOS-copia.zip META-INF/com/google/android/update-binary >"$W/uc"; PALOS_SD=$W/sd PALOS_BLOQUE=$W/bn PALOS_DEV=$W/dev $SH "$W/uc" 3 1 x >"$W/log" 2>&1; R=$?; }
  mkdir -p "$W/sd" "$W/bn" "$W/dev"; for p in EFS CPEFS BOOT PARAM; do head -c 3000000 /dev/urandom >"$W/bn/$p"; done; truncate -s 200M "$W/bn/SYSTEM" "$W/bn/GORDA" "$W/dev/mmcblk0"; sgdisk -n 1:0:+20M -c 1:EFS "$W/dev/mmcblk0" >/dev/null 2>&1
  M=$(cat "$W"/bn/[BCEP]* "$W/dev/mmcblk0" | md5sum); copia; C1=$W/sd/PalOS-copia-1
  ok "copia: guarda lo importante y lo comprueba" '[ $R = 0 ] && cmp -s "$W/bn/EFS" "$C1/EFS.img" && (cd "$C1" && sha256sum -c sumas.txt >/dev/null 2>&1) && [ ! -e "$C1/SYSTEM.img" ] && [ ! -e "$C1/GORDA.img" ]'
  ok "copia: la tabla de particiones se puede reponer" 'sgdisk --zap-all "$W/dev/mmcblk0" >/dev/null 2>&1; dd if="$C1/gpt-principio.bin" of="$W/dev/mmcblk0" conv=notrunc 2>/dev/null; dd if="$C1/gpt-final.bin" of="$W/dev/mmcblk0" bs=512 seek=$((409600 - 33)) conv=notrunc 2>/dev/null; sgdisk -v "$W/dev/mmcblk0" 2>&1 | grep -q "No problems" && [ "$M" = "$(cat "$W"/bn/[BCEP]* "$W/dev/mmcblk0" | md5sum)" ]'
  copia; ok "copia: la segunda no pisa la primera" '[ $R = 0 ] && [ -s "$W/sd/PalOS-copia-2/EFS.img" ]'
  rm "$W/bn/EFS"; copia; ok "copia: sin EFS avisa y no finge" '[ $R = 1 ] && [ ! -d "$W/sd/PalOS-copia-3" ]'
  # partición de verdad, demasiado pequeña
  if [ "$(id -u)" = 0 ] && truncate -s 9M "$W/i" && mkfs.ext4 -qF "$W/i" && rm -rf "$W/s" && mkdir "$W/s" && mount -o loop "$W/i" "$W/s" 2>/dev/null; then
    printf 'ro.build.version.sdk=29\n' >"$W/s/build.prop"; corre "$Z"; ok "sin sitio no toca nada" '[ $R = 1 ] && grep -q "no cabe" "$W/log" && [ ! -d "$W/s/priv-app" ]'; umount "$W/s"
    # el recovery no la tiene montada: encontrarla por su nombre, con la raíz de Android 10 (/system/build.prop dentro de la partición)
    truncate -s 60M "$W/i"; mkfs.ext4 -qF "$W/i"; mount -o loop "$W/i" "$W/s"; mkdir -p "$W/s/system/media" "$W/n"; printf 'ro.build.version.sdk=29\n' >"$W/s/system/build.prop"; umount "$W/s"; ln -sf "$W/i" "$W/n/SYSTEM"
    unzip -p "$Z" META-INF/com/google/android/update-binary >"$W/ub"
    PALOS_TMP=$W/t PALOS_BLOQUE=$W/n PALOS_MONTA="-o loop" $SH "$W/ub" 3 1 "$Z" >"$W/log" 2>&1; R=$?; mount -o loop "$W/i" "$W/s"
    ok "encuentra la partición por su nombre" '[ $R = 0 ] && [ -f "$W/s/system/priv-app/PalOS/PalOS.apk" ] && ! grep -q "$W/t" /proc/mounts'; umount "$W/s"
    if [ -n "$IMG" ]; then (real; exit $F) || F=1; fi
  else echo "  --   particiones: aquí no puedo montarlas"; fi
  return $F
}
# la ROM de verdad: se trabaja sobre una copia
real() {
  [ -s "$W/../real" ] || return; cp --reflink=auto --sparse=always "$IMG" "$W/r"; mount -o loop "$W/r" "$W/s" || { ok "monta la ROM real" false; return; }
  B=$W/s; [ -f "$B/build.prop" ] || B=$W/s/system; umount "$W/s"; cp "$W/../real" "$W/antes"
  ln -sf "$W/r" "$W/n/SYSTEM"; export PALOS_TMP=$W/t PALOS_BLOQUE=$W/n PALOS_MONTA="-o loop" PALOS_ANCHO=1080
  $SH "$W/ub" 3 1 "$Z" >"$W/log" 2>&1; R=$?; mount -o loop "$W/r" "$W/s"
  ok "ROM real: instala ($(sed -n 's/^ui_print Android/Android/p;/^Android/p' "$W/log" | head -1))" '[ $R = 0 ] && [ -f "$B/priv-app/PalOS/PalOS.apk" ] && [ -f "$B/addon.d/70-palos.sh" ]'
  ok "ROM real: solo toca lo suyo" '[ -z "$(cd "$B" && md5sum --quiet -c "$W/antes" 2>/dev/null | grep -v "build.prop\|bootanimation.zip")" ]'
  ok "ROM real: etiquetas de SELinux" '[ "$(getfattr --only-values -n security.selinux "$B/priv-app/PalOS/PalOS.apk" 2>/dev/null | tr -d "\0")" = u:object_r:system_file:s0 ]'
  echo "       queda libre: $(df -h "$W/s" | tail -1 | awk '{print $4" de "$2}')"; umount "$W/s"
  unzip -p "$Q" META-INF/com/google/android/update-binary >"$W/ubq"; PALOS_TMP=$W/t $SH "$W/ubq" 3 1 "$Q" >"$W/log" 2>&1; R=$?; mount -o loop "$W/r" "$W/s"; sed -i -e '$a\' "$B/build.prop"
  (cd "$B" && find . -type f -print0 | sort -z | xargs -0 md5sum | sort -k2) >"$W/fin"; ok "ROM real: quitar lo deja idéntico" '[ $R = 0 ] && diff -q <(grep -v build.prop "$W/antes") <(grep -v build.prop "$W/fin") >/dev/null'; umount "$W/s"
}
if [ -n "$IMG" ]; then mkdir "$W/m"; mount -o loop,ro "$IMG" "$W/m"; (cd "$W/m"; [ -f build.prop ] || cd system; find . -type f -print0 | sort -z | xargs -0 -P4 -n200 md5sum | sort -k2) >"$W/real"; umount "$W/m"; fi
N=0; P=(); for SH in "mksh" "busybox ash" "dash"; do N=$((N+1)); una "$SH" $N >"$W/sal$N" 2>&1 & P+=($!); done
N=0; for p in "${P[@]}"; do N=$((N+1)); wait $p || F=1; cat "$W/sal$N"; done; touch "$W/log"
for n in 720 1080; do unzip -p "$Z" arranque-$n.zip >"$W/a.zip"; ok "animación $n sin comprimir" '! unzip -v "$W/a.zip" | grep -q Defl'; unzip -p "$W/a.zip" desc.txt; done
for x in capa/etc/*.xml; do ok "$(basename $x) válido" 'python3 -c "import sys,xml.dom.minidom as m;m.parse(sys.argv[1])" $x'; done
[ $F = 0 ] && echo "TODO BIEN" || { echo "HAY FALLOS"; tail -5 "$W/log"; exit 1; }

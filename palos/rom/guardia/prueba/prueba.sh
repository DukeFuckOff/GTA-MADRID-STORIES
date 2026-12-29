#!/bin/bash
# Prueba el motor sin móvil. Con las carpetas de Echap y de ESET comprueba además la actualización de la lista.
cd "$(dirname "$0")"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; J=${J:-/usr/lib/jvm/java-8-openjdk-amd64/bin}; mkdir "$T/c" "$T/d"
"$J/javac" -encoding UTF-8 -d "$T/c" ../src/com/armpal/guardia/Motor.java Prueba.java && LC_ALL=C.UTF-8 "$J/java" -Dfile.encoding=UTF-8 -Dsun.jnu.encoding=UTF-8 -cp "$T/c" com.armpal.guardia.Prueba "$T/d" ../assets/lista.txt ${1:+"$1/ioc.yaml" "$1/samples.csv" "$1/watchware.yaml"}

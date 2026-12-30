#!/bin/sh
# Prueba larga con Verilator: comportamiento cuadro a cuadro.
cd "$(dirname "$0")" && mkdir -p sim_build && verilator -Wno-fatal -Wno-lint -O3 --cc --exe --build -j 4 --Mdir sim_build/animo --top-module tt_um_armpal_ap1 ../src/project.v "$PWD/animo.cpp" >/dev/null && ./sim_build/animo/Vtt_um_armpal_ap1

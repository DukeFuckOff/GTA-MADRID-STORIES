# SPDX-License-Identifier: Apache-2.0
import cocotb
from cocotb.clock import Clock
from cocotb.triggers import ClockCycles, RisingEdge


def color(o):
    b = [(o >> i) & 1 for i in range(8)]
    return b[0] * 2 + b[4], b[1] * 2 + b[5], b[2] * 2 + b[6]


@cocotb.test()
async def imagen(dut):
    """Sincronismos VGA exactos y Pal en su sitio, tambien con las puertas reales."""
    cocotb.start_soon(Clock(dut.clk, 40, unit="ns").start())
    dut.ena.value = 1
    dut.ui_in.value = 1
    dut.uio_in.value = 0
    dut.rst_n.value = 0
    await ClockCycles(dut.clk, 10)
    dut.rst_n.value = 1
    assert int(dut.uio_oe.value) == 0x8F

    await RisingEdge(dut.clk)
    # dos flancos de bajada seguidos: 800 ciclos
    async def baja():
        p = 1
        while True:
            await RisingEdge(dut.clk)
            h = (int(dut.uo_out.value) >> 7) & 1
            if p and not h:
                return
            p = h
    await baja()
    n = 0
    bajo = 0
    p = 0
    while True:
        await RisingEdge(dut.clk)
        n += 1
        h = (int(dut.uo_out.value) >> 7) & 1
        bajo += not h
        if p and not h:
            break
        p = h
    assert (n, bajo) == (800, 96), (n, bajo)

    # primera linea de fondo del tema Armpal: celeste, y negro fuera de la imagen
    await ClockCycles(dut.clk, 96 + 48 + 100)
    r, g, b = color(int(dut.uo_out.value))
    assert g == 3 and b == 3, (r, g, b)
    await ClockCycles(dut.clk, 550)
    assert color(int(dut.uo_out.value)) == (0, 0, 0)

    # bajar hasta la linea 240: en el centro esta la cara, blanca
    await baja()
    while int(dut.uio_out.value) & 1:
        await RisingEdge(dut.clk)
    await ClockCycles(dut.clk, 800 * 197 + 96 + 48 + 320)
    c = color(int(dut.uo_out.value))
    assert c[2] == 3 and c[1] == 3 and c[0] >= 2, c

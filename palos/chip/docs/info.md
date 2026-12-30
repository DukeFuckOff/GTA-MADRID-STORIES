## How it works

AP-1 mini is the first chip of Armpal, a folding phone worn on the forearm. It draws Pal, the mascot, live on a
640x480 VGA screen. There is no CPU, no memory and no program: every pixel is computed while the beam passes.

- Pal is an ellipse shaded with a 4x4 ordered dither, so 64 colours look like smooth gradients.
- It breathes, blinks, looks around, jumps when something happens, and closes its eyes when the arm goes down.
- After about four seconds with the arm down, the picture goes black and "display on" goes low.
- There are four backgrounds: Armpal, Cosmos, Abyss and Onyx.
- An alert gives two short vibration pulses and three notes, and the light blinks until you touch. The alarm repeats about once a
  second until you touch, or until the alarm input goes low. Vibration always ends by itself.

## How to test

Connect a TinyVGA Pmod to the output port and set the clock to 25.175 MHz (25 MHz works on most monitors).
Reset, then set `ui[0]` high: Pal opens its eyes. Pulse `ui[5]` for an alert, hold `ui[6]` for the alarm and pulse
`ui[7]` to touch it. Inputs are sampled once per frame, so hold each pulse for at least 20 ms.

## External hardware

- TinyVGA Pmod and a VGA monitor.
- Optional: a vibration motor on `uio[0]` and a small speaker on `uio[7]`. Both need a transistor driver, and the motor
  also needs a flyback diode. **Never connect a motor or a speaker straight to the chip.**

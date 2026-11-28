---
name: SLAB-100
order: 1
kind: Hardware
one_liner: Pocket music player and DJ controller.
status: Board revision
year: '2026'
tools: KiCad · ESP32-S3 · C++ · Claude
image: /content/projects/slab-100/slab-100-beyin.png
image_caption: Main board layout
drawing: /content/projects/slab-100/slab-100-iso.svg
drawing_caption: Isometric drawing
stages:
  - label: Architecture and firmware rules
    state: done
  - label: Board design and review
    state: now
  - label: Fabrication and first power-on
    state: next
  - label: Enclosure and everyday use
    state: next
photos: []
log:
  - date: 2026-11-10
    title: Four layers for the main board
    text: >-
      The main board is moving to four layers for the audio prototype; the
      other boards stay at two. An I²S port and a protected expansion rail
      leave room for hardware additions.
  - date: 2026-10-20
    title: Back on the bench
    text: >-
      The main board is being revised before anything is ordered. Every change
      goes through the same review again.
  - date: 2026-09-24
    title: Thirteen mistakes the checker missed
    text: >-
      A full design review found 13 errors that passed the design-rule check:
      a mis-mapped DAC pin, a slide switch carrying the whole system current,
      USB back-feeding the battery. The switch became a MOSFET load switch and
      the back-feed path got a Schottky diode.
  - date: 2026-09-24
    title: Two layers at the time
    text: >-
      A four-layer board was considered and turned down on cost. The audio
      converters got their own ferrite-isolated supply instead. The main-board
      decision changed on 10 November; the other boards remain two-layer.
  - date: 2026-07-09
    title: Rules before code
    text: >-
      Wrote a short firmware rulebook first: what runs in real time, what can
      wait, and how the processors talk to each other.
---
SLAB-100 is a pocket music player, DJ controller and sampler. Real-time audio and the knobs, buttons and lights are kept apart, so the sound never stutters when you turn a jog wheel.

It started as a question about how small a usable DJ setup can get. The boards are designed in KiCad, and a browser simulation of the interface lets the controls be tried before any hardware exists. What's left to figure out is in the stages above: fabrication, a staged first power-on with real measurements in a university lab, and an enclosure that survives a bag.

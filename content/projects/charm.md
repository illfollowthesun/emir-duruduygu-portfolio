---
name: CHARM
order: 2
kind: Hardware
one_liner: Colour e-ink bag badge with find-me and NFC.
status: Concept · interactive mock-up
year: '2026'
tools: nRF52840 · e-paper · KiCad · Claude
placeholder_ratio: '1:1'
stages:
  - label: Concept and feature set
    state: done
  - label: Interactive mock-up
    state: done
  - label: Driver board for the panel
    state: now
  - label: Breadboard demonstrator and housing
    state: next
photos: []
log:
  - date: 2026-10-20
    title: Try it before building it
    text: >-
      Built a browser mock-up so people can test the three ideas (change the
      picture, find the bag, leave a voice note) before any board is made.
  - date: 2026-09-05
    title: Bigger panel, own driver
    text: >-
      Moved to a 3-inch four-colour e-paper panel and an Android-friendly find
      feature, and decided to design my own driver board instead of buying one.
---
CHARM is a colour e-ink badge for your bag. Tap your phone to change the picture, let it switch images by time of day, and find the bag again from an Android phone.

E-paper keeps its image without power, so the badge can show a picture all day on a small battery. Hardware hasn't been built yet: what exists is the concept, the architecture and an interactive mock-up. The next step is a driver board for the bare panel, then a breadboard demonstrator to measure refresh time and battery life.

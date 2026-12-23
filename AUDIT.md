# Stillwater audit

**Right now:** finished, 23 December 2026. 19 problems found, 19 fixed.

This file always describes the latest version of the game.

## Checks

| Check | Result |
| --- | --- |
| Look: every screen, on desktop, phone upright and phone sideways | Clean after 13 fixes |
| Words: anything confusing on screen | Clean after 3 fixes |
| Controls: mouse, keyboard only, touch, gamepad | All pass. The gamepad was simulated |
| Speed: 17 enemies on screen | 0.3 ms of script per frame, out of 16.7 available |
| Memory: a minute of heavy play | No growth |
| Sound: all three acts | No clipping, loudest peak at -6 dB |
| Code: leftovers and unused parts | None left |
| Balance: 791 full nights played by bots | Nonstop leaping wins 7%, careful play wins 97 to 98% |

## Problems

| # | Problem | How bad | Status |
| --- | --- | --- | --- |
| 1 | Phone upright: fog washed out the whole fight | Serious | Fixed |
| 2 | Phone: score text overlapped itself and ran off the edge | Serious | Fixed |
| 3 | Up to four lines of text stacked at the bottom of the screen | Clutter | Fixed: one number, and the empty life fills up instead |
| 4 | Leaning posts everywhere, black sticks when the screen went white | Clutter | Removed |
| 5 | Roofs looked like loose shards from above | Ugly | Fixed: they only show from low on the water |
| 6 | Health dots floated over every enemy in late waves | Clutter | Fixed: only on enemies near you or already cut |
| 7 | "Current" above a score read like "current score" | Confusing | Removed |
| 8 | Hints were hard to read over dark figures | Medium | Fixed: a little mist behind the words |
| 9 | Lantern hint covered the lanterns on a phone | Medium | Fixed |
| 10 | Picture quality dropped after one slow moment and never came back | Medium | Fixed |
| 11 | Skipping the opening started a second scene you had to skip too | Annoying | Fixed: one skip covers both |
| 12 | Title gate was cut off on a phone | Small | Fixed |
| 13 | Results wrapped unevenly on a phone, with flowers behind the numbers | Small | Fixed |
| 14 | Lotus rings all pulsed at full strength | Small | Fixed |
| 15 | Escape did nothing on the Scenes page | Small | Fixed |
| 16 | Hints and lantern names appeared under a big score | Small | Fixed |
| 17 | Phone: the middle lantern's name could land on top of the traveller | Medium | Fixed |
| 18 | Phone: near the side of the lake, one of the three lanterns was off screen | Serious | Fixed |
| 19 | Dead code and uneven formatting left from the rebuild | Code | Fixed |

## Not checked, needs a person

- Frame rate on a real graphics card and a real phone.
- How it sounds. The levels are right, but nobody has listened yet.
- A real gamepad.
- Whether new players understand the timing rules without help.
- Touch players don't see the red cross that warns of a bad leap. They only get the ring at their feet.

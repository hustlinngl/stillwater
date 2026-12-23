# Stillwater audit

**Right now:** finished, 23 December 2026. Two passes, 27 problems found, 27 fixed.

This file always describes the latest version of the game.

## Checks

| Check | Result |
| --- | --- |
| Look: every screen, on desktop, phone upright and phone sideways | Clean after 13 fixes |
| Motion: opening, leap, finisher, boss entrance, lanterns, death, frame by frame | Clean after 5 fixes |
| Words: anything confusing on screen | Clean after 3 fixes |
| Controls: mouse, keyboard only, touch, gamepad | All pass after 3 fixes. The gamepad was simulated |
| Speed: 17 enemies on screen | 0.3 ms of script per frame, out of 16.7 available |
| Memory: a minute of heavy play | No growth |
| Sound: all three acts | No clipping, loudest peak at -6 dB |
| Code: leftovers and unused parts | None left |
| Balance: 733 full nights played by bots | Nonstop leaping wins 6%, careful play wins 90 to 99% |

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

### Second pass, watching the game move

| # | Problem | How bad | Status |
| --- | --- | --- | --- |
| 20 | A leap pressed while your cuts were still settling was ignored | Serious | Fixed: it waits, then happens |
| 21 | A panicked click as you died restarted from wave 1, before the results or the retry button showed | Serious | Fixed: only the buttons restart |
| 22 | A stray click anywhere on the title started a new night | Medium | Fixed |
| 23 | A flower and the moon pool popped in under the traveller when play began | Small | Fixed: they fade and open |
| 24 | A boss's name was shown twice, once in the scene and again right after | Small | Fixed. The same goes for tips |
| 25 | A finished hint came back for a moment after a finisher | Small | Fixed |
| 26 | "Cuts lost" and health dots stayed on screen behind the results | Small | Fixed |
| 27 | Wave 6 mixed the name of the act with a tip | Small | Fixed: "Act II. Rain", like the other acts |

## Not checked, needs a person

- Frame rate on a real graphics card and a real phone.
- How it sounds. The levels are right, but nobody has listened yet.
- A real gamepad.
- Whether new players understand the timing rules without help.
- Touch players don't see the red cross that warns of a bad leap. They only get the ring at their feet.

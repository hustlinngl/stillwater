# Stillwater audit

**Right now:** 24 December 2026. The new menus and Wander are online at https://hustlinngl.github.io/stillwater/. 49 problems found so far, 49 fixed.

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
| Code: leftovers and unused parts | None left, last looked at before Wander |
| Balance of the story, new player: 638 nights played by bots | Nonstop leaping wins 4%, careful play wins 94 to 98% |
| Balance of the story, everything unlocked: 627 nights | Nonstop leaping wins 4%, careful play wins 93% |
| Progress: 35 checks, one for every promise it makes | All pass, including damaged and older saves |
| Wander: 49 checks, one for every promise it makes | All pass, including damaged saves and the story afterwards |
| Menus: every button can be reached at nine screen sizes, and from the arrow keys alone | All 29 checks pass |
| Menus, look: desktop, phone upright, phone sideways, all four weathers but dawn | Clean after 7 fixes |
| Wander, one button only: space bar, touch, gamepad | All work from the title on. The gamepad was simulated |
| Wander, speed: 17 enemies in valley 12 with the strongest things | 0.6 ms of script per frame, out of 16.7 available |
| Wander, look: the six weapons, seven bosses, a find at three depths, the page, on desktop and phone | Clean after 4 fixes |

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

### Building the progress system

| # | Problem | How bad | Status |
| --- | --- | --- | --- |
| 28 | Finding all the new lanterns made you weaker, because they crowded out the ones that keep you alive | Serious | Fixed: at most one new lantern per offer |
| 29 | Three of the new lanterns were too weak to want | Medium | Fixed: strengthened |
| 30 | A strong player could have reached the end in three nights | Medium | Fixed: the last person is only found by winning night III or later |
| 31 | There was no way back to the title from a fight or after losing | Medium | Fixed: "Leave" |
| 32 | On phones the title menu sat on top of the traveller | Small | Fixed |
| 33 | The scarf hung limp on the title | Small | Fixed: there is a breeze |

## The progress system

- Everyone you cut down is carried across the lake. The count, out of four hundred, is kept between nights.
- Eight new lanterns turn up at 20, 50, 85, 125, 170, 220, 275 and 335.
- Each boss leaves something behind the first time. You can take one with you: the Coin, the Bell or the Ring.
- Winning opens the next night, up to night V. Harder nights score more.
- At 399 one is missing. Winning night III or later finds them, and the title stays in morning light.
- Small lanterns gather on the title screen, one for every ten carried across.
- It is all saved in the browser you play in. Clearing the browser's data clears it, and it does not follow you to another device, or from the Claude link to the public one.

### Building Wander

| # | Problem | How bad | Status |
| --- | --- | --- | --- |
| 34 | With nobody left and a full moon, time could be stopped again and again and the wave never ended | Serious | Fixed: time only stops when someone is there |
| 35 | Bow and bell always strike from the front, so a warden could never be beaten with them | Serious | Fixed: the first blow opens his guard |
| 36 | Everything was won, even by pressing at random | Serious | Fixed: fewer lives, more pressure, and pressing in a hurry lands you heavily |
| 37 | The aim still followed the mouse | Serious | Fixed: the button aims itself |
| 38 | Skills were full long before the valleys got hard | Medium | Fixed: later levels ask for more people |
| 39 | Lotuses you had not found yet flashed as white discs | Ugly | Fixed: they rise from the water when you find them |
| 40 | Phone: the boss's bar ran under the pause button, in the story too | Small | Fixed |
| 41 | Names were hard to read over the moon pool | Small | Fixed: a little mist behind them |
| 42 | The bow was weaker than the other weapons further on | Medium | Fixed |

### The menus

| # | Problem | How bad | Status |
| --- | --- | --- | --- |
| 43 | The title was five equal links in a row, across the traveller's legs. Nothing said there are two ways to play | Serious | Fixed: Story and Wander, each with one line about where you are |
| 44 | Wander changed how the traveller looks, but its menu hid them behind fog | Serious | Fixed: they stand in the menu wearing what you wear, in the weather of the valley you chose |
| 45 | The story page was a long scroll of boxes, many saying "Not yet" | Medium | Fixed: nights, keepsakes and lanterns fit one screen |
| 46 | Sound, music and the controls could only be found by pausing a fight | Medium | Fixed: a Settings page |
| 47 | Menus could not be walked with the arrows or a gamepad, and Tab did nothing on the title | Medium | Fixed |
| 48 | A hurried press could skip the results after drowning | Small | Fixed: the button waits a moment |
| 49 | Gear was described in sentences that were hard to compare, and "Moon" meant two things | Medium | Fixed: names and numbers, with what you gain or lose beside them |

## Wander

- A second mode on the title screen. One button: press to leap, hold to put the sword away. It aims by itself.
- Five skills up to 30, each grown by using it, with four passives each. The third always feeds another skill.
- Six weapons, and each changes what a press does. Hat, robe and charm besides. Eighteen named things bend a rule.
- Rarity is how deep a thing lay: drift, shallow, deep, sunken, abyssal, stillwater. You hold the button and sink towards it, and see the next depth coming.
- A thing wakes, and gets stronger, after carrying 30, 120 and 400 people.
- Giving things back brings the tide in. When it is in, the next find is sunken or deeper.
- Twelve bosses in twelve places, then open sea without end. Each tends to leave certain things.
- Drowning costs nothing but the valley you were in.

Bots walked it from nothing for about 300 minutes each. Every number below is one valley, with things to match, over all six weapons.

| Bot | Valley 3 | Valley 7 | Valley 12 |
| --- | --- | --- | --- |
| presses at random | 65% | 3% | 1% |
| careful | 100% | 86% | 97% |
| careful, but one press in six is blind | 100% | 80% | 90% |

The first valleys are kind on purpose. A careful bot reaches valley 12 after about 30 minutes, valley 20 after about 65 to 75, and starts to drown for good around valley 36. A person will take longer.

## Not checked, needs a person

- Wander: whether finding things feels as good as it should, and whether one button stays interesting. Bots cannot tell.
- Wander: five of the twelve bosses were only checked by test, not looked at.

- Frame rate on a real graphics card and a real phone.
- How it sounds. The levels are right, but nobody has listened yet.
- A real gamepad.
- Whether four hundred feels like the right length. An average bot night carries 60 to 170 across.
- Whether new players understand the timing rules without help.
- Touch players don't see the red cross that warns of a bad leap. They only get the ring at their feet.

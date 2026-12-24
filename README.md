# Stillwater

A fast sword game on still water. Nothing you cut falls until you put the sword away.

**[Play it here](https://hustlinngl.github.io/stillwater/)**

![The title screen](site/preview.jpg)

- `dist/stillwater.html` is the whole game in one file. Open it in any browser with WebGL 2.
- `AUDIT.md` says what was last checked, found and fixed.
- `original.html` is the version this was rebuilt from.
- `./publish.sh` puts the committed version online.
- `./build.sh` rebuilds `dist` from `src` (needs Node; run `npm install` once).

| File | What it holds |
| --- | --- |
| `src/00-util.js` | constants, colours of the interface, acts |
| `src/10-audio.js` | all sound, synthesised live |
| `src/20-state.js` | enemies, lanterns, player, pools |
| `src/25-progress.js` | what is kept between nights: people carried across, keepsakes, nights |
| `src/27-wander.js` | Wander: skills, weapons, finds, bosses, and what is kept |
| `src/30-input.js` | mouse, keyboard, touch, gamepad |
| `src/40-sim.js` | combat, waves, bosses. No drawing |
| `src/45-way.js` | Wander in the fight: the button, the weapons, the valleys, drawing a find |
| `src/50-gfx.js` | three.js renderer, weather palettes (`PALS`), water, light |
| `src/55-models.js` | every character and their poses |
| `src/60-scene.js` | the fight on screen |
| `src/65-script.js` | cutscenes as data: one line per shot |
| `src/70-cut.js` | plays the cutscenes |
| `src/84-menu.js` | menus: where the camera stands on each page, arrow keys, settings |
| `src/82-find.js`, `src/85-way.js` | Wander on screen: the way down, the bag and skills page |
| `src/80-hud.js`, `src/90-main.js`, `src/index.html` | interface, menus, main loop |

The one colour rule: white is the player, red is danger. Nothing harmless is allowed to be red except the scarf, the sun in the sky and the Emperor's lining.

## How a fight works

- Leap through enemies to cut them. The cuts are held until you sheathe, then everything falls at once.
- Every cut you hold slows your next landing. Sheathing makes you light again.
- Red hits you in the air too, unless you leap just as it lands. A ring at your feet shows the moment.
- Finish a sheathe just as a blow lands and the attacker is cut down with the rest.
- A cut stops an attack that is still being raised. Once an enemy glows red, the blow is coming.
- Rings can always be leapt over, and a leap cuts arrows out of the air.

## Progress

Everyone you cut down is carried across, and the count of four hundred is kept between nights. It brings eight more lanterns, a keepsake from each boss, five nights and a last ending. The save lives in the browser under `stillwater.progress`.

`npm test` checks every part of it, of Wander and of the menus, including damaged and older saves.

## Wander

The second mode, played with one button: press to leap, hold to put the sword away. It aims by itself, so the only question is when.

- **Skills.** Leap, Blade, Lotus, Return and Moon grow by being used. Each has four passives.
- **Weapons.** Sword, spear, great sword, twin blades, bow and bell. Each changes what a press does.
- **Depths.** Things are drawn out of the water, and the deeper they lay the better they are: drift, shallow, deep, sunken, abyssal, stillwater.
- **Valleys.** Four waves and a boss each. After the twelfth it is open sea, without end.

Its save lives under `stillwater.wander` and never touches the four hundred. `npm run bots:way` walks it with bots, and `node tools/bots-way.js 24 arms` compares the weapons.

## Balance

`npm run bots` plays whole nights with the picture off. Both commands need Playwright with Chromium.

| Bot | What it does | Before the timing rules | New player | Everything unlocked |
| --- | --- | --- | --- | --- |
| spam | leaps at the nearest enemy, never looks at an attack | 42% | 4% | 3% |
| careful | same speed, reads the red first | 100% | 94% | 94% |
| slow | careful, with 0.4 s between leaps | 100% | 89% | 91% |

On night V careful play wins about 60 to 80%. The careful bots see every attack perfectly, so they show that the game is fair, not that it is easy. They pick lanterns at random.

## Credits

Built with [three.js](https://threejs.org) (MIT). Type is [Hanken Grotesk](https://fonts.google.com/specimen/Hanken+Grotesk) (SIL Open Font License).

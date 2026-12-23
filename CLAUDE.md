# Working on Stillwater

- Keep `AUDIT.md` current. Update its "Right now" line when you start, and its tables as you find and fix things. The owner reads it to follow the work. Only list what was really checked.
- The look is minimal and calm: mist, still water, empty space, smooth faceless figures. No comic style, outlines, speech bubbles or clutter. When in doubt, leave it out.
- White is the player, red is danger. Capitals only for the title and character names.
- After any change to combat, run `npm run bots`, also with `all` as the profile. Nonstop leaping should win under 10% of nights and careful play about 90%. Unlocking things must never make a player weaker.
- After any change to progress, run `npm test`. Old saves must keep working.
- No currency, shop or gear. Progress is the number of people carried across.
- Judge changes in motion, not only from still pictures.
- `dist/stillwater.html` is what people play. Run `./build.sh` before committing.
- `./publish.sh` updates the public page at https://hustlinngl.github.io/stillwater/. Run it after pushing, once the checks pass.

# Žirko: The Road to the Great Oak

A retro 2D platformer in a single HTML file. A little acorn runs, jumps and collects amber across five worlds and ten levels. The game speaks English and Bosnian.

**[▶ Play](https://kuki87.github.io/zirko/)** · [Trailer (30 s)](media/Zirko-trailer-30s.mp4) · [Bosanski](README.md)

![Gameplay](media/pregled.gif)

## Highlights

- A short story with an intro and two endings, the second one for players who find every brother
- Five worlds, two three-phase bosses, 15 lost brothers (golden acorns), 5 hidden drawings, 30 medals and three difficulty levels
- Desktop level editor with a built-in solver that checks whether a level can be finished
- Separate music and effects volume, language switch in Settings
- Keyboard, gamepad and touch controls, installable, playable offline
- **No libraries.** Plain JavaScript, Canvas and Web Audio. All sprites, backgrounds, font, music and sound effects are generated in code

## Engineering notes

- **Simulation is separate from rendering.** `src/4_world.js` has no DOM, canvas or audio calls, so the same physics runs in the browser and in Node tests
- **Fixed 60 Hz time step**, so runs can be replayed exactly
- **Automated playtesting.** A beam search plays every level on every difficulty, beats both bosses and reaches every collectible
- **Translation is tested.** Tests fail if a text has no translation, does not fit its place or uses a letter the pixel font does not have
- **Fuzz testing.** 500 random games assert that the player never ends up inside a wall

## Run it

Requires Node.js 22 or newer. There are no packages to install.

```bash
npm run build   # bundles src/ into docs/ and dist/zirko.html
npm start       # http://localhost:8080
npm test        # takes a few minutes
```

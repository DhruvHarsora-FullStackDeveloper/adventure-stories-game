# River Crossing prototype

One playable scene from *The Magical Forest*: narration, two animated characters,
a choice of two routes, a pattern puzzle, and an ending. Everything runs offline.

```bash
npm install
npx expo start      # press i for iOS, a for Android
npm run web         # play in a browser
```

| Command | What it does |
|---|---|
| `npm test` | Checks the story for dead ends, the puzzle rules and saved progress |
| `npm run typecheck`, `npx expo lint` | Code checks |
| `npm run art` | Repaints the placeholder art (`npm run art -- mia` for one part) |
| `npm run audio` | Remakes the placeholder voices and sounds (macOS + ffmpeg) |

## Where things are

- `src/story/riverCrossing.ts`: the whole scene as data (lines, choices, puzzle, camera, routes)
- `src/story/engine.ts`: story rules and the "no dead ends" check
- `src/story/useStory.ts`: plays the scene step by step
- `src/scene/`: the painted world, character rigs, water and movement
- `src/audio/`: narration, sound effects and lip-sync
- `src/ui/`: buttons, subtitles, stone tray and menus

## Replacing the placeholders

**Voices:** save recordings over `assets/audio/*.m4a` with the same names, then run
`node tools/build-audio.mjs --levels-only` so mouths match the new recordings. The
current voices come from macOS text-to-speech and must not ship in a released app.

**Art:** backgrounds are three layers (`far`, `land`, `foreground`). Characters are
separate parts (head, body, arms, legs, eyelids, two mouths) placed by
`assets/art/layout.json`; the joints they turn around are in `src/scene/Actor.tsx`.

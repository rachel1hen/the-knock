# knock-diorama

## Brief

```
Show a demo of chapter two, built as a diorama with the diorama skill, with every
line of the chapter on screen. Nothing is skipped. The review is handled by 100x.
```

## Goal

Build the film of chapter two — one shot for every one of its seventy-one
lines — as a Three.js diorama story, and have a second model judge it before it
is called done. It is a story film, not a showcase of a 3D scene, and it is not
an interactive toy.

## Read first

- `source/chapter_2.txt` — the chapter. Every line of it is the film's cut list.
- `src/chapter.js` — GENERATED from that text by `tools/build_story.mjs`: the
  lines, which are spoken, and the clock. Never edit it by hand.
- `src/story.js` — the authored shot table: one entry per line, the camera, the
  light, and where each actor stands. The map from line to shot lives here.
- `src/scene/set.js` — the room and the corridor outside its door.
- `src/scene/cast.js` — the nine people and the poses they can hold.
- `src/main.js` — the page contract: `window.render(t)` draws the frame for the
  clock `t`, and `window.DUR` is the length of the film.

## Rules

- Every line of the chapter is one shot, and the shot shows that line. A line
  that is missing stops the build, not the film's quality.
- The film is a function of the clock alone: `render(t)` must draw the same
  frame for the same `t` every time, so twenty workers can render it at once.
- Spoken words are painted into the picture in the film's own type. Narration
  is carried by the picture. Nothing is read out by a caption track instead.
- Everything on screen is made in code: no downloaded model, no fetched texture,
  no remote module. The film renders with the network off.
- The cast's place and pose change only where a shot says so; an actor holds
  what the last shot gave it.

## Riskiest unknown

Does the diorama hold the chapter's drama — does a room with nine figures read as
a mother being threatened by men who want her money? The first try answers it
with three shots: the knock at the door, the money on the floor, and the kick.
- If the figures do not read, the fix is in the blocking and the light, not in
  more shots.
- If the knock does not read as a knock, the door and the corridor light get
  another pass before the cast is touched.
- If the money does not read as money, the spill becomes a marked take of
  banknotes and the camera pushes in closer on the floor.

## Asks

- [x] 1. All seventy-one lines are on screen, one shot each. (evidence: `npm run lint` → "story ok: 71 lines (22 spoken), 71 shots, 10 actors, 537.8 s"; `src/story.js` has one entry per line and `tools/check_story.mjs` fails if any is missing.)
- [x] 2. The film runs the length of the chapter and never cuts a line short. (evidence: `npm test` → "film is 537.8 s, chapter is 537.8 s" and "12908 frames"; `ffprobe out/the-knock.mp4` → 537.8 s, 1920x1080.)
- [x] 3. The spoken lines are in sync with the voices. (evidence: `tools/build_voices.mjs` writes the window each voice is heard in — `src/voices.js` for the picture, `out/voices/timing.json` for the mixer — and `tools/mix.py` places each one at its own beat and never trims it; `npm run mix` → "mix: 540.8 s, 28 voices, peak 1.19 / every voice fits its shot", five speeches sped up by 1.02x-1.19x, none cut; the painted words hold the same window, so the picture and the sound say the same thing at the same time.)
- [x] 4. The picture reads: the cast, the room and the light are legible. (evidence: `out/sheet-1.jpg`, `out/sheet-2.jpg`, `out/sheet-3.jpg` — one frame per line, labelled with the line number and its place on the clock — and the full-size stills in `shots/lineNNN.png`, rebuilt 2026-11-29 from the final film; a still is taken while the voice is speaking, so the sheet shows the words where they are said.)
- [x] 5. The film renders with the network off. (evidence: `npm test` → "the bundle fetches nothing over the network", 0 hits across five kinds of remote fetch in `dist/app.js`; three.js is bundled by esbuild and the diorama templates are vendored in `.claude/skills/diorama/`.)

## Scope

In: the seventy-one lines of chapter two, their shot table, the nine-figure
cast, the room and corridor, the spoken voices, the score, the burned-in type,
the title and end cards, the rendered mp4 and its subtitles.

Out: every other chapter, the novel, any interactive or orbit control in the
delivery, any educational UI. The diorama is the renderer, not the product.

Platform: 1920x1080, 24 fps, h264 yuv420p. The picture is rendered at
1600x900 and scaled up, so the film has a printed, pixel-art finish.

## Test material

- `source/chapter_2.txt` — read only; it is the cut list.
- `out/the-knock.mp4` — the film. Read `out/sheet-*.jpg` for the frames and
  `shots/lineNNN.png` for the stills.
- `out/subtitles.srt` — read only; one cue per line, plus the end card.

## Do not

- Do not skip a line to fit a runtime, and do not shorten a spoken line's time
  to save a frame.
- Do not add a network call to the render path. The film must render offline.
- Do not push to a remote without the owner asking.

## Assumptions

- The chapter's text is in English and stays in English; the voices and the
  burned-in type are English.
- One voice per character, chosen for shape rather than realism.

## Must not break

- Every line of the chapter is on screen, and none is skipped. Kind:
  correctness.

## Properties

- State: the clock `t` and the shot table determine the frame.
- Transition: a shot changes only what it names.
- Invariant: the number of shots is the number of lines, always.
- Invariant: `render(t)` is pure — the same `t` gives the same frame.
- Transition: the painted words belong to the voice that says them.

## Moment

The knock, the door opens, and nine people are suddenly in one small room.

## Judge focus

- Is every one of the seventy-one lines visibly different from its neighbour?
  Read `out/sheet-1.jpg` first: each tile is one line, labelled with its number
  and its time on the clock. Then open the full still of any line that looks
  wrong in `shots/lineNNN.png`.
- Do the spoken words land inside the shot they belong to? The type is painted
  into the picture; check `out/sheet-*.jpg` for a shot where the words sit on
  top of a face or off the bottom of the frame.
- Can you tell who is who and what just happened with the sound off? The cast
  is Chen Ping (thin, blue shirt), his mother (grey, seated by the door),
  Bald Head (largest, bare arms) with four men, and three neighbours in the
  corridor beyond the doorway.
- Does anything look unfinished — a figure in the wrong place, a word cut off,
  a black frame, a shot that repeats its neighbour?
- Is the film honest about what it is? Every object in the picture is built in
  code from the vendored diorama templates. Nothing is downloaded.

## Stack and run

- Stack: node 24, three.js r170, esbuild, playwright-core, Python with kokoro
  for the voices.
- Build: `npm run build` — bundles the diorama into `dist/app.js`.
- Check: `npm run lint` — every line has a shot. `npm test` — the story is
  whole, the film is the length of the chapter, the bundle fetches nothing.
- Film: `npm run render` — four workers, about fifteen minutes on this laptop.
  The film is also drawn on GitHub Actions (twenty runners, one slice each) in
  the `knock` repo, branch `diorama` — `.github/workflows/diorama-render.yml`.
  The heavy work belongs there, not on the laptop.
- Stills: `npm run shots` — one frame per line. `npm run sheet` — the contact
  sheet.
- Voices: `npm run voices` then `npm run mix`.
- The run command is `node tools/serve.mjs`; the page is on
  http://127.0.0.1:4180/ and draws the frame for the clock `t`. A click stops
  the film and starts it again; the film plays by itself when the page opens.

## Modifiers

- "chapter two" — the second chapter of the novel.
- "every line ... without skipping any lines" — the cut list is the chapter's
  lines, all seventy-one.
- "the review is handled by 100x" — a second model judges; the judge is named
  in the global 100x config.

## Pre-flight

- "Chapter two, 71 lines, cut list locked. Building the diorama now."

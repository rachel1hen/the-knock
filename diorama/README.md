# The Knock — chapter two, as a diorama

Chapter two of the story, built as a Three.js diorama film: **one shot for every
one of the chapter's seventy-one lines**, with spoken voices, a score made in
code, the dialogue painted into the picture, and subtitles for every line.

Everything on screen is built from code. No model is downloaded, no texture is
fetched, no remote module is loaded — the film renders with the network off.

## What is here

```
source/chapter_2.txt   the chapter — the film's cut list, read only
src/chapter.js         GENERATED from it: the lines and the clock
src/voices.js          GENERATED from the voices: when each voice is heard
src/story.js           the shot table — one entry per line
src/scene/set.js       the room, the corridor, the door
src/scene/cast.js      the nine people and their poses
src/scene/staging.js   the stage rule: a shot changes only what it names
src/main.js            the page: window.render(t) draws the frame for t
tools/                 build, render, check, speak, mix, mux, sheet
verify/                the property checks and their failing runs
out/                   the film, the soundtrack, the subtitles, the contact sheets
```

## Running it

```bash
npm install
npm run build        # bundle the diorama
npm run serve        # then open http://127.0.0.1:4180/ — the film plays itself
npm run lint         # every line has a shot
npm test             # the story is whole and the film is the length of the chapter
npm run verify       # the film's properties, and whether the checks can fail
npm run render       # render the film and mux the sound into it (four workers, ~15 min)
```

The voice needs Python with kokoro:

```bash
python -m venv --system-site-packages .venv-voice
.venv-voice/Scripts/python.exe -m pip install "numpy<2"
npm run voices       # 28 speeches, one voice per character
npm run mix          # the score, the foley and the voices, mixed
```

The Python tools find their interpreter themselves: `tools/py.mjs` uses
`.venv-voice` when it is there and falls back to `python3` or `python` from the
PATH, so the same commands work on another machine.

## Where this is drawn

The film is drawn on GitHub Actions, not on a laptop: the frame is a function
of the clock, so twenty runners each draw a slice of it at the same time and a
join job muxes the soundtrack and the subtitle track into the picture and
checks it. The workflow is `.github/workflows/diorama-render.yml`; a judge
(NVIDIA's NIM server behind `tools/nim_proxy.py`) reads the finished film and
writes its findings.

`npm run render` still draws the whole film in one go, which is what to run
while changing a shot.

This folder is the copy that CI draws from. The working copy on the build
machine keeps the review side of it (`.100x/` — the briefs, the findings and
the triage); when the film itself changes, it is copied here and the branch is
pushed, and CI draws the new one.

## The review

The project is a [100x](https://github.com/DeadInternetStudios/100x-engineer-skill)
run. The judge is a second model (Fable) that reads the brief in
`.100x/project.md`, runs the checks, and looks at the contact sheet:

```bash
100x brief            # write the reviewer's brief
100x review-run       # start the judge; it writes to .100x/review/
```

## How the film is put together

- **The clock is the chapter.** `tools/build_story.mjs` reads the chapter, gives
  every line the time it needs to be read, and writes the clock. The film is as
  long as the chapter takes to say.
- **A frame is a function of the clock.** `window.render(t)` draws the frame for
  `t` and nothing else, so twenty workers can render the film at once and every
  worker agrees. `verify/check.mjs` draws the same times fresh and swept and
  compares the pixels; `verify/red.mjs` seeds a defect back in to show the
  check can fail.
- **A shot changes only what it names.** The stage rule lives in
  `src/scene/staging.js`, apart from the renderer: an actor that a shot does
  not name keeps the place and the pose the last shot gave it.
- **The type is in the picture.** A spoken line is painted into the shot, low
  and to the left, in the film's own face, and it holds the words only while
  the voice is speaking them. The subtitle track carries the narration.



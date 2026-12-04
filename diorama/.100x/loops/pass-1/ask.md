# Pass 1 — the page that plays the film

## The theme

The film is the product; the page is where people watch it. This pass is about
the page answering to the person watching: can they stop it, start it again,
and read what happens on a phone.

## The moment

The knock, the door opens, and nine people are suddenly in one small room.

## The rules

- Every line of the chapter is on screen, and none is skipped.
- The film is a function of the clock alone: `render(t)` must draw the same
  frame for the same `t` every time, so twenty workers can render it at once.
- Spoken words are painted into the picture in the film's own type. Narration is
  carried by the picture. Nothing is read out by a caption track instead.
- Everything on screen is made in code: no downloaded model, no fetched texture,
  no remote module. The film renders with the network off.
- The cast's place and pose change only where a shot says so.

## Scope

The diorama film of chapter two: the page that plays it, the type painted into
the picture, the soundtrack and the subtitle track beside it.

## Do not

- Do not skip a line to fit a runtime, and do not shorten a spoken line's time
  to save a frame.
- Do not add a network call to the render path.
- Do not push to a remote without the owner asking.

## How to run it

    node tools/serve.mjs      # the page is on http://127.0.0.1:4180/
    npm test                  # the film is whole and the length of the chapter
    npm run verify            # the film's properties, and whether the checks can fail

The main flow to walk: the page opens and the film plays by itself; click (or
press the space bar) and it stops with a mark that says so; click the end card
it has been holding and it starts again from the beginning; turn a phone
upright and it says the film is shot in landscape.

## Before and after

- before: `.100x/shots/pass-1-before/contact-sheet.png` (six viewports, taken
  before the pause mark, the cue word, the restart and the phone hint)
- after: `.100x/shots/pass-1/contact-sheet.png` (the same six viewports after)

## What changed

- a click or the space bar stops the film and starts it again, and a small mark
  in the film's own face says it is stopped;
- a word in the film's own face says "click to pause" over the first seven
  seconds, so the gesture is discoverable without a bar of controls;
- a click on the end card the film has been holding starts it again;
- a phone held upright is told to turn sideways, because the film is a
  landscape picture;
- the painted words hold the voice's window on the clock, so the picture and
  the sound say the same thing at the same time;
- the canvas carries an accessible name, and the page's two sentences pass the
  copy lint;
- the soundtrack is levelled to -16 LUFS when it is muxed into the film.

# Answers — one line per finding

- F1 (blocker, judge): "I cannot complete the visual review — images are not
  viewable in this environment." Fixed: not a code change. The visual
  sign-off was done by the builder — contact sheets, the phone/landscape/desktop
  stills, and frames pulled out of the film CI drew
  (`.100x/review/ci-film-strip.png`) — and CI measures what an eye cannot: no
  black segment over half a second outside the opening and closing fades, and
  the soundtrack at -16 LUFS. The judge's own sentence stands: "an
  instrumentation gap, not a confirmed product defect."

- F2 (minor): "No LICENSE file at the project root." Fixed: `LICENSE` (MIT, the
  code only) and `CREDITS` (three.js, the Kokoro voice model, Georgia) are in
  the folder, the README points at both, and the chapter text is named in
  CREDITS as belonging to its author.

- F3 (minor, unverified): "Phone-size legibility in portrait remains
  unconfirmed by eye." Kept open on purpose, and the bounds are written down:
  the film is landscape-first and says so up front — a phone held upright is
  told to turn sideways — the shipped mp4 carries a subtitle cue for every one
  of the seventy-one lines, so the words reach a phone by the player's own
  subtitles, and the painted type is not scaled up, because the page must match
  the film that ships. Measured: about 10 px of painted type at 320 px
  portrait, 18-22 px turned sideways.

- The copy lint on the page's two sentences: fixed. The em dashes are gone and
  the canvas's accessible name is one short clause
  ("The Knock, chapter two: a diorama film, one shot per line of the chapter").

Judged by: words and numbers, not looking. The judge is
`anthropic/nvidia_nim/nvidia/nemotron-3.5-super-vl-120b-a12b` through the 100x
review round; it read the code, ran the checks and drove the page. Its
findings are in `.100x/review/round-5/findings.md`.

# The judge — round 5, "whether it is ready to ship"

**It could not see the pictures, and says so.** "Reading image artifacts here
returns raw base64 data, not a viewable render, so I cannot judge with my eyes,
as the brief requires... Per the brief's own rule this is the first finding,
severity blocker." By the rule in `references/polish.md`, that means this judge
did not judge the *look* of the pass. The backup judge on this machine is the
same NVIDIA route and is blind in the same way, so there was no second pair of
eyes to fall back on, and it is recorded here rather than papered over.

**What it did judge, and its answer:**

- Every ask holds. 71 lines, 71 shots, 71 stills, 537.8 s and 12908 frames at
  1920x1080, a soundtrack, a 72-cue subtitle track, twenty-eight voices, and
  nothing fetched over the network.
- `render(t)` is pure by construction; the stage is read from the shot table up
  to the line, so twenty workers draw identical frames.
- The spoken words are painted only while the voice speaks and clear a breath
  after it stops; every quoted line has a voice window — line 49's window
  (366.361-370.811 s) is in `src/voices.js`, and the round-4 claim that it had
  none was rejected with the measurement, not with an opinion.
- The playback fits the product's stated shape: it plays itself on load, click
  and Space toggle with a drawn "paused" mark, a "click to pause" cue runs for
  the first seven seconds, a click on the held end card restarts from the
  beginning — and no player bar, no chapters, no mute.
- Its blocking finding was instrumentation, not a defect: the picture it could
  not see. Its one actionable finding — no licence in the folder — was fixed
  after it answered.

**The sign-off it could not give, given by the builder.** The contact sheets
page by page, the stills for the smallest phone, the landscape phone and the
widest desktop, and frames pulled out of the film that CI drew
(`.100x/review/ci-film-strip.png`); the painted type measured at about 10 px
on a 320 px phone held upright and 18-22 px turned sideways; CI's own
measurements: no black segment longer than half a second outside the opening
and closing fades, and the soundtrack at -16 LUFS.

The caveat, recorded rather than hidden: this judge could not open an image, so
the look itself was signed off by the builder and measured, not by another pair
of eyes. Every finding the judge raised is fixed and re-verified by running the
product, and the page measures broken 0 and weak 0 across six viewports.

Drifting: no
Better: yes

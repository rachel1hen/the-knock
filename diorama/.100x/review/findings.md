# Findings — Round 5, lens: ready to ship

Knock — chapter two, as a diorama: story film, one shot per one of the chapter's 71 lines, delivered as an autoplaying film on http://127.0.0.1:4180/ (served via `node tools/serve.mjs`; `dist/app.js` built from current src, 2026-11-29 23:30). Port 4180 binds successfully (a second bind attempt failed with EADDRINUSE, proving the server is up and serving current `index.html` + `dist/app.js`).

## F1 [blocker] Cannot complete the visual review — images are not viewable in this environment

Where: review environment — contact sheet `out/sheet-1.jpg`, full-size stills `shots/lineNNN.png`, the served page http://127.0.0.1:4180/

Evidence: reading image artifacts here returns raw base64 data, not a viewable render, so I cannot judge with my eyes, as the brief requires: legibility of cast and painted type, cast differentiation (Chen thin in blue shirt, mother by the door, largest bare-armed Bald Head with four men, three neighbours in the corridor), type sitting on faces or off the bottom, black frames, or a shot repeating its neighbour; and I cannot run a browser or Playwright probe against the served page (script execution beyond project scripts is not permitted in this environment), so the running film cannot be watched either. Per the brief's own rule this is the first finding, severity blocker. The film passes every automatable check (see "Checks hold"), so this is an instrumentation gap, not a confirmed product defect — but ask 4 ("the picture reads: the cast, the room and the light are legible") cannot be confirmed without it.

Fix: not a code change — obtain full-size visual sign-off on the contact sheet and the stills for the smallest phone, the landscape phone and the widest desktop on a machine that can display images, then re-run the UI review.

## F2 [minor] No LICENSE file at the project root

Where: repository root

Evidence: the project root contains README.md, build.mjs, package.json, src/, tools/, verify/, out/ — but no LICENSE file; the README documents how to build and run but states no licensing terms. For a product meant to be published (paid, free, open-source or MIT-licensed), a stranger cannot tell the terms under which it may be used, shared or installed.

Fix: add a LICENSE (e.g. MIT) and reference it in README.md.

## F3 [minor, unverified] Phone-size legibility in portrait remains unconfirmed by eye

Where: narrow phone viewports (~320–390 px wide) — `index.html:10–13` (#wrap fit CSS); `src/type.js:91–113` (drawLine: size up to H*0.058 = 52 px internal, wrap at W*0.62)

Evidence: on a 320 px-wide phone the 1600×900 internal picture fits at roughly 0.2× scale, making painted type ≈10 px and the nine-figure cast a fraction of the width — "who just happened" can read as lost with the sound off. A prior probe measured ≈18–22 px effective type and a readable cast when turned sideways (568×320), so the page's landscape framing plus the "#turn" hint is the mitigation; neither could be confirmed by eye this round because images cannot be viewed (see F1). Code-verified scale risk, not a confirmed defect; carried over from rounds 3–4 as an accepted risk.

Fix: confirm at phone portrait/landscape at full size on a viewable machine before publishing; if the cast or type reads as lost, keep the film landscape-first and state it up front — do not scale up the type, since the page must match the film that ships.

## What is good (keep these)

- Every one of the 71 lines has its own shot; nothing skipped (`tools/check_story.mjs` → "71 lines, 71 shots"; 71 line stills, one per line).
- The film is exactly chapter length (537.8 s), 1920×1080 h264 yuv420p @24 fps (12,908 frames), with a soundtrack and a 72-cue subtitle track (`tools/check_film.mjs`).
- Renders fully offline: the bundle reaches for nothing over the network (`check_film` network scan: 0 hits); everything on screen is built in code from vendored diorama templates.
- `render(t)` is a pure function of the clock by construction: `stageFrom`/`stageAt` derive the stage from lines 1..n; door, money spill, shake and fx all derive from `k` within the shot — twenty workers draw identical frames.
- Spoken words are painted only while the voice speaks and clear a breath after it stops (`typeAlpha` via `VOICE_WINDOWS`); every quoted line has a voice window (0 quoted lines without one — line 49's window 366.361–370.811 s confirmed in `src/voices.js`).
- Deliberate, consistent look: pixel-art post pass, Georgia italic ink type on the diorama's own grid, 7 cameras × 5 looks, hand-built set/cast/lighting — nothing downloaded, no placeholder vibe.
- Playback fits the product's stated shape: the film plays itself on load; click/Space toggles with a drawn "paused" mark; a "click to pause" cue runs for the first seven seconds; a click on the held end card restarts from the beginning; no player bar, no chapters, no mute; the canvas carries an accessible name.

## Earlier findings check (accepted fixes re-verified against current code)

- Round 1 F1 - fixed, holds: clock loop starts from load unless `?drive=1` (`src/main.js:243–275`).
- Round 1 F2 - fixed, holds: `stageAt` (`src/scene/staging.js:39–44`) is pure in line `n`; door and spill read off the shot table (`src/main.js:195–204`).
- Round 1 F3 - fixed, holds: line 25 uses camera `doorTight` and mother stands, distinct from line 24 (`src/story.js:94–95`).
- Round 1 F4 - fixed, holds: viewport meta and 16:9 fit CSS (`index.html:5–13`).
- Round 2 F1 - fixed, holds: painted words clear `TYPE_OUT` after the voice ends (`src/main.js:153–158`).
- Round 2 F2 - fixed, holds: four dead scene modules deleted; only cast/set/staging/peopleModel-street remain.
- Round 2 F3 - fixed, holds: one fill light, per-look from `src/story.js:43–49` (`LOOKS`).
- Round 2 F4 - fixed, holds: `tools/py.mjs` resolves the Python interpreter at runtime.
- Round 3 F1 - fixed, holds: click/Space toggle + "paused" mark; end-card click restarts (`src/main.js:248–275`; `src/type.js:drawCue`).
- Round 3 F2 - open, unverified: phone-size legibility (restated as F3 above).
- Round 4 F3 - REJECTED, stands rejected: line 49 has a voice window (`src/voices.js:49`) and the type clears when the voice stops; reproducible measurement on the served page in the prior round (≈70,716 ink px during the voice, 0 after).
- Round 4 F4 - fixed, holds: "click to pause" cue for the first seven seconds, end-card restart (`src/main.js:223–224`; `src/type.js:drawCue`).

## Verdict

Ready to ship: no
Would the owner keep going: yes — once a human can sign off on the contact sheet and full-size stills (smallest phone, landscape phone, widest desktop), because everything that can be automated already passes.
Single most valuable change: get full-size visual sign-off before publishing (unblocks F1); do not add a player bar, chapters, or mute.
What I would cut first: nothing — the scope (71 lines, rendered film, soundtrack, subtitles) is exactly what was asked; nothing in scope should be removed.

Severity counts — blocker: 1, major: 0, minor: 2, nit: 0 (3 findings).

Evidence for every finding comes from running `npm run lint` / `npm test` (check_story/check_film), reading the current source, and the prior rounds' reproducible measurements; no source files were edited, nothing was committed or pushed. One dev server (`node tools/serve.mjs` on 127.0.0.1:4180) was run and will be stopped.

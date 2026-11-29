# Review findings — Round 2, the code and how it behaves

Judged the running product: `npm run lint`, `npm test`, the served page, and the 71 rendered line stills. I could not run a browser in this environment, so face/type legibility was not visually confirmed; the stills themselves are valid, non-black, non-blank, and no two consecutive frames are the same picture.

## F1 [minor] Spoken words stay painted after their voices finish
Where: `src/type.js:91-93` (type fades in at k=0.26 and stays until the cut); `out/voices/voices.json` vs `src/chapter.js` BEATS.
Evidence: on several lines the voice ends well before the shot does, so the words sit on screen in silence: line 21 voice 3.00 s vs shot 16.00 s; line 27 voice 1.03 s vs 7.07 s; line 34 voice 8.18 s vs 16.00 s; line 49 voice 4.45 s vs 10.92 s; line 69 voice 1.40 s vs 3.99 s. On line 26 the painted type also includes narration ("Bald head kicked Tang Hongying ...") that no voice speaks, while the voice audio is speech-only. Hurts ask 3 (spoken lines in sync with the voices).
Fix: time the painted type to each voice event — fade the words out when the voice ends rather than at the cut — and paint only the spoken part for spoken lines.

## F2 [minor] Dead template code ships in src/scene
Where: `src/scene/lighting.js`, `src/scene/camera.js`, `src/scene/orbit.js`, `src/scene/detail.js`.
Evidence: `main.js` imports only post, set, cast, staging, peopleModel-street, story, chapter, type, config; a search for imports of those four modules finds nothing. `orbit.js` imports `three/addons/controls/OrbitControls` although the product deliberately ships with no orbit control ("Out: any interactive or orbit control in the delivery"). Dead code a stranger would have to maintain.
Fix: delete the four unused files.

## F3 [nit] Duplicate fill light
Where: `src/scene/set.js:235-239` and `src/main.js:49-53`.
Evidence: `buildSet` adds a constant fill light (0.28 intensity) at the same position/target as the fill `main.js` adds, whose intensity `applyLook` overrides per shot. One of the two is dead weight and muddies the lighting setup.
Fix: drop `set.js`'s fill and let `applyLook` drive the single fill light.

## F4 [minor] The voice/sheet tooling only works on the builder's machine
Where: `tools/voices.py`, `tools/mix.py`, `tools/sheet.py` (and `package.json` scripts).
Evidence: each resolves Python as the Windows-relative `.venv-voice/Scripts/python.exe`; a fresh checkout on another OS cannot regenerate the soundtrack, subtitles or contact sheet, so "from clean" only really works on this machine.
Fix: resolve the interpreter at runtime (`python3`/`where python`) or document the Windows requirement.

## Earlier findings check (Round 1)
- Round 1 F1 - fixed: `src/main.js:205-213` starts a requestAnimationFrame loop from load, so `http://127.0.0.1:4180/` plays the film by itself (`?drive=1` reserves the clock for render tools). Code-verified; I could not watch it play because no browser is available here.
- Round 1 F2 - fixed: `src/scene/staging.js` — `stageAt` builds the stage for line n from the shot table read from line 1 up to n; door and spill are derived from beat/k, not latched flags, so render(t) is a pure function of t and twenty workers draw identical frames.
- Round 1 F3 - fixed: shot 25 uses camera `doorTight` and mother stands (`src/story.js:89-90`), so it reads differently from shot 24 instead of repeating it.
- Round 1 F4 - fixed: viewport meta tag and the 16:9 fit CSS (`build.mjs:26-45`, `index.html`).

## What is good (keep)
- 71 lines → 71 shots → 71 beats → 71 stills, one for one; `npm run lint` and `npm run test` both pass clean.
- Film specs honored: 537.8 s = chapter length, 1920x1080, 12908 frames @24 fps, h264 yuv420p, title and end cards.
- Soundtrack present, 72-cue subtitle track, 28 voices; bundle fetches nothing over the network.
- The frame is a pure function of the clock (`render(t)`), so parallel render workers agree; the door opens at line 10 and the money spills at line 21 exactly as the chapter says.
- Every figure, surface, light and typeface is hand-authored in code — nothing downloaded; the pixel post pipeline gives the film a coherent printed look.
- All four Round-1 fixes still hold.

## Verdict
Ready to ship: yes

Would the owner keep going: yes — the film delivers every ask (all 71 lines, chapter length, voices, burned-in type, title/end cards, mp4 + subtitles) and nothing is missing or quietly narrowed.
Single most valuable change: time the painted type to the voices so long shots don't leave words on screen after the voice ends (F1).
What I would cut first: nothing in scope — cut the four dead template files and the duplicate fill light instead (F2/F3).

Caveat: no browser was available in this environment, so I could not eyeball the contact sheet or stills for type-over-face or overlap issues; the rendered stills pass mechanical checks (valid, non-black, non-blank, no consecutive duplicates), and a final eyeball pass at phone and desktop is worth one round before publishing.
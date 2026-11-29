# Review brief. The Knock — chapter two, as a diorama
Round 5 of 5. Lens: whether it is ready to ship.

Another AI model built this and thinks it is good. Its owner is about to decide whether to publish it and put their name on it, for the people it is meant for. Your question: is this ready to ship? Be brutal. Do not soften, balance or praise to be polite. Shipping may mean a paid product, a free tool, an open-source or MIT-licensed project or a skill other people install. Never count the lack of a price, payments, a business model or a sales route against it unless the asks name one. Every flaw you miss comes back as a bug report, a bad review or a lost user. If you would not use it or recommend it to the person it is for, say that first. You see differently from the model that built it. Use that.

## This round

Round 5 of 5, the last. Judge everything, as a user would.

## Ground rules

- Run it. Reading code is not a review.
- When the product has a screen, judge with your eyes. Open the contact sheet, then the single full-size screenshots: the smallest phone, the landscape phone and the widest desktop. Never judge a screen from its code, and never from counts alone. If you cannot see images, say so as your first finding with severity blocker.
- Write only C:\Users\shahm\Downloads\knock-diorama\.100x\review\findings.md, plus screenshots under C:\Users\shahm\Downloads\knock-diorama\.100x\review. Do not edit source, install packages, commit, deploy or push.
- Never play sound on this machine. Keep audio muted in every browser you drive.
- Run at most one dev server, with the command below. Stop it when you finish.
- Do not start subagents.
- Do not ask the owner questions. Decide, and write the assumption into the findings file.
- You have 90 minutes. Write a first findings.md within 15 minutes and keep it current, so a timeout loses nothing.

## What was asked

```
Show a demo of chapter two, built as a diorama with the diorama skill, with every
line of the chapter on screen. Nothing is skipped. The review is handled by 100x.
```

Goal. Build the film of chapter two — one shot for every one of its seventy-one
lines — as a Three.js diorama story, and have a second model judge it before it
is called done. It is a story film, not a showcase of a 3D scene, and it is not
an interactive toy.

Asks ledger.
- [x] 1. All seventy-one lines are on screen, one shot each. Evidence:
- [x] 2. The film runs the length of the chapter and never cuts a line short.
- [x] 3. The spoken lines are in sync with the voices. Evidence:
- [x] 4. The picture reads: the cast, the room and the light are legible.
- [x] 5. The film renders with the network off. Evidence:

Assumptions the builder made instead of asking.
- The chapter's text is in English and stays in English; the voices and the
  burned-in type are English.
- One voice per character, chosen for shape rather than realism.

## What matters most for this product

Moment. The knock, the door opens, and nine people are suddenly in one small room.
Must not break. - Every line of the chapter is on screen, and none is skipped. Kind:
  correctness.
The builder's focus. - Is every one of the seventy-one lines visibly different from its neighbour?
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
The builder's own rules. Check that the product keeps them.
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
Out of scope, and what the product says it cannot do. Do not ask for these, and check it says so.
In: the seventy-one lines of chapter two, their shot table, the nine-figure
cast, the room and corridor, the spoken voices, the score, the burned-in type,
the title and end cards, the rendered mp4 and its subtitles.

Out: every other chapter, the novel, any interactive or orbit control in the
delivery, any educational UI. The diorama is the renderer, not the product.

Platform: 1920x1080, 24 fps, h264 yuv420p. The picture is rendered at
1600x900 and scaled up, so the film has a printed, pixel-art finish.
What the builder promised not to do.
- Do not skip a line to fit a runtime, and do not shorten a spoken line's time
  to save a frame.
- Do not add a network call to the render path. The film must render offline.
- Do not push to a remote without the owner asking.

Decide what makes this kind of product good or bad, the two to four things a user in this category judges hardest. A game, its feel, art and sound. A money tool, its math. An asset pack, the quality and consistency of the assets themselves. A CLI, its errors and docs. Start from the builder's focus above, which may have blind spots, and add what it missed. Judge those things first and deepest, in every round. Then walk the list below, skip what does not apply to this product and name each skipped item in one line.

## How to run

Run: `node tools/serve.mjs` in C:\Users\shahm\Downloads\knock-diorama
Open: http://127.0.0.1:4180/
Stack: node, three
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

## What was done

Last decisions (phase, decision, result).
- build. Pixel look, from the diorama skill (accepted)
- build. Every figure authored, nothing downloaded (accepted)
- build. Chapter two only (accepted)
- sound. One voice per character (accepted)
- build. Speech inside a narrated line is painted and voiced (accepted)
- build. Judge runs on the local NVIDIA route, not the configured open_router one (accepted)
- build. The film's soundtrack was mixed again to prove every voice fits its shot (accepted)
- build. The painted type holds the voice's window on the clock (accepted)
- code. The film is drawn on GitHub Actions, twenty slices at a time (accepted)
- sound. The judge reads the finished film on NVIDIA's NIM server, and the film's last step is a script (accepted)
Resolution matrices already run.
- review. all, 15 viewports, 15 states, broken 0, weak 0. Contact sheet image C:\Users\shahm\Downloads\knock-diorama\.100x\shots\review\contact-sheet.png

## Tools you may use

- `100x shots <url> --matrix all --label review` drives the page across phones, tablets and desktops with touch, DPR and rotation, writes screenshots and a contact sheet to C:\Users\shahm\Downloads\knock-diorama\.100x\shots\review. `--steps` and `--init-script` reach deeper states.
- `100x text lint <file> --profile ui` checks interface copy. `100x shots` leaves every string the page showed in `texts.txt` next to the screenshots.
- Playwright, a browser and any command the project already has.

## Earlier rounds

You are the next judge in a back and forth. Another judge already looked, and the builder answered each finding. Do not trust the answers. Check them.

Round 1, the code and how it behaves. The judge said ready to ship: no.
- F1 [blocker] The page does not play the film on its own. accept. Fixed: the page now plays the film by itself, and a tool that drives the clock asks for ?drive=1 so the renderer's hands stay on the clock. Checked: src/main.js plays and the frame changes over time; with ?drive=1 the f…
- F2 [major] rendert is not a pure function of t — breaks the twenty-worker rule. accept. Fixed: the stage rule moved to src/scene/staging.js and is now a pure function of the line — the stage for a line is the shot table read from the first line up to it, not the history of the frames drawn before. The door…
- F3 [minor] Consecutive shots repeat the same picture. accept. Fixed: line 25 now has its own camera (doorTight) and the mother stands rather than pleads, so it reads as her smiling and nodding rather than a repeat of line 24. Checked: src/story.js lines 24-25.
- F4 [minor] The page is not responsive — breaks on phones and tablets. accept. Fixed: the page has a viewport meta and the film keeps its 16:9 shape and fits whatever screen it lands on. Checked: build.mjs and index.html.

Round 2, the code and how it behaves. The judge said ready to ship: yes.
- F1 [minor] Spoken words stay painted after their voices finish. accept. Fixed: the painted words now hold the voice's window on the clock. The voice's place and length are written down once, in tools/build_voices.mjs, which writes src/voices.js for the picture and out/voices/timing.json for…
- F2 [minor] Dead template code ships in src/scene. accept. Fixed: the four unused scene modules are gone — src/scene/lighting.js, camera.js, orbit.js and detail.js. Checked: nothing in src, tools or verify imports them; only the vendored skill's own example under .claude/skills…
- F3 [nit] Duplicate fill light. accept. Fixed: the set no longer carries a fill light of its own. One fill light, in the page, and its colour and strength for each look are now written down in src/story.js as the sum the two lights used to make, so removing t…
- F4 [minor] The voice/sheet tooling only works on the builder's machine. accept. Fixed: the Python tools find their interpreter at run time instead of naming this machine's path. tools/py.mjs uses .venv-voice when it is there and falls back to python3 or python from the PATH, and package.json's voic…

Round 3, the UI and UX. The judge said ready to ship: no.
- F1 [major] The film plays once and cannot be paused, scrubbed, restarted, or stopped on the page. accept. Fixed, but not with a player bar. The judge asks for pause, scrub and restart on the page; a bar of controls on a page that exists to show a film is the wrong shape of answer, and the brief puts interactive UI outside t…
- F2 [minor] At phone size the nine-figure cast and painted type are small enough that "who just happened" can read as lost with the…. accept. , as a scale risk. The judge could not see the phone screenshots — "I could not confirm phone legibility at full size from the available screenshots" — and marked it a code-verified risk rather than a defect. I looked a…

Round 4, the UI and UX. The judge said ready to ship: no.
- F1 [blocker] I cannot see the screen, so no visual review of frames, the contact sheet, or screenshots is possible. accept. , and answered by looking. The judge is right about its own eyes: it cannot see an image in its environment, so it cannot judge the frames, the contact sheet or the screenshots, and the brief says to say so plainly and …
- F2 [major] Phone-size legibility and the bottom type band look tight on the numbers, and could not be confirmed by eye. accept. , answered with the measurement rather than a change to the picture. The film is a landscape picture, and that is now said out loud on the page: a phone held upright is told to turn sideways, and the word disappears the…
- F3 [minor] A spoken line paints words with no voice, held for its whole 10.9 s shot. reject. Line 49 does have a voice window — src/voices.js: "49: { start: 366.361, end: 370.811 }" — and it is used, so the words clear when its voice stops. Measured on the served page with the clock driven: at 370.5 s (inside t…
- F4 [minor] The pause has no affordance, and there is no progress or restart for an 8m 58 s film. accept. Fixed, in the shape the judge asked for and the brief allows — gestures, not a bar. A word in the film's own face, low and right, says "click to pause" over the first seven seconds and fades; a click on the end card the…

No commits since the last round was briefed.

- For every accepted finding, run the product and check the fix holds. Do not read the commit message and stop there. Write one line each under "## Earlier findings check", as "Round 1 F3 - fixed, <what you saw>" ("fixed", "not fixed" or "regressed").
- A rejected finding whose reason is weak is a new finding titled "Reopened: ...". A rejection that cites evidence you can reproduce stays closed.
- Do not repeat a finding that is fixed. Do not go easier because the builder worked hard.

## What to judge. Would you ship this

Judge everything, as a user and as the person who has to stand behind it in public. Cover only what applies to this product.

Shipping means putting it in front of the people it is for. It may be a paid product, a free tool, an open-source or MIT-licensed project or a skill that people install. Never count the lack of a price, payments, a business model or a sales route against it unless the asks name one. Judge whether it works, does what it says, and is something the owner would be proud to publish.

1. Would you use it, or tell a friend to? If not, say what is missing before anything else.
2. What is the best alternative, free or paid, and where does this one lose to it?
3. The first real user. What breaks, confuses or embarrasses them within the first week? Install or open, the first run, errors, privacy, what happens to their data, a README or help a stranger can follow, the license, how it gets published or deployed. Sign up, payments and support only if this product has them.
4. The asks, the moment and the mustNotBreak, once more. Do they hold?
5. The five things that must change before you would put your name on it, in order.
6. What is good and must not be touched.

## Findings format

Write C:\Users\shahm\Downloads\knock-diorama\.100x\review\findings.md. One block per finding, most important first, at most 25.

```
## F1 [blocker] Short title
Where: file and line, or screen, viewport and state
Evidence: what you ran or saw, with the exact output or a screenshot path under C:\Users\shahm\Downloads\knock-diorama\.100x\review
Fix: the smallest change that removes the problem
```

Severity. blocker: the owner would stop using it, or an ask is missing or wrong. major: clearly hurts the experience or correctness. minor: a rough edge. nit: taste.
Every finding needs evidence from running or reading, or the word "unverified" on the Evidence line.
Then add two short sections. "What is good" lists up to six things to keep, so nobody cuts them. "Verdict" starts with one line, exactly "Ready to ship: yes" or "Ready to ship: no". Then it answers three questions in one line each, with exactly these labels: "Would the owner keep going:", "Single most valuable change:" and "What I would cut first:".
If you find nothing, write "No findings." and say what you ran.

## What the owner cares about

### Default profile

Used when `~/.100x/profile.md` does not exist. The installer copies this file there once and never overwrites it, so edit the copy. Stage 0 reads it on every run.

#### How the owner works

- Starts many projects and keeps the ones that prototype well. The first version has to be impressive.
- Drives direction. Rarely reports bugs, so correctness on the one important thing matters more than breadth of testing.
- Wants less back and forth. A run that finishes beats a run that asks.
- Reads short messages. Assume ADHD. Lists over paragraphs, one idea per line, no preamble. `references/voice.md` has the shape.
- Reads plain language. Never show a setting name or value such as `after-polish` in a message to the owner. `references/words.md` has the phrases.

#### Iteration axes, most repeated first

1. Art and assets. Placeholders get rejected.
2. Removing and simplifying. Every extra needs an off switch.
3. Adding features, often several at once.
4. Mobile and resolution behavior.
5. Visual polish. Layout, hierarchy, spacing.
6. Numbers and balance.
7. Options and variants of the same thing.
8. Performance.
9. Copy.

#### Repeat corrections

- Boring or generic, vibe coded visuals.
- Not enough options at taste forks.
- Over-hedged answers that avoid a decision.
- An ask in the brief that vanished without a word.
- Sound played on the owner's machine during testing.

#### What a good morning looks like

Several prototypes, ranked, each with a screenshot worth sending, a run button, a one line moment and a clear list of what to cut.

Built 2026-11-29T18:31:49.128Z by 100x brief.

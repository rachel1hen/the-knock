# Review brief. The Knock — chapter two, as a diorama
Round 2 of 5. Lens: the code and how it behaves.

Another AI model built this and thinks it is good. Its owner is about to decide whether to publish it and put their name on it, for the people it is meant for. Your question: is this ready to ship? Be brutal. Do not soften, balance or praise to be polite. Shipping may mean a paid product, a free tool, an open-source or MIT-licensed project or a skill other people install. Never count the lack of a price, payments, a business model or a sales route against it unless the asks name one. Every flaw you miss comes back as a bug report, a bad review or a lost user. If you would not use it or recommend it to the person it is for, say that first. You see differently from the model that built it. Use that.

## This round

Round 2 of 5. Judge the code and how it behaves and stay on it. A problem from another lens counts only when it is a blocker. A later round covers the rest.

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
- Stills: `npm run shots` — one frame per line. `npm run sheet` — the contact
  sheet.
- Voices: `npm run voices` then `npm run mix`.
- The run command is `node tools/serve.mjs`; the page is on
  http://127.0.0.1:4180/ and draws the frame for the clock `t`.

## What was done

Last decisions (phase, decision, result).
- build. Pixel look, from the diorama skill (accepted)
- build. Every figure authored, nothing downloaded (accepted)
- build. Chapter two only (accepted)
- sound. One voice per character (accepted)
- build. Speech inside a narrated line is painted and voiced (accepted)
- build. Judge runs on the local NVIDIA route, not the configured open_router one (accepted)
- build. The film's soundtrack was mixed again to prove every voice fits its shot (accepted)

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

No commits since the last round was briefed.

- For every accepted finding, run the product and check the fix holds. Do not read the commit message and stop there. Write one line each under "## Earlier findings check", as "Round 1 F3 - fixed, <what you saw>" ("fixed", "not fixed" or "regressed").
- A rejected finding whose reason is weak is a new finding titled "Reopened: ...". A rejection that cites evidence you can reproduce stays closed.
- Do not repeat a finding that is fixed. Do not go easier because the builder worked hard.

## What to judge, in this order. The code and how it behaves

1. The asks. Open every ask in the ledger above. Is it done where it says, and does the evidence hold? A missing or quietly narrowed ask is a blocker.
2. Does it do what it claims? Run the main flow, then try to break it. Real inputs, extremes, empty, hostile, double clicks, reload in the middle, slow or no network, odd locales and time zones, long sessions.
3. The one thing that must not break. Try to break it, with numbers and cases you chose yourself, not the builder's.
4. Data and state. What is stored, where, and what happens on refresh, upgrade, corruption or two tabs. Anything that can lose or leak a user's data is a blocker.
5. Security. Secrets in the repo, injection, missing auth or checks, unsafe input handling, risky dependencies, anything that spends money or deploys without the owner saying so.
6. Code health. Structure, duplication, dead code, errors swallowed at boundaries, tests that check behavior instead of the implementation. Could a stranger maintain this?
7. From clean. A fresh checkout, install, build and start. Missing setup notes, unpinned versions, scripts that only work on the builder's machine.
8. Console and speed. Errors and warnings in the console, failing requests, slow paths, memory that grows.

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

Built 2026-11-29T08:33:08.110Z by 100x brief.

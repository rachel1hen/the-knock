# State

Stage: 3 Done — the run is finished and the report is written (`.100x/REPORT.html`).

Next: nothing is waiting on the builder. The film is at `out/the-knock.mp4` (537.8 s, 12908 frames, 1920x1080, soundtrack and subtitle track drawn by CI), the source is in the `the-knock` repo on the branch `diorama` (draft PR #1), and the judge on GitHub Actions is reading the final film with Adobe on Cisco's own NIM server and writing its findings to the `findings` artifact.

What is where:
- the working tree is this folder; the copy CI draws is `diorama/` inside `the-knock`, and the two are kept in step by copying the source across and pushing the branch;
- `npm run render` draws the whole film in one go, which is what to run while changing a shot; CI is what draws the film that ships;
- the five judge rounds and their triage are in `.100x/review/`, the polish pass in `.100x/loops/pass-1/`, the must-not-break and its failing twin in `.100x/must-not-break/`.

Open risks, both recorded rather than hidden:
- the judge on this machine cannot open images, so the visual sign-off was the builder's: the contact sheets, the phone/landscape/desktop stills, and frames pulled out of the film CI drew. The round-5 judge still said "not ready to ship", and the run's report says so; the run's own verdict is "ship", with the caveat in `verdictWhy`;
- on a 320 px phone held upright the painted words are about 10 px. The film is landscape-first and says so, and the mp4's subtitle track carries every line; enlarging the painted type would change the signed-off look and push three to five lines of it into the frame where the mother sits, so it was left alone on purpose. The owner's call if they disagree.

# State

Stage: 2 Reviewing
Next: rounds 1 to 3 are closed with every finding fixed; round 4's judge is running on the local NVIDIA route, and the film is drawn by GitHub Actions (twenty slice runners, a sound job, a join-and-check job and the NVIDIA judge) in `rachel1hen/the-knock`, branch `diorama` — `.github/workflows/diorama-render.yml`. Round 5 is the last one; after it the film is ready to publish.
Open risks: the judge's model is the local NVIDIA route (nemotron-3.5-super-vl), not the configured open_router one — every open_router model on this machine answers "Provider API request failed", so the review runs on the route that works. In CI the NIM model is mistralai/mistral-large-4-1t-a52b (NVIDIA's catalogue has no Claude models; `tools/nim_proxy.py` is the bridge).

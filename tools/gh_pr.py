"""Open a draft pull request for a branch.

    python tools/gh_pr.py <head branch> <base branch> <title> <body file>

The token comes from git credential fill (there is no gh CLI on this machine)
and never touches a file.
"""
import json
import subprocess
import sys
import urllib.request

REPO = "rachel1hen/the-knock"

head = sys.argv[1]
base = sys.argv[2] if len(sys.argv) > 2 else "main"
title = sys.argv[3]
body = open(sys.argv[4], encoding="utf-8").read() if len(sys.argv) > 4 else ""

creds = subprocess.run(
    ["git", "credential", "fill"],
    input="protocol=https\nhost=github.com\n\n",
    capture_output=True, text=True,
).stdout
token = next(
    line.split("=", 1)[1]
    for line in creds.splitlines()
    if line.startswith("password=")
)
H = {
    "Authorization": "Bearer " + token,
    "Accept": "application/vnd.github+json",
    "Content-Type": "application/json",
}

url = "https://api.github.com/repos/%s/pulls" % REPO
payload = {"title": title, "head": head, "base": base, "body": body, "draft": True}
req = urllib.request.Request(url, data=json.dumps(payload).encode(), headers=H, method="POST")
req.add_header("X-GitHub-Api-Version", "2022-11-28")
try:
    resp = urllib.request.urlopen(req, timeout=30)
    pr = json.load(resp)
    print("draft pull request: %s" % pr["html_url"])
    raise SystemExit(0)
except urllib.error.HTTPError as e:
    if e.code != 422:
        print("the pull request was refused:", e.code, e.read().decode()[:400])
        sys.exit(1)

# one already exists for this branch: say what it is instead of failing
open_prs = json.load(urllib.request.urlopen(
    urllib.request.Request(
        "https://api.github.com/repos/%s/pulls?state=open&head=rachel1hen:%s" % (REPO, head),
        headers=H,
    ),
    timeout=30,
))
if not open_prs:
    print("no pull request for the branch and it could not be opened")
    sys.exit(1)
pr = open_prs[0]
patch = {"title": title, "body": body}
req = urllib.request.Request(
    "https://api.github.com/repos/%s/pulls/%s" % (REPO, pr["number"]),
    data=json.dumps(patch).encode(), headers=H, method="PATCH",
)
req.add_header("X-GitHub-Api-Version", "2022-11-28")
urllib.request.urlopen(req, timeout=30)
print("updated draft pull request: %s" % pr["html_url"])

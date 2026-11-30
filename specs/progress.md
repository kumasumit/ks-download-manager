---
type: Plan
title: Progress
description: "The app's checkpoint: the current cycle, what was found, what is verified and what is open."
tags: [plan, progress]
---

# Progress

Updated 2026-11-30. Production: v0.4.1. Current cycle: [video button](plan-video-button.md) with the [quality list](plan-video-quality.md), 0.5.0 on `dev`.

## Why the owner saw no YouTube button (2026-11-29)

- The installed app was v0.1.3, not v0.4.1. Its Chrome host manifest was correct.
- Not verified: whether Chrome had the extension loaded and on (macOS refuses reading Chrome's profile). An unpacked build of 23 November was on the Desktop.
- In the old code the button sat at the bottom right of the window, not on the video, was not drawn in full screen, and a tab open while the extension was (re)loaded had no button until reloaded. All three are fixed in 0.5.0.

## Verified (Chrome for Testing, headless, stand-in app host)

YouTube watch page (button 0.3 s after playing, hides when idle, returns on hover, next video without reload), a Short, an embedded player, Vimeo's player, TED, Internet Archive, Twitch address; no button on an unlisted page; popup switch; no measurable idle CPU.

## DEV build 9b440d8 (2026-11-29, run 46295707756)

DEV build and CI passed. Installed on the owner's Mac (app; the DEV extension in `~/Desktop/KS-Extension-DEV` is unchanged since a77ed58). Tested with the installed DEV app and extension in Chrome for Testing: a YouTube watch page, a Short and an embedded player downloaded; on a77ed58, Vimeo (player address) and Dailymotion downloads finished too. Next video without a reload passed with a stand-in app. Full screen is not verified (the test browser cannot enter it).

yt-dlp moved to 2026.11.23 (2026.10.26 cannot read YouTube any more). The update runs only when the user clicks **Update video component**; it was never offered because a crashing challenge solver was reported as a runtime failure (fixed in 9b440d8). Production v0.4.1 and older still carry 2026.10.26.

DEV build time with warm caches: 11 min 17 s (Mac 9 min 15 s, of which ffmpeg 4 min 55 s because the yt-dlp pin had moved; Windows 6 min 15 s). The ffmpeg cache now survives other pins moving (not yet timed).

## Owner's DEV test (2026-11-30)

Asked whether the button works in their own Chrome with the DEV extension, including full screen, the owner answered "Yes, it works" (DEV build 9b440d8, macOS). This accepts the DEV build; it is not yet the approval of a production release (an exact commit and platform).

## DEV build e0b0a64 on ks-utility dev (2026-11-30, run 46297864797)

ks-utility pinned at its `dev` commit `da1b867` (release callers at `@dev`) for the macOS release-check fix. DEV build (10 min 49 s; Mac 8 min 50 s, Windows 5 min 42 s) and CI passed; the macOS check now runs, and the only warnings are the expected DEV identity differences. Installed on the owner's Mac; a YouTube watch page, a Short and an embedded player downloaded through it. The DEV extension is unchanged.

Before a production release: move to the ks-utility tag and the callers back to `@main`.

For the owner's short test: this build with the DEV extension in their own Chrome, one YouTube download, and full screen.

## Quality list and Add dialog (2026-11-30)

Built: Q1 to Q10 of [the plan](plan-video-quality.md). Q6 (orchestrator, 2026-11-30): no setting; the menu starts at Best available.

Sizes: a playlist (HLS) stream states only its peak bitrate, so its size is that of the direct stream with the same height, frame rate and codec, else "size unknown" (YouTube watch page, 480p: 59.0 MB listed, 59.4 MB downloaded). Vimeo and Dailymotion show "size unknown". Vertical videos list their heights (a Short shows 1920p, 1280p …).

Verified with a local DEV build: list on a YouTube video (keys, mouse, Esc, outside click, next video, failed lookup with **Open in app**; stand-in host), then with the app: the window comes to the front with the dialog filled in, a second pick replaces it, Cancel adds nothing, 240p downloaded at 426x240; a height not offered is refused, and one that has gone fails without a lower one (YouTube, Shorts, Dailymotion). A locally bundled Deno needs the JIT entitlement signed on by hand (the release workflow's build has it).

## Quality badge and column (2026-11-30)

Built QB1 to QB9 of [the plan](plan-quality-badge.md). Tests: labels, sorting with no-quality rows last, codec names, the MKV texts, one read per finished video (stand-in ffprobe), `file:` arguments; the real ffprobe read files named `http:…`, `-…` and `concat:…`. The list, sort and details line were checked in a test browser with stand-in data. One addition beyond the plan: the table has a minimum width, because the new column squeezed the names away in windows narrower than about 1180.

## DEV build time (2026-11-30)

DEV builds now compile without link-time optimisation. Warm run 46341841221: Mac job 2 min 14 s (installable 2 min 39 s after start), Windows 5 min 16 s, whole run with checks 7 min 33 s.

## Final DEV build d7854b8 (2026-11-30, run 46342906306)

Release (7 min 1 s; Mac 2 min 48 s, Windows 4 min 52 s) and CI passed. Installed on the owner's Mac (the DEV extension is unchanged since 8788979). In the installed app: the two videos downloaded earlier got their quality after the first start (240p, 4K); a Short picked from the video's list opened the Add dialog and downloaded, showing 1080p (1080 × 1920) as badge, column and details line; the Quality column sorted both ways.

For the owner's final test: typing a new name and choosing another folder in the Add dialog, full screen, and their own Chrome.

## Add dialog closing (2026-11-30)

The orchestrator's test of bfe2025 found the dialog closing after a keystroke in **File name**. Traced in a local build: the test tool's background typing is followed by a synthetic click outside the window (at -1, -33), and any outside click closed the dialog (a real one too). Now outside clicks and focus moves are ignored; Close, Esc and Download close it. A link given to the dialog is looked up without the 400 ms typing pause. New test `npm run test:dialog` (real Chrome, stand-in app; in CI on both systems; fails without the fix). In the fixed local build: typing and a click outside kept the dialog, a typed name and folder were used, Esc closed it.

## Open

- **Owner's test of d7854b8** (2026-11-30): "add window tests work too", with the request to release the final `dev`. Not yet the approval of an exact commit and platforms.
- **DEV candidate 7050be8** (run 46346162574, release and CI passed; installed, extension folder updated): a Short's list reads 1080p downwards with the installed app. the video's list and the Add dialog's menu name a quality by the badge's rule (QB3, orchestrator 2026-11-30), so a Short reads 1080p everywhere; the download still filters on the format's real height. Where two formats get one name (a Short's 608 × 1080 and 480 × 854 are both 480p) only the higher one is listed. The owner's re-check: a Short's list.
- A changed file name or folder from the dialog, full screen, an embedded player and a Short with the list in the owner's Chrome.
- ks-utility `v0.21.0` (at `da1b867`, approved by the owner 2026-11-30) is pinned by tag and the release callers are back at `@main`. A real release run of the Tauri verification is still untried, and `release.yml` has no `production-commit` input for a production rehearsal.
- **Release:** waits for the owner's approval of the exact commit and platforms.
- Not reported by name: the button on vimeo.com pages and on Dailymotion in the owner's Chrome.
- Windows: the owner's hands-on test on a real Windows machine (Windows stays beta until then).
- DEV build time against the 5-minute target (see above).
- DEV file names do not carry ks-utility's `-dev+<commit>` version yet.

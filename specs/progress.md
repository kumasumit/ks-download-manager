---
type: Plan
title: Progress
description: "The app's checkpoint: the current cycle, what was found, what is verified and what is open."
tags: [plan, progress]
---

# Progress

Updated 2026-11-30. Production: v0.4.1. Current cycle: [video button](plan-video-button.md), 0.5.0 on `dev`.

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

## Open

- **Release blocker:** the macOS check fix (ks-utility `da1b867`) works in the DEV build but has no ks-utility tag yet; a release run of it is untried.
- Not reported by name: the button on vimeo.com pages and on Dailymotion in the owner's Chrome.
- Windows: the owner's hands-on test on a real Windows machine (Windows stays beta until then).
- DEV build time against the 5-minute target (see above).
- DEV file names do not carry ks-utility's `-dev+<commit>` version yet.

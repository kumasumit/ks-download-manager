---
type: Plan
title: Progress
description: "The app's checkpoint: the current cycle, what was found, what is verified and what is open."
tags: [plan, progress]
---

# Progress

Updated 2026-11-29. Production: v0.4.1. Current cycle: [video button](plan-video-button.md), 0.5.0 on `dev`.

## Why the owner saw no YouTube button (2026-11-29)

- The installed app was v0.1.3, not v0.4.1. Its Chrome host manifest was correct.
- Not verified: whether Chrome had the extension loaded and on (macOS refuses reading Chrome's profile). An unpacked build of 23 November was on the Desktop.
- In the old code the button sat at the bottom right of the window, not on the video, was not drawn in full screen, and a tab open while the extension was (re)loaded had no button until reloaded. All three are fixed in 0.5.0.

## Verified (Chrome for Testing, headless, stand-in app host)

YouTube watch page (button 0.3 s after playing, hides when idle, returns on hover, next video without reload), a Short, an embedded player, Vimeo's player, TED, Internet Archive, Twitch address; no button on an unlisted page; popup switch; no measurable idle CPU.

## DEV build a77ed58 (2026-11-29, run 46292177062)

Passed, 19 min with cold caches; CI passed. Installed on the owner's Mac as KS Download Manager DEV 0.5.0, with the DEV extension in `~/Desktop/KS-Extension-DEV`. Tested with the installed DEV app: Vimeo (player address) and Dailymotion downloads finished. **YouTube fails** ("Not available"): the pinned yt-dlp 2026.10.26 cannot solve YouTube's current player challenge (yt-dlp issue 18123, fixed in 2026.11.23). The app is right to refuse a lower quality; the pin has to move.

## Open

- **Release blocker:** move the yt-dlp pin to 2026.11.23 (awaiting the owner).
- Release blocker (ks-utility): the shared macOS check reads `Contents/app` and cannot check a Tauri app (a warning in a DEV build).
- Owner's test, in the owner's own Chrome: full screen; vimeo.com pages (bot check in the test browser); the button on Dailymotion (its player did not load there).
- Windows: the owner's hands-on test on a real Windows machine (Windows stays beta until then).
- DEV build time against the 5-minute target.
- DEV file names do not carry ks-utility's `-dev+<commit>` version yet.

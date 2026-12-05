---
type: Reference
title: Issues
description: The ledger of KS Download Manager's issues, each with its ID, when it was found, its fix and the regression test that keeps it fixed.
tags: [issues, regression, testing]
---

# Issues

Rules: [Issue tracking and regression tests](https://github.com/kumasumit/ks-suite/blob/main/specs/issue-tracking.md). Prefix `DM`, newest first. `--:--` is a time the report does not give.

| ID | Found | Platform | Issue | Status | Fixed in | Test |
|---|---|---|---|---|---|---|
| DM-004 | 2026-12-05 --:-- | macOS, Windows | The Appearance heading reads "दिखावट" in Hindi, but ks-utility's Hindi style guide lists Appearance as "रूप-रंग" (terms awaiting the owner's review) | open | awaiting the owner's Hindi review; not changed before it | none yet (a wording choice; `docs/hindi-review.md` lists the strings) |
| DM-003 | 2026-12-05 --:-- | macOS, Windows | Choosing हिंदी (or any other language) in Settings and pressing Save left the window in the old language until a restart: Save compared the saved language with the form's own copy, which already held the new choice (found in the hand test of 0.6.0; the code is as old as the Settings dialog, so 0.5.1 had it too) | fixed | 0.6.0 | [languageChange.test.ts](https://github.com/kumasumit/ks-download-manager/blob/dev/shared/test/ui/languageChange.test.ts) |
| DM-002 | 2026-12-04 --:-- | macOS | A Mac update was handed to macOS as a disk image; the unsigned app made Gatekeeper ask, and **Move to Trash** deleted the app (seen first in KS JaiPlayer, same flow here) | fixed | 0.6.0 (in-place signed install; handover only where it cannot be used) | [appupdate.rs](https://github.com/kumasumit/ks-download-manager/blob/dev/shared/src-tauri/src/appupdate.rs): `the_signed_install_answers_become_what_the_interface_shows`, `the_results_are_named_for_the_interface`; [installResult.test.ts](https://github.com/kumasumit/ks-download-manager/blob/dev/shared/test/ui/installResult.test.ts) |
| DM-001 | 2026-12-04 06:09 | Chrome, macOS, Windows | The Download video button did not appear on sites outside the 6-site allowlist (such as `advtpe.com`), and direct `<video>` streams could not be looked up with browser headers | fixed | 981b799 (0.5.1) | [video.test.ts](https://github.com/kumasumit/ks-download-manager/blob/dev/shared/extension/test/video.test.ts), [manager.rs](https://github.com/kumasumit/ks-download-manager/blob/dev/shared/src-tauri/src/manager.rs): `listed sites' non-video pages and live or list players get no button, while other sites use their playing video link`, `the manifest runs the button on all http(s) pages, in embedded players too, with no new permission`, `a_direct_video_stream_from_extension_carries_browser_headers_through_add_dialog` |

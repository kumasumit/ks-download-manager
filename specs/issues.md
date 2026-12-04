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
| DM-001 | 2026-12-04 06:09 | Chrome, macOS, Windows | The Download video button did not appear on sites outside the 6-site allowlist (such as `advtpe.com`), and direct `<video>` streams could not be looked up with browser headers | fixed | 981b799 (0.5.1) | [video.test.ts](https://github.com/kumasumit/ks-download-manager/blob/dev/shared/extension/test/video.test.ts), [manager.rs](https://github.com/kumasumit/ks-download-manager/blob/dev/shared/src-tauri/src/manager.rs): `listed sites' non-video pages and live or list players get no button, while other sites use their playing video link`, `the manifest runs the button on all http(s) pages, in embedded players too, with no new permission`, `a_direct_video_stream_from_extension_carries_browser_headers_through_add_dialog` |

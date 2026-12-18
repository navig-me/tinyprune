# Release log

This file is the authoritative record of every TinyPrune release. [CHANGELOG.md](CHANGELOG.md) says what changed; this file says what was built, how it was signed, what its checksums are, which update-feed build number it carries and what was verified. The step-by-step procedure is [.github/RELEASING.md](.github/RELEASING.md) and the decision record is [ADR 0013](ADRs/0013-release-process-and-signing-custody.md).

## The rule

**Every release MUST be recorded in this file in the same pull request that bumps the version.** That includes prereleases, dry-run tags, releases that are later withdrawn or yanked, and releases that were prepared but never published. A release is never deleted from this file: a withdrawal or yank is a new status line on its entry. `Scripts/check-versions.py` (CI job `versions`) fails if the version declared in `Scripts/package-app.swift` has no `## X.Y.Z` entry here, or if a CHANGELOG release has none.

Facts below were taken from `git tag`, `git log -1 --format=%cs <tag>`, `gh release view <tag>` (assets, prerelease flag, `publishedAt`), each release's `TinyPrune-X.Y.Z.json` metadata and `.sha256` sidecars, `website/updates/appcast.xml` and GitHub Actions runs, read through 2026-10-22. Where a value could not be recovered it says so instead of guessing.

## Index

| Version | Status | Date | Channel |
| --- | --- | --- | --- |
| [0.2.5](#025) | **published prerelease; Sparkle feed and Homebrew cask updated; feed verified publicly** | 2026-12-18 | macOS faster background agent recovery after an upgrade; Rust source only, published preview unchanged at 0.2.0 build 29 |
| [0.2.4](#024) | **published prerelease; Sparkle feed and Homebrew cask updated; feed verified publicly** | 2026-12-18 | macOS UI smoothness, quieter Overview, lexical path matching fix; Rust source only, published preview unchanged at 0.2.0 build 29 |
| [0.2.3](#023) | **published prerelease; Sparkle feed and Homebrew cask updated and verified; real Homebrew upgrade from 0.2.2 observed** | 2026-10-22 | macOS Settings/templates/navigation polish and website/privacy updates; Rust source only, published preview unchanged at 0.2.0 build 29 |
| [0.2.2](#022) | **published prerelease; Sparkle feed and Homebrew cask updated and verified** | 2026-10-22 | macOS (fixes launch crash after `brew upgrade`); Rust preview unchanged at 0.2.0 |
| [0.2.1](#021) | **published prerelease; defective: app crashes on launch after `brew upgrade` (fixed in 0.2.2)** | 2026-10-22 | macOS (agent re-registration fix after `brew upgrade`); Rust preview unchanged at 0.2.0 |
| [0.2.0](#020) | **published prereleases; both signed feeds live and verified** | 2026-10-22 | macOS (unchanged code) and Rust developer preview (Linux x86_64, Windows x86_64) |
| 0.1.13 | published prerelease | 2026-10-13 | macOS ad-hoc |
| 0.1.12 | published prerelease, not in the update feed | 2026-10-09 | macOS ad-hoc |
| 0.1.11 .. 0.1.2 | published prereleases | 2026-10-08 .. 2026-10-09 | macOS ad-hoc |
| 0.1.1, 0.1.0 | published prereleases, predate in-app updates | 2026-10-08, 2026-10-06 | macOS ad-hoc |
| 0.0.1 | tag only, never released | 2026-10-02 | none |

Published macOS releases so far are **GitHub prereleases** with ad-hoc signed, **not notarized** DMGs: the `release` Environment holds no Apple credentials, so `signing=auto` selects the ad-hoc mode ([.github/DEPLOYMENT.md](.github/DEPLOYMENT.md), ADR 0004/0005/0009). No Developer ID release has been produced. First-install Gatekeeper approval is required. The Rust preview uses unsigned archives and a separately authenticated feed; a prerelease hosting page alone does not make that feed live.

**Current scope (2026-10-29): macOS-only public release focus.** Windows and Linux development and new publishing are paused while macOS stabilizes. The historical 0.2.0 Rust preview is not recommended for new public installs; its release links, immutable assets, existing signed feed and key are preserved for installed preview users. This is a scope pause, not a release withdrawal or asset deletion. The [Rust status matrix](rust/README.md#status-matrix) retains implementation/CI evidence; [PLAN.md](PLAN.md#macos-023-completed-and-remaining-work) records remaining Mac validation and paused platform gates. SignPath declined; Store MSIX was researched only, not built, and Linux native desktop acceptance/distribution trust remain pending.

## 0.2.5

**Status:** published prerelease (GitHub prerelease; ad-hoc signed, not notarized); Sparkle feed live and publicly verified; Homebrew cask at 0.2.5. Sparkle in-app installation and a real `brew upgrade` were **not** verified.

**Date:** 2026-12-18 (preparation date). Published 2026-12-18.

**Tag and commit:** tag `v0.2.5` points to `f842e0d` (merge of release PR #37; changes merged in PR #36).

**Why this version number:** patch release that shortens the background agent's recovery after an upgrade. No product-contract change. All source versions are aligned at 0.2.5 (packager default, Swift agent health default and its two assertions, eleven Rust workspace manifests plus `rust/ui`, Tauri and both lockfiles); this does not rebuild or republish the Linux/Windows developer preview.

**Artifacts and signing:** `TinyPrune-0.2.5.dmg` and `TinyPrune-0.2.5-homebrew.dmg` with `.sha256` sidecars, ad-hoc signed, not notarized, GitHub prerelease, via the protected `release` workflow and existing EdDSA key.

**SHA-256:** `TinyPrune-0.2.5.dmg` `cc309214439151814b2fe2796890ca7c31570eeadb32f48bdaa0f6410e2ac593`; `TinyPrune-0.2.5-homebrew.dmg` `cb1f3cbf7ed3a8f61b8ad6f6cba930bba250767014457c4bd6d4950fd2253672`. Both verified with `shasum -a 256 -c` against the downloaded sidecars.

**Build numbers:** macOS build **28** (Sparkle `CFBundleVersion`, the `release.yml` run number). The appcast lists 0.2.5 / build 28 first, retaining builds 27, 26, 25, 24, 23 and 22. Linux/Windows downloads and the Rust feed are unchanged (`rust-preview-0.2.0`, build 29).

**Highlights:** macOS refuses the first launch of the agent after its executable changed (ad-hoc builds pin the code hash), the `Launch Constraint Violation` report seen after upgrades. The app used to take 37-52 s to recover; it now registers the agent again once macOS has refreshed (15 s) and no longer kills a freshly started agent, and the agent answered after about 21 s in a local 0.2.3 to 0.2.4 swap test. The one refused launch and its crash report remain. See [CHANGELOG](CHANGELOG.md#025---2026-12-18).

**Verification:** on the PR source: 60 Swift tests, UI snapshots 134/134, engine and domain smokes, CI green on PR #36. CI on the exact release PR source (#37): all jobs passed. Feed PR #38 reviewed (build 28 above 27, older entries retained, DMG enclosure length 12192970 equals the release asset size) and merged; Pages deployment passed and the live appcast lists 0.2.5 / build 28 first. Protected `verify_public` [run 50242351072](https://github.com/navig-me/tinyprune/actions/runs/50242351072) passed. Homebrew: the release run's cask job did not open a tap PR (`HOMEBREW_TAP_TOKEN` unset), so the tap was updated by hand ([homebrew-tap PR #7](https://github.com/navig-me/homebrew-tap/pull/7), merged) with version, url and sha256 all updated; the cask url was downloaded and its sha256 equals the cask value.

**Workflow runs:** [release run 50240944803](https://github.com/navig-me/tinyprune/actions/runs/50240944803); `publish-update-feed.yml` verify run 50242351072. The `release`, `update-feed` and `cloudflare-pages-production` Environment gates were approved by the assistant under the owner's 2026-12-18 request (owner-authorized maintainer approval, not independent two-person review).

**Known issues / not verified:** a real `brew upgrade` and Sparkle in-app upgrade (the recovery fix was measured only with a local bundle swap); the refused first spawn and its crash report; Developer ID/notarization; the 15 s refresh delay was measured on one macOS 27 Mac.

**Rollback or withdrawal:** n/a, not withdrawn. Supersede a defective release with a higher version through the normal procedure.

## 0.2.4

**Status:** published prerelease (GitHub prerelease; ad-hoc signed, not notarized); Sparkle feed live and publicly verified; Homebrew cask at 0.2.4. Sparkle in-app installation and a real Homebrew upgrade were **not** verified.

**Date:** 2026-12-18 (preparation date). Published 2026-12-18.

**Tag and commit:** tag `v0.2.4` points to `f665279209b6d83a0c3ad75ec8c3e7bf107ccd31` (merge of release PR #32; changes merged in PR #31).

**Why this version number:** patch release for macOS UI smoothness fixes, a quieter Overview and a path-matching fix for macOS releases whose Foundation resolves `/private/...` and enumerator paths. No product-contract change. All source versions are aligned at 0.2.4 (packager default, Swift agent health default and its two assertions, eleven Rust workspace manifests plus `rust/ui`, Tauri and both lockfiles); this does not rebuild or republish the Linux/Windows developer preview.

**Artifacts and signing:** `TinyPrune-0.2.4.dmg` and `TinyPrune-0.2.4-homebrew.dmg` with `.sha256` sidecars, ad-hoc signed, not notarized, GitHub prerelease, via the protected `release` workflow and existing EdDSA key.

**SHA-256:** `TinyPrune-0.2.4.dmg` `00a329992a6a0c020a47765d790155b1c2a7905c822f7711152b724408ce6320`; `TinyPrune-0.2.4-homebrew.dmg` `0e3c26092db7e868825ab5eba960ea71f0978e66d2a24ba11594db3d1a8308e1`. Both verified with `shasum -a 256 -c` against the downloaded sidecars.

**Build numbers:** macOS build **27** (Sparkle `CFBundleVersion`, the `release.yml` run number). The appcast lists 0.2.4 / build 27 first, retaining builds 26, 25, 24, 23 and 22. Linux/Windows downloads and the Rust feed are unchanged (`rust-preview-0.2.0`, build 29).

**Highlights:** refreshes that find nothing new no longer re-render or reload pages; Upcoming and the Why inspector reload on content changes; ledger sizes publish in batches; Overview and Settings lose count-up, pulse and hover effects. `RuleScope.normalized` is purely lexical and enumerated paths are mapped back onto the rule's path, fixing the `paths.jsonl` golden case on newer macOS and matching under symlinked locations such as `/var`. A Swift 6 data race in the indexer is removed. See [CHANGELOG](CHANGELOG.md#024---2026-12-18).

**Verification:** on the PR source, before the version bump: 60 Swift tests in 9 suites including golden fixtures, domain and engine smokes, UI snapshots (130 assertions, 0 failed), `cargo test --locked` and clippy. CI on the exact release PR source (#32): all jobs passed ([run 50215939752](https://github.com/navig-me/tinyprune/actions/runs/50215939752)). Feed PR #33 reviewed (build 27 above 26, older entries retained, DMG enclosure length 12191484 equals the release asset size) and merged; Pages deployment passed and the live appcast lists 0.2.4 / build 27 first. Protected `verify_public` [run 50219304407](https://github.com/navig-me/tinyprune/actions/runs/50219304407) passed with no skipped steps. Homebrew: the release run's cask job did not open a tap PR (`HOMEBREW_TAP_TOKEN` unset), so the tap was updated by hand ([homebrew-tap PR #5](https://github.com/navig-me/homebrew-tap/pull/5), merged); the cask reads 0.2.4 with the verified hash. PR #5 left the cask `url` on the v0.2.3 DMG, which would have failed the checksum; this was caught on the first install attempt and fixed in [homebrew-tap PR #6](https://github.com/navig-me/homebrew-tap/pull/6) (merged), after which the cask url, version and sha256 agree and the sha256 of the downloaded v0.2.4 homebrew DMG equals the cask value. `brew upgrade` itself could not run on the maintainer Mac (Intel Homebrew's pre-upgrade `pkgconf` reinstall fails: arm64-only Command Line Tools on macOS 27), so 0.2.3 was replaced by the same steps the cask performs (quit app, remove agent job, install app, clear quarantine). Result: 0.2.4 build 27 launched and stayed running; the agent answered `tinyprune status` with service 0.2.4. One `TinyPruneAgent` crash report at first spawn (SIGKILL, Code Signature Invalid / Launch Constraint Violation) preceded recovery, the same unresolved behavior as after 0.2.2 and 0.2.3.

**Workflow runs:** [release run 50217192411](https://github.com/navig-me/tinyprune/actions/runs/50217192411); `publish-update-feed.yml` verify run 50219304407. The `release`, `update-feed` and `cloudflare-pages-production` Environment gates were approved by the assistant under the owner's 2026-12-18 request for an end-to-end release (owner-authorized maintainer approval, not independent two-person review).

**Known issues / not verified:** live-app manual smoke of the smoothness changes; `brew upgrade` end to end and a Sparkle in-app upgrade from 0.2.3 (a manual equivalent of the cask install was observed); production Sparkle in-app installation; Developer ID/notarization; the first-spawn agent launch-constraint termination described under 0.2.3 remains unresolved.

**Rollback or withdrawal:** n/a, not withdrawn. Supersede a defective release with a higher version through the normal procedure.

## 0.2.3

**Status:** published prerelease (GitHub prerelease; ad-hoc signed, not notarized); Sparkle feed live and verified; Homebrew cask at 0.2.3; a real Homebrew upgrade from 0.2.2 was observed. Sparkle in-app installation was **not** verified.

**Date:** 2026-10-22 (owner authorization date for the release, feed and tap steps). The exact publication timestamp is not recorded here.

**Tag and commit:** tag `v0.2.3` points to `b2399d3a5ac049d5a8a6e5a9e833100e4f359b9e`. App/template/navigation changes were merged in PR #29.

**Why this version number:** patch release for Settings version/update controls, more useful AI-agent template folder suggestions and quieter/faster navigation state handling. macOS remains the only supported product. All source versions are aligned at 0.2.3 (packager default, Swift agent health default and its two assertions, eleven Rust workspace manifests plus `rust/ui`, Tauri and both lockfiles); this did not rebuild or republish the Linux/Windows developer preview.

**Artifacts and signing:** `TinyPrune-0.2.3.dmg` and `TinyPrune-0.2.3-homebrew.dmg`, with their `.sha256` sidecars and release metadata. Ad-hoc/unsigned, **not notarized**, GitHub prerelease; no Developer ID signing. The existing protected EdDSA workflow and public key were reused; no key was created or rotated.

**SHA-256:** `TinyPrune-0.2.3.dmg` `5a6d889a3abf010bb0150dedd2e8a5e2a11422167b838157c86893ee58aa0eff`; `TinyPrune-0.2.3-homebrew.dmg` `b6e9fad585545129c0967bbb58df54d9c480069ae3b2b6f16bf80652694ede41`. Both were verified against the downloaded sidecars.

**Build numbers:** macOS build **26** (Sparkle `CFBundleVersion`). The appcast lists 0.2.3 / build 26 first, retaining builds 25, 24, 23 and 22. Linux/Windows downloads remain **`rust-preview-0.2.0`, build 29**, and the Rust feed is unchanged. Rust artifact and macOS release workflow counters are separate.

**Highlights:** Settings displays the version and offers a manual update check, with Sparkle for eligible macOS direct builds and the release notifier for Homebrew/no-key copies. AI-agent templates suggest tool-specific session/debug folders (including OMP), indicate locally existing suggestions, and recognize compressed `.jsonl.zst` transcripts; suggestions still require user choice and authorization. Navigation avoids unnecessary reload/publication work and caches derived Upcoming lists; Activity rows are lazy, and Overview/dashboard copy is shorter. Rust UI version/update controls are source-only and do not install without the confirmation command. Website redesign, a dedicated privacy policy and FAQ updates are part of this release. See [CHANGELOG](CHANGELOG.md#023---2026-10-22).

**Verification:**

- Exact-commit CI: [run 39736213606](https://github.com/navig-me/tinyprune/actions/runs/39736213606), all jobs passed.
- Local, on the release source: 196 Swift tests including the 100k benchmark, domain/engine smokes, and UI snapshots (130 assertions, 0 failed). The settings-loading snapshots reported 2 unlabeled AppKit text fields; this was reported, not investigated.
- Release artifacts: both DMGs verified against their downloaded sidecars (hashes above).
- Feed: Sparkle feed [PR #30](https://github.com/navig-me/tinyprune/pull/30) merged as `d74f7646adc3206bcc6d783ca7b001502ea6ff8e`. Appcast XML, notes and DMG signatures were independently verified with CryptoKit against the existing public key. Pages deployment passed. Protected [`verify_public` run 39740254481](https://github.com/navig-me/tinyprune/actions/runs/39740254481) passed.
- Homebrew: the tap was updated by hand ([homebrew-tap PR `release/v0.2.3`](https://github.com/navig-me/homebrew-tap), merged); the cask reads 0.2.3 with the verified hash.
- **Real Homebrew upgrade 0.2.2 to 0.2.3** on the maintainer's Mac: installed 0.2.3 build 26; the app launched and stayed running; the agent re-registered itself and reported `serviceVersion` 0.2.3, status `available`, and stayed running. One `TinyPruneAgent` crash report was produced at first spawn (15:26:15) before recovery, as also seen after the 0.2.2 upgrade. Subsequent investigation identified OS termination **before main**, reported as **Code Signature Invalid / Launch Constraint Violation** for the ad-hoc build; recovery followed registration retry. The exact rejected constraint, underlying cause and fix remain unproven; no mitigation shipped. This is distinct from the app's Swift actor-isolation crash fixed in 0.2.2.

**Workflow runs and approvals:** [release run 39739453533](https://github.com/navig-me/tinyprune/actions/runs/39739453533). The `release` and `update-feed` Environment gates were approved by the assistant under the owner's 2026-10-22 authorization (owner-authorized maintainer approval, not independent two-person review). The release run's Homebrew job was skipped because `HOMEBREW_TAP_TOKEN` is unset, hence the manual tap update above; a skipped step is not success evidence.

**Known issues / not verified:** production Sparkle in-app update installation from 0.2.2 to 0.2.3; the new Settings Check for Updates button clicked in the shipped app; repeat real upgrade/restart stability; Developer ID/notarization; the Rust UI update button against the live feed; any Windows/Linux signing; screen-reader and broad desktop acceptance. The first-spawn agent termination is classified above, not resolved. The 2 unlabeled AppKit text fields in settings-loading snapshots are uninvestigated. Reduced reload/derived-state work is not a measured main-thread stall-time improvement. Public-feed authentication is not update-installation proof. Windows/Linux work and publishing are paused; do not announce 0.2.3 downloads or support there. Pending Windows Store work (fullTrust/startupTask/alias, data migration/coexistence, Store update ownership, WebView2, real packaged Recycle Bin/IPC smoke and certification) is research, not a built MSIX.

**Rollback or withdrawal:** n/a, not withdrawn. Do not overwrite immutable artifacts or hand-edit signed feeds; supersede a defective release with a higher version/build through the normal reviewed signing procedure.

## 0.2.2

**Status: published prerelease; Sparkle feed live and verified; Homebrew cask at 0.2.2.** Patch release: fixes the app crashing on launch after a Homebrew upgrade (see [CHANGELOG](CHANGELOG.md#022---2026-10-22)). **0.2.1 is defective on that path** (app trap in `restartAgent()`); it stays published, and the changelog points to 0.2.2. The owner reported the 0.2.1 crash from a real `brew upgrade` on 2026-10-22; the crash report (`TinyPruneApp-…1137182.ips`) shows `_dispatch_assert_queue_fail` under `SMAppSystemServices.restartAgent()` called from ServiceManagement's `unregister` completion; the same frames appear in a 0.2.0 report from earlier that day. The owner authorized the assistant to merge, approve the `release` and `update-feed` gates and release, as in the standing 2026-10-22 instruction.

**Cause and fix.** In a `@MainActor` class the completion handler passed to `SMAppService.unregister` inherited main-actor isolation; ServiceManagement replies on an XPC queue, so Swift 6's isolation check aborted the process. The closure is now `@Sendable`. Also corrected the earlier 0.2.1 copy, which wrongly said the first upgrade from 0.2.0 might still need a click "because the fix ships in the new app".

**Verification.** Local ad-hoc build (0.2.1 marketing version, build 99, Homebrew distribution) launched on the affected Mac while launchd held a stale registration: the app stayed running with no new crash report, the agent registered to the new bundle, `launchctl` showed it running, and `tinyprune status` reported `available`. One `TinyPruneAgent` crash (Launch Constraint Violation) occurred at the first spawn before re-registration and did not recur. **Not verified:** an actual Homebrew upgrade to the released 0.2.2 DMG; an automated regression test (an isolated Swift and an Objective-C reproduction did not trap, so none is claimed). Evidence for the released artifacts is added after the tag run.

**Tag and build.** Tag `v0.2.2` points to `0dc72868f6fdf6ce1d4036613503991255b62eed` (PR #26 merge). Build **25** from [release run 39721847425](https://github.com/navig-me/tinyprune/actions/runs/39721847425); published prerelease at `2026-10-22T04:32:41Z`. Artifacts (ad-hoc signed, not notarized, `signing: unsigned`): `TinyPrune-0.2.2.dmg` SHA-256 `a93db0b4089641686650364805f81b6c1330fdb41f5b4a059f906643d560854c`; `TinyPrune-0.2.2-homebrew.dmg` SHA-256 `e21a9cb8dedd2ea3f10a97de7c6fd56f83c3152b45a14087829bcee52e4cf016`; both verified against the published sidecars after download. CI on the PR head ([run 39719297910](https://github.com/navig-me/tinyprune/actions/runs/39719297910), all checks incl. native acceptance on macOS 14, 15 and 15-intel) passed before merge.

**Feed and Homebrew.** Signed feed [PR #27](https://github.com/navig-me/tinyprune/pull/27) merged as `14d50ccf4fcceaf6f9d2d67026265ccea65d3fa2`; the appcast lists 0.2.2 / build 25 first, retaining 24, 23 and 22. Appcast XML, notes and DMG signatures were independently checked with CryptoKit against the existing public key; [Pages deployment 39723285846](https://github.com/navig-me/tinyprune/actions/runs/39723285846) passed; protected [`verify_public` run 39723356491](https://github.com/navig-me/tinyprune/actions/runs/39723356491) passed with no skipped steps. The release run's Homebrew job skipped publication again (`HOMEBREW_TAP_TOKEN` unset); the tap was updated by hand (homebrew-tap `release/v0.2.2`, merged) and the public cask reads 0.2.2 with the verified hash; Ruby syntax only, no fresh tap install.

## 0.2.1

**Status: published prerelease; macOS Sparkle feed live and verified; Homebrew cask at 0.2.1.** Patch release for the "Agent unavailable" screen after `brew upgrade` (see [CHANGELOG](CHANGELOG.md#021---2026-10-22)). Owner-requested and approved on 2026-10-22; the owner explicitly authorized the assistant to merge, approve the `release` and `update-feed` Environment gates and release. macOS only: the Linux/Windows Rust preview stays at 0.2.0 build 29 (not rebuilt or republished, feed unchanged). Version declarations (Swift default, serviceVersion and its two tests, all workspace crates, `rust/ui`, Tauri, both lockfiles) are 0.2.1.

**Why a patch bump.** One behavior fix in `reconcileAgentAfterUpdate` plus decision checks; no schema, XPC protocol or rule-engine change. Cause: the Homebrew cask's `uninstall launchctl:` step removes the agent job during `brew upgrade`, and the app only repaired agents macOS still listed as enabled. A previously registered agent (the `agentRegisteredByBuild` marker) is now registered again; first launch and Login Items approval are unchanged. The fix ships in the new app, so upgrading from 0.2.0 through Homebrew can still show the unavailable screen once.

**Tag and build.** Tag `v0.2.1` points to `0953ced3cd31aff2632a56cd07213a81ff011e37` (PR #23 merge). Build **24** from [release run 39713530775](https://github.com/navig-me/tinyprune/actions/runs/39713530775); published prerelease at `2026-10-22T03:01:51Z`. Artifacts (ad-hoc signed, not notarized, `signing: unsigned`): `TinyPrune-0.2.1.dmg` SHA-256 `fc55aafad44a56db38d84ed153e359e81127d4a8688b31452ca15ba74e4c2fed`; `TinyPrune-0.2.1-homebrew.dmg` SHA-256 `edc0d3c079cbd4acf7632d2c46d5e705eb12871069b25e534fbd74b2b4c8b88f`; both verified against the published sidecars after download.

**Feed and Homebrew.** Signed feed [PR #24](https://github.com/navig-me/tinyprune/pull/24) merged as `2b38a73526b5d4bb02f3adc04d2c880bdb77d66a`; the appcast lists 0.2.1 / build 24 first, retaining 0.2.0 / 23 and 0.1.13 / 22. Appcast XML, release notes and DMG signatures were independently checked with CryptoKit against the existing public key; [Pages deployment 39715021131](https://github.com/navig-me/tinyprune/actions/runs/39715021131) passed; protected [`verify_public` run 39715516052](https://github.com/navig-me/tinyprune/actions/runs/39715516052) passed with no skipped steps. Existing ADR 0009 key, no rotation. The release run's Homebrew job again skipped publication (`HOMEBREW_TAP_TOKEN` unset); [homebrew-tap PR #2](https://github.com/navig-me/homebrew-tap/pull/2) was merged by hand and the public cask now reads 0.2.1 with the verified Homebrew DMG hash. Ruby syntax only; no fresh tap installation was run.

**Verification.** [PR #23 CI run 39711481860](https://github.com/navig-me/tinyprune/actions/runs/39711481860) (all checks, including native acceptance on macOS 14, 15 and 15-intel, and the Rust matrix) passed on the pre-merge head; the `main` CI on the tagged commit was cancelled by the next push, so that run is not claimed. `TinyPruneUISnapshots` passed 130 assertions locally, including five new checks of the re-registration decision. **Not verified:** an actual `brew upgrade` or Sparkle update on a Mac with the fixed build; that decision is covered by a pure-function check, not by a real launchd registration.

## 0.2.0

**Status: published prereleases; both signed feeds live and verified.** Initially prepared on **2026-10-21**; publication date **2026-10-22**. The [macOS prerelease `v0.2.0`](https://github.com/navig-me/tinyprune/releases/tag/v0.2.0) was published at **2026-10-22T01:16:33Z**, with build **23**. Its tag points to `4975449e6476600439cbbea2cf5ae5dbb73b2cf0`, whose [main CI run 39594441064](https://github.com/navig-me/tinyprune/actions/runs/39594441064) passed. The package and Homebrew jobs in [macOS release run 39598318323](https://github.com/navig-me/tinyprune/actions/runs/39598318323) passed. Signed macOS feed PR [#22](https://github.com/navig-me/tinyprune/pull/22) merged as `a2b8c98af936f0f92dcef2f0f0930e12a76101de`; [Pages deployment 39706117648](https://github.com/navig-me/tinyprune/actions/runs/39706117648) passed, and the live appcast now lists **0.2.0 / build 23** first, retaining **0.1.13 / build 22**. Protected macOS [`verify_public` run 39706225245](https://github.com/navig-me/tinyprune/actions/runs/39706225245) passed. The [Rust developer-preview hosting prerelease](https://github.com/navig-me/tinyprune/releases/tag/rust-preview-0.2.0) contains both build **29** archives, their `.sha256` sidecars and combined `SHA256SUMS`. [Rust signing run 39598352481](https://github.com/navig-me/tinyprune/actions/runs/39598352481) passed with the existing production key; feed PR [#20](https://github.com/navig-me/tinyprune/pull/20) merged as `0fea75e`, and [Pages deployment 39704695956](https://github.com/navig-me/tinyprune/actions/runs/39704695956) passed. Protected Rust [`verify_public` run 39704822483](https://github.com/navig-me/tinyprune/actions/runs/39704822483) passed against the live feed signature and both actual public-release archives.

**Why a minor bump.** It adds the cross-platform Rust runtime as a **developer preview**. The macOS application code is unchanged since 0.1.13 apart from the version number; macOS is the only supported product. Linux and Windows archives are unsigned developer-preview builds and carry **no supported-platform claim** (AGENTS.md, ADR 0012).

**Versions.** Marketing version 0.2.0 everywhere: `Scripts/package-app.swift`, the Swift agent's `serviceVersion` default and its two tests, all eleven workspace crates, `rust/ui` (`Cargo.toml`, `tauri.conf.json`) and both `Cargo.lock` files. `tinyprune --version` prints `tinyprune 0.2.0` and `tinyprune-agentd --version` prints `tinyprune-agentd 0.2.0` (both read `CARGO_PKG_VERSION`).

**Signing configuration.** The existing ADR 0009 key is reused, not rotated. On 2026-10-21, the nonsecret repository variable `TINYPRUNE_UPDATE_PUBLIC_KEY` was set and verified equal to both Environments' public keys. `release` and `update-feed` now require `mihirkhandekar` approval and are restricted to branch `main` and tags `v*`. Self-approval is permitted for the sole maintainer; no two-person-review claim is made. No private key was retrieved or exported.

**Approvals.** On **2026-10-22**, the owner explicitly authorized the assistant to approve and merge all remaining release steps using the existing maintainer account. Those approvals and merges were completed; **no release approval remains outstanding**. The `release` and `update-feed` approval/branch gates remain enabled. This is owner-authorized maintainer approval, not independent two-person review.

**Build numbers (monotonic, per channel, never shared).**

- macOS/Sparkle: `CFBundleVersion` is the `release.yml` `github.run_number`; the published 0.2.0 DMGs and newest live appcast entry carry **23**, above retained build **22** (0.1.13). Local builds default `TINYPRUNE_BUILD` to `1`; the feed generator refuses a build not greater than retained entries (ADR 0009).
- Rust preview: promoted artifact build **29** comes from `github.run_number` of `rust-artifacts.yml`, a counter separate from the macOS channel. It is stamped into both archives and verified against the packaged CLI self-check. Clients refuse downgrade/replayed feeds; subsequent published builds must increase monotonically (ADR 0012).

**Published artifacts.**

| Channel | Artifact | Signing | Source workflow |
| --- | --- | --- | --- |
| macOS | `TinyPrune-0.2.0.dmg`, `TinyPrune-0.2.0-homebrew.dmg`, their `.sha256` sidecars, `TinyPrune-0.2.0.json` | ad-hoc, not notarized (`signing: unsigned` in metadata), GitHub prerelease; signed Sparkle feed live and verified with the existing key | `release.yml` run [39598318323](https://github.com/navig-me/tinyprune/actions/runs/39598318323), feed [PR #22](https://github.com/navig-me/tinyprune/pull/22), public verification [39706225245](https://github.com/navig-me/tinyprune/actions/runs/39706225245) |
| Linux (Rust preview) | `tinyprune-dev-0.2.0-g18407d26e218-linux-x86_64.tar.gz`, `.sha256`, combined `SHA256SUMS` | **unsigned archive**; live feed authenticated with the existing ADR 0009 EdDSA key | `rust-artifacts.yml` run [39589828202](https://github.com/navig-me/tinyprune/actions/runs/39589828202), `rust-update-feed.yml` run [39598352481](https://github.com/navig-me/tinyprune/actions/runs/39598352481) |
| Windows (Rust preview) | `tinyprune-dev-0.2.0-g18407d26e218-windows-x86_64.zip`, `.sha256`, combined `SHA256SUMS` | **unsigned archive** (SmartScreen may warn); authenticated feed as above | same |

The Rust archives are hosted on the separate GitHub **prerelease** `rust-preview-0.2.0`, not the macOS release. Names and VERSION stamps retain `tinyprune-dev` and `status=unreleased-development-artifact`; these are developer previews, not supported general-desktop releases. Signing the manifest authenticates feed contents and archive hashes; it does **not** OS-sign the executables or remove platform trust warnings. No new signing key was created or rotated.

**Promoted build.** [Rust artifacts run 39589828202](https://github.com/navig-me/tinyprune/actions/runs/39589828202), dispatch build **29**, succeeded on `main` commit `18407d26e2188265d9b97037f16c5c8b478b9d76`; those archives are now published. Both platform archives include the 0.2.0 UI, daemon and CLI. Linux Docker installation, Windows Scheduled Task installation and the Windows throwaway-key managed-update job passed. Downloaded archive hashes were verified against the workflow manifests and, after publication, against the live authenticated feed; the Windows manifest uses CRLF, so cross-platform verification must normalize line endings. The packaged Linux CLI self-check ran offline in an x86_64 Ubuntu container and reported version 0.2.0, build 29 and a public key matching both release Environments.

| Published Rust artifact | Verified SHA-256 |
| --- | --- |
| `tinyprune-dev-0.2.0-g18407d26e218-linux-x86_64.tar.gz` | `1b972b38025d2dfc5155912e62bc50de263d60c2c7d601501a57ad2b4f223432` |
| `tinyprune-dev-0.2.0-g18407d26e218-windows-x86_64.zip` | `2ae730ce1ee58275c18cc2e3c1830d7cd02cda4ae90ebefd6882a0b341ae72eb` |

Both macOS DMGs were downloaded and verified against their published `.sha256` sidecars (recorded below). The macOS XML, notes and DMG signatures were independently checked with CryptoKit against the existing public key; protected public verification also passed with its actual checks executed, verifying the live XML, signed notes and enclosure hash/signature against the released app's embedded key. Rust feed authenticity and both actual public archive hashes passed local and protected public verification. These checks are not OS installation or production update end-to-end tests.

**Homebrew tap handoff.** The original cask job returned success after explicitly skipping publication because `HOMEBREW_TAP_TOKEN` was unset; that historical skip did not advance the tap from 0.1.11. Manual fallback [homebrew-tap PR #1](https://github.com/navig-me/homebrew-tap/pull/1) subsequently merged as `76d4a8c758ceede09901c820fafa74bb70a1604e`. The published cask now specifies **0.2.0** and Homebrew DMG SHA-256 `dba6deef54f6177b2e93add2b0e5ca829891f0227db3c48ce05bee76d21fa855`, matching the verified published payload. Ruby syntax passed during preparation; post-merge validation checked the published cask version/checksum only. A fresh tap/payload installation was **not** performed for this manual PR.

**Verification status** (CI and local publication checks; nothing beyond the stated evidence is claimed).

| Item | Result | Evidence |
| --- | --- | --- |
| Swift behavior, golden fixtures (577 cases), native acceptance on macOS 14/15/15-intel, packaging of both channels, Homebrew smoke | passed for the Swift/Rust tree as merged in PR #15 | [CI run 39541522007](https://github.com/navig-me/tinyprune/actions/runs/39541522007) (head `878a1e6`) |
| Rust dev artifacts build matrix (Linux, Windows, macOS), Linux Docker install test, Windows Scheduled Task install/run/uninstall | passed on PR #15 and PR #16 heads | [run 39541522001](https://github.com/navig-me/tinyprune/actions/runs/39541522001) (#15), [run 39555906929](https://github.com/navig-me/tinyprune/actions/runs/39555906929) (#16, head `007bb92`) |
| `rust-core` (tests, clippy, release build, end-to-end smoke) on Ubuntu, Windows, macOS; Rust UI frontend tests + Tauri check; `rust-ui-windows` (non-gating) | passed on PR #16 head | [CI run 39555907074](https://github.com/navig-me/tinyprune/actions/runs/39555907074) |
| Windows managed-update end-to-end (`windows-update-e2e`, real Scheduled Task, launcher, agent, throwaway key) | passed once on `windows-2022` | [dispatch run 39550764775](https://github.com/navig-me/tinyprune/actions/runs/39550764775) (commit `c25ee1f`); also a job in run 39555906929 |
| Tagged `main` commit (`4975449`, `v0.2.0`) | CI passed, including native macOS acceptance, all Rust platforms and the Windows UI smoke | [run 39594441064](https://github.com/navig-me/tinyprune/actions/runs/39594441064) |
| Preparation PR #17 (`2a49601`) | all 17 checks passed, including Windows UI and managed-update end-to-end | [CI run 39580285014](https://github.com/navig-me/tinyprune/actions/runs/39580285014), [artifact/install/update run 39580285020](https://github.com/navig-me/tinyprune/actions/runs/39580285020) |
| 100k-entry benchmark on tagged `main` commit | benchmark tests completed on Linux, Windows and macOS; figures below are single hosted-runner measurements, not latency guarantees | [run 39594441064](https://github.com/navig-me/tinyprune/actions/runs/39594441064), jobs 119203145741, 119203145505 and 119203145747 |
| macOS 0.2.0 packaging and downloaded direct/Homebrew DMG checksums | passed; automatic cask publication historically skipped for missing token; manual tap PR #1 now merged and published cask version/checksum validated, not freshly installed | [release run 39598318323](https://github.com/navig-me/tinyprune/actions/runs/39598318323), [tap PR #1](https://github.com/navig-me/homebrew-tap/pull/1) (`76d4a8c758ceede09901c820fafa74bb70a1604e`); published `.sha256` sidecars |
| Production-key Rust feed signing, Sparkle and Rust verification, tampered-feed rejection | passed with the existing production key | [signing run 39598352481](https://github.com/navig-me/tinyprune/actions/runs/39598352481), merged [PR #20](https://github.com/navig-me/tinyprune/pull/20) (`0fea75e`) |
| Rust feed deployment and live public downloads | deployment passed; feed signature and both archive hashes verified locally | [deployment 39704695956](https://github.com/navig-me/tinyprune/actions/runs/39704695956); `https://tinyprune.com/updates/rust/rust-update-feed.json` and `.sig` |
| Protected Rust public-feed verification | passed; live feed signature and both actual release archive hashes verified | [`verify_public` run 39704822483](https://github.com/navig-me/tinyprune/actions/runs/39704822483) |
| macOS signed feed publication and deployment | passed; build 23 first, retained build 22; existing public key authenticates XML, notes and DMG | [PR #22](https://github.com/navig-me/tinyprune/pull/22) (`a2b8c98af936f0f92dcef2f0f0930e12a76101de`), [Pages deployment 39706117648](https://github.com/navig-me/tinyprune/actions/runs/39706117648); independent CryptoKit signature verification |
| Protected macOS public-feed verification | passed, actual checks executed without skips; live XML, signed notes and enclosure hash/signature verified against released app key | [`verify_public` run 39706225245](https://github.com/navig-me/tinyprune/actions/runs/39706225245) |
| Published Linux managed client against live production feed | passed in fresh Ubuntu 24.04 linux/amd64 Docker, non-root UID 1000, isolated HOME: the same SHA-verified public archive installed via its own `install-managed.sh --no-systemd`; installed `tinyprune update check --json` returned `installedBuild: 29`, `installedVersion: "0.2.0"`, `schemaVersion: 1`, `status: "upToDate"` | Local production-client smoke observed on 2026-10-22; no systemd start or actual update installation in this smoke |

| 100k files / 100 directories | Linux x86_64 | Windows x86_64 | macOS Rust adapter |
| --- | --- | --- | --- |
| Initial index | 4.54 s | 46.45 s | 9.56 s |
| All decision rows visible | 15.83 s | 87.02 s | 27.05 s |
| New-file event to deadline | 63 ms, inotify | 161 ms, native watcher | 1184 ms, periodic fallback |
| Overview / Upcoming (100 items) | 25.5 / 5.5 ms | 57.7 / 14.5 ms | 23.3 / 6.3 ms |

macOS numbers exercise the Rust test runtime, not the shipping Swift app. CI benchmark steps are non-gating; their logs were inspected for completed benchmark results before recording these figures.

**Evidence and remaining limits.** Native Linux/Windows watchers, filesystem/Trash adapters, stores, IPC, daemon/CLI and developer installations have CI/container coverage. Tauri webviews ran against the real agent in Linux Docker and Windows CI; managed update tests used throwaway keys. The published Linux managed client also accepted the live production feed in the isolated non-root Docker smoke above, reporting build 29/version 0.2.0 as up to date; that smoke did not start systemd or install an update. The [detailed matrix](https://github.com/navig-me/tinyprune/blob/main/rust/README.md#status-matrix) identifies tested environments and limits. These checks do not establish screen-reader acceptance, logon/reboot-trigger behavior, non-administrator behavior on Windows or other Windows editions; native updater, Shell and path-race limitations remain. The existing production key is embedded in build 29 and authenticates the live Rust feed, with Sparkle-tool/Rust-verifier interoperability and tamper rejection proved by the signing run. Both signed public feeds passed protected verification, but no live OS update installation end-to-end with production builds was executed. Feed authenticity and an up-to-date production-client check are not update-installation acceptance; macOS Sparkle installation remains end-to-end unverified (ADR 0009).

## Per-release template

Copy this block to the top of the version sections, fill every field in the version-bump PR, and keep it up to date as the release moves from prepared to published (or withdrawn). Leave no field blank; write `unknown` or `n/a` with a reason.

```markdown
## X.Y.Z

**Status:** prepared, not published | published | published prerelease | withdrawn (date, reason, replacement) | yanked (date, reason, replacement) | never released
**Date:** YYYY-MM-DD (tag date) / published YYYY-MM-DD
**Tag and commit:** vX.Y.Z at <sha>
**Why this version number:** ...
**Artifacts and signing:** file names; ad-hoc | Developer ID + notarized | unsigned archive; GitHub prerelease or release; link
**SHA-256:** per artifact (from the `.sha256` sidecars / `SHA256SUMS`)
**Build numbers:** Sparkle `CFBundleVersion`; Rust `TINYPRUNE_BUILD`; present in which feed (appcast / Rust feed)
**Highlights:** one paragraph plus a link to the CHANGELOG section
**Verification:** each claim with a workflow run link or "not verified"
**Workflow runs:** release.yml, publish-update-feed.yml, rust-artifacts.yml, rust-update-feed.yml run IDs and approvals
**Known issues / not verified:** ...
**Rollback or withdrawal:** n/a, or what was done and the higher version that supersedes it
```

## Published releases

Newest first. "Build" is the Sparkle `CFBundleVersion` (`github.run_number` of the `release.yml` run). Checksums are the contents of the published `.sha256` sidecars.

| Version | Date | Kind | Artifacts and signing | Build (Sparkle `CFBundleVersion`) | In appcast | CHANGELOG | Highlights |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0.2.0 | 2026-10-22 (published 2026-10-22T01:16:33Z; initially prepared 2026-10-21) | GitHub prerelease | `TinyPrune-0.2.0.dmg` (direct), `TinyPrune-0.2.0-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.2.0.json`; ad-hoc signed, not notarized (`signing: unsigned`) | 23 | yes, build 23 first; PR #22 merged, deployment and protected public verification passed; build 22 retained | [0.2.0](CHANGELOG.md#020---2026-10-22) | macOS code unchanged apart from version; separate unsigned Linux/Windows Rust developer-preview archives at build 29; both signed feeds live and verified; see [entry](#020). |
| 0.1.13 | 2026-10-13 (published 2026-10-13) | GitHub prerelease | `TinyPrune-0.1.13.dmg` (direct), `TinyPrune-0.1.13-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.1.13.json`; ad-hoc signed, not notarized (`signing: unsigned`) | 22 | yes, build 22 | [0.1.13](CHANGELOG.md#0113---2026-10-13) | First-observed deadlines survive parent renames and restarts, complete Active/Preview counts, bounded project indexing, SQLite schema 10 and XPC protocol 3. |
| 0.1.12 | 2026-10-09 (published 2026-10-09) | GitHub prerelease | `TinyPrune-0.1.12.dmg` (direct), `TinyPrune-0.1.12-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.1.12.json`; ad-hoc signed, not notarized (`signing: unsigned`) | 21 | **no** | [0.1.12](CHANGELOG.md#0112---2026-10-09) | Whole-row New Rule disclosure toggles. Not in the update feed: its feed PR #12 was closed unmerged, so Sparkle users move from 0.1.11 straight to 0.1.13. The GitHub prerelease itself was not withdrawn. |
| 0.1.11 | 2026-10-09 (published 2026-10-09) | GitHub prerelease | `TinyPrune-0.1.11.dmg` (direct), `TinyPrune-0.1.11-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.1.11.json`; ad-hoc signed, not notarized (`signing: unsigned`) | 20 | yes, build 20 | [0.1.11](CHANGELOG.md#0111---2026-10-09) | Stronger agent recovery after an upgrade (`launchctl kickstart -k`, re-register, restart) and a menu-bar Restart button. |
| 0.1.10 | 2026-10-09 (published 2026-10-09) | GitHub prerelease | `TinyPrune-0.1.10.dmg` (direct), `TinyPrune-0.1.10-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.1.10.json`; ad-hoc signed, not notarized (`signing: unsigned`) | 19 | yes, build 19 | [0.1.10](CHANGELOG.md#0110---2026-10-09) | Faster agent re-registration after an upgrade, no header/icon flicker, simpler New Rule, AI agent clutter templates. |
| 0.1.9 | 2026-10-09 (published 2026-10-09) | GitHub prerelease | `TinyPrune-0.1.9.dmg` (direct), `TinyPrune-0.1.9-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.1.9.json`; ad-hoc signed, not notarized (`signing: unsigned`) | 18 | yes, build 18 | [0.1.9](CHANGELOG.md#019---2026-10-09) | Menu-bar popover redesign, reclaim ledger on Overview, silent refreshes while indexing. |
| 0.1.8 | 2026-10-09 (published 2026-10-09) | GitHub prerelease | `TinyPrune-0.1.8.dmg` (direct), `TinyPrune-0.1.8-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.1.8.json`; ad-hoc signed, not notarized (`signing: unsigned`) | 17 | yes, build 17 | [0.1.8](CHANGELOG.md#018---2026-10-09) | Re-registers the background agent when the installed build differs from the last registered one. |
| 0.1.7 | 2026-10-09 (published 2026-10-09) | GitHub prerelease | `TinyPrune-0.1.7.dmg` (direct), `TinyPrune-0.1.7-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.1.7.json`; ad-hoc signed, not notarized (`signing: unsigned`) | 16 | yes, build 16 | [0.1.7](CHANGELOG.md#017---2026-10-09) | Automatic recovery from "Agent unavailable" after a Homebrew upgrade, plus a Restart background agent button. |
| 0.1.6 | 2026-10-09 (published 2026-10-09) | GitHub prerelease | `TinyPrune-0.1.6.dmg` (direct), `TinyPrune-0.1.6-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.1.6.json`; ad-hoc signed, not notarized (`signing: unsigned`) | 15 | yes, build 15 | [0.1.6](CHANGELOG.md#016---2026-10-09) | Install-background-agent button in the first-run state, rules-list layout, redesigned menu-bar popover. |
| 0.1.5 | 2026-10-09 (published 2026-10-09) | GitHub prerelease | `TinyPrune-0.1.5.dmg` (direct), `TinyPrune-0.1.5-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.1.5.json`; ad-hoc signed, not notarized (`signing: unsigned`) | 13 | yes, build 13 | [0.1.5](CHANGELOG.md#015---2026-10-09) | Larger menu-bar mark, clearer "agent not found" message, first-run documentation. |
| 0.1.4 | 2026-10-09 (published 2026-10-09) | GitHub prerelease | `TinyPrune-0.1.4.dmg` (direct), `TinyPrune-0.1.4-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.1.4.json`; ad-hoc signed, not notarized (`signing: unsigned`) | 12 | yes, build 12 | [0.1.4](CHANGELOG.md#014---2026-10-09) | Native app design upgrade (sidebar, Upcoming rows with deadline rings, Why inspector, Preview/Active control); rebuilt tinyprune.com and docs. |
| 0.1.3 | 2026-10-08 (published 2026-10-08) | GitHub prerelease | `TinyPrune-0.1.3.dmg` (direct), `TinyPrune-0.1.3-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.1.3.json`; ad-hoc signed, not notarized (`signing: unsigned`) | 11 | yes, build 11 | [0.1.3](CHANGELOG.md#013---2026-10-08) | Menu-bar icon drawing fix; Sparkle dialog note wrapping and install instructions above the release details. |
| 0.1.2 | 2026-10-08 (published 2026-10-08) | GitHub prerelease | `TinyPrune-0.1.2.dmg` (direct), `TinyPrune-0.1.2-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.1.2.json`; ad-hoc signed, not notarized (`signing: unsigned`) | 10 | yes, build 10 | [0.1.2](CHANGELOG.md#012---2026-10-08) | Sparkle EdDSA-authenticated updates for key-enabled direct builds, including ad-hoc ones (ADR 0009); `github.run_number` as build number; new-version notice for Homebrew/no-key copies. |
| 0.1.1 | 2026-10-08 (published 2026-10-08) | GitHub prerelease | `TinyPrune-0.1.1.dmg` (direct), `TinyPrune-0.1.1-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.1.1.json`; ad-hoc signed, not notarized (`signing: unsigned`) | not recorded in release metadata; `release.yml` run #9 [INFERENCE] | no (predates in-app updates) | [0.1.1](CHANGELOG.md#011---2026-10-08) | Safety hardening before Trash (re-resolve and re-read policy immediately before the move), `deferred` outcome, case-insensitive dangerous-root guard, XPC protocol 2 (policy revision compare-and-swap), CLI exit codes, documentation claims corrected. |
| 0.1.0 | 2026-10-06 (published 2026-10-06) | GitHub prerelease | `TinyPrune-0.1.0.dmg` (direct), `TinyPrune-0.1.0-homebrew.dmg`, `.sha256` sidecars, `TinyPrune-0.1.0.json`; ad-hoc signed, not notarized (`signing: unsigned`) | not recorded in release metadata; `release.yml` run #8 [INFERENCE] | no (predates in-app updates) | none | First public ad-hoc macOS preview. No CHANGELOG entry was written for it. |
| 0.0.1 | 2026-10-02 | tag only | none | n/a | no | none | Dry-run marker tag (`Dry-run marker 2 [skip ci]`) used to exercise the release pipeline. No GitHub Release, no artifacts, no CHANGELOG entry. Not a product release. |

### Checksums (SHA-256)

| Version | `TinyPrune-X.dmg` (direct) SHA-256 | `TinyPrune-X-homebrew.dmg` SHA-256 |
| --- | --- | --- |
| 0.2.0 | `468a81d7e79b045b19eaaed5a04c49f23a2de6bce1ca303183ee24dafbbd3edb` | `dba6deef54f6177b2e93add2b0e5ca829891f0227db3c48ce05bee76d21fa855` |
| 0.1.13 | `c14204c8a7abf61262ec18852c846bf58d4cbbaf33f3790467e0a50b2966fee0` | `4af74ce20d6758332c17f5347ff2836e96b9816f25a263c0dfb7eb14d9edf8a4` |
| 0.1.12 | `ffdb837f60af405feec03e08de86e0a896c586f039bc9683d5c9594526d9a99b` | `dee6e71b70845fbb5b792be5dace6ca5cddb69c9a15ae9fd1676b2c427196dd6` |
| 0.1.11 | `b2715ee3a723931210d78109b8faa74033ec727c6db06348c6e6d5d2381377b3` | `ec373274b93aa06ca450c61223614d56ea4bb28a1f9734ec488e0df30627e9e2` |
| 0.1.10 | `108ba25568da0192170e8c4987559c13e5702d3a16e71b7d92742981331219d3` | `7bf84ae11d70d72fcbe219183d640678c824a6aeb23d42292916d9e7db6046bc` |
| 0.1.9 | `b46a5ae3da9297348b8ec18288ea55fd0e7fcc1f9e9f9de71052d0162b135097` | `20ba0cbce0b0e4c53ffcf87f76bd6a42fb69dd6397bf52343ae1ca2092a75363` |
| 0.1.8 | `69669a566967e26112caf4ff0f4b1406aa55707215a00a37c3c8ab8a6c75f714` | `8cbf022e10552a1a0ef42260c8526e70f46f13abad43a649c1a7b7322b387a24` |
| 0.1.7 | `bab09366fb7db8fdcef649e8b58b722f8ca396bac417f7177d0949b369c45290` | `c3259f61957fa4e08ee52c04270563d670a0f0ba37dcc1aa87738bf4977ce5b9` |
| 0.1.6 | `c6ec717031715801c182037d290fbe62a761cc360bac52833d8864cb3d05abe5` | `8a436730d8e12d3c8e20f0414eab57c371036163c46733530f923398f50550f1` |
| 0.1.5 | `bbece8aa5033811e76b8bc0a378ff89c6a71fab5789e9de93eb097fa706ab99c` | `dc6cdb18b8344fa4e190ef9ce4666e208bb2bb9f8d5a47e80ac4e5f2ccf7f030` |
| 0.1.4 | `2c5180e390bb79ca06f015ad861a821a818f07379dbbf1e79d3fe8b1171de5d7` | `fc738f6a27b6f4c21dc355e47d2360c2b7fcb16363488a790f6db124da9bfbb4` |
| 0.1.3 | `0351f85e4396fb9973108b9e26b0c087a69d1f159906bffd38ff31cee7987e09` | `1935c7c81ff562d95152a45fdf1e035a3cbd16b892a73d6b2c0f95f04a16e7e5` |
| 0.1.2 | `8a0a4d994ced43e37dc12eac3b27e66572ebdcc93e24b229ad9cf0089c8905fa` | `111edbf4b11505e596a7d62bc2ad5fa3c6d05c9b8e95d043d797792448a89edf` |
| 0.1.1 | `d727bd60331e27078bc506ff04b411fef1d4d8d581199e4b12881a1c1d028662` | `ead5c3a32516d3fcb8a70fd85e1f1f390bcb0f95b14a2282f997460ec6920c5b` |
| 0.1.0 | `ec244c81ec8279fce4dc691a449a68a6c68c495a147a680f89a91ad005dc7976` | `00bc4206e4c2e039d49548deedb718d62674e423eaa576f0a34a2d37f1fa29a4` |

Verify a download with `shasum -a 256 -c TinyPrune-X.Y.Z.dmg.sha256` against the sidecar attached to the same release.

### Notes on the history

- **Build numbers are not contiguous.** `github.run_number` increments on every run of `release.yml`. Run #14 (a cancelled run for `v0.1.6`) consumed build 14, so 0.1.5 is build 13 and 0.1.6 is build 15. Only strict increase matters.
- **Feed publication for 0.1.2 to 0.1.4.** The `release.yml` runs for `v0.1.2`, `v0.1.3` and `v0.1.4` (runs 37741805899, 37743626408, 37877412643) show the `update-feed / publish` job as failed while the packaging/release job and the Homebrew cask job succeeded. Their entries are present in `website/updates/appcast.xml` today; how each was published afterwards was not investigated here. The assets and prerelease flags in the table are as published.
- **Release notes for ad-hoc prereleases** state that Gatekeeper cannot verify the developer and give the Open Anyway procedure; in-app update wording changed with 0.1.2 (key-enabled direct builds update through Sparkle; Homebrew and no-key copies use the notifier).
- **v0.0.1** is a dry-run marker (`Dry-run marker 2 [skip ci]`); `gh release view v0.0.1` reports no release.

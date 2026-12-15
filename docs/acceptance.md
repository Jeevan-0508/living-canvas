# KOI release acceptance checklist

## Evidence boundary

The `Living Canvas` repository contains no committed source, product brief, or blocker list. The checklist below is therefore a release-gate translation of the request, not evidence that any item has passed. Replace the assumptions with the approved blocker-resolution request before sign-off.

## First KOI release — mandatory

- [ ] **KOI-01 — Release identity:** From a clean session, the canonical entry point loads without an error, identifies KOI, and shows the approved release identifier.
- [ ] **KOI-02 — Blocker closure:** Every release-blocking item in the approved request has an ID, owner, disposition, verification evidence, and explicit closure/acceptance; no release blocker remains open.
- [ ] **KOI-03 — Requested happy path:** The primary user journey named in the request completes end to end using the approved test fixture, and its expected result is observable.
- [ ] **KOI-04 — Failure handling:** Invalid, missing, or unavailable inputs covered by the request produce an actionable user-facing outcome and do not leave partial or misleading results.
- [ ] **KOI-05 — Release hygiene:** A clean production-like run contains no placeholder copy, broken in-scope links, unhandled error surface, secret, or unintended personal data.
- [ ] **KOI-06 — Usability baseline:** The in-scope journey is operable by keyboard, has a visible focus state, exposes an accessible name for each control, and remains usable at the approved narrow and wide viewport sizes.
- [ ] **KOI-07 — Reproducible evidence:** The release identifier, test environment, test data, commands or steps, and observed results are recorded so another reviewer can repeat the gate.

## Future gallery — required when the gallery is released

- [ ] **GAL-01 — Discoverability:** The gallery has a stable, documented entry point and includes the first KOI release as an item.
- [ ] **GAL-02 — Item contract:** Each item has the approved title, release/version identifier, short description, status, date, and stable destination link; incomplete metadata is rejected or visibly marked as unavailable.
- [ ] **GAL-03 — Non-regression:** Adding or updating an item does not change existing item identifiers or destinations and does not remove a previously published item without an approved disposition.
- [ ] **GAL-04 — Empty and unavailable states:** A gallery with no eligible items and an item whose destination is unavailable each show a clear, non-broken state.
- [ ] **GAL-05 — Gallery usability:** Gallery navigation and item actions meet the same keyboard, focus, accessible-name, and approved viewport checks as the KOI release.
- [ ] **GAL-06 — Repeatable publication:** A reviewer can add a valid gallery item using the documented process and can verify the resulting item from a clean session.

## Release decision

- [ ] **GATE-01:** KOI-01 through KOI-07 are evidenced and accepted before the first KOI release is approved.
- [ ] **GATE-02:** GAL-01 through GAL-06 are evidenced before the future gallery is approved; if the gallery is deferred, its target release and owner are recorded.
- [ ] **GATE-03:** Any failed check has a linked defect or decision, an owner, and a re-test condition; “not tested” is not treated as passed.

## Traceability matrix

| ID | Outcome traced | Verification evidence |
|---|---|---|
| KOI-01 | First KOI release is identifiable and reachable | Clean-session smoke record with URL, release identifier, and result |
| KOI-02 | Blocker-resolution request is fully closed | Approved blocker register plus closure evidence for every item |
| KOI-03 | Requested primary journey works | Reproducible end-to-end test record using approved fixture |
| KOI-04 | Known failure conditions are safe and understandable | Negative-test records with observed messages and state |
| KOI-05 | Release contains no obvious hygiene or disclosure defect | Production-like inspection and link/secret/data scan results |
| KOI-06 | Release is minimally usable and accessible | Keyboard/focus/name checks and narrow/wide viewport evidence |
| KOI-07 | Release decision is independently repeatable | Versioned test notes containing environment, steps, and results |
| GAL-01–GAL-06 | Future gallery is discoverable, stable, usable, and repeatably publishable | Gallery smoke, metadata validation, non-regression, failure-state, accessibility, and publication records |

## Assumptions requiring confirmation

- “KOI” is the approved product/release name, and “gallery” is a browsable catalog of KOI releases or experiences.
- The blocker-resolution request supplies the authoritative blocker IDs, release scope, primary journey, test fixture, canonical URL, supported viewports, and approvers.
- Gallery publication may be deferred from the first KOI release; deferral is acceptable only when recorded with an owner and target release.

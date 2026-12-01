# Human-centered UX audit — December 1, 2026

## Scope and safety

Local branch: `fix/human-centered-ux`. This is a focused frontend improvement, not a release approval or contract/security audit. No push, deployment, wallet signature, transaction broadcast, or real funds were used. Deployment identities, checksum/address validation, pre-sign rechecks, exact amount conversion, and uncertain-submission locks were not weakened.

Browser validation used the existing production-build Playwright harness: `/juno-voice/` on loopback, deterministic `rpc.example` responses, fake IPFS/presign hosts, no wallet extension. The fixture deliberately represents an empty deployed protocol. Its August 2026 chain timestamp is synthetic, not a current observation. Unit/component tests additionally exercise populated, connected, settlement, and uncertain-submission states through test doubles.

## Fixed findings

| Finding | Severity / category | Human impact and change | Regression evidence |
|---|---|---|---|
| Escape in a nested transaction review also closed its parent form | High / functional UX | Someone cancelling a review to correct a field could lose the entire draft. React's cancel propagation now stops at the top dialog, including when closing is disabled. | `Modal.test.tsx`: native cancel previously called both close handlers; now only the review closes. Existing focus restoration and close-disabled tests still pass. |
| Bounty preparation had no pending feedback or duplicate-request guard | Medium / functional UX | A slow wallet prompt looked like a broken click and invited repeated connection/preparation requests. Pending preparation is announced, preparation buttons are disabled, a synchronous in-flight guard prevents re-entry, and rejection restores the action without clearing input. | `BountyActions.test.tsx`: deferred wallet connection, repeated click, rejection, retained amount, successful retry to review; no submission. |
| Missing-wallet explanation appeared after long forms | Medium / UX | A mobile visitor could finish a form before discovering that they cannot act. Bounty, project, and gauge workbenches now explain this prerequisite before the form and tell users to enable Keplr or Leap and reload. Bounty preparation is disabled without transaction access; browsing and form exploration remain available. Disabled buttons now look disabled and use a not-allowed cursor. | Browser test failed with viewport ratio 0 before the change; now checks initial mobile visibility on all three action routes, guidance, disabled state, and cursor. |
| Stale ledger said to retry but offered no refresh action once loaded | Medium / UX | After a minute, users were told to refresh before preparing a bounty but had no in-app recovery. A secondary Refresh ledger action reuses the provenance-checked query and preserves search/status state. | Unit test first failed because the button was absent. Browser clock test now advances past freshness, refreshes, and verifies a fresh observation and retained search. |
| Empty filtered results lacked a one-step reset | Low / UX | Users had to reverse both search and status filters themselves. Clear filters appears whenever either filter is active and restores the full list. | Unit test first failed because reset was absent; it now verifies both controls reset and the populated record returns. Browser test exercises the reset as well. |

These fixes preserve the existing visual system. There is no broad layout rewrite or new dependency.

## Journey-by-journey review

| Journey / action | Human question and result | Validation level |
|---|---|---|
| Landing → bounties, gauge, projects | “What can I do without committing money?” Public destinations and no-wallet browsing remain available. | Desktop/mobile browser route sweep; existing landing accessibility tests. |
| Primary navigation, logo, FAQ, deep links, unknown URL | “Where am I, and can I get back?” Active links, route titles, FAQ disclosure, home link, direct loads, and not-found behavior remain intact. | Existing browser tests plus screenshot sweep. |
| Bounty browse / filter / refresh | “Is the list empty, filtered, or unavailable?” Real-empty and filtered-empty messages remain distinct. Added reset and fresh-data recovery; RPC failure retains explicit retry. | Unit tests; browser empty state, retry, freshness, and provenance mismatch tests. |
| Create bounty | “What am I funding and when does it expire?” Essentials precede optional content/candidate metadata; exact review remains required. Wallet availability is now stated before typing. | Mobile/desktop initial and end-of-form screenshots; component tests for exact messages, amounts, expiry conversion, candidate metadata. |
| Supporting content / candidate / local digest | “Am I uploading something, and does this register a project?” Local hashing still explicitly says it does not upload. Candidate metadata remains only a proposal, not registration or endorsement. | Existing local-hash, publisher, metadata, and candidate tests. No live upload. |
| Contribute | “Did the click work, and have I signed?” New pending feedback and input-preserving rejection recovery; preparation alone does not submit. | New deferred-connection regression plus existing exact amount/review/submission tests. |
| Nominate payout | “What evidence and recipient am I committing?” Recipient, evidence, rationale, creator-only boundary, and exact review retained. | Component/flow tests, not a live browser settlement. |
| Sole-funded cancellation; sole payout confirmation/decline | “Can I undo this?” Existing consequence text and canonical actor/deadline rules retained; review cancellation no longer discards the parent form via propagated Escape. | Existing settlement tests plus shared modal regression. |
| Weighted payout vote/revision; finalization; expiry; refund claim | “Am I eligible, and is this final?” Snapshot/deadline and uncertain-outcome rules retained. No optimistic success or unsafe retry added. | Existing component and transaction/settlement suites. |
| Project browse, verified names, metadata mismatch | “Can I trust this project name?” Only digest-verified metadata supplies names; tampered names remain withheld. | Existing real-browser gateway fixtures and component tests. |
| Register project / update pending metadata | “Is this an approval or an application?” Application/bond/approval distinctions retained. Wallet prerequisite moved before detail entry. | Mobile browser selects both actions; existing publisher, address, and review tests. |
| Propose / cancel / accept payout-address change | “Who gets paid, and when can it change?” Action-specific delay and ownership explanations remain visible. | Mobile browser selects all three choices and checks guidance; existing registry action validation tests. |
| Retire / claim registration bond | “Is retirement reversible? Can I reclaim this bond?” Irreversible retirement and canonical bond eligibility explanations retained. | Mobile browser selects both actions and checks guidance; existing registry action tests. |
| Gauge history / vote / revise / remove / open / execute / expire | “Is there an epoch? Does a preference guarantee payment?” No-epoch state and retained-value explanation remain explicit. Wallet prerequisite moved before ballot entry. | Empty-state browser sweep; populated component/flow tests cover ballot removal, reviews, snapshots and deadlines. No live epoch or signing. |
| Transaction review → cancel / reject / uncertain / confirmed | “Has anything happened, and is another click safe?” Exact message/funds/fee review, persisted uncertainty evidence, and fail-closed locks remain. No claim of success is substituted for canonical confirmation. | Existing transaction and evidence persistence suites; new nested-cancel and pending-preparation regressions. |

## Browser evidence

Screenshots are generated by `public journeys and action dialogs remain usable on desktop and mobile` in `app/e2e/production.spec.ts` at 1440×900 and 375×900. The prerequisite test additionally uses 375×812. The sweep checks page and dialog horizontal overflow, page/console errors, dialog scroll reachability, and Escape dismissal. It captures all eight public/action routes and the bottom of each action dialog.

Local evidence directory: `/home/meow/.hermes/cache/scratch/juno-voice-ux/`.

- `before/`: initial screenshots, before production code changes.
- `after/`: final screenshots, copied from Playwright output.
- `browser.log`: final browser/build/artifact-policy output.
- `final-checks.log`: final lint/typecheck/unit/script output.
- `checks.log`: superseded failed parallel lint attempt; retained for transparency.

Representative final captures: `after/1440-bounties.png`, `after/375-bounties-create.png`, `after/375-bounties-create-end.png`, `after/375-projects-manage.png`, `after/375-gauge-vote.png`. Full-page screenshots of the original modals include the underlying page below the viewport; final modal captures use viewport screenshots to avoid that misleading representation.

## Verification and environment issues

- Original unit baseline: 461 passing after using `NODE_OPTIONS=--no-experimental-webstorage`; 15 Node script tests passed.
- On this host's Node 26.14.0, the unqualified original `npm test` had six pre-existing storage-spy failures. Disabling Node's experimental native web storage lets jsdom's Storage prototype and sessionStorage align; no production storage behavior or tests were weakened.
- Original browser baseline: 17 passing after `npx playwright install chromium`. Initial attempts were blocked by the missing browser binary, not app failures.
- Final: lint and TypeScript checks passed; 465 Vitest tests and 15 Node script tests passed; 20 Chromium browser tests passed.
- The browser command rebuilt the production artifact with test deployment identities and the exact local HEAD identity. `npm run check:production` passed (28 files). This is a local test artifact, not a release.
- Existing warnings remain: the gauge axe/jsdom canvas warning and Vite's large-chunk advisory.
- Running ESLint concurrently with Playwright caused a transient directory-traversal error when Playwright recreated `test-results`. Rerunning lint/typecheck/tests after the browser run passed. Run these checks sequentially here.
- `npm ci` reported 18 dependency advisories (8 moderate, 7 high, 3 critical). A separate production-only audit reported two high-severity entries: `react-router` and `ws`. Dependency updates are outside this UX patch; the full release verification gate is therefore **not** claimed green.

## Remaining priorities and untested boundaries

1. Preserve or explicitly confirm discarding drafts when closing the top-level form, clicking its backdrop, navigating back, or reloading. This patch fixes accidental nested Escape loss, not general draft persistence.
2. Handle a bounty draft that outlives the 60-second ledger freshness window without making users close it and lose their work. Refresh now exists on the ledger, but in-modal draft-preserving refresh needs its own state design and tests.
3. Present human-readable review summaries above raw JSON, and show human time units alongside seconds/nanoseconds. Keep exact amounts, addresses, messages and canonical timestamps inspectable.
4. Validate real Keplr/Leap extension installation, delayed injection, account switching, rejection, and mobile-wallet behavior in an approved unfunded environment. Automated mocks do not establish extension interoperability.
5. Add populated real-browser settlement and epoch fixtures, real assistive-technology testing, and Firefox/WebKit coverage. Automated accessibility checks and Chromium screenshots are not a complete accessibility audit.
6. Triage and upgrade vulnerable dependencies in a separate tested change before release. No audit finding was suppressed.

No funded behavior, mainnet admission, on-chain curation, governance operation, or live transaction outcome was tested. Existing unreleased/unfunded restrictions still apply.

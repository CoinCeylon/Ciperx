# Recorded validation

Verified on 12 December 2026 using Node.js 24, Windows with Ubuntu WSL, and an isolated Docker Midnight devnet. Re-run the commands in README to verify independently.

| Check | Result / scope |
|---|---|
| Compact compilation | Compiler 0.37.0 generated the contract, verification keys, proving keys and integrity manifest |
| Compiler installer | Downloaded archive matched the pinned SHA-256 checksum and extracted successfully |
| Generated-contract tests | 7 tests passed, including role enforcement, duplicate claims/redemptions, altered vouchers, mismatched membership paths, capacity, campaign binding, and audit-field privacy |
| Production bundle | TypeScript and Vite build passed |
| Browser regression | 3 Chromium tests passed against the production bundle: claim/redeem/report/reload, issuer workflow and invalid applicant, and mobile navigation/layout |
| Real Midnight integration | 6 checks passed; contract deployed, three credentials registered, round opened, claim and redemption proved and confirmed |
| Real browser + Midnight | Browser switched to the local node, claimed a voucher, redeemed it through the merchant view, and displayed confirmed audit state |
| Cardano adapter | Production browser import passed without page errors; a synthetic mainnet wallet was rejected before building/signing |
| Public audit integrity | Recorded devnet evidence passed event-chain and aggregate-count verification |

[Recorded local-chain transaction evidence](evidence/midnight-local.json) includes the actual contract address and transaction IDs. These identifiers belong to an isolated local network, not a publicly indexed testnet. The browser-operated second round has a different address and is shown in [the live screenshot](screenshots/midnight-live.png).

Cardano public-testnet signing/submission was not performed in the automated verification. It requires a Preprod-funded browser wallet and human signature approval. The implemented adapter returns the submitted transaction hash and links to the explorer; submission is not labelled confirmation.

The dependency audit after patching the old SDK HTTP transport reported **zero high or critical advisories**, with 14 moderate and 6 low transitive advisories remaining. Two targeted overrides update the unused legacy RPC transport's HTTP dependency and multipart parser. A production deployment still needs dependency review and independent security assessment.

Build warnings relate to generated source-map paths, third-party annotation comments, the browser VM compatibility shim, and the large optional Cardano SDK chunk. The Cardano bundle is loaded on demand. The principal application bundle and Compact WASM load independently of it.

No performance savings, customer commitments, independent audit certification, or real-world meal delivery are claimed by these technical checks. The demo video remains deferred.

## Final-guidelines audit — 13 December 2026

The organiser's final email was checked against the repository. The README now directly contains the overview, key features, target audience, technical stack and chain integration, viability/sustainability, complete setup paths, configuration and test commands, and an explicit demo-video status section. Team branding and the roster use the confirmed spelling **CipherX**; the assigned repository remains `CoinCeylon/Ciperx`.

A fresh export of the staged source was made under ignored `.tools/submission-check-20261213/`. Before installation it contained no `node_modules`, `.env`, `.private`, downloaded compiler, or `dist` output. From that copy:

- `npm ci` passed using the repository lockfile.
- `npm run check` passed all 7 unit tests, TypeScript, and the production build.
- `npm run test:ui` passed all 3 browser workflows against that fresh production build on port 4183, with server reuse disabled. It did not test the older app running on port 4173.
- The optional `.env` loader was separately checked: file settings load, while existing shell variables take precedence.
- The Windows Docker helper detected the existing Ubuntu engine and reported all three local services healthy. It now also prefers a ready native Docker CLI, supporting Docker Desktop's Linux-container path.

Updated screenshots were produced by the fresh-copy browser tests. The full Midnight integration is also checked by the GitHub Actions workflow from a clean Linux runner; the contract and protocol are unchanged by this documentation/setup audit.

**Remaining submission gap: no demo video or accessible video link has been committed.** Screenshots and transaction JSON are evidence, not a replacement for that requirement. The maintainer's push access is confirmed; other members' invite acceptance remains unverified without their GitHub usernames.

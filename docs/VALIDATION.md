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

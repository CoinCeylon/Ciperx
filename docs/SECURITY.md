# Security and privacy boundary

This is a competition prototype using synthetic identities and test networks. It has adversarial tests, but no independent security audit or production deployment approval.

## What the contract enforces

- Only the issuer authorisation secret can register credentials, open, or close a round.
- Registration freezes when a nonempty round opens.
- A claim binds a private credential secret to a private path whose root is the frozen public eligibility root.
- A campaign-bound nullifier prevents repeat use of one credential in that deployment.
- Capacity and phase checks run inside the contract.
- Merchant authorisation, the voucher preimage, and an unspent reference are required for redemption.
- A voucher remains redeemable after claims close.

## What it does not enforce

- One credential per human. A dishonest or mistaken issuer can approve a person twice.
- Truth of submitted documents, real-world need, income levels, or legal entitlement.
- Physical delivery of a meal. The merchant can redeem a shared voucher without serving food.
- Revocation, recovery, transfer restrictions, hardware-backed storage, or key rotation.
- Anonymity against traffic analysis, a very small eligibility group, wallet-payer correlation, or a compromised endpoint.
- Automatic Cardano reimbursement, atomic bridging, or verification of Midnight proofs on Cardano.

## Demonstration isolation

The browser sandbox stores generated synthetic issuer, merchant, student, and voucher secrets together in localStorage so a reviewer can switch roles and replay the scenario. Anyone controlling that browser can inspect them. Never use real documents or personal credentials in this mode.

The proof-generating local service similarly holds all demonstration roles on the reviewer's machine. It listens on loopback, rejects unexpected Host/Origin headers, limits payload size, serialises mutations, and never serialises SDK error causes into responses. Its voucher endpoint is deliberately available to the local role-switching UI. This is not production authentication or client separation.

Private application fixtures are written only under ignored `.private/`. The local genesis account is a public fixture for the isolated dev chain, not a personal wallet. Mainnet is disabled in the Cardano adapter, and the Midnight runner is fixed to loopback endpoints with network ID `undeployed`.

The proving keys are public circuit assets rather than user secrets. They are omitted from Git because they are large and regenerated with the pinned compiler. The generated manifest verifies their expected hashes.

## Privacy-sensitive data

| Data | Intended production location | Prototype handling |
|---|---|---|
| Eligibility documents | Issuer's controlled off-chain system | Never requested or uploaded |
| Credential secret | Student device | Synthetic sandbox/local-service fixture |
| Membership path | Student prover | Private witness; not in public audit |
| Voucher secret | Student, then authorised merchant | Private bearer JSON; never part of audit export |
| Commitment/nullifier/counts | Public ledger | Visible in public audit |
| Transaction payer and timing | Network-visible | Can correlate activity; no absolute anonymity claim |

## Deployment safeguards before real use

Use separate actor clients, authenticated issuer/merchant access, a verified issuer registry, encrypted device-local credentials, recovery and revocation design, protected proof infrastructure, clear retention policy, audit logging that excludes private witnesses, programme disputes and complaints handling, and an independent assessment of the contract and infrastructure.

Dependencies are pinned by lockfile and containers by digest. Some blockchain SDK dependency trees can retain upstream advisories; inspect `npm audit` before deployment and assess their actual runtime paths. This prototype must not receive real funds or sensitive student records.

Report a suspected issue privately to the repository maintainers without posting personal data, witness inputs, or bearer vouchers in a public issue.

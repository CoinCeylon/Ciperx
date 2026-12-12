# AidPass architecture

## Actors and trust

The issuer is a university welfare office. It verifies identity and eligibility outside the blockchain and registers one commitment for each approved person. The student generates a random credential secret and shares only its commitment with the issuer in the intended deployment. A designated merchant redeems vouchers. A sponsor or auditor reads aggregate evidence.

This prototype's local sandbox and local role service intentionally place fictional roles on one machine. They demonstrate protocol behaviour; they do not establish production client isolation or protect real users from the local operator.

```mermaid
flowchart LR
  I[Welfare office] -->|authorised registration of commitment| M[Midnight AidPass contract]
  S[Student private credential] -->|private inputs| P[Local proof server]
  P -->|membership proof + nullifier + voucher commitment| M
  S -->|private bearer voucher| C[Campus canteen]
  C -->|authorised redemption proof| M
  M -->|public state and confirmed transactions| A[Audit view]
  A -->|aggregate digest, wallet-approved transaction| K[Cardano Preprod receipt]
```

## One deployment per round

The constructor fixes a campaign identifier, issuer commitment, merchant commitment, and maximum number of claims. A depth-8 Merkle tree holds up to 256 eligibility commitments. Capacity must be 1 through 256.

State transitions:

```mermaid
stateDiagram-v2
  [*] --> Registration
  Registration --> Registration: issuer registers credential
  Registration --> Open: issuer opens nonempty round
  Open --> Open: eligible credential claims once
  Open --> Closed: issuer closes round
  Open --> Open: authorised merchant redeems voucher once
  Closed --> Closed: existing voucher redeemed once
```

An open round cannot add credentials. This freezes the eligible population and avoids stale membership paths. Corrections after opening require a new round. The prototype does not implement revocation or credential recovery.

## Commitments and claims

`H` is Compact's persistent hash over the declared typed vector. Domain strings are padded to 32 bytes.

| Value | Definition | Visibility |
|---|---|---|
| Role commitment | `H("aidpass:role:v1", roleSecret)` | Public commitment; secret private |
| Credential commitment | `H("aidpass:credential:v1", studentSecret)` | Registered commitment public; secret private |
| Claim nullifier | `H("aidpass:claim:v1", campaignId, studentSecret)` | Public; stable only within the campaign |
| Voucher commitment | `H("aidpass:voucher:v1", campaignId, voucherSecret)` | Public; preimage private |
| Membership path | Branch from credential leaf to frozen root | Private witness |

The claim circuit checks the phase and capacity, recomputes the credential from the private secret, asserts `path.leaf == credential`, derives the path root, and checks that root against the public eligibility tree. Only the root is disclosed. It then checks that the nullifier is absent, inserts a voucher commitment at that nullifier, and increments the claim count.

The explicit path-leaf assertion matters: checking a valid tree path alone would allow a malicious witness to supply another person's leaf independently of the claimant's secret. A targeted adversarial test exercises this case.

The contract proves membership in an issuer-approved list. It does not prove an income threshold, document authenticity, unique human identity, or real-world need.

## Redemption

A private voucher payload contains schema version, campaign identifier, nullifier, and voucher secret. The student shares it with the designated merchant. The merchant proves knowledge of the merchant authorisation secret and the voucher preimage. The contract verifies that the voucher exists and is unspent, then marks it spent and increments the redeemed count.

The voucher is a bearer instrument. A merchant that receives it can redeem it. A compromised merchant can falsely report a meal served, so real operation needs receipts, merchant agreements, complaints, and reconciliation.

## Execution modes

| Mode | Circuit checks | ZK proof | Blockchain confirmation | Private-state location |
|---|---|---|---|---|
| Local sandbox | Generated Compact runtime | No | No | Browser localStorage with synthetic role fixtures |
| Midnight local devnet | Compiled Compact contract | Yes, local proof server | Yes, local node + indexer | Local Node process; synthetic role fixtures also saved under ignored `.private/` |
| Cardano receipt | Audit serialization | Does not verify Midnight | Preprod wallet submission; explorer confirms | Wallet owns keys; app handles aggregate metadata |

The devnet client's displayed counts, vouchers, phase, and eligibility root are re-read from the Midnight indexer. Its labelled activity history contains only application-observed confirmed calls; it is not an independent full-chain event indexer. External calls can change actual counts without appearing in that local history.

## Receipt semantics

The audit metadata covers the campaign, mode, root, aggregate counts, event head, and local contract address through a SHA-256 digest. Cardano permanently records the submitting wallet's report. The receipt does not make the submitting application honest, verify the Midnight proof, reimburse a merchant, or synchronise the two chains atomically.

Sandbox reports are explicitly marked `sandbox`. An independent deployment should compare reports against the Midnight indexer and an accepted issuer/contract registry.

## Code map

| Path | Responsibility |
|---|---|
| `contracts/aidpass.compact` | Authorisation, membership, nullifiers, voucher state, programme limits |
| `contracts/witnesses.ts` | Supply private secrets and membership path |
| `contracts/managed/aidpass/` | Generated JavaScript, declarations, compiler manifest |
| `src/lib/sandbox.ts` | Run generated circuits locally, preserve synthetic session |
| `server/midnight.ts` | Deploy, prove, submit, finalise, and query local chain |
| `src/lib/cardano.ts` | Wallet-controlled Preprod receipt transaction |
| `src/App.tsx` | Student, issuer, merchant, and audit workflows |
| `tests/` | Adversarial contract and browser tests |

Future pilot work includes independent actor clients, device-local encrypted credentials, authenticated issuer and merchant access, public testnet wallet integration for Midnight, key rotation, recovery, issuer deduplication, accessibility/localisation review, and independent security assessment.

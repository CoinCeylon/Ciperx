# Understanding and presenting AidPass

## The idea in one sentence

AidPass lets an approved student claim a sponsored meal without putting their name or eligibility documents in the public claim record, while giving the programme a record of claims and redemptions.

The important distinction is between **proving entitlement** and **publishing identity**. The canteen needs a valid voucher. The sponsor needs programme totals. Neither needs a copy of the student's financial documents.

## Follow one student through the programme

Imagine Nethmi applies for campus meal assistance. She is a fictional profile in this prototype.

1. **Approval:** The university welfare office checks her eligibility outside AidPass. The application does not inspect uploaded documents, calculate an income threshold, or decide who deserves assistance. The office is the trusted issuer.
2. **Credential:** The demonstration creates a random secret for Nethmi. A hash-based commitment to it is registered in the approved list. The commitment is derived from a random secret, not from her name or student ID.
3. **Claim:** Nethmi proves that she knows a secret belonging to an approved commitment. The proof also produces a round-specific reference that lets the contract detect a second claim. The claim does not identify which approved commitment she used.
4. **Voucher:** A successful claim creates a commitment to a separate voucher secret. The student receives a private voucher payload to share with the authorised canteen.
5. **Redemption:** The canteen proves its authorisation and knowledge of the voucher secret. The contract checks that the voucher exists and is unspent, then marks it spent. A second redemption fails.
6. **Audit:** The sponsor sees aggregate counts and public references. The export leaves out names, documents, credential secrets and voucher secrets.

One claim per credential is not automatically one claim per human. The welfare office must prevent duplicate enrolment. Likewise, a recorded redemption cannot prove that food was physically served; merchant agreements and a complaints process still matter.

## The people and their screens

| Participant | Responsibility | Screen |
|---|---|---|
| University welfare office / issuer | Verify eligibility, approve credentials, open and close rounds | Issuer desk |
| Student | Claim a meal voucher and share it privately with the canteen | My AidPass |
| Authorised canteen / merchant | Check and redeem a valid voucher once | Redeem voucher |
| Sponsor / auditor | Review programme totals and public activity | Overview, Public audit |

The demonstration lets one operator switch between all these roles. These are not separate authenticated user accounts. Both the browser sandbox and local network service hold synthetic roles together for demonstration; production needs separate clients and protected credentials.

## The terms you need

| Term | Plain meaning | What AidPass does with it |
|---|---|---|
| Credential secret | A private random value representing an approved entitlement | The claimant proves knowledge of it |
| Commitment | A public fingerprint of a secret that does not reveal the random secret | Records approved credentials and vouchers |
| Merkle tree | A list arranged so membership can be checked against one summary value | Holds the approved credential commitments |
| Merkle root | The summary value for that list | Lets the proof check membership against the approved list |
| Membership path | The information that connects one approved entry to the root | Used privately while generating a claim proof |
| Zero-knowledge proof | Evidence that a rule is satisfied without publishing the private inputs used to satisfy it | Demonstrates approved membership and the required secret knowledge |
| Nullifier | A repeat-use marker | The same credential in the same round produces the same marker, so a second claim is rejected |
| Voucher secret | The private value needed to redeem a claimed voucher | Shared with the authorised merchant, excluded from the public audit |
| Smart contract / circuit | The programme rules expressed as code that the network can enforce | Checks roles, membership, phase, capacity and reuse |
| Indexer | A service that makes blockchain state readable by the application | Supplies the confirmed counts and state displayed in network mode |
| Audit digest | A fingerprint of an exported report | Detects changes relative to a trusted copy or receipt; it does not establish that the reported facts are true |

You do not need to recite hash algorithms or SDK versions in the video. Explain the problem, show each rule working, and describe the privacy boundary accurately.

## What happens when you click Claim

In **Midnight devnet** mode:

```text
My AidPass
    → local Node/Express role service
    → Compact circuit + local proof server
    → transaction submitted to the local Midnight node
    → confirmed state read from the indexer
    → voucher and updated counts shown in the browser
```

The circuit checks that the round is open, capacity remains, the private credential belongs to the approved list, and its nullifier has not been used. On success, it records the nullifier and voucher commitment and increments the claim count.

Private inputs are handled by the demonstration's local service and prover. Do not say that all secrets remain exclusively in the student's browser. The privacy claim concerns what is disclosed to the public ledger and report, not protection from an operator controlling this demonstration machine.

## Two execution modes

| | Local sandbox | Midnight devnet |
|---|---|---|
| Purpose | Fast exploration and rehearsal | Actual proof and transaction demonstration |
| Runs generated Compact contract checks | Yes | Yes |
| Generates ZK proofs | No | Yes |
| Submits blockchain transactions | No | Yes, on an isolated local chain |
| State | Browser's synthetic session | Local chain, read through the indexer |
| Success message | Local contract checks passed | Midnight transaction confirmed |

The default is the sandbox. Its claim button reads **Check eligibility & claim voucher**. In network mode it reads **Generate private proof & claim**.

Switching modes connects to a separate round; it does not upload or convert the sandbox round. Starting `npm run server` deploys a new local-chain round, approves three synthetic credentials and opens it. This explains why you may show one sandbox approval and then see three approvals after connecting to the network.

Local devnet transactions are real transactions on that local chain. They are not public-testnet transactions, and their IDs do not have public explorer links.

## Midnight and Cardano have different jobs

**Midnight is the core integration.** Its Compact contract enforces private membership, one claim per credential per round, issuer and merchant authorisation, round limits, and single-use redemption.

**Cardano is an optional audit receipt.** The Mesh integration asks a Cardano Preprod wallet to approve a transaction containing a fingerprint and summary of the application report. A funded Preprod test wallet is required. The transaction returns a 2 test ADA output to the same wallet and incurs a testnet network fee.

The Cardano receipt does not independently verify Midnight proofs or automatically pay the canteen. If you do not complete that wallet flow during your recording, describe it as an implemented optional feature rather than a transaction you have demonstrated.

The LKR 350 meal value and programme allocation on screen are illustrative. There is no deposited meal fund or automatic financial settlement contract.

## Why use a blockchain here?

The office, canteen and sponsor are separate organisations. They can benefit from shared claim and redemption rules whose confirmed state one application administrator cannot simply edit. Midnight adds private verification of an entitlement without publishing the claimant's approved-list entry in the claim.

A database can also store vouchers and hide names from a report. The reason to evaluate blockchain is shared enforcement and independent inspection across participants. The current single-machine prototype demonstrates the protocol; separate real participants and access control are still needed to realise that model in a pilot.

## What makes this a useful industry project?

Start with one welfare office, one canteen, one sponsor and about 20 consenting students. The proposed payer is the programme operator or sponsor: sponsored meals plus an administration fee or subscription to support operation. Students would not need to buy a token to receive a meal.

Measure claim/redemption completion, proof latency, reconciliation effort and whether students understand the privacy model. This is a proposed pilot, not an existing university deployment or signed partnership.

## Questions judges may ask

| Question | Answer |
|---|---|
| Who decides whether a student qualifies? | The welfare office. The proof establishes membership in its approved list, not financial need itself. |
| How do you stop someone claiming twice? | A credential creates the same nullifier within the same round; the contract rejects a nullifier already associated with a voucher. |
| What if the voucher secret changes? | The claim nullifier still comes from the credential and round, so changing the voucher secret does not create another entitlement. |
| Can someone else's membership path be used? | The circuit explicitly binds the path's leaf to the commitment derived from the claimant's secret. |
| What if the issuer approves the same person twice? | Contract uniqueness is per credential. The issuer needs real-world deduplication and accountable enrolment. |
| Why freeze enrolment? | Opening fixes the approved population and membership root. Corrections need a new round in this prototype. |
| What happens when a round closes? | New claims stop. Existing valid vouchers can still be redeemed. |
| Is the student completely anonymous? | No absolute anonymity claim. Timing, transaction payer and small groups can reveal information; the local operator also controls demonstration credentials. |
| Does the ledger prove a meal was served? | It proves authorised redemption of a valid voucher. Physical delivery needs operational checks. |
| Is there a mobile app, QR scanner or automated document verifier? | This is a responsive web application. Those features are not implemented; the current voucher handoff uses private JSON. |
| Is it ready for live student records? | It is a tested prototype. Production needs separate authenticated clients, encrypted credential storage, recovery/revocation, key management and security review. |

## Where the implementation lives

| File | What to point to |
|---|---|
| `src/App.tsx` | React screens and user actions |
| `contracts/aidpass.compact` | Membership, authorisation, nullifiers, phase, capacity and redemption rules |
| `contracts/witnesses.ts` | Supplies private inputs to the circuits |
| `src/lib/sandbox.ts` | Runs generated contract checks in the browser |
| `server/midnight.ts` | Deploys, proves, submits and reads the local blockchain |
| `server/index.ts` | Loopback API used by the browser |
| `src/lib/cardano.ts` | Optional Cardano Preprod wallet transaction |
| `tests/`, `scripts/midnight-e2e.ts` | Contract, browser, error-handling and real-chain verification |

The stack is React/TypeScript/Vite, Node/Express, Compact/Midnight.js, and Mesh for Cardano. Existing validation covers 10 unit tests, 3 browser workflows, and 6 real Midnight integration checks. These tests do not replace an independent security assessment.

Continue with [the recording setup and spoken demo script](DEMO-SCRIPT.md).

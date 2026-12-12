# AidPass by CiperX

**Help, without the spotlight.** Private eligibility, one-time meal vouchers, and accountable student assistance.

Built for **UniHack Sri Lanka 2026**: Blockchain for Real-World Adoption. Tracks: Privacy & Trusted Applications; Governance & Social Impact.

![AidPass programme overview](docs/screenshots/overview.png)

## The problem

A student should be able to receive a sponsored meal without handing personal documents to a canteen or becoming identifiable in a donor report. At the same time, a sponsor needs evidence that approved assistance was claimed and redeemed within the programme's limits.

AidPass separates **eligibility verification**, **private claiming**, **merchant redemption**, and **public reporting**. A university welfare office verifies eligibility off-chain. The contract verifies membership in the issuer-approved list without disclosing which credential was used, then enforces one claim per credential per round.

## Try it in two minutes

Requires Node.js **24 LTS** and npm. The committed lockfile and generated contract bindings make the sandbox runnable without installing a blockchain compiler.

```sh
git clone https://github.com/CoinCeylon/Ciperx.git
cd Ciperx
npm ci
npm run dev
```

Open **http://127.0.0.1:5173**.

1. Open **My AidPass**, select Nethmi, and claim a voucher.
2. Try claiming again: the contract rejects it.
3. Select the unregistered applicant and attempt a claim: it fails.
4. Return to Nethmi, choose **Redeem at canteen**, and redeem once.
5. Try redeeming again: it fails.
6. Open **Public audit**, inspect the totals, and export the report.
7. In **Issuer desk**, create an empty round, approve credentials, and open it.

All profiles and LKR amounts are illustrative. No real funds, personal documents, or user identities are required.

## What actually works

| Capability | Implementation |
|---|---|
| Private eligibility | Compact Merkle-membership circuit with the leaf explicitly bound to the claimant's secret |
| One claim per round | A campaign-bound nullifier checked against the on-chain voucher map |
| Controlled enrolment | Issuer secret authorisation; no registration after the round opens |
| One-time redemption | Merchant secret authorisation, voucher preimage check, and a spent set |
| Programme boundaries | Contract-enforced capacity and phase transitions; existing vouchers survive closing |
| Local sandbox | Executes the actual compiler-generated contract and persists a synthetic session locally |
| Midnight local devnet | Real deployment, proof generation, transaction finalisation, and indexer reads |
| Cardano audit anchor | CIP-30 wallet signing and Preprod transaction metadata through Mesh; requires a funded testnet wallet |
| Audit export | Public commitments, totals, hash-linked activity, execution mode, and transaction IDs in live mode |

**The sandbox does not generate ZK proofs or submit transactions.** Switch to Midnight devnet mode for the proof-generating path. The UI labels the two modes separately.

## Run the real Midnight integration

The supported contract stack is pinned: Compact compiler **0.37.0**, language **0.29**, Compact runtime **0.22.0**, Midnight.js **6.0.0**, proof server **9.0.2**. Container images are pinned by digest in [compose.yml](compose.yml).

Requires Docker with Compose v2, and the Compact compiler on Linux/macOS or Ubuntu WSL on Windows. Use the [official installation guide](https://docs.midnight.network/getting-started/installation). On Windows, `compact.exe` in System32 is an unrelated Windows utility.

```sh
# Linux x64 / Ubuntu WSL x64: checksum-verified local compiler install
npm run contract:install
# macOS / ARM: use the official manager instead: compact update 0.37.0
npm run contract:compile
npm run local:prepare
npm run devnet:up
npm run test:midnight
```

`local:prepare` writes the well-known isolated devnet account fixture to ignored `.private/`, without printing it. The application never uses that fixture on public networks. No personal seed or mainnet funds are needed.

The integration test deploys the contract, registers three synthetic credentials, opens the round, submits a private claim and merchant redemption, and checks duplicate and unapproved operations. It writes public transaction evidence to [docs/evidence/midnight-local.json](docs/evidence/midnight-local.json).

To operate the UI against the local chain:

```sh
# Terminal 1: starts and deploys a fresh local demonstration round
npm run server
# Terminal 2
npm run dev
```

Wait for `AidPass ready on local Midnight`, then click **Local sandbox** in the top bar to connect to Midnight devnet. Each accepted action generates a proof and waits for finalisation. This can take a few minutes. The local role service binds only to `127.0.0.1:4310` and holds the synthetic roles for this demonstration; it is not a production multi-user service.

On Windows, keep a WSL shell open during the demonstration so WSL does not stop the background Docker service. `npm run devnet:status` checks the containers. Shut them down with `npm run devnet:down`.

## Cardano Preprod receipt

1. Install a CIP-30 browser wallet such as Lace or Eternl.
2. Switch it to **Preprod**, fund it with test ADA, and open **Public audit**.
3. Choose **Connect wallet & anchor**, select your wallet, and review the transaction.

The transaction returns a 2 test ADA output to the same wallet and pays a testnet network fee. Metadata label `2026` contains the application name, execution mode, campaign reference, aggregate counts, and audit digest. No student secret, name, document, or bearer voucher is included. Mainnet is rejected, and matching UTxOs are checked against Preprod before building.

**Cardano records an application-reported audit snapshot. It does not verify Midnight proofs.** This is an application-mediated anchor, not a trustless bridge. A submitted receipt is labelled submitted until its explorer shows confirmation. Public-network Cardano signing requires a human-controlled wallet; the automated local integration uses Midnight only.

## Verification

```sh
npm test                       # Generated-contract adversarial tests
npm run build                  # TypeScript + production bundle
npx playwright install chromium
npm run test:ui                # Full browser workflows + mobile layout
npm run test:midnight          # Real local chain, proof server required
node scripts/verify-audit.mjs path/to/aidpass-public-audit.json
```

The audit verifier checks the event chain and count consistency. Authenticity requires comparing the exported digest with a trusted chain receipt; a standalone checksum is not proof that an issuer is honest.

## Architecture and adoption

- [Architecture, privacy boundary, and protocol](docs/ARCHITECTURE.md)
- [Adoption brief: users, payer, pilot, and sustainability](docs/ADOPTION.md)
- [Threat model and prototype limitations](docs/SECURITY.md)
- [Recorded validation and its limits](docs/VALIDATION.md)
- [Submission checklist](docs/SUBMISSION.md)
- [Working-software walkthrough](docs/WALKTHROUGH.md)

The first proposed deployment involves one welfare office, one campus canteen, and one CSR or NGO sponsor. Sponsors fund meals; a programme administration subscription funds operation. These are adoption hypotheses, not claimed customer commitments.

## Team

**CiperX — University of Peradeniya**

1. Kenula Dihen Ranasinghe
2. Kavindu Sadhanjana Rambukkanage
3. Thalduwa gamage Dilshan Randeep
4. Banula Maneth Rathnayake

## Original work and attribution

The AidPass protocol, Compact contract, application, tests, and adoption design were developed for this submission. Official Midnight examples informed the SDK wiring and local network configuration; Mesh supplies Cardano wallet and transaction tooling. See [NOTICE](NOTICE) for attribution. The repository is licensed under [Apache 2.0](LICENSE). AI-assisted implementation is disclosed in NOTICE.

No source presentation decks, private credentials, proving-key downloads, or personal wallet keys are included in this repository. The demo video is intentionally deferred at the project owner's request and remains required before final competition submission.

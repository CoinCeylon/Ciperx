# AidPass by CipherX

**Help, without the spotlight.** Private eligibility, one-time meal vouchers, and accountable student assistance.

Built for **UniHack Sri Lanka 2026**: Blockchain for Real-World Adoption. Tracks: Privacy & Trusted Applications; Governance & Social Impact.

**Registered team: CipherX, University of Peradeniya.** The organiser-assigned repository keeps its existing name, `CoinCeylon/Ciperx`.

**Submission artifacts:** source code, setup instructions, automated tests, team details, and a narrated **3:25 demo video** are included. [Watch or download the demo](https://github.com/CoinCeylon/Ciperx/raw/refs/heads/main/docs/demo/aidpass-demo.mp4).

Final submission is the contents of this repository: **no separate form or portal**. All code, README updates, and the video link must be committed before **Monday, 14 December 2026, 12:00 noon Sri Lanka time (UTC+05:30)**.

![AidPass programme overview](docs/screenshots/overview.png)

## Project overview

A student should be able to receive a sponsored meal without handing personal documents to a canteen or becoming identifiable in a donor report. At the same time, a sponsor needs evidence that approved assistance was claimed and redeemed within the programme's limits.

AidPass separates **eligibility verification**, **private claiming**, **merchant redemption**, and **public reporting**. A university welfare office verifies eligibility off-chain. The contract verifies membership in the issuer-approved list without disclosing which credential was used, then enforces one claim per credential per round.

## Try it in two minutes

Requires Git, **Node.js 24**, npm, and a current browser. The committed lockfile and generated contract bindings make the sandbox runnable without Docker, a wallet, an API key, or a blockchain compiler.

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

## Key features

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

## Target audience

| User | Benefit |
|---|---|
| Students receiving campus meal assistance | Claim support without showing personal documents to the canteen or appearing by name in the donor report |
| University welfare officers | Approve eligibility privately and apply one-claim-per-credential limits |
| Campus canteen operators | Accept and reconcile authorised, single-use vouchers |
| CSR sponsors, NGOs, and programme auditors | Inspect aggregate claims and redemptions without receiving student documents |

## Technical overview

The interface uses **React 19, TypeScript, and Vite**, with Lucide icons. **Compact 0.37.0 / runtime 0.22.0 and Midnight.js 6.0.0** implement and connect the privacy contract. **Express** serves the optional local role client. **Mesh SDK 2.0.1** connects a Cardano CIP-30 wallet and builds Preprod metadata transactions. Vitest, Playwright, and GitHub Actions provide contract, browser, and clean-machine integration checks. All npm dependencies are declared in `package.json` and pinned by `package-lock.json`.

```mermaid
flowchart LR
  I[Welfare office] -->|approved credential commitments| M[Midnight AidPass contract]
  S[Student] -->|private membership proof + round nullifier| M
  C[Canteen] -->|authorised voucher redemption| M
  M -->|public totals and commitments| A[Audit view]
  A -->|wallet-approved aggregate receipt| K[Cardano Preprod]
```

The issuer registers random-secret commitments in a Merkle tree and freezes enrolment when the round opens. A private proof binds the student's secret to an approved leaf and path. A campaign-specific nullifier prevents a second claim. A merchant authorisation proof, voucher secret, and unspent reference protect redemption. Personal documents and student names are not requested by the contract.

The issuer remains responsible for checking real-world eligibility and preventing duplicate human enrolment. The merchant's redemption proves that an authorised merchant accepted a valid voucher; it cannot establish physical delivery of a meal. The local role-switching demonstration uses synthetic secrets on one machine, rather than production multi-user access control. See [the precise privacy boundary](docs/SECURITY.md).

## Viability and sustainability

The proposed first pilot is **one welfare office, one campus canteen, one CSR/NGO sponsor, and approximately 20 consenting students**, running small weekly rounds. The sponsor pays for meals through a normal programme agreement; a fixed programme administration subscription or service fee would fund hosting, proof infrastructure, support, and maintenance. Students should not have to buy a speculative token to receive support.

The shared chain is most useful when the office, merchant, and sponsor need independently inspectable claim/redemption state and do not want one party to be the sole editor of the ledger. Midnight provides private membership verification and shared enforcement of limits. Cardano adds a separately inspectable aggregate receipt. For a programme with a single fully trusted operator, a conventional database may be cheaper; the pilot should validate whether the additional guarantees justify the infrastructure cost.

Pilot measurements would include document requests after enrolment, claim/redemption completion rate, proof latency, reconciliation effort, privacy comprehension, and payer willingness to fund continuing operation. **No interviews, measured savings, customer commitments, or partnerships are claimed.** The LKR 350 meal value shown in the app is illustrative, not a quoted market price or proof of deposited funds.

Beyond the hackathon, maintenance would require separate authenticated actor clients, encrypted private credential storage, recovery and revocation, issuer/merchant key management, infrastructure monitoring, a complaints process, and an independent security assessment. The open-source licence, pinned versions, CI, and documented protocol support reproducibility. Expansion to additional campuses should follow a successful first pilot. [Detailed adoption brief](docs/ADOPTION.md).

## Setup instructions and prerequisites

| Review path | Prerequisites | Configuration |
|---|---|---|
| Default interactive sandbox | Git, Node.js 24/npm, current browser | None; `npm ci` and `npm run dev` |
| Production UI and browser tests | Same, plus Playwright Chromium | `npm run build`; browser installer below |
| Real Midnight proofs and transactions | Same, Docker Engine with Compose v2, pinned Compact compiler, internet for initial downloads | `local:prepare` creates the public isolated-devnet fixture; no personal wallet seed required |
| Windows Midnight compiler | Ubuntu on WSL 2 | Linux compiler runs in Ubuntu; the Windows System32 `compact.exe` is unrelated |
| Cardano Preprod receipt | CIP-30 wallet with Preprod test ADA and access to Koios | Wallet approves the transaction; no API key required by the app |

For the basic UI, follow **Try it in two minutes** above. To serve the production bundle instead of the development server:

```sh
npm run build
npm run preview
```

Open **http://127.0.0.1:4173**. Keep the terminal open while reviewing. See **Verification** below for automated tests.

## Run the real Midnight integration

The supported contract stack is pinned: Compact compiler **0.37.0**, language **0.29**, Compact runtime **0.22.0**, Midnight.js **6.0.0**, proof server **9.0.2**. Container images are pinned by digest in [compose.yml](compose.yml).

Requires a running Docker engine with Compose v2 and the Compact compiler. On Windows, install Ubuntu WSL 2 for compilation. For containers, use either [Docker Desktop with Linux containers](https://docs.docker.com/desktop/setup/install/windows-install/) or [Docker Engine and Compose installed inside Ubuntu](https://docs.docker.com/engine/install/ubuntu/). The helper prefers a ready native Docker CLI, then falls back to the native engine in Ubuntu WSL. It does not install Docker for you. On Linux/macOS, start Docker and ensure the current user can access it without an interactive permission prompt.

Check the selected Docker installation before continuing:

```sh
docker info
docker compose version
```

If using only Ubuntu's native Docker engine from Windows PowerShell, check it with `wsl -d Ubuntu -u root -- docker info` and `wsl -d Ubuntu -u root -- docker compose version`. Start that engine with `wsl -d Ubuntu -u root -- service docker start` if needed. Keep an Ubuntu shell open during the demonstration so WSL does not stop its background service.

The bundled installer supports Linux x64 and Windows x64 with Ubuntu WSL. For macOS/ARM, install the pinned compiler using [Midnight's official toolchain manager](https://docs.midnight.network/getting-started/installation). That path has not been independently verified on this Windows workstation.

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

Configuration is optional. To override local settings, copy `.env.example` to `.env` (`cp .env.example .env` in a Unix shell, or `Copy-Item .env.example .env` in PowerShell). The local service and integration test load this file; existing shell variables take precedence. A blank `MIDNIGHT_LOCAL_SEED` uses the bundled local fixture. Never put a personal seed in this prototype or commit `.env`/`.private/`.

Allow several minutes for the first compiler/container downloads and proof-generating run. The local services bind to `127.0.0.1`: proof server **6300**, indexer **8088**, node **9944**, role client **4310**, development UI **5173**, production preview **4173**. These ports must be available.

The integration test deploys the contract, registers three synthetic credentials, opens the round, submits a private claim and merchant redemption, and checks duplicate and unapproved operations. It writes public transaction evidence to [docs/evidence/midnight-local.json](docs/evidence/midnight-local.json).

To operate the UI against the local chain:

```sh
# Terminal 1: starts and deploys a fresh local demonstration round
npm run server
# Terminal 2
npm run dev
```

Wait for `AidPass ready on local Midnight`, then click **Local sandbox** in the top bar to connect to Midnight devnet. Each accepted action generates a proof and waits for finalisation. This can take a few minutes. The local role service binds only to `127.0.0.1:4310` and holds the synthetic roles for this demonstration; it is not a production multi-user service.

`npm run devnet:status` checks the containers. Shut them down with `npm run devnet:down`. Stop `server`, `dev`, and `preview` terminals with Ctrl+C. Restarting the local role service deploys a fresh synthetic round; it does not resume the previous process's private role session.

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

Expected results: **10 unit tests**, **3 browser workflows**, and **6 real Midnight integration checks** pass. Unit tests include private contract rules and safe handling of nested SDK errors. The Midnight test is a separate step requiring the running containers and compiled proof assets. Browser tests require the production build first and use port 4173. To prevent accidentally testing an older preview during an independent review, stop it first or set `AIDPASS_TEST_PORT` to another free local port (for example, `$env:AIDPASS_TEST_PORT='4183'` in PowerShell).

If setup fails:

- **Docker unavailable:** start the selected engine and verify `docker info` / Compose v2. Ubuntu WSL needs its own Docker installation when Docker Desktop is not used.
- **Missing proving keys or manifest mismatch:** run `npm run contract:install` and `npm run contract:compile`; do not mix compiler/runtime versions.
- **No local DUST:** use `npm run local:prepare`, ensure the node/indexer are healthy, and allow wallet synchronisation to finish.
- **Port already in use:** stop the earlier AidPass process. Do not run the role service and integration runner concurrently against the same local fixture wallet.
- **Network mode does not connect:** wait for `AidPass ready on local Midnight` in the service terminal, then select Midnight devnet in the top bar.
- **Cardano wallet unavailable:** install Lace/Eternl, switch to Preprod, and fund it with test ADA. The core Midnight review does not require the optional Cardano receipt.

Generated-source-map and third-party bundle warnings are documented in [validation](docs/VALIDATION.md); inspect exit status and test summaries to distinguish warnings from failures.

## Demo video

[![Watch the AidPass demo: help, without the spotlight](docs/demo/poster.jpg)](https://github.com/CoinCeylon/Ciperx/raw/refs/heads/main/docs/demo/aidpass-demo.mp4)

**[Watch or download the 3:25 demo (MP4, 1080p)](https://github.com/CoinCeylon/Ciperx/raw/refs/heads/main/docs/demo/aidpass-demo.mp4).** The public repository hosts the actual video file, with no sign-in required. This uses the organiser's accepted alternative to YouTube. If your browser downloads it, open the downloaded MP4 in a video player.

The narrated recording shows issuer approval in the sandbox, then real Midnight local-devnet claim and redemption proofs, unapproved/duplicate rejection cases, and the public audit. Sandbox and network execution are labelled. Private voucher text is concealed; condensed proof waits are labelled. Cardano signing is not demonstrated. The proposed pilot and payer model are explained without claiming partnerships.

[English subtitles](docs/demo/aidpass-demo.srt) · [Transcript, chapters, and recording notes](docs/demo/TRANSCRIPT.md) · [Public local-chain evidence from this recording](docs/demo/midnight-demo-evidence.json).

## Architecture and adoption

- [Architecture, privacy boundary, and protocol](docs/ARCHITECTURE.md)
- [Adoption brief: users, payer, pilot, and sustainability](docs/ADOPTION.md)
- [Threat model and prototype limitations](docs/SECURITY.md)
- [Recorded validation and its limits](docs/VALIDATION.md)
- [Submission checklist](docs/SUBMISSION.md)
- [Working-software walkthrough](docs/WALKTHROUGH.md)

The first proposed deployment involves one welfare office, one campus canteen, and one CSR or NGO sponsor. Sponsors fund meals; a programme administration subscription funds operation. These are adoption hypotheses, not claimed customer commitments.

## Team

**CipherX — University of Peradeniya**

1. Kenula Dihen Ranasinghe
2. Kavindu Sadhanjana Rambukkanage
3. Thalduwa gamage Dilshan Randeep
4. Banula Maneth Rathnayake

## Original work and attribution

The AidPass protocol, Compact contract, application, tests, and adoption design were developed for this submission. Official Midnight examples informed the SDK wiring and local network configuration; Mesh supplies Cardano wallet and transaction tooling. See [NOTICE](NOTICE) for attribution. The repository is licensed under [Apache 2.0](LICENSE). AI-assisted implementation is disclosed in NOTICE.

No source presentation decks, private credentials, proving-key downloads, or personal wallet keys are included in this repository. The demo uses synthetic profiles and a standard synthesized narration voice; its production notes disclose presentation edits.

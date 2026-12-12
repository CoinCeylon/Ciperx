# Working-software walkthrough

[Watch or download the 3:25 narrated demo](https://github.com/CoinCeylon/Ciperx/raw/refs/heads/main/docs/demo/aidpass-demo.mp4). [Transcript, chapter times and production notes](demo/TRANSCRIPT.md) explain the recording. The steps below also let judges inspect the software interactively.

## A short review path

1. **Overview:** explain one welfare office, one canteen, one sponsor. Point out that the displayed meal budget is illustrative.
2. **My AidPass:** choose an approved synthetic student, claim once, then attempt a second claim. Show the rejection.
3. Choose the unregistered applicant and attempt a claim. Explain that the issuer's approval is required; the student cannot make themselves eligible.
4. Return to the first student and open their voucher at the merchant view. Redeem once, then attempt reuse.
5. **Public audit:** inspect updated counts and the public reference. Export the audit; show it contains no student secrets or names.
6. **Issuer desk:** create an empty round, approve a credential, and open the round. Explain the eligibility freeze.

## Show the chain honestly

The default sandbox runs generated contract rules only. For a blockchain demonstration, follow the README local-devnet setup, start `npm run server`, wait for deployment, then switch the top-bar execution mode to **Midnight devnet**. Perform a claim and redemption there. The interface waits for confirmed transactions and re-reads the ledger.

Show `docs/evidence/midnight-local.json` for recorded contract address, transaction IDs, counts, versions, and acceptance/rejection checks. These are local-network identifiers, so they do not have a public explorer URL. A reviewer can reproduce the test on their own isolated devnet.

The Cardano step is separate: use a wallet funded on Preprod to anchor an aggregate snapshot and inspect its explorer page. A browser wallet must approve the signature. The snapshot records its source mode; anchoring sandbox data does not turn it into proof of a Midnight transaction.

## Questions to be ready for

- **Why blockchain?** Independent office, merchant, and sponsor can share enforced claim/redemption state without giving one party exclusive editing power.
- **Who pays?** Proposed sponsor-funded meals plus a programme administration fee; validate this with a pilot.
- **Who decides eligibility?** The welfare office. The contract proves membership in the approved list.
- **Can the issuer cheat?** It can issue duplicate human credentials. Contract-level uniqueness is per credential; real enrolment requires governance and deduplication.
- **Does redemption prove a meal was served?** No. It proves the authorised merchant redeemed a valid unspent voucher. Physical delivery needs operational checks.
- **Is everyone anonymous?** No absolute claim: timing, wallet payer, and small cohorts can expose information.
- **Where is the submission?** This assigned repository contains the source, completed README, registered CipherX roster, and accessible demo video. No separate submission portal is required.
- **What is still needed for real-world deployment?** Independent clients/access control, recovery/revocation, real user validation, and production security work.

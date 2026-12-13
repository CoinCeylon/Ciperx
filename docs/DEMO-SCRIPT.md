# AidPass demo script

This script follows the current screen and button labels. Aim for 3–4 minutes of edited footage. Rehearse once without recording so you understand the actions rather than having to read every line.

## Before recording

For the simplest rehearsal, run `npm run dev` from the repository and open http://127.0.0.1:5173. The sandbox needs no Docker or wallet.

For a recording that includes **real Midnight proofs**, first follow the compiler, Docker and local preparation steps in [README](../README.md#run-the-real-midnight-integration). On this existing Windows checkout, the downloaded compiler and compiled proof assets may already be present; a fresh installation needs those setup steps.

Once prepared, use two PowerShell terminals:

**Terminal 1 — local network and role service**

```powershell
Set-Location X:\uNIHACK\Ciperx
npm.cmd run devnet:up
# Continue only after the containers are healthy.
npm.cmd run server
```

If your Docker engine is inside Ubuntu WSL, keep an Ubuntu shell open while recording. Do not run the integration test and role service at the same time against the fixture wallet.

Wait until the terminal prints **AidPass ready on local Midnight**. Deployment and initial proofs can take several minutes. Do this before you begin recording.

**Terminal 2 — website**

```powershell
Set-Location X:\uNIHACK\Ciperx
npm.cmd run dev
```

Open http://127.0.0.1:5173. Use a desktop browser, hide unrelated tabs and notifications, and check that text is readable in your recording.

For a clean take:

- Begin in **Local sandbox** on **Overview**.
- The script creates a fresh sandbox round through **Issuer desk → New round → Create empty round**.
- Use a newly started local role service for the network segment. It begins with **3 approved, 0 claimed, 0 redeemed**. If you already claimed during rehearsal, stop that service with Ctrl+C and restart `npm.cmd run server`; wait for its new deployment. Restarting creates another round and does not erase past chain transactions.
- Keep the private voucher JSON out of the finished video: blur or crop its text area. These are synthetic values, but the voucher is designed to be shared privately.
- Record proof waits and wait for the actual confirmation. You can trim the wait in editing and label it **Proof wait condensed**. Keep the click and confirmed result. Never read the confirmation sentence while the transaction is still pending.

If the network is unavailable, use the sandbox and change the claim narration to: **“This mode runs the generated contract checks locally. It does not generate a zero-knowledge proof or submit a blockchain transaction.”** Do not describe a sandbox result as a confirmed Midnight transaction.

## Spoken script and screen actions

The time labels are approximate for the edited video. The proof-generating source recording can be longer.

### 0:00–0:25 — The problem

**Show:** Overview, with the programme card and totals visible.

> Hi, I'm Kenula from CipherX at the University of Peradeniya. This is AidPass, our student meal assistance project.
>
> A student should be able to receive support without handing personal documents to a canteen. At the same time, sponsors need a reliable record of how assistance is used. AidPass connects those needs.

### 0:25–0:50 — Approve eligibility

**Click:** Issuer desk → New round → Create empty round → Approve credential beside Nethmi → Open round.

> The welfare office checks eligibility privately. Here, I'm approving a fictional student and opening a round in the sandbox.
>
> The contract records a commitment to a random credential secret, rather than a name or income document. Once the round opens, the eligibility list is frozen.

### 0:50–1:10 — Identify the network mode

**Click:** Local sandbox in the top bar. Wait for Midnight devnet and the connection message, then open Overview.

> I'll now connect to a separate Midnight local-devnet round that we deployed before recording. It already has three approved demonstration credentials.
>
> The sandbox runs contract checks. This mode generates real proofs and confirms transactions on a local blockchain.

### 1:10–1:40 — Claim one meal

**Click:** My AidPass → choose Nethmi → Generate private proof & claim.

**While it processes:**

> The student proves that their credential belongs to the approved list without publishing which entry they used. A round-specific reference, called a nullifier, prevents the same credential from claiming twice.

**Wait for:** Your voucher is here, and Midnight transaction confirmed.

> The claim is now confirmed, and the student has one meal voucher.

### 1:40–2:00 — Show the rejections

**Click:** Try claiming again — check duplicate protection. Show the rejection. Select Unregistered applicant and try Generate private proof & claim. Show that rejection, then select Nethmi again.

> A second claim is rejected. An unapproved credential also fails. These rules come from the contract; hiding a button is not the protection.

### 2:00–2:35 — Redeem once

**Click:** Redeem at canteen → Verify & redeem. Conceal the private voucher payload in your final edit.

**While it processes:**

> The student shares a private voucher with the authorised canteen. Redemption requires the merchant's authorisation and the correct voucher secret.

**Wait for:** Meal voucher redeemed. Midnight transaction confirmed. The counter should show 01 and the reference should be marked Redeemed.

> The redemption is confirmed. The voucher is now spent.

**Click:** Verify & redeem again and show the rejection.

> The same voucher cannot be redeemed again.

### 2:35–3:00 — Show accountability

**Click:** Public audit → Export public audit. Point to the counts and confirmed transaction references. You may show the downloaded public JSON; do not open the private voucher file.

> The public audit shows one claim and one redemption, with confirmed transaction references. Sponsors can follow these totals without receiving student names or private voucher secrets.
>
> This records an authorised redemption. Physical meal delivery still needs normal operational checks.

### 3:00–3:35 — Integration, pilot and closing

**Show:** Scroll to Anchor to Cardano, then open How it's built and the pilot section.

> We also implemented an optional Cardano Preprod receipt for the audit summary. It requires a funded test wallet and approval; I'm not submitting one in this recording.
>
> Our proposed pilot starts with one welfare office, one canteen, one sponsor and twenty consenting students. A programme administration fee would support operation.
>
> This is a working prototype using fictional profiles. The next step is separate user access and a supervised pilot. AidPass gives programmes accountability while treating students' circumstances with care.

## If you need a shorter take

Keep the problem, mode distinction, successful claim, duplicate rejection, redemption, and public audit. Shorten the issuer and Cardano sections first. The completed film should remain within 2–4 minutes.

## After recording

Play the full edit once. Check that the mode label and confirmations are visible, the microphone is clear, voucher text is concealed, and narration describes only actions you actually performed. A successful clip should end with one claim and one redemption in its fresh network round.

Upload your video to an accessible location, then replace the README's current demo URL with that working link. Until then, its existing link still points to the earlier generated demo. The current subtitles and transcript belong to that earlier recording, so replace or relabel them if the new video differs.

For questions beyond the spoken script, see [the presenter guide](PRESENTER-GUIDE.md).

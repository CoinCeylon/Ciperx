# Earlier AidPass local-devnet recording: transcript

The team's main demo is [on YouTube](https://youtu.be/vgbrB59jZGM). The transcript, captions and production notes below apply to the earlier MP4 recording only.

[Watch or download the narrated demo](https://github.com/CoinCeylon/Ciperx/raw/refs/heads/main/docs/demo/aidpass-demo.mp4). Length: 3:25; 1920 × 1080, 25 fps, English narration with burned-in captions.

### 0:00 — Private support. Public accountability.

**CIPHERX / UNIVERSITY OF PERADENIYA**

Meet Aid Pass, built by Cipher X at the University of Peradeniya for Uni Hack twenty twenty six. Students can claim sponsored meals without turning personal documents into public records. All profiles and meal values shown are demonstration data.

### 0:14 — One campus programme, four participants

**LOCAL CONTRACT SANDBOX**

A welfare office approves eligibility. A campus canteen accepts vouchers. A sponsor funds the meals. This dashboard brings them together, showing programme limits, approved credentials, claims, and redemptions. The illustrated allocation is not a payment contract or deposited money.

### 0:32 — Issuer approval comes before a claim

**LOCAL CONTRACT SANDBOX**

Here we create a demonstration round, approve one credential, and open it. Enrolment then freezes. The issuer checks real world eligibility privately. The contract stores a commitment, not a name, student identity document, or income record.

### 0:48 — Switch to real Midnight execution

**MIDNIGHT LOCAL DEVNET**

Next we connect to an already deployed Midnight local network. This mode generates real zero knowledge proofs, submits transactions, and reads confirmed state from the indexer. The sandbox we just used runs contract checks without creating network proofs.

### 1:03 — An unapproved credential cannot claim

**MIDNIGHT LOCAL DEVNET**

First, an unapproved applicant tries to claim. The request fails. A student cannot make themselves eligible by filling in a form. They must prove membership in the issuer approved list. No voucher is created by this rejected attempt.

### 1:18 — A private proof creates one voucher

**MIDNIGHT LOCAL DEVNET / REAL PROOF**

Now an approved credential claims a meal. The local proof server proves knowledge of the credential secret and its membership path. A round specific nullifier prevents repeat use. Only a claim reference and voucher commitment become public. The view refreshes after transaction confirmation.

### 1:35 — The same credential cannot claim twice

**MIDNIGHT LOCAL DEVNET**

Trying again is rejected. Changing the voucher secret would not create another entitlement, because the nullifier is bound to the credential and this round. This protection is enforced by the contract, not just by a disabled button.

### 1:48 — The authorised merchant redeems once

**MIDNIGHT LOCAL DEVNET / PRIVATE PAYLOAD CONCEALED**

The student shares a private bearer voucher with the authorised canteen. We conceal its payload in this recording. Redemption requires the merchant's authorisation and the correct voucher secret. Another real proof is submitted, and the ledger records the voucher as spent.

### 2:03 — A redeemed voucher cannot be reused

**MIDNIGHT LOCAL DEVNET**

A second redemption fails. This establishes that an authorised merchant accepted one valid, unspent voucher. Physical meal delivery still needs operational checks; the blockchain alone cannot prove that food was served.

### 2:17 — Audit the programme without publishing identities

**CONFIRMED LOCAL-CHAIN STATE**

The public audit shows updated totals, transaction references, and the deployed contract address. Its export excludes student names, credential secrets, and voucher payloads. These are local network transactions, so they do not have public explorer links.

### 2:33 — Optional Cardano receipt, with an explicit boundary

**CARDANO SIGNING NOT DEMONSTRATED**

The application also includes an optional Cardano Preprod audit receipt, approved through a funded test wallet. This recording does not claim a completed Cardano transaction. The receipt anchors an application reported snapshot; it does not independently verify Midnight proofs.

### 2:49 — A practical pilot and a credible payer

**PROPOSED ADOPTION MODEL / NO CLAIMED PARTNERSHIPS**

Our proposed first pilot connects one welfare office, one canteen, one sponsor, and twenty consenting students. Sponsors fund meals; a programme administration fee supports operation. We would measure completion rates, reconciliation effort, and privacy understanding. These are pilot assumptions, not secured partnerships or measured results.

### 3:09 — AidPass by CipherX

**UNIHACK 2026 / APACHE 2.0 / TEST NETWORKS ONLY**

The public repository includes source code, installation instructions, automated tests, and real local chain evidence. Cipher X, University of Peradeniya. Aid Pass brings accountability to the programme, while keeping dignity at the centre of student support.

## Recording notes

The browser footage operates the actual application using synthetic profiles. The issuer chapter runs compiler-generated contract checks in the local sandbox. Subsequent claims and redemptions generate real proofs and confirmed transactions on an isolated Midnight local devnet; they are not public-testnet transactions. The local service holds all demonstration roles on one machine.

The bearer voucher text is concealed during capture. Pointer highlights, chapter labels and captions are presentation overlays. Long proof waits are condensed only where labelled, with actual confirmation retained; other frames are held to allow narration. The standard Microsoft Zira system voice provides synthesized narration. No person is impersonated. No Cardano transaction is signed in this recording.

[Public evidence from this recording](midnight-demo-evidence.json) contains counts and transaction references, excluding secrets. Physical meal delivery, production readiness and customer partnerships are not claimed.

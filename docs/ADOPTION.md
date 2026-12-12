# Adoption brief

## A specific first customer

AidPass proposes a campus meal-assistance programme operated by a university welfare office and a campus canteen, funded by a CSR sponsor or NGO. No customer, sponsor, interview result, or partnership is claimed as secured.

| Participant | Need | AidPass contribution |
|---|---|---|
| Student | Receive support without repeatedly exposing personal documents | One private eligibility credential and a one-time meal voucher |
| Welfare office | Apply a programme policy and prevent repeat claims | Authorised enrolment, a frozen round, and contract-enforced limits |
| Campus canteen | Accept valid vouchers and reconcile meals | Merchant-authorised one-time redemption and aggregate counts |
| Sponsor or NGO | Understand use of the funded allocation | Public totals, commitments, and auditable testnet receipts |

## Why a shared chain helps

These parties may not want one participant to be the sole editor of the claim and redemption database. Midnight lets accepted transactions enforce membership, claim uniqueness, capacity, and merchant authorisation against shared state, while keeping credential secrets and membership paths out of public disclosures.

A conventional database is easier for a single trusted operator. AidPass's adoption hypothesis is strongest where a welfare office, independently operated canteen, and external sponsor need a shared record and data minimisation. The pilot must test whether these benefits justify wallet, proof, and network overhead.

Cardano adds a separately inspectable aggregate receipt. It is useful for reporting, but the core claim protocol does not depend on the Cardano anchor.

## Who pays

The sponsor pays for meals through an ordinary programme agreement. A programme administration subscription or fixed pilot service fee funds AidPass operation, support, issuer onboarding, and network/proof infrastructure. Students should not have to buy tokens or pay a speculative asset fee to receive assistance.

The prototype's LKR 350 meal value and round allocation are illustrative accounting values. They are not a market-price assertion, evidence of funds deposited, a payment contract, or revenue.

## A 30-day pilot proposal

1. Agree one eligibility policy, participating issuer, canteen, sponsor, and complaints process.
2. Recruit approximately 20 consenting students and validate the privacy language with them.
3. Issue one credential per verified person, with private student-generated secrets.
4. Run four small weekly rounds, with an assisted path for students without a suitable device.
5. Reconcile canteen records and sponsor reports; compare with the existing process.

Before a real pilot, replace the role-switching demonstration with isolated authenticated clients and obtain a security and privacy review. Campus users should not need to operate Docker: deployment would need suitable trusted proof infrastructure or managed local proving, and that trust boundary must be explicit.

## Evidence to collect

| Hypothesis | Measurement | Proposed decision signal, not a claimed result |
|---|---|---|
| Less repeated document handling | Requests for documents after initial enrolment | Material reduction against the current programme |
| Reliable redemption | Completion rate, proof time, failed/abandoned redemptions | Canteen accepts normal use without disruptive delays |
| Useful auditability | Time spent reconciling a round; disputed counts | Office, canteen, and sponsor agree the report is usable |
| Students understand privacy | Short comprehension and confidence interviews | Students can explain what is public and private |
| A credible payer exists | Sponsor/office willingness to fund ongoing operation | A documented pilot budget or conditional commitment |

No interviews or measured savings have yet been collected. The next adoption task is a short interview with one welfare administrator, one canteen operator, and a potential sponsor. Do not invent testimonials or claim partnerships in the pitch.

## Sustaining it for a year

Keep the first customer segment narrow. Reuse the credential and reporting infrastructure across repeated programme rounds, offer CSV/API reconciliation, document operational responsibilities, and expand to a second campus only after the first pilot establishes reliability and willingness to pay. Maintenance includes issuer and merchant key management, recovery support, infrastructure fees, user support, and privacy incident response.

The product's defensible value would be an adopted cross-party workflow and trusted issuer relationships. A token price or an unvalidated market-size claim is not the business model.

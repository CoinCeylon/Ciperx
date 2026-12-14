# UniHack 2026 submission checklist

Theme: Blockchain for Real-World Adoption. Intended tracks: Privacy & Trusted Applications and Governance & Social Impact.

| Requirement | Artifact / status |
|---|---|
| Meaningful Cardano, Midnight, or both | Compact private membership and voucher state; real Midnight local-devnet integration; optional Cardano Preprod audit anchor |
| Public GitHub repository | `CoinCeylon/Ciperx` |
| Apache 2.0 licence | Root LICENSE and NOTICE |
| Runnable software | README quick start, pinned lockfile, generated contract bindings |
| README: overview, key features, target audience, technical integration | All covered directly in README; supporting files are optional |
| README: viability, sustainability, payer, blockchain value | Covered directly in README; ADOPTION.md adds detail |
| README: setup, configurations, dependencies, install/run/test instructions | Default sandbox, production build, real local proofs, Windows/Docker paths, .env, ports, tests, and troubleshooting included |
| Testnet/local devnet only | Midnight loopback local chain; Cardano Preprod-only adapter |
| No private credentials in Git | .gitignore excludes .env, .private, tooling, node_modules, proof-key downloads |
| Tests and actual transaction evidence | `tests/`, `docs/evidence/midnight-local.json` after the recorded integration run |
| Accessible demo video link in README | [Team demo on YouTube](https://youtu.be/vgbrB59jZGM), unlisted; an earlier 3:25 local-devnet recording is also linked |
| Registered team details | CipherX, University of Peradeniya; four-member roster in README |

The final organiser email requires all source, README content, and demo links to be committed to the assigned repository by **Monday, 14 December 2026, 12:00 noon, Sri Lanka time (UTC+05:30)**. No changes are accepted after that cutoff. A completed README is sufficient; no separate document or submission form is required. The deck requires 2-5 students from one university and original work.

Team CipherX: Kenula Dihen Ranasinghe, Kavindu Sadhanjana Rambukkanage, Thalduwa gamage Dilshan Randeep, and Banula Maneth Rathnayake. University of Peradeniya.

Sources provided with the brief: UniHack2026_Kickoff.pdf, Building on Cardano-UniHack2026.pdf, and Build Privacy-First Apps on Midnight UniHack 2026 Workshop.pdf. These decks are not redistributed in the repository. Current event/submission pages: https://www.coinceylon.com/unihack2026/ and https://www.coinceylon.com/unihack2026/submissions/.

The earlier `/submissions/` page concerns repository access; the final email confirms there is no separate final-submission form or portal.

## Access check

The connected maintainer account has push access to the public `CoinCeylon/Ciperx` repository. Acceptance of other members' invitations has not been independently verified because their GitHub usernames were not supplied. Members who still need access should use the organiser's contact instructions; no message has been sent on the team's behalf.

## Audit conclusion

The repository includes the source, dependencies, required README sections, setup and test instructions, and the team's unlisted YouTube demo. Verification and its limits are recorded in VALIDATION.md. The main team video is approximately 4:30; the kickoff deck suggested 2-4 minutes, and the earlier 3:25 recording remains available. There is no separate Google Form or portal to complete. Other members' invitation acceptance cannot be established without their GitHub usernames.

import type { PublicSnapshot } from './types';
import { digest } from './encoding';

/** Whitelist public aggregate fields. Never serialize a role session or bearer voucher. */
export async function auditMetadata(snapshot: PublicSnapshot) {
  const publicReport = {
    schema: 'aidpass-audit-v1',
    campaign: snapshot.campaign,
    mode: snapshot.mode,
    root: snapshot.root,
    approved: snapshot.issued,
    claimed: snapshot.claimed,
    redeemed: snapshot.redeemed,
    eventHead: snapshot.events.at(-1)?.digest ?? '',
    contract: snapshot.contractAddress ?? '',
  };
  return {
    app: 'CipherX AidPass',
    version: 1,
    mode: snapshot.mode,
    campaign: snapshot.campaign,
    approved: snapshot.issued,
    claimed: snapshot.claimed,
    redeemed: snapshot.redeemed,
    digest: await digest(JSON.stringify(publicReport)),
  };
}

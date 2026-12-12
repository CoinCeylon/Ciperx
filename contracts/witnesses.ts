import type { Witnesses, Ledger } from './managed/aidpass/contract/index.js';

export type AidPassPrivateState = {
  actor: Uint8Array;
  student: Uint8Array;
  voucher: Uint8Array;
};

export const witnesses: Witnesses<AidPassPrivateState> = {
  actorSecret: ({ privateState }) => [privateState, privateState.actor],
  studentSecret: ({ privateState }) => [privateState, privateState.student],
  voucherSecret: ({ privateState }) => [privateState, privateState.voucher],
  membershipPath: ({ ledger, privateState }, leaf) => {
    const path = (ledger as Ledger).eligibility.findPathForLeaf(leaf);
    if (!path) throw new Error('This credential is not in the approved eligibility list.');
    return [privateState, path];
  },
};

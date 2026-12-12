import type * as __compactRuntime from '@midnight-ntwrk/compact-runtime';

export enum Phase { Registration = 0, Open = 1, Closed = 2 }

export type Witnesses<PS> = {
  actorSecret(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, Uint8Array];
  studentSecret(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, Uint8Array];
  voucherSecret(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, Uint8Array];
  membershipPath(context: __compactRuntime.WitnessContext<Ledger, PS>,
                 leaf_0: Uint8Array): [PS, { leaf: Uint8Array,
                                             path: { sibling: { field: bigint },
                                                     goes_left: boolean
                                                   }[]
                                           }];
}

export type ImpureCircuits<PS> = {
  claimNullifier(context: __compactRuntime.CircuitContext<PS>,
                 secret_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  voucherCommitment(context: __compactRuntime.CircuitContext<PS>,
                    secret_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  registerCredential(context: __compactRuntime.CircuitContext<PS>,
                     leaf_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  openCampaign(context: __compactRuntime.CircuitContext<PS>): Promise<__compactRuntime.CircuitResults<PS, []>>;
  closeCampaign(context: __compactRuntime.CircuitContext<PS>): Promise<__compactRuntime.CircuitResults<PS, []>>;
  claim(context: __compactRuntime.CircuitContext<PS>): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  redeem(context: __compactRuntime.CircuitContext<PS>, nullifier_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
}

export type ProvableCircuits<PS> = {
  claimNullifier(context: __compactRuntime.CircuitContext<PS>,
                 secret_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  voucherCommitment(context: __compactRuntime.CircuitContext<PS>,
                    secret_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  registerCredential(context: __compactRuntime.CircuitContext<PS>,
                     leaf_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  openCampaign(context: __compactRuntime.CircuitContext<PS>): Promise<__compactRuntime.CircuitResults<PS, []>>;
  closeCampaign(context: __compactRuntime.CircuitContext<PS>): Promise<__compactRuntime.CircuitResults<PS, []>>;
  claim(context: __compactRuntime.CircuitContext<PS>): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  redeem(context: __compactRuntime.CircuitContext<PS>, nullifier_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
}

export type PureCircuits = {
  roleCommitment(secret_0: Uint8Array): Uint8Array;
  credentialCommitment(secret_0: Uint8Array): Uint8Array;
}

export type Circuits<PS> = {
  roleCommitment(context: __compactRuntime.CircuitContext<PS>,
                 secret_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  credentialCommitment(context: __compactRuntime.CircuitContext<PS>,
                       secret_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  claimNullifier(context: __compactRuntime.CircuitContext<PS>,
                 secret_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  voucherCommitment(context: __compactRuntime.CircuitContext<PS>,
                    secret_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  registerCredential(context: __compactRuntime.CircuitContext<PS>,
                     leaf_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  openCampaign(context: __compactRuntime.CircuitContext<PS>): Promise<__compactRuntime.CircuitResults<PS, []>>;
  closeCampaign(context: __compactRuntime.CircuitContext<PS>): Promise<__compactRuntime.CircuitResults<PS, []>>;
  claim(context: __compactRuntime.CircuitContext<PS>): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  redeem(context: __compactRuntime.CircuitContext<PS>, nullifier_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
}

export type Ledger = {
  readonly phase: Phase;
  readonly campaignId: Uint8Array;
  readonly issuerCommitment: Uint8Array;
  readonly merchantCommitment: Uint8Array;
  readonly capacity: bigint;
  readonly issued: bigint;
  readonly claimed: bigint;
  readonly redeemed: bigint;
  eligibility: {
    isFull(): boolean;
    checkRoot(rt_0: { field: bigint }): boolean;
    root(): __compactRuntime.MerkleTreeDigest;
    firstFree(): bigint;
    pathForLeaf(index_0: bigint, leaf_0: Uint8Array): __compactRuntime.MerkleTreePath<Uint8Array>;
    findPathForLeaf(leaf_0: Uint8Array): __compactRuntime.MerkleTreePath<Uint8Array> | undefined
  };
  credentials: {
    isEmpty(): boolean;
    size(): bigint;
    member(elem_0: Uint8Array): boolean;
    [Symbol.iterator](): Iterator<Uint8Array>
  };
  vouchers: {
    isEmpty(): boolean;
    size(): bigint;
    member(key_0: Uint8Array): boolean;
    lookup(key_0: Uint8Array): Uint8Array;
    [Symbol.iterator](): Iterator<[Uint8Array, Uint8Array]>
  };
  spent: {
    isEmpty(): boolean;
    size(): bigint;
    member(elem_0: Uint8Array): boolean;
    [Symbol.iterator](): Iterator<Uint8Array>
  };
}

export declare class Contract<PS = any, W extends Witnesses<PS> = Witnesses<PS>> {
  witnesses: W;
  circuits: Circuits<PS>;
  impureCircuits: ImpureCircuits<PS>;
  provableCircuits: ProvableCircuits<PS>;
  constructor(witnesses: W);
  initialState(context: __compactRuntime.ConstructorContext<PS>,
               id_0: Uint8Array,
               issuer_0: Uint8Array,
               merchant_0: Uint8Array,
               limit_0: bigint): Promise<__compactRuntime.ConstructorResult<PS>>;
}

export declare function ledger(state: __compactRuntime.StateValue | __compactRuntime.ChargedState): Ledger;
export declare const pureCircuits: PureCircuits;
export declare const expectedVk: Record<string, string>;
export declare const circuitSignatures: __compactRuntime.CircuitSignatures;
export declare const declaredInterfaces: __compactRuntime.DeclaredInterfaces;

export type Screen = 'overview' | 'pass' | 'issuer' | 'merchant' | 'audit' | 'about';
export type Action = 'registerCredential' | 'openCampaign' | 'closeCampaign' | 'claim' | 'redeem';
export type AuditEvent = {
  sequence: number;
  action: Action;
  at: string;
  digest: string;
  nullifier?: string;
  credential?: string;
  txHash?: string;
};
export type PublicSnapshot = {
  campaign: string;
  phase: 'Registration' | 'Open' | 'Closed';
  capacity: number;
  issued: number;
  claimed: number;
  redeemed: number;
  root: string;
  vouchers: { nullifier: string; commitment: string; spent: boolean }[];
  events: AuditEvent[];
  mode: 'sandbox' | 'midnight-local';
  contractAddress?: string;
};
export type Student = {
  id: string;
  name: string;
  initials: string;
  eligible: boolean;
  secret: string;
  voucher: string;
};
export type SandboxSession = {
  version: 1;
  campaign: string;
  issuer: string;
  merchant: string;
  students: Student[];
  capacity: number;
  log: { action: Action; studentId?: string; value?: string; at: string }[];
};
export type Voucher = { version: 1; campaign: string; nullifier: string; secret: string };

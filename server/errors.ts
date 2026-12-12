const fallback = 'Contract call failed. Check local network availability and the programme rules.';
const messages: readonly [readonly string[], string][] = [
  [
    ['not in the approved', 'credential is not eligible'],
    'This credential is not approved for this round.',
  ],
  [['already claimed'], 'Assistance has already been claimed with this credential.'],
  [['already redeemed'], 'This voucher has already been redeemed.'],
  [['invalid voucher secret'], 'The voucher secret does not match this voucher.'],
  [['capacity reached'], 'This round has reached its voucher limit.'],
  [['not open'], 'This round is not open for new claims.'],
  [['registration is closed'], 'Enrolment is frozen for this round.'],
  [['different round'], 'This voucher belongs to a different round.'],
  [['issuer authorisation'], 'Issuer authorisation is required.'],
  [['merchant authorisation'], 'Only the authorised merchant can redeem this voucher.'],
];

/** Inspect only bounded SDK cause links; return fixed messages, never private error contents. */
export function publicContractError(error: unknown): string {
  const queue: unknown[] = [error];
  const seen = new Set<unknown>();
  for (let inspected = 0; queue.length && inspected < 32; inspected++) {
    const value = queue.shift();
    if (seen.has(value)) continue;
    seen.add(value);
    if (typeof value === 'string') {
      const message = value.toLowerCase();
      const match = messages.find(([needles]) =>
        needles.some((needle) => message.includes(needle)),
      );
      if (match) return match[1];
    } else if (Array.isArray(value)) {
      queue.push(...value.slice(0, 8));
    } else if (value && typeof value === 'object') {
      for (const key of ['message', 'cause', 'error', 'errors', 'reason', 'defect', 'failure']) {
        // Avoid evaluating arbitrary getters on an error or serializing its payload.
        const descriptor = Object.getOwnPropertyDescriptor(value, key);
        if (descriptor && 'value' in descriptor) queue.push(descriptor.value);
      }
    }
  }
  return fallback;
}

import { expect, it } from 'vitest';
import { publicContractError } from '../server/errors';

it('finds nested membership rejection without returning private SDK context', () => {
  const privateValue = 'private-witness-should-never-appear';
  const error = new Error('Circuit execution failed', {
    cause: {
      error: new Error(`This credential is not in the approved eligibility list. ${privateValue}`),
    },
  });
  const message = publicContractError(error);
  expect(message).toBe('This credential is not approved for this round.');
  expect(message).not.toContain(privateValue);
});

it('reports duplicate claims and redemptions through SDK cause wrappers', () => {
  expect(
    publicContractError({ cause: { error: new Error('assistance already claimed this round') } }),
  ).toBe('Assistance has already been claimed with this credential.');
  expect(publicContractError({ cause: [{ message: 'voucher already redeemed' }] })).toBe(
    'This voucher has already been redeemed.',
  );
});

it('bounds cyclic errors, avoids getters, and hides unknown private messages', () => {
  const cyclic: { cause?: unknown } = {};
  cyclic.cause = cyclic;
  Object.defineProperty(cyclic, 'message', {
    get() {
      throw new Error('Getter must not execute');
    },
  });
  const fallback = publicContractError(cyclic);
  expect(fallback).toBe(publicContractError(new Error('sensitive unknown witness data')));
  expect(fallback).not.toContain('sensitive');
});

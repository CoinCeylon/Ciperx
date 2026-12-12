import './env';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { WebSocket } from 'ws';
import pino from 'pino';
import { firstValueFrom, filter, timeout } from 'rxjs';
import {
  FluentWalletBuilder,
  MidnightWalletProvider,
  inMemoryPrivateStateProvider,
  syncWallet,
  type EnvironmentConfiguration,
} from '@midnightntwrk/testkit-js';
import { LedgerParameters } from '@midnightntwrk/midnight-js-protocol/v9';
import { ContractState } from '@midnightntwrk/midnight-js-protocol/v9/compact-runtime';
import { CompiledContract } from '@midnightntwrk/midnight-js-protocol/v9/compact-js';
import { deployContract, submitCallTx } from '@midnightntwrk/midnight-js-contracts';
import { NodeZkConfigProvider } from '@midnightntwrk/midnight-js-node-zk-config-provider';
import { httpClientProofProvider } from '@midnightntwrk/midnight-js-http-client-proof-provider';
import { indexerPublicDataProvider } from '@midnightntwrk/midnight-js-indexer-public-data-provider';
import type { MidnightProviders } from '@midnightntwrk/midnight-js-types';
import {
  Contract,
  ledger,
  Phase,
  pureCircuits,
} from '../contracts/managed/aidpass/contract/index.js';
import { witnesses, type AidPassPrivateState } from '../contracts/witnesses';
import { AidPassSandbox, freshSession, parseVoucher } from '../src/lib/sandbox';
import { hex, unhex } from '../src/lib/encoding';
import type { Action, PublicSnapshot } from '../src/lib/types';

// This runner deliberately supports the isolated local devnet only. It cannot
// spend mainnet or public-testnet funds, and never accepts a remote proof server.
const environment: EnvironmentConfiguration = {
  networkId: 'undeployed',
  walletNetworkId: 'undeployed',
  indexer: 'http://127.0.0.1:8088/api/v4/graphql',
  indexerWS: 'ws://127.0.0.1:8088/api/v4/graphql/ws',
  node: 'http://127.0.0.1:9944',
  nodeWS: 'ws://127.0.0.1:9944',
  proofServer: 'http://127.0.0.1:6300',
  faucet: '',
};
const logger = pino({ level: process.env.LOG_LEVEL ?? 'error' });
const compiled = CompiledContract.make('ciperx-aidpass', Contract<AidPassPrivateState>).pipe(
  CompiledContract.withWitnesses(witnesses),
  CompiledContract.withCompiledFileAssets(resolve('contracts/managed/aidpass')),
);
type Circuit = 'claimNullifier' | 'voucherCommitment' | Action;

export class AidPassNetwork {
  private wallet!: MidnightWalletProvider;
  private providers!: MidnightProviders<Circuit, string, AidPassPrivateState>;
  private engine!: AidPassSandbox;
  private txIds = new Map<number, string>();
  contractAddress = '';
  deployTxId = '';

  async initialize(progress: (message: string) => void = console.log) {
    globalThis.WebSocket = WebSocket as unknown as typeof globalThis.WebSocket;
    const seed =
      process.env.MIDNIGHT_LOCAL_SEED?.trim() ||
      (
        await readFile('.private/local-genesis.seed', 'utf8').catch(() => {
          throw new Error('Run npm run local:prepare before starting the local network client.');
        })
      ).trim();
    if (!/^[a-f0-9]{64}$/i.test(seed)) throw new Error('The local genesis seed must be 32 bytes.');
    progress('Connecting to the isolated Midnight local devnet');
    const fluent = FluentWalletBuilder.forEnvironment(environment).withSeed(seed).withDustOptions({
      ledgerParams: LedgerParameters.initialParameters(),
      additionalFeeOverhead: 1000n,
      feeBlocksMargin: 5,
    });
    const { wallet, seeds, keystore } = await fluent.buildWithoutStarting();
    this.wallet = await MidnightWalletProvider.withWallet(
      logger,
      environment,
      wallet,
      seeds,
      keystore,
    );
    await this.wallet.start(false);
    await syncWallet(wallet, 1000, 180000);
    progress('Waiting for local DUST');
    await firstValueFrom(
      wallet.state().pipe(
        filter((state) => state.dust.availableCoins.length > 0),
        timeout(180000),
      ),
    );
    const assets = resolve('contracts/managed/aidpass');
    const zkConfigProvider = new NodeZkConfigProvider<Circuit>(assets);
    this.providers = {
      privateStateProvider: inMemoryPrivateStateProvider<string, AidPassPrivateState>(),
      publicDataProvider: indexerPublicDataProvider(environment.indexer, environment.indexerWS),
      zkConfigProvider,
      proofProvider: httpClientProofProvider(environment.proofServer, zkConfigProvider),
      walletProvider: this.wallet,
      midnightProvider: this.wallet,
      config: { networkId: 'undeployed', ttlSeconds: 3600 },
    };
    this.engine = await new AidPassSandbox(freshSession()).initialize();
    const session = this.engine.session;
    const initialPrivateState = this.privateState('nethmi', session.issuer);
    progress('Deploying AidPass with the compiled verification keys');
    const deployed = await deployContract(this.providers, {
      compiledContract: compiled,
      privateStateId: 'issuer',
      initialPrivateState,
      args: [
        unhex(session.campaign),
        pureCircuits.roleCommitment(unhex(session.issuer)),
        pureCircuits.roleCommitment(unhex(session.merchant)),
        BigInt(session.capacity),
      ],
    });
    this.contractAddress = deployed.deployTxData.public.contractAddress;
    this.deployTxId = deployed.deployTxData.public.txId;
    // Role secrets are generated at runtime and saved only in an ignored local directory.
    await mkdir('.private', { recursive: true });
    await writeFile(
      '.private/devnet-session.json',
      JSON.stringify({ contractAddress: this.contractAddress, session }, null, 2),
      { mode: 0o600 },
    );
    for (const student of session.students.filter((s) => s.eligible)) {
      progress(`Registering synthetic credential ${student.id}`);
      await this.action('registerCredential', student.id);
    }
    progress('Opening the round');
    await this.action('openCampaign');
    progress(`AidPass ready on local Midnight: ${this.contractAddress}`);
    return this.snapshot();
  }

  private privateState(
    studentId = 'nethmi',
    actor = this.engine.session.issuer,
  ): AidPassPrivateState {
    const student = this.engine.session.students.find((s) => s.id === studentId);
    if (!student) throw new Error('Unknown demonstration credential.');
    return { actor: unhex(actor), student: unhex(student.secret), voucher: unhex(student.voucher) };
  }

  async action(action: Action, studentId?: string, value?: string) {
    const ps = this.privateState(
      studentId,
      action === 'redeem' ? this.engine.session.merchant : this.engine.session.issuer,
    );
    const privateStateId =
      action === 'claim' ? `student:${studentId}` : action === 'redeem' ? 'merchant' : 'issuer';
    await this.providers.privateStateProvider
      .forContract(this.contractAddress)
      .set(privateStateId, ps);
    const common = {
      compiledContract: compiled,
      contractAddress: this.contractAddress,
      privateStateId,
    };
    let tx;
    switch (action) {
      case 'registerCredential':
        tx = await submitCallTx(this.providers, {
          ...common,
          circuitId: action,
          args: [pureCircuits.credentialCommitment(ps.student)],
        });
        break;
      case 'claim':
        tx = await submitCallTx(this.providers, { ...common, circuitId: action });
        break;
      case 'openCampaign':
        tx = await submitCallTx(this.providers, { ...common, circuitId: action });
        break;
      case 'closeCampaign':
        tx = await submitCallTx(this.providers, { ...common, circuitId: action });
        break;
      case 'redeem': {
        const voucher = parseVoucher(value ?? '', this.engine.session.campaign);
        ps.voucher = unhex(voucher.secret);
        await this.providers.privateStateProvider
          .forContract(this.contractAddress)
          .set(privateStateId, ps);
        tx = await submitCallTx(this.providers, {
          ...common,
          circuitId: action,
          args: [unhex(voucher.nullifier)],
        });
        break;
      }
      default:
        throw new Error('Unknown contract action.');
    }
    await this.engine.apply(action, studentId, value);
    this.txIds.set(this.engine.snapshot().events.length, tx.public.txId);
    return this.snapshot();
  }

  async voucherFor(studentId: string) {
    return this.engine.voucherFor(studentId);
  }

  async snapshot(): Promise<PublicSnapshot> {
    if (!this.contractAddress) throw new Error('The local contract is not deployed yet.');
    const read = await this.providers.publicDataProvider.queryContractState(this.contractAddress);
    if (!read) throw new Error('The indexer has not returned the deployed contract.');
    const actual = ledger(read.contractState.deserialize({ v9: ContractState }).data);
    const local = this.engine.snapshot();
    return {
      ...local,
      mode: 'midnight-local',
      contractAddress: this.contractAddress,
      campaign: hex(actual.campaignId),
      phase: Phase[actual.phase] as PublicSnapshot['phase'],
      capacity: Number(actual.capacity),
      issued: Number(actual.issued),
      claimed: Number(actual.claimed),
      redeemed: Number(actual.redeemed),
      root: actual.eligibility.root().field.toString(16),
      vouchers: Array.from(actual.vouchers).map(([key, commitment]) => ({
        nullifier: hex(key),
        commitment: hex(commitment),
        spent: actual.spent.member(key),
      })),
      events: local.events.map((event) => ({ ...event, txHash: this.txIds.get(event.sequence) })),
    };
  }

  async stop() {
    if (this.wallet) await this.wallet.stop();
  }
}

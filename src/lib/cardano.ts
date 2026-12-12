import { BrowserWallet, KoiosProvider, TxBuilder, metadata, output } from '@meshsdk/core';
import type { PublicSnapshot } from './types';
import { auditMetadata } from './audit';

export async function anchorAudit(
  snapshot: PublicSnapshot,
  walletName: string,
  progress: (status: string) => void,
) {
  const wallet = await BrowserWallet.enable(walletName);
  if ((await wallet.getNetworkId()) !== 0)
    throw new Error('Mainnet is disabled. Switch your wallet to Cardano Preprod.');
  const provider = new KoiosProvider('preprod');
  const address = await wallet.getChangeAddress();
  // Testnet network-id alone cannot distinguish Preview from Preprod.
  // Verify that this wallet actually has usable UTxOs on Preprod.
  const walletUtxos = await wallet.getUtxos();
  // A wallet may return an unused change address. Probe an actual wallet
  // input instead, so funded HD wallets are not incorrectly rejected.
  const probe = walletUtxos[0];
  const networkUtxos = probe
    ? await provider.fetchUTxOs(probe.input.txHash, probe.input.outputIndex)
    : [];
  if (
    !walletUtxos.some((w) =>
      networkUtxos.some(
        (n) => n.input.txHash === w.input.txHash && n.input.outputIndex === w.input.outputIndex,
      ),
    )
  ) {
    throw new Error(
      'No matching Preprod UTxOs found. Fund this wallet on Preprod and select Preprod in its settings.',
    );
  }
  const receipt = await auditMetadata(snapshot);
  progress('Building Cardano Preprod receipt');
  const builder = new TxBuilder({ network: 'preprod', provider });
  const built = await builder.build(
    [
      output({ address, value: { lovelace: 2_000_000n } }),
      metadata({ metadataLabel: 2026, value: receipt }),
    ],
    { payer: wallet },
  );
  progress('Review and sign in your Cardano wallet');
  await built.sign();
  progress('Submitting receipt to Cardano Preprod');
  await built.submit();
  return built.txHash;
}

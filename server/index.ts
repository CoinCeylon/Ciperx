import express from 'express';
import { AidPassNetwork } from './midnight';
import type { Action } from '../src/lib/types';

const app = express();
app.disable('x-powered-by');
app.use((request, response, next) => {
  const host = request.headers.host?.split(':')[0];
  const origin = request.headers.origin;
  if (
    !['localhost', '127.0.0.1'].includes(host ?? '') ||
    (origin && !/^http:\/\/(localhost|127\.0\.0\.1):(5173|4173|4310)$/.test(origin))
  ) {
    response.status(403).json({ error: 'This demonstration service only accepts local requests.' });
    return;
  }
  response.setHeader('Cache-Control', 'no-store');
  next();
});
app.use(express.json({ limit: '8kb' }));
const network = new AidPassNetwork();
let ready = false;
let busy = false;
let status = 'Starting local network client';
app.get('/api/health', (_req, res) => res.json({ ready, busy, status, mode: 'midnight-local' }));
app.get('/api/state', async (_req, res) => {
  if (!ready) {
    res.status(503).json({ error: status });
    return;
  }
  try {
    res.json(await network.snapshot());
  } catch {
    res.status(503).json({ error: 'The local indexer is unavailable.' });
  }
});
app.get('/api/voucher/:studentId', async (req, res) => {
  if (!ready) {
    res.status(503).json({ error: status });
    return;
  }
  if (!['nethmi', 'kavindu', 'amaya', 'unregistered'].includes(req.params.studentId)) {
    res.status(400).json({ error: 'Unknown demonstration credential.' });
    return;
  }
  res.json(await network.voucherFor(req.params.studentId));
});
app.post('/api/action', async (req, res) => {
  if (!ready || busy) {
    res.status(409).json({ error: ready ? 'A transaction is already in progress.' : status });
    return;
  }
  const { action, studentId, value } = req.body ?? {};
  if (
    !['registerCredential', 'openCampaign', 'closeCampaign', 'claim', 'redeem'].includes(action) ||
    (studentId !== undefined &&
      !['nethmi', 'kavindu', 'amaya', 'unregistered'].includes(studentId)) ||
    (value !== undefined && typeof value !== 'string')
  ) {
    res.status(400).json({ error: 'Invalid contract action.' });
    return;
  }
  busy = true;
  try {
    res.json(await network.action(action as Action, studentId, value));
  } catch (error) {
    // Do not serialize SDK error causes: they can contain private witness data.
    const message = error instanceof Error ? error.message : '';
    const known = [
      'already claimed',
      'already redeemed',
      'not in the approved',
      'invalid voucher secret',
      'not open',
      'capacity reached',
      'registration is closed',
      'different round',
    ];
    res.status(400).json({
      error: known.find((text) => message.includes(text))
        ? message.slice(0, 220)
        : 'Contract call failed. Check local network availability and the programme rules.',
    });
  } finally {
    busy = false;
  }
});
const listener = app.listen(4310, '127.0.0.1', () =>
  console.log('AidPass local service: http://127.0.0.1:4310'),
);
try {
  await network.initialize((message) => {
    status = message;
    console.log(message);
  });
  ready = true;
} catch (error) {
  status = error instanceof Error ? error.message : 'Local deployment failed';
  console.error(status);
}
for (const signal of ['SIGINT', 'SIGTERM'] as const)
  process.on(signal, () => {
    listener.close();
    void network.stop().finally(() => process.exit(0));
  });

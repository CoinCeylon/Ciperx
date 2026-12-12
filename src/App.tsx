import { useEffect, useState, type ReactNode } from 'react';
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCheck,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  Code2,
  Coffee,
  Copy,
  ExternalLink,
  Eye,
  Fingerprint,
  Heart,
  LayoutDashboard,
  Leaf,
  LoaderCircle,
  LockKeyhole,
  Menu,
  Plus,
  RefreshCw,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AidPassSandbox, createSeededSandbox, freshSession, STORAGE_KEY } from './lib/sandbox';
import { digest, downloadJson, hex, short, unhex } from './lib/encoding';
import { pureCircuits } from '../contracts/managed/aidpass/contract/index.js';
import type { Action, PublicSnapshot, Screen, Voucher } from './lib/types';

const NAV: { id: Screen; label: string; icon: typeof Heart }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'pass', label: 'My AidPass', icon: Fingerprint },
  { id: 'issuer', label: 'Issuer desk', icon: Users },
  { id: 'merchant', label: 'Redeem voucher', icon: ScanLine },
  { id: 'audit', label: 'Public audit', icon: Eye },
];
const LABELS: Record<Action, string> = {
  registerCredential: 'Credential approved',
  openCampaign: 'Round opened',
  closeCampaign: 'Round closed',
  claim: 'Meal voucher claimed',
  redeem: 'Meal voucher redeemed',
};
const MEAL_VALUE = 350;
const money = (value: number) => `LKR ${value.toLocaleString('en-LK')}`;
const api = async <T,>(path: string, body?: unknown): Promise<T> => {
  const response = await fetch(
    `/api/${path}`,
    body === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
  );
  const data = await response.json().catch(() => ({
    error: 'Local Midnight service is unavailable. Start it with npm run server.',
  }));
  if (!response.ok)
    throw new Error(data.error || 'The local service could not complete this action.');
  return data;
};

function Pill({ children, tone = 'green' }: { children: ReactNode; tone?: string }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}
function SectionTitle({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="section-title">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}
function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty">
      <Ticket size={28} />
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

export default function App() {
  const [engine, setEngine] = useState<AidPassSandbox>();
  const [snapshot, setSnapshot] = useState<PublicSnapshot>();
  const [screen, setScreen] = useState<Screen>('overview');
  const [studentId, setStudentId] = useState('nethmi');
  const [voucher, setVoucher] = useState<Voucher | null>(null);
  const [pending, setPending] = useState('');
  const [toast, setToast] = useState<{ text: string; error?: boolean }>();
  const [fatal, setFatal] = useState('');
  const [mobile, setMobile] = useState(false);
  const [mode, setMode] = useState<'sandbox' | 'midnight-local'>('sandbox');
  const [token, setToken] = useState('');
  const [filter, setFilter] = useState('');
  const [capacity, setCapacity] = useState(30);
  const [resetModal, setResetModal] = useState(false);
  const [anchorHash, setAnchorHash] = useState('');
  const [privacy, setPrivacy] = useState(false);
  const [wallets, setWallets] = useState<string[]>([]);
  const [walletModal, setWalletModal] = useState(false);
  const [anchorPending, setAnchorPending] = useState(false);
  const notify = (text: string, error = false) => setToast({ text, error });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const current = stored
          ? await new AidPassSandbox(JSON.parse(stored)).initialize()
          : await createSeededSandbox();
        if (!cancelled) {
          current.save();
          setEngine(current);
          setSnapshot(current.snapshot());
        }
      } catch (error) {
        if (!cancelled) setFatal((error as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(undefined), 6500);
      return () => clearTimeout(timer);
    }
  }, [toast]);
  useEffect(() => {
    let cancelled = false;
    if (engine && snapshot)
      (mode === 'sandbox'
        ? engine.voucherFor(studentId)
        : api<Voucher | null>(`voucher/${studentId}`)
      )
        .then((value) => {
          if (!cancelled) setVoucher(value);
        })
        .catch(() => {
          if (!cancelled) setVoucher(null);
        });
    return () => {
      cancelled = true;
    };
  }, [engine, studentId, snapshot, mode]);

  const run = async (action: Action, id?: string, value?: string) => {
    if (!engine || pending) return;
    setPending(LABELS[action]);
    try {
      const state =
        mode === 'sandbox'
          ? await engine.apply(action, id, value)
          : await api<PublicSnapshot>('action', { action, studentId: id, value });
      if (mode === 'sandbox') engine.save();
      setSnapshot(state);
      notify(
        `${LABELS[action]}. ${mode === 'sandbox' ? 'Local contract checks passed.' : 'Midnight transaction confirmed.'}`,
      );
    } catch (error) {
      notify((error as Error).message.replace(/^.*?failed assert: ?/, ''), true);
    } finally {
      setPending('');
    }
  };

  const switchMode = async () => {
    if (pending || !engine) return;
    if (mode === 'midnight-local') {
      setMode('sandbox');
      setSnapshot(engine.snapshot());
      return;
    }
    setPending('Connecting to local Midnight network');
    try {
      const state = await api<PublicSnapshot>('state');
      setMode('midnight-local');
      setSnapshot(state);
      notify('Connected to the local Midnight blockchain.');
    } catch {
      notify(
        'Start the devnet and run npm run server, then connect again. See README for setup.',
        true,
      );
    } finally {
      setPending('');
    }
  };

  const reset = async (registration = false) => {
    if (mode !== 'sandbox') {
      notify('Restart the local service to create a fresh on-chain round.', true);
      return;
    }
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 256) {
      notify('Choose a capacity between 1 and 256.', true);
      return;
    }
    setPending('Creating a fresh round');
    setResetModal(false);
    try {
      const current = registration
        ? await new AidPassSandbox(freshSession(capacity)).initialize()
        : await createSeededSandbox(freshSession(capacity));
      current.save();
      setEngine(current);
      setSnapshot(current.snapshot());
      setToken('');
      setAnchorHash('');
      setVoucher(null);
      notify(
        registration
          ? 'New round created. Approve credentials, then open the round.'
          : 'Fresh demonstration ready.',
      );
    } catch (e) {
      notify((e as Error).message, true);
    } finally {
      setPending('');
    }
  };

  const exportAudit = async () => {
    if (!snapshot) return;
    const { events, ...state } = snapshot;
    const report = {
      schema: 'aidpass-audit-v1',
      generatedAt: new Date().toISOString(),
      ...state,
      events,
      caveat:
        mode === 'sandbox'
          ? 'Local generated-contract execution only. No ZK proofs or network transactions.'
          : 'Midnight local devnet. No real funds or identities.',
    };
    downloadJson('aidpass-public-audit.json', report);
    notify('Public audit exported. No student credential secrets included.');
  };

  const chooseWallet = () => {
    const providers = (window as unknown as { cardano?: Record<string, { enable?: unknown }> })
      .cardano;
    const installed = Object.entries(providers ?? {})
      .filter(([, value]) => typeof value?.enable === 'function')
      .map(([key]) => key);
    if (!installed.length) {
      notify('Install Lace or Eternl and switch it to Cardano Preprod with test ADA.', true);
      return;
    }
    setWallets(installed);
    setWalletModal(true);
  };

  const anchor = async (walletName: string) => {
    if (!snapshot || !snapshot.events.length) return;
    setWalletModal(false);
    setAnchorPending(true);
    setPending('Preparing Cardano audit receipt');
    try {
      const { anchorAudit } = await import('./lib/cardano');
      const hash = await anchorAudit(snapshot, walletName, (status) => setPending(status));
      setAnchorHash(hash);
      notify(
        'Audit receipt submitted to Cardano Preprod. Open the explorer to check confirmation.',
      );
    } catch (e) {
      notify((e as Error).message, true);
    } finally {
      setPending('');
      setAnchorPending(false);
    }
  };

  if (fatal)
    return (
      <div className="loading">
        <ShieldCheck size={38} />
        <h1>Let’s reset this local session.</h1>
        <p>{fatal}</p>
        <button
          className="button"
          onClick={() => {
            localStorage.removeItem(STORAGE_KEY);
            location.reload();
          }}
        >
          Reset demonstration
        </button>
      </div>
    );
  if (!engine || !snapshot)
    return (
      <div className="loading">
        <ShieldCheck size={42} />
        <h1>A little privacy goes a long way.</h1>
        <p>Preparing your AidPass contract sandbox…</p>
        <LoaderCircle className="spin" />
      </div>
    );
  const student = engine.session.students.find((s) => s.id === studentId)!;
  const mealSpent = snapshot.redeemed * MEAL_VALUE;
  const voucherSpent = voucher
    ? snapshot.vouchers.find((v) => v.nullifier === voucher.nullifier)?.spent
    : false;
  const navigate = (to: Screen) => {
    setScreen(to);
    setMobile(false);
  };
  const recent = [...snapshot.events].reverse();
  const visibleEvents = recent.filter((event) =>
    `${LABELS[event.action]} ${event.digest} ${event.nullifier ?? ''}`
      .toLowerCase()
      .includes(filter.toLowerCase()),
  );
  const eventTable = (limit?: number) => (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ACTIVITY</th>
            <th>PUBLIC REFERENCE</th>
            <th>TIME</th>
            <th>STATUS</th>
          </tr>
        </thead>
        <tbody>
          {visibleEvents.slice(0, limit).map((event) => (
            <tr key={event.sequence}>
              <td>
                <span className={`event-icon ${event.action === 'redeem' ? 'coral' : ''}`}>
                  {event.action === 'redeem' ? <Coffee size={16} /> : <ShieldCheck size={16} />}
                </span>
                <span>{LABELS[event.action]}</span>
              </td>
              <td>
                <code title={event.txHash || event.digest}>
                  {short(event.txHash || event.digest)}
                </code>
              </td>
              <td>
                {new Date(event.at).toLocaleTimeString('en-LK', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </td>
              <td>
                <span className="status-dot" />
                {mode === 'sandbox' ? 'Local check' : 'Confirmed'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!visibleEvents.length && (
        <Empty
          title="No activity yet"
          text="Approve a credential to start this round’s audit trail."
        />
      )}
    </div>
  );

  return (
    <div className="app-shell">
      {mobile && <div className="sidebar-backdrop" onClick={() => setMobile(false)} />}
      <aside className={`sidebar ${mobile ? 'mobile-open' : ''}`}>
        <a
          className="brand"
          href="#"
          onClick={(event) => {
            event.preventDefault();
            navigate('overview');
          }}
        >
          <div className="brand-icon">
            <ShieldCheck size={27} strokeWidth={1.7} />
          </div>
          <div>
            AidPass<span>BY CIPHERX</span>
          </div>
        </a>
        <div className="workspace">
          <span className="workspace-icon">
            <Leaf size={18} />
          </span>
          <div>
            Campus care programme<small>University pilot · Sri Lanka</small>
          </div>
          <ChevronDown size={15} />
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${screen === id ? 'active' : ''}`}
              onClick={() => navigate(id)}
            >
              <Icon size={19} strokeWidth={1.7} />
              {label}
              {id === 'pass' && <span className="nav-badge">{voucher ? 1 : 0}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card">
            <LockKeyhole size={22} />
            <h4>Your story stays yours.</h4>
            <p>Eligibility can be verified without making personal documents public.</p>
            <button onClick={() => setPrivacy(true)}>
              How privacy works <ArrowUpRight size={14} />
            </button>
          </div>
          <button
            className={`nav-item ${screen === 'about' ? 'active' : ''}`}
            onClick={() => navigate('about')}
          >
            <Code2 size={18} />
            How it’s built
            <ArrowUpRight size={15} />
          </button>
          <div className="sidebar-footer">
            <span className="little-logo">C</span>
            <div>
              CipherX<small>Built for UniHack 2026</small>
            </div>
            <span className="version">v0.1</span>
          </div>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu size={21} />
            </button>
            <span>Workspace</span>
            <span>/</span>
            <strong>{NAV.find((n) => n.id === screen)?.label ?? 'How it’s built'}</strong>
          </div>
          <div className="top-actions">
            <button
              className={`mode-button ${mode === 'midnight-local' ? 'live' : ''}`}
              onClick={switchMode}
              disabled={!!pending}
            >
              <span className="status-dot" />
              {mode === 'sandbox' ? 'Local sandbox' : 'Midnight devnet'}
              <ChevronDown size={13} />
            </button>
            <button
              className="icon-button help"
              aria-label="Privacy information"
              onClick={() => setPrivacy(true)}
            >
              <CircleHelp size={19} />
            </button>
            <div className="avatar avatar-top">CP</div>
          </div>
        </header>
        <main>
          <div className="notice">
            <span>
              <Sparkles size={15} />
              {mode === 'sandbox'
                ? 'Explore with synthetic data. Contract checks run locally; no ZK proofs or blockchain transactions are created in this mode.'
                : 'Connected to a local Midnight blockchain. Transactions generate real proofs; all credentials and funds are for testing.'}
            </span>
            <button onClick={() => navigate('about')}>
              Learn more <ArrowRight size={14} />
            </button>
          </div>
          {screen === 'overview' && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">SMALL ACTS. REAL IMPACT.</div>
                  <h1>
                    Care, with dignity.<span className="heading-dot">●</span>
                  </h1>
                  <p>A clearer view of your programme. A little more privacy for everyone.</p>
                </div>
                <button className="button secondary" onClick={exportAudit}>
                  <ArrowDownToLine size={16} />
                  Export report
                </button>
              </div>
              <div className="hero-grid">
                <section className="campaign-card">
                  <div className="campaign-top">
                    <Pill tone="light">
                      <span className="status-dot" />
                      {snapshot.phase === 'Open' ? 'ACTIVE ROUND' : snapshot.phase.toUpperCase()}
                    </Pill>
                    <span>ROUND 01 / CAMPUS CARE</span>
                  </div>
                  <div className="campaign-copy">
                    <h2>
                      A good meal.
                      <br />
                      One less worry.
                    </h2>
                    <p>
                      Private eligibility. One-time meal vouchers.
                      <br />
                      Accountability that respects the person.
                    </p>
                    <button className="button lime" onClick={() => navigate('pass')}>
                      Open my AidPass <ArrowUpRight size={17} />
                    </button>
                  </div>
                  <div className="hero-art" aria-hidden="true">
                    <div className="orbit orbit-one" />
                    <div className="orbit orbit-two" />
                    <div className="art-dots">✦</div>
                    <div className="floating-shield">
                      <ShieldCheck size={64} strokeWidth={1.25} />
                    </div>
                    <span className="art-leaf">
                      <Leaf size={24} />
                    </span>
                    <span className="art-heart">
                      <Heart size={19} fill="currentColor" />
                    </span>
                  </div>
                  <div className="campaign-footer">
                    <span>
                      <Users size={15} /> {snapshot.issued} approved credentials
                    </span>
                    <span>
                      <LockKeyhole size={14} /> Personal data stays private
                    </span>
                  </div>
                </section>
                <section className="impact-card">
                  <div className="impact-icon">
                    <Coffee size={23} />
                  </div>
                  <span className="eyebrow">THIS ROUND’S ALLOCATION</span>
                  <div className="big-number">{money(snapshot.capacity * MEAL_VALUE)}</div>
                  <p>Illustrative programme budget · {money(MEAL_VALUE)} per meal</p>
                  <div className="progress-label">
                    <span>Meals redeemed</span>
                    <strong>
                      {snapshot.redeemed} / {snapshot.capacity}
                    </strong>
                  </div>
                  <div className="progress">
                    <span style={{ width: `${(snapshot.redeemed / snapshot.capacity) * 100}%` }} />
                  </div>
                  <div className="impact-footer">
                    <span>{money(mealSpent)} in meal value</span>
                    <span>{snapshot.capacity - snapshot.redeemed} available</span>
                  </div>
                  <div className="impact-note">
                    <Heart size={15} />
                    <span>Every voucher is one less barrier to learning.</span>
                  </div>
                </section>
              </div>
              <div className="stats-grid">
                {[
                  {
                    label: 'Approved credentials',
                    value: snapshot.issued,
                    text: 'Issuer-verified eligibility',
                    icon: Users,
                    color: 'mint',
                  },
                  {
                    label: 'Vouchers claimed',
                    value: snapshot.claimed,
                    text: 'One per credential, per round',
                    icon: Ticket,
                    color: 'peach',
                  },
                  {
                    label: 'Meals redeemed',
                    value: snapshot.redeemed,
                    text: 'Confirmed by the merchant',
                    icon: Coffee,
                    color: 'lavender',
                  },
                  {
                    label: 'Personal documents public',
                    value: 0,
                    text: 'Only commitments and totals',
                    icon: LockKeyhole,
                    color: 'sand',
                  },
                ].map(({ label, value, text, icon: Icon, color }) => (
                  <section className="stat-card" key={label}>
                    <div className="stat-top">
                      <span>{label}</span>
                      <span className={`stat-icon ${color}`}>
                        <Icon size={19} strokeWidth={1.6} />
                      </span>
                    </div>
                    <strong>{value.toString().padStart(2, '0')}</strong>
                    <small>{text}</small>
                  </section>
                ))}
              </div>
              <div className="lower-grid">
                <section className="panel activity-panel">
                  <SectionTitle eyebrow="AN OPEN RECORD" title="Recent activity">
                    <button className="text-button" onClick={() => navigate('audit')}>
                      View audit trail <ArrowRight size={15} />
                    </button>
                  </SectionTitle>
                  {eventTable(5)}
                </section>
                <section className="panel how-card">
                  <span className="eyebrow">PRIVACY, BUILT IN</span>
                  <h2>
                    Prove enough.
                    <br />
                    Reveal less.
                  </h2>
                  {[
                    {
                      n: '01',
                      title: 'Get verified',
                      text: 'A trusted issuer checks eligibility privately.',
                    },
                    {
                      n: '02',
                      title: 'Claim your support',
                      text: 'Prove membership without sharing your identity.',
                    },
                    {
                      n: '03',
                      title: 'Make it count',
                      text: 'Redeem once. The public sees the totals.',
                    },
                  ].map((item) => (
                    <div className="how-step" key={item.n}>
                      <span>{item.n}</span>
                      <div>
                        <h4>{item.title}</h4>
                        <p>{item.text}</p>
                      </div>
                    </div>
                  ))}
                </section>
              </div>
            </>
          )}

          {screen === 'pass' && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">SUPPORT THAT RESPECTS YOU</span>
                  <h1>Your care. Your privacy.</h1>
                  <p>Get a meal voucher without putting your personal story on display.</p>
                </div>
              </div>
              <div className="demo-selector">
                <div>
                  <Fingerprint size={20} />
                  <div>
                    <strong>Choose a demonstration credential</strong>
                    <small>Fictional profiles, generated locally for this round.</small>
                  </div>
                </div>
                <select
                  aria-label="Demonstration credential"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  disabled={!!pending}
                >
                  {engine.session.students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                      {s.eligible ? ' · approved' : ' · not approved'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="pass-grid">
                <section className="digital-pass">
                  <div className="pass-brand">
                    <ShieldCheck size={25} />
                    <strong>AidPass</strong>
                    <span>CAMPUS CARE</span>
                  </div>
                  <div className="pass-lock">
                    <Fingerprint size={65} strokeWidth={1.1} />
                  </div>
                  <span className="eyebrow">YOUR PRIVATE ELIGIBILITY PASS</span>
                  <h2>
                    Belong. Without
                    <br />
                    being exposed.
                  </h2>
                  <div className="pass-divider" />
                  <div className="pass-details">
                    <div>
                      <small>PROGRAMME</small>
                      <strong>Campus meal support</strong>
                    </div>
                    <Pill tone="light">
                      {voucher
                        ? voucherSpent
                          ? 'Redeemed'
                          : 'Voucher ready'
                        : 'Credential held locally'}
                    </Pill>
                  </div>
                  <div className="pass-fineprint">
                    <LockKeyhole size={12} /> No name or student ID is published with your claim.
                  </div>
                </section>
                <section className="panel claim-panel">
                  <SectionTitle
                    eyebrow="ONE MEAL. ONE LESS WORRY."
                    title={voucher ? 'Your voucher is here.' : 'A little support, privately.'}
                  />
                  <p className="body-copy">
                    Your credential proves that an authorised issuer approved you for this round.
                    The membership path and credential secret remain private.
                  </p>
                  <div className="disclosure-box">
                    <div>
                      <span className="check-circle">
                        <Check size={13} />
                      </span>
                      What the public can see
                    </div>
                    <p>A round-specific claim reference, voucher commitment, and updated totals.</p>
                    <div>
                      <LockKeyhole size={15} />
                      What stays private
                    </div>
                    <p>
                      Your credential secret, membership path, name, ID, and personal documents.
                    </p>
                  </div>
                  {voucher ? (
                    <>
                      <div className={`voucher-result ${voucherSpent ? 'used' : ''}`}>
                        <CheckCheck size={23} />
                        <div>
                          <strong>
                            {voucherSpent
                              ? 'Meal redeemed. Take care of yourself.'
                              : `One meal voucher · ${money(MEAL_VALUE)}`}
                          </strong>
                          <small>Reference {short(voucher.nullifier)}</small>
                        </div>
                      </div>
                      <div className="button-row">
                        <button
                          className="button"
                          disabled={voucherSpent || !!pending}
                          onClick={() => {
                            setToken(JSON.stringify(voucher));
                            navigate('merchant');
                          }}
                        >
                          Redeem at canteen <ArrowRight size={16} />
                        </button>
                        <button
                          className="button secondary"
                          disabled={voucherSpent}
                          onClick={() => downloadJson('aidpass-voucher-private.json', voucher)}
                        >
                          <ArrowDownToLine size={16} />
                          Save voucher
                        </button>
                      </div>
                      <button
                        className="text-button small-test"
                        onClick={() => run('claim', studentId)}
                        disabled={!!pending}
                      >
                        Try claiming again — check duplicate protection <ArrowUpRight size={14} />
                      </button>
                    </>
                  ) : (
                    <button
                      className="button full-width"
                      onClick={() => run('claim', studentId)}
                      disabled={!!pending || snapshot.phase !== 'Open'}
                    >
                      <ShieldCheck size={17} />
                      {pending ||
                        (mode === 'sandbox'
                          ? 'Check eligibility & claim voucher'
                          : 'Generate private proof & claim')}
                      <ArrowRight size={17} />
                    </button>
                  )}
                  <p className="fineprint">
                    {mode === 'sandbox'
                      ? 'Sandbox: compiler-generated checks only. No ZK proof is created.'
                      : 'A real zero-knowledge proof is generated by your local proof server.'}{' '}
                    Personal profiles are synthetic.
                  </p>
                </section>
              </div>
            </>
          )}

          {screen === 'issuer' && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">TRUST STARTS HERE</span>
                  <h1>Issuer desk</h1>
                  <p>
                    Approve eligibility privately. Publish a commitment, never a personal document.
                  </p>
                </div>
                <button
                  className="button secondary"
                  onClick={() => setResetModal(true)}
                  disabled={!!pending}
                >
                  <Plus size={16} />
                  New round
                </button>
              </div>
              <div className="info-banner">
                <ShieldCheck size={21} />
                <p>
                  <strong>The issuer verifies the real-world facts.</strong> This prototype uses
                  fictional applicants. In a pilot, the welfare office checks eligibility and issues
                  one credential per person. Proofs establish membership in that approved list.
                </p>
              </div>
              <section className="panel">
                <SectionTitle eyebrow="ELIGIBILITY REGISTER" title="Approve a credential">
                  <Pill>{snapshot.phase}</Pill>
                </SectionTitle>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>FICTIONAL APPLICANT</th>
                        <th>CREDENTIAL COMMITMENT</th>
                        <th>ASSESSMENT</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>
                    <tbody>
                      {engine.session.students.map((s, index) => {
                        const commitment =
                          mode === 'midnight-local'
                            ? (snapshot.events.filter(
                                (event) => event.action === 'registerCredential',
                              )[index]?.credential ?? '')
                            : hex(pureCircuits.credentialCommitment(unhex(s.secret)));
                        const registered = snapshot.events.some((e) => e.credential === commitment);
                        return (
                          <tr key={s.id}>
                            <td>
                              <div className="person">
                                <span className="avatar">{s.initials}</span>
                                <strong>{s.name}</strong>
                              </div>
                            </td>
                            <td>
                              <code>{commitment ? short(commitment) : 'Not registered'}</code>
                            </td>
                            <td>
                              <Pill tone={s.eligible ? 'green' : 'muted'}>
                                {s.eligible ? 'Meets demo criteria' : 'Not approved'}
                              </Pill>
                            </td>
                            <td>
                              <button
                                className="button small secondary"
                                disabled={
                                  !!pending ||
                                  registered ||
                                  !s.eligible ||
                                  snapshot.phase !== 'Registration'
                                }
                                onClick={() => run('registerCredential', s.id)}
                              >
                                {registered ? (
                                  <>
                                    <Check size={14} />
                                    Approved
                                  </>
                                ) : (
                                  'Approve credential'
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="panel-footer">
                  <p>
                    {snapshot.phase === 'Registration'
                      ? 'Approve credentials, then open the round. Opening freezes the eligibility list.'
                      : 'The eligibility list is frozen for this round. Create a new round to enrol new applicants.'}
                  </p>
                  <button
                    className="button"
                    disabled={
                      !!pending || snapshot.phase !== 'Registration' || snapshot.issued === 0
                    }
                    onClick={() => run('openCampaign')}
                  >
                    Open round <ArrowRight size={16} />
                  </button>
                </div>
              </section>
              <div className="two-grid">
                <section className="panel">
                  <SectionTitle eyebrow="PROGRAMME RULES" title="One round, clear boundaries" />
                  <dl className="rules">
                    <div>
                      <dt>Claim limit</dt>
                      <dd>One per approved credential</dd>
                    </div>
                    <div>
                      <dt>Meal capacity</dt>
                      <dd>{snapshot.capacity} vouchers</dd>
                    </div>
                    <div>
                      <dt>Eligibility list</dt>
                      <dd>Frozen when the round opens</dd>
                    </div>
                    <div>
                      <dt>Personal data on-chain</dt>
                      <dd>None requested by AidPass</dd>
                    </div>
                  </dl>
                </section>
                <section className="panel">
                  <SectionTitle eyebrow="ROUND MANAGEMENT" title="Close claims responsibly" />
                  <p className="body-copy">
                    Closing prevents new claims. Existing vouchers remain redeemable so issued
                    support is still honoured.
                  </p>
                  <button
                    className="button secondary"
                    disabled={!!pending || snapshot.phase !== 'Open'}
                    onClick={() => run('closeCampaign')}
                  >
                    Close this round
                  </button>
                </section>
              </div>
            </>
          )}

          {screen === 'merchant' && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">A WARM MEAL, SIMPLY</span>
                  <h1>Redeem a voucher</h1>
                  <p>Verify a one-time voucher. No student documents needed at the counter.</p>
                </div>
                <Pill>
                  <Coffee size={14} />
                  Authorised campus canteen
                </Pill>
              </div>
              <div className="two-grid">
                <section className="panel redeem-panel">
                  <div className="scanner-icon">
                    <ScanLine size={40} strokeWidth={1.3} />
                  </div>
                  <h2>Ready when you are.</h2>
                  <p className="body-copy">
                    Paste the voucher JSON shared by the student, or load the selected demonstration
                    voucher.
                  </p>
                  <label htmlFor="voucher-input">Private voucher payload</label>
                  <textarea
                    id="voucher-input"
                    rows={6}
                    value={token}
                    placeholder='{"version":1,"campaign":"…","nullifier":"…","secret":"…"}'
                    onChange={(e) => setToken(e.target.value)}
                  />
                  <div className="button-row">
                    <button
                      className="button"
                      disabled={!!pending || !token.trim()}
                      onClick={() => run('redeem', undefined, token)}
                    >
                      <CheckCheck size={17} />
                      Verify & redeem
                    </button>
                    <button
                      className="button secondary"
                      disabled={!voucher || !!pending}
                      onClick={() => {
                        setToken(JSON.stringify(voucher, null, 2));
                        notify('Selected student’s voucher loaded.');
                      }}
                    >
                      Use my voucher
                    </button>
                  </div>
                  <p className="fineprint">
                    <LockKeyhole size={12} />
                    Treat the payload like a bearer voucher. Share it only with the authorised
                    merchant.
                  </p>
                </section>
                <section className="panel">
                  <SectionTitle eyebrow="COUNTER ACTIVITY" title="Meals served" />
                  <div className="served-count">
                    {snapshot.redeemed.toString().padStart(2, '0')}
                    <Coffee size={35} strokeWidth={1.2} />
                  </div>
                  <p className="body-copy">
                    Each voucher is accepted once by the contract. Altered secrets, unknown
                    references, and repeat redemptions fail.
                  </p>
                  <div className="mini-ledger">
                    {snapshot.vouchers.length ? (
                      snapshot.vouchers.map((v) => (
                        <div key={v.nullifier}>
                          <span>
                            <Ticket size={16} />
                            <code>{short(v.nullifier)}</code>
                          </span>
                          <Pill tone={v.spent ? 'muted' : 'green'}>
                            {v.spent ? 'Redeemed' : 'Ready'}
                          </Pill>
                        </div>
                      ))
                    ) : (
                      <Empty
                        title="No vouchers yet"
                        text="Claim your first meal voucher from My AidPass."
                      />
                    )}
                  </div>
                </section>
              </div>
            </>
          )}

          {screen === 'audit' && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">ACCOUNTABILITY WITHOUT EXPOSURE</span>
                  <h1>The impact is public.</h1>
                  <p>The people behind it stay out of the record.</p>
                </div>
                <button className="button secondary" onClick={exportAudit}>
                  <ArrowDownToLine size={16} />
                  Export public audit
                </button>
              </div>
              <div className="audit-summary">
                <div>
                  <span>APPROVED</span>
                  <strong>{snapshot.issued}</strong>
                </div>
                <div>
                  <span>CLAIMED</span>
                  <strong>{snapshot.claimed}</strong>
                </div>
                <div>
                  <span>REDEEMED</span>
                  <strong>{snapshot.redeemed}</strong>
                </div>
                <div>
                  <span>PERSONAL DOCUMENTS PUBLIC</span>
                  <strong>
                    0<LockKeyhole size={23} />
                  </strong>
                </div>
              </div>
              <section className="panel">
                <SectionTitle eyebrow="VERIFIABLE RECORDS" title="Round audit trail">
                  <div className="search">
                    <Search size={16} />
                    <input
                      aria-label="Search audit trail"
                      placeholder="Search activity or reference"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    />
                  </div>
                </SectionTitle>
                {eventTable()}
              </section>
              <div className="two-grid">
                <section className="panel">
                  <SectionTitle eyebrow="INDEPENDENT RECEIPT" title="Anchor to Cardano" />
                  <p className="body-copy">
                    Publish a digest of the aggregate audit on Cardano Preprod. The wallet owner
                    pays the testnet fee; a 2 test ADA output returns to the same wallet. No student
                    credentials or voucher secrets are included.
                  </p>
                  <button
                    className="button"
                    onClick={chooseWallet}
                    disabled={!!pending || anchorPending}
                  >
                    <Wallet size={17} />
                    Connect wallet & anchor <ArrowUpRight size={15} />
                  </button>
                  {anchorHash && (
                    <a
                      className="anchor-link"
                      href={`https://preprod.cardanoscan.io/transaction/${anchorHash}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View submitted receipt <ExternalLink size={14} />
                    </a>
                  )}
                  <p className="fineprint">
                    The receipt records an application-reported snapshot. Cardano does not
                    independently verify the Midnight proof. Sandbox receipts are explicitly marked
                    as sandbox.
                  </p>
                </section>
                <section className="panel">
                  <SectionTitle eyebrow="PUBLIC STATE" title="Inspect the boundaries" />
                  <dl className="rules">
                    <div>
                      <dt>Execution</dt>
                      <dd>
                        {mode === 'sandbox' ? 'Local contract sandbox' : 'Midnight local devnet'}
                      </dd>
                    </div>
                    <div>
                      <dt>Campaign</dt>
                      <dd>
                        <code>{short(snapshot.campaign)}</code>
                      </dd>
                    </div>
                    <div>
                      <dt>Eligibility root</dt>
                      <dd>
                        <code>{short(snapshot.root)}</code>
                      </dd>
                    </div>
                    <div>
                      <dt>Contract address</dt>
                      <dd>
                        <code>
                          {snapshot.contractAddress
                            ? short(snapshot.contractAddress)
                            : 'Not deployed in sandbox'}
                        </code>
                      </dd>
                    </div>
                  </dl>
                  <button
                    className="text-button"
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(snapshot.campaign)
                        .then(() => notify('Campaign reference copied.'))
                        .catch(() => notify('Clipboard unavailable.', true));
                    }}
                  >
                    <Copy size={14} />
                    Copy campaign reference
                  </button>
                </section>
              </div>
            </>
          )}

          {screen === 'about' && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">BUILT TO EARN TRUST</span>
                  <h1>Privacy with a purpose.</h1>
                  <p>AidPass makes campus assistance private to claim and accountable to audit.</p>
                </div>
                <a
                  className="button secondary"
                  href="https://github.com/CoinCeylon/Ciperx"
                  target="_blank"
                  rel="noreferrer"
                >
                  Source on GitHub <ArrowUpRight size={16} />
                </a>
              </div>
              <div className="two-grid">
                <section className="panel">
                  <SectionTitle eyebrow="PRIVATE ELIGIBILITY" title="Midnight + Compact" />
                  <p className="body-copy">
                    The issuer registers salted credential commitments in a Merkle tree, then
                    freezes enrolment. A claimant proves knowledge of an approved secret and its
                    membership path. A campaign-bound nullifier prevents the same credential being
                    used twice.
                  </p>
                  <p className="body-copy">
                    Merchant authorisation and the voucher’s private secret protect redemption. The
                    ledger checks limits, campaign state, membership, and spent status.
                  </p>
                </section>
                <section className="panel">
                  <SectionTitle eyebrow="PUBLIC ACCOUNTABILITY" title="Cardano + audit receipts" />
                  <p className="body-copy">
                    An aggregate snapshot can be anchored as Cardano transaction metadata through a
                    testnet wallet. It includes a campaign identifier, totals, mode, and audit
                    digest.
                  </p>
                  <p className="body-copy">
                    This is an application-mediated audit anchor. It is not a trustless bridge or a
                    Cardano verifier of Midnight proofs.
                  </p>
                </section>
              </div>
              <section className="panel boundaries">
                <SectionTitle eyebrow="HONEST BY DESIGN" title="What this prototype establishes" />
                <div className="three-grid">
                  <div>
                    <ShieldCheck size={25} />
                    <h3>Working contract rules</h3>
                    <p>
                      The sandbox runs compiler-generated Compact code. Devnet mode adds real proof
                      generation, transaction submission, and ledger reads.
                    </p>
                  </div>
                  <div>
                    <LockKeyhole size={25} />
                    <h3>A precise privacy boundary</h3>
                    <p>
                      Credentials and Merkle paths are private to the proof. Timing, transaction
                      payer, and small eligibility groups can still reveal information.
                    </p>
                  </div>
                  <div>
                    <Users size={25} />
                    <h3>A trusted issuer remains</h3>
                    <p>
                      The welfare office must check documents and prevent duplicate enrolment. This
                      demonstration’s role switcher is not production access control.
                    </p>
                  </div>
                </div>
              </section>
              <section className="panel">
                <SectionTitle
                  eyebrow="A PRACTICAL FIRST PILOT"
                  title="One campus. One canteen. One sponsor."
                />
                <p className="body-copy">
                  A university welfare office approves eligibility. A campus canteen honours
                  vouchers. A CSR sponsor or NGO pays for meals, with a programme fee funding
                  operation. A small pilot can measure enrolment time, redemption success,
                  administrative effort, and whether students trust the privacy model.
                </p>
                <div className="button-row">
                  <a
                    className="text-button"
                    href="https://github.com/CoinCeylon/Ciperx/blob/main/docs/ADOPTION.md"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Read the adoption brief <ArrowUpRight size={15} />
                  </a>
                  <a
                    className="text-button"
                    href="https://github.com/CoinCeylon/Ciperx/blob/main/docs/ARCHITECTURE.md"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Read the architecture <ArrowUpRight size={15} />
                  </a>
                </div>
              </section>
            </>
          )}
          <footer className="main-footer">
            <span>
              <ShieldCheck size={14} />
              AidPass by CipherX
            </span>
            <span>
              Built on Midnight & Cardano <span className="footer-dot">·</span> Test networks only
            </span>
            <a href="https://github.com/CoinCeylon/Ciperx" target="_blank" rel="noreferrer">
              Open source <ArrowUpRight size={12} />
            </a>
          </footer>
        </main>
      </div>
      {toast && (
        <div
          role={toast.error ? 'alert' : 'status'}
          className={`toast ${toast.error ? 'error' : ''}`}
        >
          {toast.error ? <ShieldCheck size={20} /> : <Check size={20} />}
          <span>{toast.text}</span>
          <button
            className="icon-button"
            aria-label="Dismiss notification"
            onClick={() => setToast(undefined)}
          >
            <X size={17} />
          </button>
        </div>
      )}
      {pending && (
        <div className="pending-bar" role="status">
          <LoaderCircle className="spin" size={16} />
          {pending}
          {mode === 'midnight-local' &&
            ' · proof generation and confirmation can take a few minutes'}
        </div>
      )}
      {(privacy || resetModal || walletModal) && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setPrivacy(false);
            setResetModal(false);
            setWalletModal(false);
          }}
        >
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={
              privacy
                ? 'How privacy works'
                : resetModal
                  ? 'Create a new demonstration round'
                  : 'Choose a Cardano wallet'
            }
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="icon-button modal-close"
              aria-label="Close dialog"
              onClick={() => {
                setPrivacy(false);
                setResetModal(false);
                setWalletModal(false);
              }}
            >
              <X size={20} />
            </button>
            {privacy ? (
              <>
                <LockKeyhole size={34} />
                <h2>Your story stays yours.</h2>
                <p>
                  AidPass checks membership in an issuer-approved eligibility list. Your credential
                  secret and membership path are private inputs, while the public sees a claim
                  reference and programme totals.
                </p>
                <p>
                  This demonstration uses synthetic profiles and stores its sandbox secrets in this
                  browser. For real use, each participant needs separate private storage and access
                  control. The issuer still verifies real-world eligibility.
                </p>
                <button
                  className="button"
                  onClick={() => {
                    setPrivacy(false);
                    navigate('about');
                  }}
                >
                  Explore the architecture <ArrowRight size={16} />
                </button>
              </>
            ) : resetModal ? (
              <>
                <RefreshCw size={30} />
                <h2>A fresh start.</h2>
                <p>
                  Create a new local demonstration round. This replaces this browser’s sandbox,
                  credentials, and activity. Existing blockchain transactions remain unchanged.
                </p>
                <label htmlFor="capacity">Meal voucher capacity</label>
                <input
                  id="capacity"
                  type="number"
                  min="1"
                  max="256"
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                />
                <div className="button-row">
                  <button className="button" onClick={() => reset(true)}>
                    Create empty round
                  </button>
                  <button className="button secondary" onClick={() => reset(false)}>
                    Load sample round
                  </button>
                </div>
              </>
            ) : (
              <>
                <Wallet size={32} />
                <h2>Choose a testnet wallet</h2>
                <p>
                  Switch your wallet to Cardano Preprod first. Review the metadata and fee in your
                  wallet before signing.
                </p>
                {wallets.map((name) => (
                  <button
                    key={name}
                    className="button full-width wallet-choice"
                    onClick={() => anchor(name)}
                  >
                    {name}
                    <ArrowUpRight size={16} />
                  </button>
                ))}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

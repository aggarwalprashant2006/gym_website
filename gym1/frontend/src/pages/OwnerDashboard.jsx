import { useState } from 'react';
import { api } from '../api/client';
import {
  addDays,
  fmtD,
  fmtM,
  memberStatus,
  money,
  parseFeatures,
  parseTimings,
  safeImg,
  shiftMonth,
  shrinkImage,
  todayStr,
  waLink,
} from '../utils/format';
import { downloadReceiptPDF, downloadReportPDF, monthReport } from '../utils/pdf';
import { Banners } from '../components/Banners';
import {
  BatchesList,
  ConfirmButton,
  MemberTable,
  MessagesList,
  StatCard,
  TabsBar,
} from '../components/DashboardWidgets';
import { TrainerCard } from '../components/TrainerCard';

export function OwnerDashboard({ state, onRefresh, onToast }) {
  const {
    config: g = {},
    plans = [],
    offers = [],
    holidays = [],
    trainers = [],
    members = [],
    batches = [],
    payments = [],
    messages = [],
    leads = [],
    gallery = [],
    stories = [],
  } = state;

  const feats = parseFeatures(g);
  const [tab, setTab] = useState('dash');
  const [period, setPeriod] = useState('today');
  const [fromDate, setFromDate] = useState(todayStr());
  const [toDate, setToDate] = useState(todayStr());
  const [reportMonth, setReportMonth] = useState(todayStr().slice(0, 7));

  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [payMember, setPayMember] = useState(null);
  const [collectForm, setCollectForm] = useState({
    amount: plans[0]?.price ?? 800,
    months: plans[0]?.months ?? 1,
    date: todayStr(),
    mode: 'offline',
  });

  const [newMember, setNewMember] = useState({
    name: '',
    phone: '',
    pin: '',
    batchId: '',
    refCode: '',
    paid: true,
    amount: plans[0]?.price ?? 800,
    months: plans[0]?.months ?? 1,
    date: todayStr(),
    mode: 'offline',
  });

  const [editTrainer, setEditTrainer] = useState(null);
  const [trainerForm, setTrainerForm] = useState({});
  const [editBatch, setEditBatch] = useState(null);
  const [batchForm, setBatchForm] = useState({ name: '', time: '', days: '', trainerId: '', memberIds: [] });

  const [bundlePlans, setBundlePlans] = useState(plans);
  const [bundleOffers, setBundleOffers] = useState(offers);
  const [bundleHolidays, setBundleHolidays] = useState(holidays);
  const [refBonusDays, setRefBonusDays] = useState(g.referralBonusDays ?? 7);
  const [refText, setRefText] = useState(g.referralText || '');

  const [emerg, setEmerg] = useState({
    closed: !!g.emergencyClosed,
    date: g.emergencyDate || todayStr(),
    reopen: g.emergencyReopen || '',
    message: g.emergencyMessage || '',
  });
  const initTimings = parseTimings(g);
  const [gymInfo, setGymInfo] = useState({
    name: g.name || '',
    tagline: g.tagline || '',
    address: g.address || '',
    landmark: g.landmark || '',
    mapLink: g.mapLink || '',
    trialText: g.trialText || '',
    t0d: initTimings[0]?.days || '',
    t0t: initTimings[0]?.time || '',
    t1d: initTimings[1]?.days || '',
    t1t: initTimings[1]?.time || '',
    t2d: initTimings[2]?.days || '',
    t2t: initTimings[2]?.time || '',
  });
  const [ownerProf, setOwnerProf] = useState({
    ownerName: g.ownerName || '',
    ownerPhone: g.ownerPhone || '',
    ownerWhatsapp: g.ownerWhatsapp || '',
    ownerEmail: g.ownerEmail || '',
    ownerBio: g.ownerBio || '',
    ownerPhoto: '',
    storyTitle: g.storyTitle || '',
    storyText: g.storyText || '',
    newPin: '',
  });
  const [upiForm, setUpiForm] = useState({ upiId: g.upiId || '', upiName: g.upiName || g.name || '' });
  const [galForm, setGalForm] = useState({ photo: '', caption: '' });
  const [storyForm, setStoryForm] = useState({ name: '', result: '', months: '', before: '', after: '', text: '' });

  const pendCount = payments.filter((p) => p.status === 'PENDING').length;
  const alertCount = members.filter((m) => memberStatus(m).cls !== 'ok').length;
  const newLeadsCount = leads.filter((l) => l.status !== 'DONE').length;
  const openMsgCount = messages.filter((m) => m.status !== 'DONE' && !m.reply).length;

  const tabs = [
    ['dash', 'Revenue', pendCount || ''],
    ['report', 'Report Card'],
    ['members', 'Fee Status', alertCount || ''],
    ['add', 'Add Member'],
    ['leads', 'Trials & Leads', newLeadsCount || ''],
    ['msgs', 'Messages', openMsgCount || ''],
    ['trainers', 'Trainers & Batches'],
    ['offers', 'Plans & Offers'],
    ['site', 'Website Content'],
  ];

  const t = todayStr();
  let range = [t, t];
  if (period === 'week') {
    const wd = (new Date().getDay() + 6) % 7;
    range = [addDays(t, -wd), t];
  } else if (period === 'month') range = [t.slice(0, 7) + '-01', t];
  else if (period === 'all') range = ['0000-00-00', '9999-12-31'];
  else if (period === 'custom') range = [fromDate || t, toDate || t];

  const paidAll = payments.filter((p) => !p.status || p.status === 'PAID');
  const periodPays = paidAll.filter((p) => p.date >= range[0] && p.date <= range[1]);
  const cashPays = periodPays.filter((p) => p.mode !== 'online');
  const onlinePays = periodPays.filter((p) => p.mode === 'online');
  const pendingPays = payments.filter((p) => p.status === 'PENDING');
  const sum = (arr) => arr.reduce((s, p) => s + (Number(p.amount) || 0), 0);

  const run = async (fn, msg) => {
    try {
      await fn();
      if (msg) onToast(msg);
      await onRefresh();
      return true;
    } catch (err) {
      onToast(err.message);
      return false;
    }
  };

  function openNewTrainer() {
    setEditTrainer('new');
    setTrainerForm({ name: '', phone: '', whatsapp: '', specialty: '', experienceYears: '', timing: '', pin: '', qualifications: '', bio: '', photo: '' });
  }
  function openEditTrainer(tr) {
    setEditTrainer(tr.id);
    setTrainerForm({
      name: tr.name || '',
      phone: tr.phone || '',
      whatsapp: tr.whatsapp || '',
      specialty: tr.specialty || '',
      experienceYears: tr.experienceYears ?? '',
      timing: tr.timing || '',
      pin: '',
      qualifications: tr.qualifications || '',
      bio: tr.bio || '',
      photo: '',
    });
  }
  function openNewBatch() {
    setEditBatch('new');
    setBatchForm({ name: '', time: '', days: '', trainerId: '', memberIds: [] });
  }
  function openEditBatch(b) {
    setEditBatch(b.id);
    setBatchForm({
      name: b.name || '',
      time: b.time || '',
      days: b.days || '',
      trainerId: b.trainerId || '',
      memberIds: b.memberIds || [],
    });
  }

  const report = monthReport(reportMonth, payments, members, leads);

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-16">
      <Banners gym={g} holidays={holidays} />
      <TabsBar
        tabs={tabs}
        active={tab}
        onSelect={(id) => {
          setTab(id);
          setPayMember(null);
          if (id === 'offers') {
            setBundlePlans(plans);
            setBundleOffers(offers);
            setBundleHolidays(holidays);
            setRefBonusDays(g.referralBonusDays ?? 7);
            setRefText(g.referralText || '');
          }
        }}
      />

      <div className="mt-6 flex flex-col gap-5">
        {tab === 'dash' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Revenue Dashboard</h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap gap-2">
                {[
                  ['today', 'Today'],
                  ['week', 'This Week'],
                  ['month', 'This Month'],
                  ['all', 'All Time'],
                  ['custom', 'Custom'],
                ].map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setPeriod(k)}
                    className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
                      period === k ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-gym-line bg-gym-surface'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              {period === 'custom' && (
                <div className="flex items-center gap-2 text-xs text-gym-muted">
                  <span>From</span>
                  <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="input-gym !w-auto" />
                  <span>To</span>
                  <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="input-gym !w-auto" />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard eyebrow="Cash Collection" value={money(sum(cashPays))} sub={`${cashPays.length} payments`} />
              <StatCard eyebrow="Online Collection" value={money(sum(onlinePays))} sub={`${onlinePays.length} payments`} />
              <StatCard
                lead
                eyebrow="Grand Total"
                value={money(sum(periodPays))}
                sub={range[0] === range[1] ? fmtD(range[0]) : period === 'all' ? 'All time' : `${fmtD(range[0])} – ${fmtD(range[1])}`}
              />
              <StatCard eyebrow="Transactions" value={periodPays.length} sub={`${new Set(periodPays.map((p) => p.memberId)).size} members`} />
            </div>

            {pendingPays.length > 0 && (
              <div className="panel-gym flex flex-col gap-3">
                <h3 className="font-display text-xl font-black uppercase">Verify UPI Payments ({pendingPays.length})</h3>
                <p className="text-sm text-gym-muted">
                  Members submitted UTR numbers after paying online. Confirm in your UPI/bank app and approve below.
                </p>
                <div className="overflow-x-auto rounded-xl border border-gym-line">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-gym-line text-left font-display text-xs uppercase tracking-wider text-gym-muted">
                        <th className="p-3">Member</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Months</th>
                        <th className="p-3">UTR / Ref</th>
                        <th className="p-3">Date</th>
                        <th className="p-3" />
                      </tr>
                    </thead>
                    <tbody>
                      {pendingPays.map((p) => (
                        <tr key={p.id} className="border-b border-gym-line last:border-0">
                          <td className="p-3">{p.memberName}</td>
                          <td className="p-3 font-mono">{money(p.amount)}</td>
                          <td className="p-3">{p.months}</td>
                          <td className="p-3 font-mono">{p.utr}</td>
                          <td className="p-3">{fmtD(p.date)}</td>
                          <td className="whitespace-nowrap p-3">
                            <div className="flex gap-1.5">
                              <button type="button" onClick={() => run(() => api.approvePayment(p.id), 'Payment approved and membership updated')} className="btn-3d okb small">
                                Approve
                              </button>
                              <ConfirmButton label="Reject" onConfirm={() => run(() => api.rejectPayment(p.id), 'Payment rejected')} />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {periodPays.length ? (
              <div className="overflow-x-auto rounded-[14px] border border-gym-line bg-gym-surface">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-gym-line text-left font-display text-xs uppercase tracking-wider text-gym-muted">
                      <th className="p-3">Date</th>
                      <th className="p-3">Member</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Gateway / Mode</th>
                      <th className="p-3">Ref / Order ID</th>
                      <th className="p-3">Valid Until</th>
                      <th className="p-3">Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {periodPays.slice(0, 200).map((p) => (
                      <tr key={p.id} className="border-b border-gym-line last:border-0">
                        <td className="p-3">{fmtD(p.date)}</td>
                        <td className="p-3">
                          <div className="font-semibold">{p.memberName}</div>
                          {p.planName && <div className="text-xs text-gym-muted">{p.planName}</div>}
                        </td>
                        <td className="p-3 font-mono">{money(p.amount)}</td>
                        <td className="p-3">
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.mode === 'online' ? 'bg-[#12301f] text-[#4fd18b]' : 'bg-gym-surface3'}`}>
                            {p.gateway || (p.mode === 'online' ? 'Online' : 'Cash')}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-xs text-gym-muted">
                          {p.gatewayPaymentId || p.orderId || p.utr || p.receiptNo || '—'}
                        </td>
                        <td className="p-3">{fmtD(p.validTill)}</td>
                        <td className="p-3">
                          <button type="button" onClick={() => downloadReceiptPDF(p, g, members)} className="btn-3d soft small">
                            PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-[14px] border-2 border-dashed border-gym-line p-6 text-center text-gym-muted">
                No payments recorded for this period.
              </div>
            )}

            {payments.some((p) => p.gateway === 'RAZORPAY' || p.status === 'FAILED') && (
              <div className="panel-gym flex flex-col gap-3">
                <h3 className="font-display text-lg font-black uppercase">Razorpay &amp; Online Order Log</h3>
                <div className="overflow-x-auto rounded-xl border border-gym-line">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-gym-line text-left font-display uppercase tracking-wider text-gym-muted">
                        <th className="p-2.5">Customer</th>
                        <th className="p-2.5">Plan</th>
                        <th className="p-2.5">Amount</th>
                        <th className="p-2.5">Order ID</th>
                        <th className="p-2.5">Payment ID</th>
                        <th className="p-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments
                        .filter((p) => p.gateway === 'RAZORPAY' || p.status === 'FAILED')
                        .slice(0, 30)
                        .map((p) => (
                          <tr key={p.id} className="border-b border-gym-line last:border-0">
                            <td className="p-2.5">{p.memberName}{p.customerPhone ? ` (${p.customerPhone})` : ''}</td>
                            <td className="p-2.5">{p.planName || `${p.months}M`}</td>
                            <td className="p-2.5 font-mono">{money(p.amount)}</td>
                            <td className="p-2.5 font-mono">{p.orderId || '—'}</td>
                            <td className="p-2.5 font-mono">{p.gatewayPaymentId || '—'}</td>
                            <td className="p-2.5">
                              <span
                                className={`rounded-full px-2 py-0.5 font-semibold ${
                                  p.status === 'PAID'
                                    ? 'bg-[#12301f] text-[#4fd18b]'
                                    : p.status === 'PENDING'
                                      ? 'bg-[#35280f] text-[#f3b54a]'
                                      : 'bg-[#3a1715] text-[#ff7b72]'
                                }`}
                              >
                                {p.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'report' && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Report Card</h2>
              <div className="flex gap-2">
                <input type="month" value={reportMonth} onChange={(e) => setReportMonth(e.target.value)} className="input-gym !w-auto" />
                <button type="button" onClick={() => downloadReportPDF(reportMonth, g, payments, members, leads)} className="btn-3d small">
                  Download PDF
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <StatCard lead eyebrow={`Grade · ${fmtM(reportMonth)}`} value={report.grade} sub={`${report.activePct}% members active`} />
              <StatCard
                eyebrow="Grand Total"
                value={money(report.total)}
                sub={report.change == null ? 'No previous month data' : `${report.change >= 0 ? '▲ ' : '▼ '}${Math.abs(report.change)}% vs last month`}
              />
              <StatCard eyebrow="Cash / Online" value={`${money(report.cash)} / ${money(report.online)}`} sub={`${report.count} transactions`} />
              <StatCard eyebrow="Members" value={report.newMembers} sub={`new · ${report.payers} paid · ${report.expired} expired`} />
              <StatCard eyebrow="Enquiries" value={report.trials + report.contacts} sub={`${report.trials} trials · ${report.contacts} contact`} />
            </div>

            <div className="panel-gym flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-black uppercase">Last 6 Months</h3>
                <div className="flex gap-4 text-xs text-gym-muted">
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#6b6e78]" />Cash</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[var(--accent)]" />Online</span>
                </div>
              </div>
              {(() => {
                const months = Array.from({ length: 6 }, (_, i) => shiftMonth(reportMonth, i - 5));
                const bars = months.map((m) => {
                  const ps = paidAll.filter((p) => String(p.date).startsWith(m));
                  return { m, cash: sum(ps.filter((p) => p.mode !== 'online')), on: sum(ps.filter((p) => p.mode === 'online')) };
                });
                const max = Math.max(1, ...bars.map((d) => d.cash + d.on));
                const p10 = Math.pow(10, Math.floor(Math.log10(max)));
                const nice = Math.ceil(max / p10) * p10;
                const W = 600, H = 230, L = 60, B = 30, T = 12, bw = 46, step = (W - L - 10) / 6;
                const y = (v) => H - B - (v / nice) * (H - B - T);
                return (
                  <svg className="h-auto w-full" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Last 6 months collection">
                    {[0, nice / 2, nice].map((tk) => (
                      <g key={tk}>
                        <line x1={L} x2={W - 10} y1={y(tk)} y2={y(tk)} stroke="var(--line)" />
                        <text x={L - 8} y={y(tk) + 4} textAnchor="end" fill="var(--muted)" fontSize="11">
                          {tk >= 1000 ? `${(tk / 1000).toLocaleString('en-IN')}k` : tk}
                        </text>
                      </g>
                    ))}
                    {bars.map((d, i) => {
                      const x = L + step * i + (step - bw) / 2;
                      return (
                        <g key={d.m}>
                          <rect x={x} y={y(d.cash)} width={bw} height={H - B - y(d.cash)} rx="2" fill="#6b6e78" />
                          <rect x={x} y={y(d.cash + d.on)} width={bw} height={y(d.cash) - y(d.cash + d.on)} rx="2" fill="var(--accent)" />
                          <text x={x + bw / 2} y={H - 10} textAnchor="middle" fill="var(--muted)" fontSize="11">
                            {fmtM(d.m)}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                );
              })()}
            </div>
          </>
        )}

        {tab === 'members' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Member Fee Status</h2>
            </div>
            {payMember && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await run(() => api.collectPayment({ memberId: payMember.id, ...collectForm }), 'Payment saved');
                  if (ok) setPayMember(null);
                }}
                className="panel-gym flex flex-col gap-3"
              >
                <h3 className="font-display text-xl font-black uppercase">Collect Fee: {payMember.name}</h3>
                <p className="text-sm text-gym-muted">
                  Currently valid until: {fmtD(payMember.validTill)}. If days remain, the new duration extends from that date.
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                    Plan
                    <select
                      onChange={(e) => {
                        const pl = plans[Number(e.target.value)];
                        if (pl) setCollectForm({ ...collectForm, amount: pl.price, months: pl.months });
                      }}
                      className="input-gym"
                    >
                      {plans.map((p, i) => (
                        <option key={p.id || i} value={i}>{p.name} — {money(p.price)}</option>
                      ))}
                      <option value="custom">Custom</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                    Amount (₹)
                    <input type="number" min="0" required value={collectForm.amount} onChange={(e) => setCollectForm({ ...collectForm, amount: Number(e.target.value) })} className="input-gym" />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                    Months
                    <input type="number" min="1" max="24" required value={collectForm.months} onChange={(e) => setCollectForm({ ...collectForm, months: Number(e.target.value) })} className="input-gym" />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                    Payment Date
                    <input type="date" required value={collectForm.date} onChange={(e) => setCollectForm({ ...collectForm, date: e.target.value })} className="input-gym" />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                    Mode
                    <select value={collectForm.mode} onChange={(e) => setCollectForm({ ...collectForm, mode: e.target.value })} className="input-gym">
                      <option value="offline">Cash / Offline</option>
                      <option value="online">Online (UPI/Card)</option>
                    </select>
                  </label>
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="btn-3d">Save Payment</button>
                  <button type="button" onClick={() => setPayMember(null)} className="btn-3d soft">Cancel</button>
                </div>
              </form>
            )}
            <MemberTable
              members={members}
              batches={batches}
              gymName={g.name}
              filter={filter}
              search={search}
              canManage
              onFilter={setFilter}
              onSearch={setSearch}
              onCollectFee={(m) => {
                setPayMember(m);
                setCollectForm({ amount: plans[0]?.price ?? 800, months: plans[0]?.months ?? 1, date: todayStr(), mode: 'offline' });
              }}
              onDeleteMember={(id) => run(() => api.deleteMember(id), 'Member removed')}
            />
          </>
        )}

        {tab === 'add' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Add New Member</h2>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await run(
                  () =>
                    api.addMember({
                      ...newMember,
                      batchId: newMember.batchId ? Number(newMember.batchId) : null,
                    }),
                  'Member added'
                );
                if (ok) {
                  setNewMember({
                    name: '',
                    phone: '',
                    pin: '',
                    batchId: '',
                    refCode: '',
                    paid: true,
                    amount: plans[0]?.price ?? 800,
                    months: plans[0]?.months ?? 1,
                    date: todayStr(),
                    mode: 'offline',
                  });
                  setTab('members');
                }
              }}
              className="panel-gym flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Full Name
                  <input required maxLength={60} value={newMember.name} onChange={(e) => setNewMember({ ...newMember, name: e.target.value })} className="input-gym" />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Mobile Number
                  <input required inputMode="tel" maxLength={15} value={newMember.phone} onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })} className="input-gym" />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Login PIN (4–6 digits)
                  <input required inputMode="numeric" pattern="[0-9]{4,6}" maxLength={6} value={newMember.pin} onChange={(e) => setNewMember({ ...newMember, pin: e.target.value })} className="input-gym" />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Batch
                  <select value={newMember.batchId} onChange={(e) => setNewMember({ ...newMember, batchId: e.target.value })} className="input-gym">
                    <option value="">None</option>
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name} ({b.time})</option>
                    ))}
                  </select>
                </label>
                {feats.referral && (
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                    Referral Code (optional)
                    <input maxLength={20} value={newMember.refCode} onChange={(e) => setNewMember({ ...newMember, refCode: e.target.value })} className="input-gym" />
                  </label>
                )}
                <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2 lg:col-span-3">
                  <input type="checkbox" checked={newMember.paid} onChange={(e) => setNewMember({ ...newMember, paid: e.target.checked })} className="h-4 w-4 accent-[var(--accent)]" />
                  Payment received now
                </label>
                {newMember.paid && (
                  <>
                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                      Plan
                      <select
                        onChange={(e) => {
                          const pl = plans[Number(e.target.value)];
                          if (pl) setNewMember({ ...newMember, amount: pl.price, months: pl.months });
                        }}
                        className="input-gym"
                      >
                        {plans.map((p, i) => (
                          <option key={p.id || i} value={i}>{p.name} — {money(p.price)}</option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                      Amount (₹)
                      <input type="number" min="0" required value={newMember.amount} onChange={(e) => setNewMember({ ...newMember, amount: Number(e.target.value) })} className="input-gym" />
                    </label>
                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                      Months
                      <input type="number" min="1" max="24" required value={newMember.months} onChange={(e) => setNewMember({ ...newMember, months: Number(e.target.value) })} className="input-gym" />
                    </label>
                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                      Payment Date
                      <input type="date" required value={newMember.date} onChange={(e) => setNewMember({ ...newMember, date: e.target.value })} className="input-gym" />
                    </label>
                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                      Mode
                      <select value={newMember.mode} onChange={(e) => setNewMember({ ...newMember, mode: e.target.value })} className="input-gym">
                        <option value="offline">Cash / Offline</option>
                        <option value="online">Online (UPI/Card)</option>
                      </select>
                    </label>
                  </>
                )}
              </div>
              <button type="submit" className="btn-3d self-start">Add Member</button>
            </form>
          </>
        )}

        {tab === 'leads' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Free Trials &amp; Enquiries</h2>
            </div>
            {leads.length ? (
              <div className="overflow-x-auto rounded-[14px] border border-gym-line bg-gym-surface">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-gym-line text-left font-display text-xs uppercase tracking-wider text-gym-muted">
                      <th className="p-3">Type</th>
                      <th className="p-3">Name</th>
                      <th className="p-3">Mobile</th>
                      <th className="p-3">Details</th>
                      <th className="p-3">Status</th>
                      <th className="p-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((l) => (
                      <tr key={l.id} className="border-b border-gym-line last:border-0">
                        <td className="p-3">{l.type === 'TRIAL' ? 'Free Trial' : 'Enquiry'}</td>
                        <td className="p-3 font-semibold">{l.name}</td>
                        <td className="p-3 font-mono">{l.phone}</td>
                        <td className="p-3">
                          {l.type === 'TRIAL'
                            ? `${fmtD(l.date)} · ${l.slot} · ${l.goal}${l.plan ? ` · ${l.plan}` : ''}`
                            : l.msg}
                        </td>
                        <td className="p-3">{l.status === 'DONE' ? 'Done' : 'New'}</td>
                        <td className="whitespace-nowrap p-3">
                          <div className="flex gap-1.5">
                            <a href={waLink(l.phone, `Hello ${l.name}, reaching out from ${g.name}.`)} target="_blank" rel="noopener noreferrer" className="btn-3d wa small">
                              WhatsApp
                            </a>
                            {l.status !== 'DONE' && (
                              <button type="button" onClick={() => run(() => api.markLeadDone(l.id), 'Marked as done')} className="btn-3d okb small">
                                Done
                              </button>
                            )}
                            <ConfirmButton onConfirm={() => run(() => api.deleteLead(l.id), 'Entry deleted')} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-[14px] border-2 border-dashed border-gym-line p-6 text-center text-gym-muted">
                No free trial bookings or enquiries yet.
              </div>
            )}
          </>
        )}

        {tab === 'msgs' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Member Messages</h2>
            </div>
            <MessagesList
              messages={messages}
              trainers={trainers}
              canReply
              onReply={(id, txt) => run(() => api.replyMessage(id, txt), 'Reply sent')}
              onResolve={(id) => run(() => api.resolveMessage(id), 'Marked as resolved')}
            />
          </>
        )}

        {tab === 'trainers' && (
          <>
            <div className="flex items-end justify-between border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Trainers</h2>
              <button type="button" onClick={openNewTrainer} className="btn-3d small">+ New Trainer</button>
            </div>
            {editTrainer && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const payload = {
                    ...trainerForm,
                    experienceYears: trainerForm.experienceYears === '' ? null : Number(trainerForm.experienceYears),
                  };
                  const ok = await run(
                    () => (editTrainer === 'new' ? api.addTrainer(payload) : api.updateTrainer(editTrainer, payload)),
                    editTrainer === 'new' ? 'Trainer added' : 'Trainer updated'
                  );
                  if (ok) setEditTrainer(null);
                }}
                className="panel-gym flex flex-col gap-3"
              >
                <h3 className="font-display text-xl font-black uppercase">{editTrainer === 'new' ? 'New Trainer' : 'Edit Trainer'}</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <label className="flex flex-col gap-1 text-xs text-gym-muted">Full Name<input required value={trainerForm.name || ''} onChange={(e) => setTrainerForm({ ...trainerForm, name: e.target.value })} className="input-gym" /></label>
                  <label className="flex flex-col gap-1 text-xs text-gym-muted">Mobile Number<input required value={trainerForm.phone || ''} onChange={(e) => setTrainerForm({ ...trainerForm, phone: e.target.value })} className="input-gym" /></label>
                  <label className="flex flex-col gap-1 text-xs text-gym-muted">WhatsApp<input value={trainerForm.whatsapp || ''} onChange={(e) => setTrainerForm({ ...trainerForm, whatsapp: e.target.value })} className="input-gym" /></label>
                  <label className="flex flex-col gap-1 text-xs text-gym-muted">Specialty<input value={trainerForm.specialty || ''} onChange={(e) => setTrainerForm({ ...trainerForm, specialty: e.target.value })} className="input-gym" /></label>
                  <label className="flex flex-col gap-1 text-xs text-gym-muted">Experience (yrs)<input type="number" min="0" value={trainerForm.experienceYears ?? ''} onChange={(e) => setTrainerForm({ ...trainerForm, experienceYears: e.target.value })} className="input-gym" /></label>
                  <label className="flex flex-col gap-1 text-xs text-gym-muted">Hours<input value={trainerForm.timing || ''} onChange={(e) => setTrainerForm({ ...trainerForm, timing: e.target.value })} className="input-gym" /></label>
                  <label className="flex flex-col gap-1 text-xs text-gym-muted">Login PIN {editTrainer !== 'new' ? '(optional)' : ''}<input type="password" required={editTrainer === 'new'} maxLength={6} value={trainerForm.pin || ''} onChange={(e) => setTrainerForm({ ...trainerForm, pin: e.target.value })} className="input-gym" /></label>
                  <label className="flex flex-col gap-1 text-xs text-gym-muted sm:col-span-2">Qualifications<input value={trainerForm.qualifications || ''} onChange={(e) => setTrainerForm({ ...trainerForm, qualifications: e.target.value })} className="input-gym" /></label>
                  <label className="flex flex-col gap-1 text-xs text-gym-muted sm:col-span-2">Short Bio<input value={trainerForm.bio || ''} onChange={(e) => setTrainerForm({ ...trainerForm, bio: e.target.value })} className="input-gym" /></label>
                  <label className="flex flex-col gap-1 text-xs text-gym-muted">
                    Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) setTrainerForm({ ...trainerForm, photo: await shrinkImage(f, 480) });
                      }}
                      className="input-gym"
                    />
                  </label>
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="btn-3d">Save</button>
                  <button type="button" onClick={() => setEditTrainer(null)} className="btn-3d soft">Cancel</button>
                </div>
              </form>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trainers.map((tr, i) => (
                <TrainerCard
                  key={tr.id}
                  t={tr}
                  index={i}
                  manage
                  onEdit={openEditTrainer}
                  onDelete={(id) => run(() => api.deleteTrainer(id), 'Trainer removed')}
                />
              ))}
            </div>

            <div className="mt-4 flex items-end justify-between border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Batches</h2>
              <button type="button" onClick={openNewBatch} className="btn-3d small">+ New Batch</button>
            </div>
            {editBatch && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const payload = { ...batchForm, trainerId: batchForm.trainerId ? Number(batchForm.trainerId) : null };
                  const ok = await run(
                    () => (editBatch === 'new' ? api.addBatch(payload) : api.updateBatch(editBatch, payload)),
                    editBatch === 'new' ? 'Batch created' : 'Batch updated'
                  );
                  if (ok) setEditBatch(null);
                }}
                className="panel-gym flex flex-col gap-3"
              >
                <h3 className="font-display text-xl font-black uppercase">{editBatch === 'new' ? 'New Batch' : 'Edit Batch'}</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="flex flex-col gap-1 text-xs text-gym-muted">Batch Name<input required value={batchForm.name} onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })} className="input-gym" /></label>
                  <label className="flex flex-col gap-1 text-xs text-gym-muted">Time<input required value={batchForm.time} onChange={(e) => setBatchForm({ ...batchForm, time: e.target.value })} className="input-gym" /></label>
                  <label className="flex flex-col gap-1 text-xs text-gym-muted">Days<input value={batchForm.days} onChange={(e) => setBatchForm({ ...batchForm, days: e.target.value })} className="input-gym" /></label>
                  <label className="flex flex-col gap-1 text-xs text-gym-muted">
                    Trainer
                    <select value={batchForm.trainerId} onChange={(e) => setBatchForm({ ...batchForm, trainerId: e.target.value })} className="input-gym">
                      <option value="">None</option>
                      {trainers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </label>
                </div>
                <div className="flex flex-wrap gap-3 rounded-xl border border-dashed border-gym-line p-3">
                  {members.map((m) => (
                    <label key={m.id} className="flex items-center gap-1.5 text-sm">
                      <input
                        type="checkbox"
                        checked={batchForm.memberIds.includes(m.id)}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...batchForm.memberIds, m.id]
                            : batchForm.memberIds.filter((id) => id !== m.id);
                          setBatchForm({ ...batchForm, memberIds: next });
                        }}
                      />
                      {m.name}
                    </label>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="btn-3d">Save</button>
                  <button type="button" onClick={() => setEditBatch(null)} className="btn-3d soft">Cancel</button>
                </div>
              </form>
            )}
            <BatchesList
              batches={batches}
              trainers={trainers}
              members={members}
              manage
              onEdit={openEditBatch}
              onDelete={(id) => run(() => api.deleteBatch(id), 'Batch removed')}
            />
          </>
        )}

        {tab === 'offers' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(
                () =>
                  api.savePlansBundle({
                    plans: bundlePlans.filter((p) => !p._del && p.name),
                    offers: bundleOffers.filter((o) => !o._del && o.title),
                    holidays: bundleHolidays.filter((h) => !h._del && h.date),
                    referralBonusDays: Number(refBonusDays) || 0,
                    referralText: refText,
                  }),
                'Plans & offers saved'
              );
            }}
            className="flex flex-col gap-5"
          >
            <div className="border-b-2 border-gym-line pb-2.5"><h2 className="h-display text-3xl">Membership Plans</h2></div>
            <div className="panel-gym flex flex-col gap-3">
              {bundlePlans.map((f, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 border-b border-dashed border-gym-line pb-3 sm:grid-cols-6">
                  <input placeholder="Plan Name" value={f.name} onChange={(e) => setBundlePlans(bundlePlans.map((x, idx) => idx === i ? { ...x, name: e.target.value } : x))} className="input-gym" />
                  <input type="number" min="1" placeholder="Months" value={f.months} onChange={(e) => setBundlePlans(bundlePlans.map((x, idx) => idx === i ? { ...x, months: Number(e.target.value) } : x))} className="input-gym" />
                  <input type="number" min="0" placeholder="Price ₹" value={f.price} onChange={(e) => setBundlePlans(bundlePlans.map((x, idx) => idx === i ? { ...x, price: Number(e.target.value) } : x))} className="input-gym" />
                  <input placeholder="Perks (comma-separated)" value={f.perks || ''} onChange={(e) => setBundlePlans(bundlePlans.map((x, idx) => idx === i ? { ...x, perks: e.target.value } : x))} className="input-gym col-span-2" />
                  <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={!!f._del} onChange={(e) => setBundlePlans(bundlePlans.map((x, idx) => idx === i ? { ...x, _del: e.target.checked } : x))} /> Delete</label>
                </div>
              ))}
              <button type="button" onClick={() => setBundlePlans([...bundlePlans, { name: 'New Plan', months: 1, price: 0, perks: '' }])} className="btn-3d soft small self-start">+ Add Plan</button>
            </div>

            <div className="border-b-2 border-gym-line pb-2.5"><h2 className="h-display text-3xl">Promotional Offers</h2></div>
            <div className="panel-gym flex flex-col gap-3">
              {bundleOffers.map((o, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 border-b border-dashed border-gym-line pb-3 sm:grid-cols-7">
                  <input placeholder="Title" value={o.title} onChange={(e) => setBundleOffers(bundleOffers.map((x, idx) => idx === i ? { ...x, title: e.target.value } : x))} className="input-gym" />
                  <input placeholder="Details" value={o.detail} onChange={(e) => setBundleOffers(bundleOffers.map((x, idx) => idx === i ? { ...x, detail: e.target.value } : x))} className="input-gym col-span-2" />
                  <input placeholder="Code" value={o.code || ''} onChange={(e) => setBundleOffers(bundleOffers.map((x, idx) => idx === i ? { ...x, code: e.target.value } : x))} className="input-gym" />
                  <input type="date" value={o.validTill || ''} onChange={(e) => setBundleOffers(bundleOffers.map((x, idx) => idx === i ? { ...x, validTill: e.target.value } : x))} className="input-gym" />
                  <select value={o.color || 'red'} onChange={(e) => setBundleOffers(bundleOffers.map((x, idx) => idx === i ? { ...x, color: e.target.value } : x))} className="input-gym">
                    <option value="red">Red</option><option value="blue">Blue</option><option value="gold">Gold</option><option value="green">Green</option>
                  </select>
                  <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={!!o._del} onChange={(e) => setBundleOffers(bundleOffers.map((x, idx) => idx === i ? { ...x, _del: e.target.checked } : x))} /> Delete</label>
                </div>
              ))}
              <button type="button" onClick={() => setBundleOffers([...bundleOffers, { title: 'New Offer', detail: '', code: '', validTill: '', color: 'red' }])} className="btn-3d soft small self-start">+ Add Offer</button>
            </div>

            <div className="border-b-2 border-gym-line pb-2.5"><h2 className="h-display text-3xl">Referral &amp; Holidays</h2></div>
            <div className="panel-gym grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="flex flex-col gap-1 text-xs text-gym-muted">Bonus Free Days<input type="number" min="0" value={refBonusDays} onChange={(e) => setRefBonusDays(e.target.value)} className="input-gym" /></label>
              <label className="flex flex-col gap-1 text-xs text-gym-muted sm:col-span-2">Website Text<input value={refText} onChange={(e) => setRefText(e.target.value)} className="input-gym" /></label>
            </div>
            <div className="panel-gym flex flex-col gap-3">
              {bundleHolidays.map((h, i) => (
                <div key={i} className="grid grid-cols-3 gap-2 border-b border-dashed border-gym-line pb-2">
                  <input type="date" value={h.date} onChange={(e) => setBundleHolidays(bundleHolidays.map((x, idx) => idx === i ? { ...x, date: e.target.value } : x))} className="input-gym" />
                  <input placeholder="Reason" value={h.title} onChange={(e) => setBundleHolidays(bundleHolidays.map((x, idx) => idx === i ? { ...x, title: e.target.value } : x))} className="input-gym" />
                  <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={!!h._del} onChange={(e) => setBundleHolidays(bundleHolidays.map((x, idx) => idx === i ? { ...x, _del: e.target.checked } : x))} /> Delete</label>
                </div>
              ))}
              <button type="button" onClick={() => setBundleHolidays([...bundleHolidays, { date: todayStr(), title: 'Holiday' }])} className="btn-3d soft small self-start">+ Add Holiday</button>
            </div>
            <div><button type="submit" className="btn-3d">Save All Changes</button></div>
          </form>
        )}

        {tab === 'site' && (
          <div className="flex flex-col gap-5">
            <div className="border-b-2 border-gym-line pb-2.5"><h2 className="h-display text-3xl">Emergency Closure</h2></div>
            <form onSubmit={(e) => { e.preventDefault(); run(() => api.updateEmergency(emerg), 'Closure status updated'); }} className="panel-gym flex flex-col gap-3">
              <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={emerg.closed} onChange={(e) => setEmerg({ ...emerg, closed: e.target.checked })} /> Gym is closed (banner shown to all visitors)</label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Date<input type="date" value={emerg.date} onChange={(e) => setEmerg({ ...emerg, date: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Reopens On<input type="date" value={emerg.reopen} onChange={(e) => setEmerg({ ...emerg, reopen: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted sm:col-span-2">Message<input value={emerg.message} onChange={(e) => setEmerg({ ...emerg, message: e.target.value })} className="input-gym" /></label>
              </div>
              <button type="submit" className="btn-3d self-start">Update Status</button>
            </form>

            <div className="border-b-2 border-gym-line pb-2.5"><h2 className="h-display text-3xl">Gym Info, Hours &amp; Location</h2></div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const tArr = [
                  { days: gymInfo.t0d, time: gymInfo.t0t },
                  { days: gymInfo.t1d, time: gymInfo.t1t },
                  { days: gymInfo.t2d, time: gymInfo.t2t },
                ].filter((x) => x.days || x.time);
                run(() => api.updateGymInfo({ ...gymInfo, timingsJson: JSON.stringify(tArr) }), 'Gym info saved');
              }}
              className="panel-gym flex flex-col gap-3"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Gym Name<input required value={gymInfo.name} onChange={(e) => setGymInfo({ ...gymInfo, name: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Tagline<input value={gymInfo.tagline} onChange={(e) => setGymInfo({ ...gymInfo, tagline: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted sm:col-span-2">Address<input value={gymInfo.address} onChange={(e) => setGymInfo({ ...gymInfo, address: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Landmark<input value={gymInfo.landmark} onChange={(e) => setGymInfo({ ...gymInfo, landmark: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Google Maps Link<input value={gymInfo.mapLink} onChange={(e) => setGymInfo({ ...gymInfo, mapLink: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted sm:col-span-2">Free Trial Text<input value={gymInfo.trialText} onChange={(e) => setGymInfo({ ...gymInfo, trialText: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Days 1<input value={gymInfo.t0d} onChange={(e) => setGymInfo({ ...gymInfo, t0d: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Hours 1<input value={gymInfo.t0t} onChange={(e) => setGymInfo({ ...gymInfo, t0t: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Days 2<input value={gymInfo.t1d} onChange={(e) => setGymInfo({ ...gymInfo, t1d: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Hours 2<input value={gymInfo.t1t} onChange={(e) => setGymInfo({ ...gymInfo, t1t: e.target.value })} className="input-gym" /></label>
              </div>
              <button type="submit" className="btn-3d self-start">Save</button>
            </form>

            <div className="border-b-2 border-gym-line pb-2.5"><h2 className="h-display text-3xl">Owner Profile &amp; UPI</h2></div>
            <form onSubmit={(e) => { e.preventDefault(); run(() => api.updateOwnerProfile(ownerProf), 'Owner profile saved'); }} className="panel-gym flex flex-col gap-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Owner Name<input value={ownerProf.ownerName} onChange={(e) => setOwnerProf({ ...ownerProf, ownerName: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Phone<input value={ownerProf.ownerPhone} onChange={(e) => setOwnerProf({ ...ownerProf, ownerPhone: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">WhatsApp<input value={ownerProf.ownerWhatsapp} onChange={(e) => setOwnerProf({ ...ownerProf, ownerWhatsapp: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Email<input type="email" value={ownerProf.ownerEmail} onChange={(e) => setOwnerProf({ ...ownerProf, ownerEmail: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted sm:col-span-2">Bio<textarea value={ownerProf.ownerBio} onChange={(e) => setOwnerProf({ ...ownerProf, ownerBio: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Story Heading<input value={ownerProf.storyTitle} onChange={(e) => setOwnerProf({ ...ownerProf, storyTitle: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">New Owner PIN (optional)<input type="password" maxLength={6} value={ownerProf.newPin} onChange={(e) => setOwnerProf({ ...ownerProf, newPin: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted sm:col-span-2">Gym Story<textarea value={ownerProf.storyText} onChange={(e) => setOwnerProf({ ...ownerProf, storyText: e.target.value })} className="input-gym" /></label>
              </div>
              <button type="submit" className="btn-3d self-start">Save Profile</button>
            </form>

            <form onSubmit={(e) => { e.preventDefault(); run(() => api.updateUpi(upiForm), 'UPI settings saved'); }} className="panel-gym grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
              <label className="flex flex-col gap-1 text-xs text-gym-muted">UPI ID<input value={upiForm.upiId} onChange={(e) => setUpiForm({ ...upiForm, upiId: e.target.value })} className="input-gym" /></label>
              <label className="flex flex-col gap-1 text-xs text-gym-muted">Payee Name<input value={upiForm.upiName} onChange={(e) => setUpiForm({ ...upiForm, upiName: e.target.value })} className="input-gym" /></label>
              <button type="submit" className="btn-3d">Save UPI</button>
            </form>

            <div className="border-b-2 border-gym-line pb-2.5"><h2 className="h-display text-3xl">Gallery &amp; Transformation Stories</h2></div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!galForm.photo) return;
                const ok = await run(() => api.addGallery(galForm), 'Photo uploaded');
                if (ok) setGalForm({ photo: '', caption: '' });
              }}
              className="panel-gym flex flex-wrap items-end gap-3"
            >
              <label className="flex flex-1 flex-col gap-1 text-xs text-gym-muted">
                Photo
                <input type="file" accept="image/*" required onChange={async (e) => { const f = e.target.files?.[0]; if (f) setGalForm({ ...galForm, photo: await shrinkImage(f, 720) }); }} className="input-gym" />
              </label>
              <label className="flex flex-[2] flex-col gap-1 text-xs text-gym-muted">
                Caption
                <input value={galForm.caption} onChange={(e) => setGalForm({ ...galForm, caption: e.target.value })} className="input-gym" />
              </label>
              <button type="submit" className="btn-3d">Upload</button>
            </form>
            {gallery.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {gallery.map((x) => (
                  <div key={x.id} className="relative overflow-hidden rounded-xl border border-gym-line bg-gym-surface2">
                    <img src={safeImg(x.photo)} alt={x.caption || 'Gallery'} className="aspect-square w-full object-cover" />
                    <div className="absolute right-2 top-2">
                      <ConfirmButton onConfirm={() => run(() => api.deleteGallery(x.id), 'Photo deleted')} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await run(
                  () => api.addStory({ ...storyForm, months: storyForm.months ? Number(storyForm.months) : null }),
                  'Story added'
                );
                if (ok) setStoryForm({ name: '', result: '', months: '', before: '', after: '', text: '' });
              }}
              className="panel-gym flex flex-col gap-3"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Member Name<input required value={storyForm.name} onChange={(e) => setStoryForm({ ...storyForm, name: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Result<input placeholder="-14 kg" value={storyForm.result} onChange={(e) => setStoryForm({ ...storyForm, result: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Months<input type="number" min="1" value={storyForm.months} onChange={(e) => setStoryForm({ ...storyForm, months: e.target.value })} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">Before Photo<input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setStoryForm({ ...storyForm, before: await shrinkImage(f, 480) }); }} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted">After Photo<input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setStoryForm({ ...storyForm, after: await shrinkImage(f, 480) }); }} className="input-gym" /></label>
                <label className="flex flex-col gap-1 text-xs text-gym-muted sm:col-span-3">Story<textarea value={storyForm.text} onChange={(e) => setStoryForm({ ...storyForm, text: e.target.value })} className="input-gym" /></label>
              </div>
              <button type="submit" className="btn-3d self-start">Add Story</button>
            </form>
            {stories.length > 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {stories.map((s) => (
                  <div key={s.id} className="panel-gym flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold">{s.name}</div>
                      <div className="text-xs text-gym-muted">{s.result}</div>
                    </div>
                    <ConfirmButton onConfirm={() => run(() => api.deleteStory(s.id), 'Story deleted')} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

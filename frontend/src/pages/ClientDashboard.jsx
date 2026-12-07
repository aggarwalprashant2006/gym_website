import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { api } from '../api/client';
import { addMonths, fmtD, memberStatus, money, parseFeatures, todayStr, waLink } from '../utils/format';
import { downloadReceiptPDF } from '../utils/pdf';
import { Banners } from '../components/Banners';
import { MessagesList, StatCard, TabsBar } from '../components/DashboardWidgets';
import { OfferRail } from '../components/OfferRail';
import { PlansGrid } from '../components/PlansGrid';
import { TrainerCard } from '../components/TrainerCard';

export function ClientDashboard({ state, session, onRefresh, onOpenRazorpay, onToast, onCopy }) {
  const { config: g = {}, plans = [], offers = [], holidays = [], trainers = [], members = [], batches = [], payments = [], messages = [] } = state;
  const me = members.find((m) => m.id === session.id);
  const feats = parseFeatures(g);

  const [tab, setTab] = useState('me');
  const [payIdx, setPayIdx] = useState(0);
  const [utr, setUtr] = useState('');
  const [msgForm, setMsgForm] = useState({ trainerId: '', topic: 'Workout / diet help', text: '' });
  const qrCanvasRef = useRef(null);

  const tabs = [
    ['me', 'My Membership'],
    ...(feats.onlinePay ? [['pay', 'Pay Online']] : []),
    ...(feats.referral ? [['refer', 'Refer & Earn']] : []),
    ['trainers', 'Trainers'],
    ['msg', 'Message Trainer'],
    ['plans', 'Plans & Offers'],
  ];

  const selectedPlan = plans[Math.min(payIdx, Math.max(0, plans.length - 1))];
  const upiText =
    selectedPlan && g.upiId && me
      ? `upi://pay?pa=${encodeURIComponent(g.upiId)}&pn=${encodeURIComponent(g.upiName || g.name)}&am=${encodeURIComponent(
          selectedPlan.price
        )}&cu=INR&tn=${encodeURIComponent(`${g.name} fees ${me.name} ${selectedPlan.months}M`.slice(0, 60))}`
      : '';

  useEffect(() => {
    if (tab !== 'pay' || !upiText || !qrCanvasRef.current) return;
    QRCode.toCanvas(qrCanvasRef.current, upiText, { width: 220, margin: 1 }).catch(() => {});
  }, [tab, upiText]);

  if (!me) {
    return (
      <div className="mx-auto max-w-[1180px] px-4 py-10">
        <div className="rounded-[14px] border-2 border-dashed border-gym-line p-6 text-center text-gym-muted">
          Loading your membership details…
        </div>
      </div>
    );
  }

  const st = memberStatus(me);
  const myBatch = batches.find((b) => (b.memberIds || []).includes(me.id));
  const myReferrals = members.filter((x) => x.referredById === me.id);
  const pendPays = payments.filter((p) => p.status === 'PENDING');
  const trainerName = (id) => trainers.find((t) => t.id === id)?.name || '';

  async function submitUpi(e) {
    e.preventDefault();
    if (!selectedPlan) return;
    try {
      await api.submitUpiPayment({ planId: selectedPlan.id, utr });
      onToast('Payment submitted for owner verification');
      setUtr('');
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  }

  async function submitMsg(e) {
    e.preventDefault();
    try {
      await api.sendMessage({
        trainerId: msgForm.trainerId ? Number(msgForm.trainerId) : null,
        topic: msgForm.topic,
        text: msgForm.text,
      });
      onToast('Message sent to trainer');
      setMsgForm({ ...msgForm, text: '' });
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  }

  const plateColor = st.cls === 'ok' ? 'text-[#4fd18b]' : st.cls === 'warn' ? 'text-[#f3b54a]' : 'text-[#ff7b72]';

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-16">
      <Banners gym={g} holidays={holidays} forMember={me} onPayOnline={() => setTab('pay')} />
      <TabsBar tabs={tabs} active={tab} onSelect={setTab} />

      <div className="mt-6 flex flex-col gap-5">
        {tab === 'me' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Welcome, {me.name}</h2>
            </div>
            <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
              <div className={`mx-auto grid aspect-square w-[min(220px,60vw)] place-items-center rounded-full border-[16px] border-current text-center shadow-2xl ${plateColor}`}>
                <div>
                  <div className="font-display text-6xl font-black leading-none text-gym-ink">
                    {st.days == null ? '—' : Math.abs(st.days)}
                  </div>
                  <div className="font-display text-xs font-extrabold uppercase tracking-wider text-gym-ink">
                    {st.days == null ? 'Fee pending' : st.days < 0 ? 'days overdue' : 'days left'}
                  </div>
                </div>
              </div>
              <div className="panel-gym">
                <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-sm">
                  <dt className="text-gym-muted">Last Payment</dt>
                  <dd className="font-semibold">{fmtD(me.lastPaid)}</dd>
                  <dt className="text-gym-muted">Amount</dt>
                  <dd className="font-mono font-semibold">{me.lastAmount ? money(me.lastAmount) : '—'}</dd>
                  <dt className="text-gym-muted">Mode</dt>
                  <dd className="font-semibold">{me.lastPaid ? (me.lastMode === 'online' ? 'Online' : 'Cash / Offline') : '—'}</dd>
                  <dt className="text-gym-muted">Valid Until</dt>
                  <dd className="font-semibold">{fmtD(me.validTill)}</dd>
                  <dt className="text-gym-muted">Status</dt>
                  <dd className="font-semibold">{st.label}</dd>
                  {myBatch && (
                    <>
                      <dt className="text-gym-muted">Batch</dt>
                      <dd className="font-semibold">
                        {myBatch.name} · {myBatch.time}
                        {trainerName(myBatch.trainerId) ? ` · ${trainerName(myBatch.trainerId)}` : ''}
                      </dd>
                    </>
                  )}
                </dl>
              </div>
            </div>

            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Payment History</h2>
            </div>
            {payments.length ? (
              <div className="overflow-x-auto rounded-[14px] border border-gym-line bg-gym-surface">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-gym-line text-left font-display text-xs uppercase tracking-wider text-gym-muted">
                      <th className="p-3">Date</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Mode</th>
                      <th className="p-3">Months</th>
                      <th className="p-3">Valid Until</th>
                      <th className="p-3">Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((h) => (
                      <tr key={h.id} className="border-b border-gym-line last:border-0">
                        <td className="p-3">{fmtD(h.date)}</td>
                        <td className="p-3 font-mono">{money(h.amount)}</td>
                        <td className="p-3">{h.mode === 'online' ? 'Online' : 'Cash'}</td>
                        <td className="p-3">{h.months}</td>
                        <td className="p-3">
                          {h.status === 'PENDING'
                            ? 'Verifying'
                            : h.status === 'FAILED'
                              ? 'Failed'
                              : h.status === 'REJECTED'
                                ? 'Rejected'
                                : fmtD(h.validTill)}
                        </td>
                        <td className="p-3">
                          {!h.status || h.status === 'PAID' ? (
                            <button
                              type="button"
                              onClick={() => downloadReceiptPDF(h, g, members)}
                              className="btn-3d soft small"
                            >
                              Download
                            </button>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-[14px] border-2 border-dashed border-gym-line p-6 text-center text-gym-muted">
                No payment history recorded yet.
              </div>
            )}
          </>
        )}

        {tab === 'pay' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Online Fee Payment</h2>
            </div>
            {g.maintenanceOn ? (
              <div className="rounded-[14px] border-2 border-dashed border-gym-line p-6 text-center text-gym-muted">
                Online payments are paused during scheduled maintenance.
              </div>
            ) : !g.upiId ? (
              <div className="rounded-[14px] border-2 border-dashed border-gym-line p-6 text-center text-gym-muted">
                Online payment is not configured yet. Please pay at the front desk.
              </div>
            ) : !plans.length ? (
              <div className="rounded-[14px] border-2 border-dashed border-gym-line p-6 text-center text-gym-muted">
                No plans configured yet.
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <span className="eyebrow">1. Select Plan</span>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {plans.map((p, j) => (
                      <button
                        key={p.id || j}
                        type="button"
                        onClick={() => setPayIdx(j)}
                        className={`rounded-xl border-2 p-3 text-left transition ${
                          j === payIdx ? 'border-[var(--accent)] bg-gym-surface shadow-lg' : 'border-gym-line bg-gym-surface'
                        }`}
                      >
                        <div className="text-sm font-semibold">{p.name}</div>
                        <b className="block font-display text-2xl font-black">{money(p.price)}</b>
                        <span className="text-xs text-gym-muted">{p.months} month{p.months > 1 ? 's' : ''}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedPlan && (
                  <div className="panel-gym grid grid-cols-1 items-start gap-6 md:grid-cols-[auto_1fr]">
                    <div className="flex flex-col items-center gap-3">
                      <span className="eyebrow">2. Scan UPI QR</span>
                      <div className="rounded-xl bg-white p-3.5">
                        <canvas ref={qrCanvasRef} />
                      </div>
                      <div className="font-mono text-2xl font-semibold">{money(selectedPlan.price)}</div>
                    </div>
                    <div className="flex flex-col gap-3">
                      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                        <dt className="text-gym-muted">UPI ID</dt>
                        <dd className="font-mono font-semibold">{g.upiId}</dd>
                        <dt className="text-gym-muted">Payee</dt>
                        <dd className="font-semibold">{g.upiName || g.name}</dd>
                        <dt className="text-gym-muted">Plan</dt>
                        <dd className="font-semibold">{selectedPlan.name} ({selectedPlan.months} month{selectedPlan.months > 1 ? 's' : ''})</dd>
                        <dt className="text-gym-muted">New Valid Until</dt>
                        <dd className="font-semibold">
                          {fmtD(addMonths(me.validTill && me.validTill > todayStr() ? me.validTill : todayStr(), selectedPlan.months))}
                        </dd>
                      </dl>
                      <div className="flex flex-wrap gap-2">
                        {onOpenRazorpay && (
                          <button type="button" onClick={() => onOpenRazorpay(selectedPlan)} className="btn-3d small">
                            Pay via Razorpay ({money(selectedPlan.price)})
                          </button>
                        )}
                        <a href={upiText} className="btn-3d soft small">Open UPI App</a>
                        <button type="button" onClick={() => onCopy(g.upiId)} className="btn-3d soft small">
                          Copy UPI ID
                        </button>
                      </div>
                      <form onSubmit={submitUpi} className="mt-2 flex flex-col gap-2.5 border-t border-gym-line pt-3">
                        <span className="eyebrow">3. Confirm Payment</span>
                        <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                          UPI Reference / UTR Number (12 digits)
                          <input
                            required
                            minLength={6}
                            maxLength={30}
                            inputMode="numeric"
                            value={utr}
                            onChange={(e) => setUtr(e.target.value)}
                            className="input-gym"
                          />
                        </label>
                        <button type="submit" className="btn-3d self-start">I Have Paid</button>
                      </form>
                    </div>
                  </div>
                )}

                {pendPays.length > 0 && (
                  <div className="panel-gym flex flex-col gap-2">
                    <h3 className="font-display text-lg font-black uppercase">Pending Verification</h3>
                    {pendPays.map((p) => (
                      <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span>
                          {fmtD(p.date)} · {money(p.amount)} · UTR <span className="font-mono">{p.utr}</span>
                        </span>
                        <span className="rounded-full bg-[#35280f] px-2.5 py-0.5 text-xs font-semibold text-[#f3b54a]">Verifying</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}

        {tab === 'refer' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Refer &amp; Earn</h2>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="panel-gym flex flex-col gap-3">
                <span className="eyebrow">Your Referral Code</span>
                <div className="select-all font-mono text-3xl font-semibold">{me.refCode}</div>
                <p className="text-sm text-gym-muted">
                  {g.referralText || `Share your code with a friend to earn ${g.referralBonusDays || 0} free days when they join.`}
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={waLink('', `Join ${g.name}! Use my referral code for your trial: ${me.refCode}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-3d wa small"
                  >
                    Share on WhatsApp
                  </a>
                  <button type="button" onClick={() => onCopy(me.refCode)} className="btn-3d soft small">
                    Copy Code
                  </button>
                </div>
              </div>
              <StatCard
                lead
                eyebrow="Your Referrals"
                value={myReferrals.length}
                sub={`${myReferrals.length * (Number(g.referralBonusDays) || 0)} bonus days earned`}
              />
            </div>
          </>
        )}

        {tab === 'trainers' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Trainers</h2>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trainers.map((t, i) => (
                <TrainerCard key={t.id} t={t} index={i} />
              ))}
            </div>
          </>
        )}

        {tab === 'msg' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Message a Trainer</h2>
            </div>
            <form onSubmit={submitMsg} className="panel-gym flex flex-col gap-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Recipient
                  <select
                    value={msgForm.trainerId}
                    onChange={(e) => setMsgForm({ ...msgForm, trainerId: e.target.value })}
                    className="input-gym"
                  >
                    <option value="">Any available trainer</option>
                    {trainers.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Topic
                  <select
                    value={msgForm.topic}
                    onChange={(e) => setMsgForm({ ...msgForm, topic: e.target.value })}
                    className="input-gym"
                  >
                    <option>Workout / diet help</option>
                    <option>Equipment issue</option>
                    <option>Facility &amp; cleanliness</option>
                    <option>Membership fees</option>
                    <option>Other</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted sm:col-span-2">
                  Message
                  <textarea
                    required
                    maxLength={500}
                    placeholder="Write your message…"
                    value={msgForm.text}
                    onChange={(e) => setMsgForm({ ...msgForm, text: e.target.value })}
                    className="input-gym min-h-[100px]"
                  />
                </label>
              </div>
              <button type="submit" className="btn-3d self-start">Send Message</button>
            </form>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">My Messages</h2>
            </div>
            <MessagesList messages={messages} trainers={trainers} />
          </>
        )}

        {tab === 'plans' && (
          <>
            <OfferRail offers={offers} />
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">Membership Plans</h2>
            </div>
            <PlansGrid
              plans={plans}
              ctaLabel={feats.onlinePay && g.upiId ? 'Select Plan' : ''}
              onSelect={(_p, idx) => {
                setPayIdx(idx);
                setTab('pay');
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}

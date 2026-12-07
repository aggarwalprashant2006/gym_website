import { useState } from 'react';
import { api } from '../api/client';
import { addDays, parseFeatures, todayStr } from '../utils/format';
import { Banners } from '../components/Banners';
import { CtaBand, Footer } from '../components/Footer';
import { liveOffers, OfferRail } from '../components/OfferRail';
import { Photo } from '../components/Photo';
import { PlansGrid } from '../components/PlansGrid';
import { TiltCard } from '../components/TiltCard';

const PROGRAMS = [
  { ph: 'strength', name: 'Strength Training', text: 'Structured barbell, dumbbell, and machine strength training with weekly progressive overload tracking.', tag: 'Beginner to Advanced' },
  { ph: 'cardio', name: 'Cardio & Fat Loss', text: 'Treadmills, cycling, HIIT conditioning circuits, and coach-guided fat loss programming.', tag: 'Fat Loss' },
  { ph: 'women', name: 'Women’s Batch', text: 'Dedicated batch hours, supportive coaching, and customized strength & toning plans.', tag: 'Special Batch' },
  { ph: 'pt', name: 'Personal Training', text: '1-on-1 coaching, custom nutrition guidance, and real-time form correction for faster results.', tag: '1-on-1 Coaching' },
];

export function ProgramsPage({ data, prefPlan, onSetPrefPlan, onSelectPayPlan, onGoPage, onJump, onToast }) {
  const { config: g, plans = [], offers = [], holidays = [] } = data;
  const feats = parseFeatures(g);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    date: addDays(todayStr(), 1),
    slot: 'Morning',
    goal: 'Weight Loss',
    plan: prefPlan || '',
    ref: '',
  });

  async function submitTrial(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.submitLead({ type: 'TRIAL', ...form, plan: form.plan || prefPlan });
      onToast('Free trial booked! Our team will call you shortly.');
      setForm({ name: '', phone: '', date: addDays(todayStr(), 1), slot: 'Morning', goal: 'Weight Loss', plan: '', ref: '' });
      onSetPrefPlan('');
    } catch (err) {
      onToast(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-stage">
      <div className="mx-auto max-w-[1180px] px-4">
        <Banners gym={g} holidays={holidays} />
      </div>

      <section className="border-b border-gym-line bg-[radial-gradient(70%_100%_at_85%_0%,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_70%)] pb-4 pt-11">
        <div className="mx-auto max-w-[1180px] px-4">
          <span className="eyebrow">Page 2 · Training &amp; Pricing</span>
          <h1 className="h-display mt-2 text-[clamp(2.2rem,5.5vw,4rem)]">
            Programs, Plans &amp; <em>Personal Training</em>
          </h1>
          <p className="mt-2.5 max-w-[62ch] text-[#d4d3d0]">
            Choose a coaching track, compare transparent membership options, pay online via Razorpay, or book a free trial session.
          </p>
        </div>
      </section>

      {liveOffers(offers).length > 0 && (
        <div className="mx-auto mt-7 max-w-[1180px] px-4">
          <OfferRail offers={offers} />
        </div>
      )}

      {/* Programs */}
      <section id="sec-programs" className="mx-auto max-w-[1180px] px-4 pt-16">
        <header className="mb-7 flex max-w-[720px] flex-col gap-2">
          <span className="eyebrow">Our Programs</span>
          <h2 className="h-display text-[clamp(2rem,5vw,3.4rem)]">Choose Your Program</h2>
        </header>
        <div className="stagger grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROGRAMS.map((p, i) => (
            <TiltCard
              key={p.name}
              style={{ '--i': i }}
              className="program-3d flex flex-col overflow-hidden rounded-[18px] border border-gym-line bg-gym-surface shadow-2xl"
            >
              <div className="aspect-[16/11] overflow-hidden sm:aspect-[4/5]">
                <Photo pkey={p.ph} alt={p.name} className="h-full w-full object-cover transition duration-500 hover:scale-105" />
              </div>
              <div className="pbody-3d relative -mt-14 flex flex-1 flex-col gap-2 bg-gradient-to-b from-transparent via-gym-surface to-gym-surface p-4 pt-10">
                <span className="self-start rounded-md bg-[var(--accent)] px-2.5 py-1 font-display text-[0.68rem] font-extrabold uppercase tracking-wider text-white">
                  {p.tag}
                </span>
                <h3 className="font-display text-2xl font-black uppercase">{p.name}</h3>
                <p className="flex-1 text-sm text-gym-muted">{p.text}</p>
                <button
                  type="button"
                  onClick={() => onJump(feats.trial ? 'trial' : 'contact')}
                  className="btn-3d small self-start"
                >
                  Join Program
                </button>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Plans with Razorpay Checkout */}
      <section id="sec-plans" className="mx-auto max-w-[1180px] px-4 pt-16">
        <header className="mb-7 flex max-w-[720px] flex-col gap-2">
          <span className="eyebrow">Membership</span>
          <h2 className="h-display text-[clamp(2rem,5vw,3.4rem)]">Plans &amp; Fees</h2>
        </header>
        <PlansGrid
          plans={plans}
          ctaLabel={feats.trial ? 'Book Free Trial' : ''}
          onPayNow={feats.onlinePay ? (plan) => onSelectPayPlan(plan) : undefined}
          onSelect={(plan) => {
            onSetPrefPlan(plan.name);
            setForm((prev) => ({ ...prev, plan: plan.name }));
            onJump(feats.trial ? 'trial' : 'contact');
          }}
        />
        {feats.referral && (g.referralBonusDays || 0) > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-[var(--accent)] bg-gym-surface px-5 py-4">
            <div>
              <span className="eyebrow">Referral Bonus</span>
              <h3 className="font-display text-xl font-black uppercase">
                {g.referralText || `Refer a friend and get ${g.referralBonusDays} days free`}
              </h3>
            </div>
            <span className="font-display text-2xl font-black text-[var(--accent)]">
              +{g.referralBonusDays} days
            </span>
          </div>
        )}
      </section>

      {/* Free Trial with Stylized 3D Gym Performance & Weight-Plate Card */}
      {feats.trial && (
        <section id="sec-trial" className="mx-auto max-w-[1180px] px-4 pt-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.88fr_1.12fr]">
            <TiltCard className="trial-stage flex flex-col justify-between gap-6 p-7 pb-8 shadow-2xl">
              <div className="flex items-center justify-between gap-4" style={{ transform: 'translateZ(26px)' }}>
                <div>
                  <span className="eyebrow">Complimentary Pass</span>
                  <h3 className="h-display mt-1 text-3xl text-white">1-Day Full Access</h3>
                </div>
                <div className="trial-plate-sm shrink-0" aria-hidden="true">
                  <div className="disc">
                    <i className="face f" />
                    <i className="face b" />
                    <i className="rim" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5" style={{ transform: 'translateZ(34px)' }}>
                {[
                  ['60 MIN', 'Coach Assessment'],
                  ['INBODY', 'Composition Scan'],
                  ['CUSTOM', 'Starter Split'],
                ].map(([v, l]) => (
                  <div key={v} className="rounded-xl border border-white/10 bg-black/40 p-3 backdrop-blur-sm">
                    <div className="font-display text-lg font-black text-[var(--accent-2)]">{v}</div>
                    <div className="mt-0.5 text-xs text-gym-muted">{l}</div>
                  </div>
                ))}
              </div>

              <div
                style={{ transform: 'translateZ(42px)', boxShadow: 'var(--glow)' }}
                className="inline-flex items-center justify-between gap-4 self-stretch rounded-2xl bg-[var(--accent)] px-5 py-3.5 text-white"
              >
                <div>
                  <b className="block font-display text-2xl font-black leading-none">FREE TRIAL</b>
                  <span className="text-xs font-medium text-white/90">{g.trialText || '1-day free workout with a trainer'}</span>
                </div>
                <span className="rounded-full bg-black/25 px-3 py-1 font-mono text-xs font-semibold">₹0 DUE</span>
              </div>
            </TiltCard>

            <div className="flex flex-col gap-4">
              <header className="flex flex-col gap-2">
                <span className="eyebrow">Free Trial</span>
                <h2 className="h-display text-[clamp(2rem,5vw,3.4rem)]">Try First, Join When Ready</h2>
              </header>
              <form onSubmit={submitTrial} className="panel-glass flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                    Full Name
                    <input
                      required
                      maxLength={60}
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="input-gym"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                    Mobile Number
                    <input
                      required
                      inputMode="tel"
                      maxLength={15}
                      placeholder="10-digit mobile"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="input-gym"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                    Preferred Date
                    <input
                      type="date"
                      required
                      min={todayStr()}
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      className="input-gym"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                    Preferred Time
                    <select value={form.slot} onChange={(e) => setForm({ ...form, slot: e.target.value })} className="input-gym">
                      <option>Morning</option>
                      <option>Afternoon</option>
                      <option>Evening</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                    Fitness Goal
                    <select value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} className="input-gym">
                      <option>Weight Loss</option>
                      <option>Muscle Gain</option>
                      <option>General Fitness</option>
                      <option>Strength</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                    Interested Plan
                    <select value={form.plan || prefPlan} onChange={(e) => setForm({ ...form, plan: e.target.value })} className="input-gym">
                      <option value="">Undecided</option>
                      {plans.map((p) => (
                        <option key={p.id || p.name} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  {feats.referral && (
                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted sm:col-span-2">
                      Referral Code (optional)
                      <input
                        maxLength={20}
                        placeholder="Friend's referral code"
                        value={form.ref}
                        onChange={(e) => setForm({ ...form, ref: e.target.value })}
                        className="input-gym"
                      />
                    </label>
                  )}
                </div>
                <button type="submit" disabled={busy} className="btn-3d big">
                  Book Free Trial
                </button>
              </form>
            </div>
          </div>
        </section>
      )}

      <CtaBand gym={g} onJump={onJump} />
      <Footer gym={g} onGoPage={onGoPage} onJump={onJump} />
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { money, parseFeatures, parseTimings, todayStr } from '../utils/format';
import { Banners } from '../components/Banners';
import { CtaBand, Footer } from '../components/Footer';
import { Icons } from '../components/Icons';
import { liveOffers, OfferRail } from '../components/OfferRail';
import { Photo } from '../components/Photo';
import { TiltCard } from '../components/TiltCard';

const FEATURE_FLIPS = [
  {
    id: 'coaching',
    icon: 'train',
    title: 'Expert Coaching',
    front: 'Certified trainers, tailored workout plans, and weekly progress check-ins.',
    backTitle: '1-on-1 Form & Progress',
    backDesc: 'Weekly check-ins, posture reviews, and progressive strength roadmaps built around your goals.',
    cta: 'View Programs',
    action: (onGoPage) => onGoPage('programs'),
  },
  {
    id: 'equip',
    icon: 'equip',
    title: 'Commercial Equipment',
    front: 'Heavy-duty racks, free weights, turf zone, and clean training floors.',
    backTitle: 'Competition-Grade Floor',
    backDesc: 'Calibrated plates, Olympic platforms, turf sleds, and dedicated conditioning zones.',
    cta: 'See Gallery',
    action: (onGoPage) => onGoPage('about'),
  },
  {
    id: 'group',
    icon: 'yoga',
    title: 'Group & Specialty',
    front: 'High-energy functional, conditioning, mobility, and women-focused batches.',
    backTitle: 'Structured Daily Batches',
    backDesc: 'Morning, afternoon, and evening batches led by certified specialists.',
    cta: 'Book Free Trial',
    action: (_onGoPage, onJump) => onJump('trial'),
  },
];

export function HomePage({ data, onGoPage, onJump }) {
  const { config: g, plans = [], offers = [], holidays = [], trainers = [], memberCount = 0 } = data;
  const stageRef = useRef(null);
  const [flipped, setFlipped] = useState({});

  useEffect(() => {
    function onMove(e) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
      const st = stageRef.current;
      if (!st) return;
      st.style.setProperty('--mx', (e.clientX / window.innerWidth - 0.5).toFixed(3));
      st.style.setProperty('--my', (e.clientY / window.innerHeight - 0.5).toFixed(3));
    }
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const feats = parseFeatures(g);
  const rows = parseTimings(g);
  const t0 = rows[0] || { days: 'Mon–Sat', time: '5–11 AM, 4–10 PM' };
  const closed = g.emergencyClosed || holidays.some((h) => h.date === todayStr());
  const perMonth = plans.length ? Math.min(...plans.map((f) => f.price / Math.max(1, f.months))) : 0;
  const activeOffers = liveOffers(offers);
  const offer = activeOffers[0];
  const area = String(g.address || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(-2, -1)[0] || '';

  const toggleFlip = (id) => setFlipped((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="page-stage">
      <div className="mx-auto max-w-[1180px] px-4">
        <Banners gym={g} holidays={holidays} />
      </div>

      {/* Hero with 3D Diorama */}
      <section className="relative isolate mt-3.5 flex flex-col overflow-hidden pt-12" aria-label={g.name}>
        <div className="absolute inset-x-0 -inset-y-12 -z-20">
          <Photo pkey="hero" alt="Barbell strength training in the gym" className="h-full w-full object-cover object-[60%_30%] saturate-[0.85] contrast-105" />
        </div>
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              'linear-gradient(90deg,var(--bg) 6%,#0a0a0bc7 40%,#0a0a0b4d 75%,#0a0a0b80),linear-gradient(0deg,var(--bg) 2%,transparent 30%),radial-gradient(60% 60% at 80% 40%,color-mix(in srgb,var(--accent) 30%,transparent),transparent 70%)',
          }}
        />

        <div className="mx-auto grid w-full max-w-[1180px] grid-cols-1 items-center gap-6 px-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="flex flex-col gap-4">
            <span
              className={`inline-flex items-center gap-2 self-start rounded-full border border-gym-line bg-white/5 px-3 py-1.5 font-display text-xs font-extrabold uppercase tracking-widest ${
                closed ? 'text-[#ff7b72]' : 'text-[#4fd18b]'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-current shadow-[0_0_0_4px_color-mix(in_srgb,currentColor_25%,transparent)]" />
              {closed ? 'Closed Today' : 'Open Today'}
            </span>
            <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-gym-muted">
              Premium Fitness Club{area ? ` · ${area}` : ''}
            </p>
            <h1 className="h-display text-[clamp(2.8rem,8.4vw,6.1rem)]">
              {g.heroTitle || 'Ready to get stronger?'}
              <em className="bg-[linear-gradient(90deg,var(--accent-2),var(--accent))] bg-clip-text !text-transparent">
                {g.heroLine || 'Start today.'}
              </em>
            </h1>
            <p className="max-w-[52ch] text-lg text-[#d4d3d0]">
              {g.tagline || 'Modern equipment, certified trainers, and transparent membership tracking.'}
              {g.ownerName && <span className="ml-1.5 font-semibold text-gym-ink">By {g.ownerName}</span>}
            </p>
            <div className="mt-1 flex flex-wrap gap-3">
              {feats.trial && (
                <button type="button" onClick={() => onJump('trial')} className="btn-3d big">
                  Book Free Trial
                </button>
              )}
              <button type="button" onClick={() => onGoPage('programs')} className="btn-3d big ghost">
                Explore Plans
              </button>
            </div>
            <dl className="mt-2 flex flex-wrap border-t border-gym-line pt-4">
              {trainers.length > 0 && (
                <div className="mr-6 border-r border-gym-line pr-6">
                  <dt className="font-display text-xs font-bold uppercase tracking-widest text-gym-muted">Trainers</dt>
                  <dd className="font-display text-3xl font-black leading-none">{trainers.length}</dd>
                </div>
              )}
              {memberCount > 0 && (
                <div className="mr-6 border-r border-gym-line pr-6">
                  <dt className="font-display text-xs font-bold uppercase tracking-widest text-gym-muted">Members</dt>
                  <dd className="font-display text-3xl font-black leading-none">{memberCount}</dd>
                </div>
              )}
              <div className="mr-6 border-r border-gym-line pr-6">
                <dt className="font-display text-xs font-bold uppercase tracking-widest text-gym-muted">Hours</dt>
                <dd className="font-display text-xl font-black leading-tight">{t0.time}</dd>
              </div>
              {perMonth > 0 && (
                <div>
                  <dt className="font-display text-xs font-bold uppercase tracking-widest text-gym-muted">Starting At</dt>
                  <dd className="font-display text-3xl font-black leading-none">
                    {money(Math.round(perMonth))}
                    <small className="text-sm font-semibold text-gym-muted">/mo</small>
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div ref={stageRef} id="stage" className="hero-stage order-first lg:order-last" aria-hidden="true">
            <div className="layer l-aura" style={{ '--z': '-40px' }} />
            <div className="layer l-photo" style={{ '--z': '40px' }}>
              <Photo pkey="heroCard" alt="" className="h-full w-full object-cover" />
            </div>
            <div className="layer l-card l-offer" style={{ '--z': '150px' }}>
              <span className="eyebrow">{offer ? 'Featured Offer' : 'Free Trial'}</span>
              <strong className="font-display text-xl font-black uppercase leading-tight">
                {offer ? offer.title : '1-Day Free Workout'}
              </strong>
              <span className="text-sm text-gym-muted">{offer ? offer.detail : 'With a certified trainer'}</span>
            </div>
            <div className="layer l-card l-time" style={{ '--z': '105px' }}>
              {Icons.clock}
              <div>
                <span className="eyebrow">Today’s Hours</span>
                <strong className="block font-display text-lg font-black uppercase leading-tight">{t0.time}</strong>
              </div>
            </div>
            <div className="layer plate3d" style={{ '--z': '200px' }}>
              <div className="disc">
                <i className="face f" />
                <i className="face b" />
                <i className="rim" />
              </div>
            </div>
          </div>
        </div>

        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {Array.from({ length: 2 }).map((_, k) => (
              <div key={k} className="flex">
                <span>Strength</span>
                <span>Cardio</span>
                <span>Personal Training</span>
                <span>Women’s Batch</span>
                <span>Nutrition Plans</span>
                <span>Functional</span>
                <span>Zumba</span>
                <span>Yoga</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {activeOffers.length > 0 && (
        <div className="mx-auto mt-7 max-w-[1180px] px-4">
          <OfferRail offers={offers} />
        </div>
      )}

      {/* Interactive 3D Flip Feature Cards */}
      <section className="reveal-3d in stagger mx-auto mt-14 grid max-w-[1180px] grid-cols-1 gap-4 px-4 md:grid-cols-3">
        {FEATURE_FLIPS.map((f, n) => {
          const isFlipped = !!flipped[f.id];
          return (
            <article key={f.id} className={`flip-card ${isFlipped ? 'flipped' : ''}`} style={{ '--i': n }}>
              <div className="flip-inner">
                <TiltCard
                  className="flip-face flip-front"
                  role="button"
                  tabIndex={0}
                  aria-pressed={isFlipped}
                  aria-label={`${f.title} — click to flip card`}
                  onClick={() => toggleFlip(f.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleFlip(f.id);
                    }
                  }}
                >
                  <span className="absolute right-4 top-1.5 font-display text-7xl font-black leading-none text-white/[0.04]">
                    0{n + 1}
                  </span>
                  <span
                    className="grid h-14 w-14 place-items-center rounded-[14px] text-white"
                    style={{
                      background: 'linear-gradient(160deg,var(--accent-2),var(--accent))',
                      boxShadow: 'var(--glow)',
                    }}
                  >
                    {Icons[f.icon]}
                  </span>
                  <h3 className="font-display text-2xl font-black uppercase">{f.title}</h3>
                  <p className="text-gym-muted">{f.front}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-widest text-[var(--accent-2)]">
                    Flip for details ↻
                  </span>
                </TiltCard>

                <div className="flip-face flip-back">
                  <div className="flex flex-col gap-2">
                    <span className="eyebrow">0{n + 1} · Inside Look</span>
                    <h3 className="font-display text-2xl font-black uppercase">{f.backTitle}</h3>
                    <p className="text-sm text-gym-muted">{f.backDesc}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <button type="button" onClick={() => f.action(onGoPage, onJump)} className="btn-3d small">
                      {f.cta}
                    </button>
                    <button type="button" onClick={() => toggleFlip(f.id)} className="btn-3d soft small">
                      Back ↺
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* About Collage */}
      <section id="sec-about-us" className="reveal-3d in mx-auto max-w-[1180px] px-4 pt-18">
        <div className="mt-16 grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="relative h-[380px] overflow-visible pb-4 pr-4 lg:h-[500px]" style={{ perspective: '1200px', transformStyle: 'preserve-3d' }} aria-hidden="true">
            <TiltCard className="!absolute left-0 top-0 h-[66%] w-[60%] overflow-hidden rounded-[18px] border border-white/10 shadow-2xl" style={{ '--rx': '2deg', '--ry': '-4deg' }}>
              <Photo pkey="about1" className="h-full w-full object-cover" />
            </TiltCard>
            <TiltCard className="!absolute right-4 top-[14%] z-[2] h-[48%] w-[46%] overflow-hidden rounded-[18px] border border-white/10 shadow-2xl" style={{ '--rx': '-2deg', '--ry': '5deg' }}>
              <Photo pkey="about2" className="h-full w-full object-cover" />
            </TiltCard>
            <TiltCard className="!absolute bottom-4 left-[14%] z-[3] h-[38%] w-[48%] overflow-hidden rounded-[18px] border border-white/10 shadow-2xl" style={{ '--rx': '3deg', '--ry': '2deg' }}>
              <Photo pkey="about3" className="h-full w-full object-cover" />
            </TiltCard>
            <div className="badge3d">
              <b className="font-display text-3xl font-black leading-none text-white">FREE</b>
              <span className="mt-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-white/95">trial<br />session</span>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <span className="eyebrow">About Us</span>
            <h2 className="h-display text-[clamp(2rem,5vw,3.4rem)]">
              More than a gym,
              <em>a fitness community.</em>
            </h2>
            <p className="text-lg text-[#d4d3d0]">
              {g.aboutText ||
                g.storyText ||
                'Every member gets focused coaching on form, nutrition, and consistency—no shortcuts, just sustainable results.'}
            </p>
            <ul className="flex flex-col gap-2.5 font-semibold">
              {[
                'Complimentary body assessment for every new member',
                'Custom nutrition guidelines and weekly check-ins',
                'Online UPI payments, reminders, and instant PDF receipts',
              ].map((txt, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-[var(--accent)] text-xs font-bold text-white">✓</span>
                  <span>{txt}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex flex-wrap gap-3">
              <button type="button" onClick={() => onGoPage('programs')} className="btn-3d">
                View Plans &amp; Programs
              </button>
              <button type="button" onClick={() => onGoPage('about')} className="btn-3d ghost">
                Gallery &amp; Location
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Page 2 / Page 3 Discovery Cards */}
      <section className="mx-auto mt-14 max-w-[1180px] px-4">
        <div className="stagger grid grid-cols-1 gap-4 md:grid-cols-2">
          <TiltCard style={{ '--i': 0 }} className="flex flex-col items-start gap-2.5 rounded-[18px] border border-gym-line bg-[linear-gradient(165deg,var(--surface-2),var(--surface))] p-6 shadow-xl">
            <span className="eyebrow">Page 2</span>
            <h3 className="font-display text-2xl font-black uppercase">Programs &amp; Membership Plans</h3>
            <p className="flex-1 text-gym-muted">
              Explore Strength, Fat Loss, Women’s Batches, 1-on-1 Personal Training, pricing tiers, and free trial booking.
            </p>
            <button type="button" onClick={() => onGoPage('programs')} className="btn-3d small">
              Explore Programs
            </button>
          </TiltCard>
          <TiltCard style={{ '--i': 1 }} className="flex flex-col items-start gap-2.5 rounded-[18px] border border-gym-line bg-[linear-gradient(165deg,var(--surface-2),var(--surface))] p-6 shadow-xl">
            <span className="eyebrow">Page 3</span>
            <h3 className="font-display text-2xl font-black uppercase">Gallery, Team &amp; Visit Us</h3>
            <p className="flex-1 text-gym-muted">
              See our training floor, member transformations, certified coaches, interactive map, and direct contact form.
            </p>
            <button type="button" onClick={() => onGoPage('about')} className="btn-3d soft small">
              Explore Community
            </button>
          </TiltCard>
        </div>
      </section>

      <CtaBand gym={g} onJump={onJump} />
      <Footer gym={g} onGoPage={onGoPage} onJump={onJump} />
    </div>
  );
}

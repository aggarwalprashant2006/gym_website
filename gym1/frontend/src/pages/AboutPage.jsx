import { useState } from 'react';
import { api } from '../api/client';
import { mapUrlFor, parseFeatures, parseTimings, safeImg, telLink, waLink } from '../utils/format';
import { Banners } from '../components/Banners';
import { Footer } from '../components/Footer';
import { MapCard } from '../components/MapCard';
import { Photo } from '../components/Photo';
import { TiltCard } from '../components/TiltCard';
import { SAMPLE_TRAINERS, TrainerCard } from '../components/TrainerCard';

const FEATURED_GALLERY = [
  ['g1', 'Free Weights Zone'],
  ['g2', 'Strength Floor'],
  ['g3', 'Functional Area'],
  ['g4', 'Dumbbell Rack'],
  ['g5', 'Plates & Racks'],
  ['g6', 'Machines'],
];

const FEATURED_STORIES = [
  [
    's1',
    'Aarav Sharma — Fat Loss',
    '-14 kg in 4 months',
    'Dropped 14 kg through 4-day compound lifting, steady step targets, and high-protein meal structure.',
  ],
  [
    's2',
    'Priya Nair — Lean Muscle & Strength',
    '+5 kg lean mass in 16 weeks',
    'Progressed from bodyweight basics to confident barbell squats and deadlifts with weekly coach check-ins.',
  ],
];

export function AboutPage({ data, onGoPage, onJump, onToast, onCopy }) {
  const { config: g, holidays = [], gallery = [], stories = [], trainers = [] } = data;
  const feats = parseFeatures(g);
  const timings = parseTimings(g);
  const team = trainers.length ? trainers : SAMPLE_TRAINERS;
  const ownerImg = safeImg(g.ownerPhoto);
  const [contact, setContact] = useState({ name: '', phone: '', msg: '' });
  const [busy, setBusy] = useState(false);

  async function submitContact(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.submitLead({ type: 'CONTACT', ...contact });
      onToast('Message sent');
      setContact({ name: '', phone: '', msg: '' });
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
          <span className="eyebrow">Page 3 · Community &amp; Visit</span>
          <h1 className="h-display mt-2 text-[clamp(2.2rem,5.5vw,4rem)]">
            Gallery, Team &amp; <em>Location</em>
          </h1>
          <p className="mt-2.5 max-w-[62ch] text-[#d4d3d0]">
            Explore our training floor, member transformations, certified coaches, and directions to visit us.
          </p>
        </div>
      </section>

      {/* Gallery */}
      {feats.gallery && (
        <section id="sec-gallery" className="mx-auto max-w-[1180px] px-4 pt-16">
          <header className="mb-7 flex flex-col gap-2">
            <span className="eyebrow">Inside the Gym</span>
            <h2 className="h-display text-[clamp(2rem,5vw,3.4rem)]">Workout Gallery</h2>
          </header>
          <div className="stagger grid auto-rows-[150px] grid-cols-2 gap-3.5 md:auto-rows-[200px] md:grid-cols-4">
            {(gallery.length ? gallery : FEATURED_GALLERY).map((item, i) => {
              const isPreset = !gallery.length;
              const img = isPreset ? null : safeImg(item.photo);
              const cap = isPreset ? item[1] : item.caption;
              const span = i % 6 === 0 ? 'col-span-2 row-span-2' : i % 6 === 3 ? 'col-span-2' : '';
              return (
                <TiltCard
                  key={item.id || i}
                  style={{ '--i': i }}
                  className={`relative overflow-hidden rounded-2xl bg-gym-surface2 shadow-xl ${span}`}
                >
                  {isPreset ? (
                    <Photo pkey={item[0]} alt={cap} className="h-full w-full object-cover transition duration-500 hover:scale-105" />
                  ) : (
                    img && <img src={img} alt={cap || 'Workout floor'} className="h-full w-full object-cover transition duration-500 hover:scale-105" />
                  )}
                  {cap && (
                    <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3.5 pb-3 pt-6 font-display text-xs font-extrabold uppercase tracking-wider text-white">
                      {cap}
                    </figcaption>
                  )}
                </TiltCard>
              );
            })}
          </div>
        </section>
      )}

      {/* Stories */}
      {feats.stories && (
        <section id="sec-stories" className="mx-auto max-w-[1180px] px-4 pt-16">
          <header className="mb-7 flex flex-col gap-2">
            <span className="eyebrow">Real Results</span>
            <h2 className="h-display text-[clamp(2rem,5vw,3.4rem)]">Transformation Stories</h2>
          </header>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {stories.length ? (
              stories.map((s) => {
                const b = safeImg(s.before);
                const a = safeImg(s.after);
                return (
                  <TiltCard key={s.id} className="flex max-w-[420px] flex-col overflow-hidden rounded-[18px] border border-gym-line bg-gym-surface shadow-2xl">
                    <div className="grid grid-cols-2 gap-0.5 bg-gym-line">
                      <div className="relative grid aspect-[3/4] place-items-center bg-gym-surface2 text-xs text-gym-muted">
                        {b ? <img src={b} alt={`${s.name} before`} className="absolute inset-0 h-full w-full object-cover" /> : 'Before'}
                        <span className="absolute left-2 top-2 z-[1] rounded bg-black/75 px-1.5 py-0.5 text-[0.68rem] font-bold uppercase text-white">Before</span>
                      </div>
                      <div className="relative grid aspect-[3/4] place-items-center bg-gym-surface2 text-xs text-gym-muted">
                        {a ? <img src={a} alt={`${s.name} after`} className="absolute inset-0 h-full w-full object-cover" /> : 'After'}
                        <span className="absolute left-2 top-2 z-[1] rounded bg-black/75 px-1.5 py-0.5 text-[0.68rem] font-bold uppercase text-white">After</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5 p-4">
                      <h3 className="font-display text-xl font-black uppercase">{s.name}</h3>
                      {s.result && <div className="font-display text-2xl font-black text-[var(--accent)]">{s.result}</div>}
                      {s.months && <div className="text-sm text-gym-muted">In {s.months} month{s.months > 1 ? 's' : ''}</div>}
                      <p className="text-sm text-gym-muted">{s.text}</p>
                    </div>
                  </TiltCard>
                );
              })
            ) : (
              FEATURED_STORIES.map(([k, title, res, desc], i) => (
                <TiltCard key={k} style={{ '--i': i }} className="flex max-w-[420px] flex-col overflow-hidden rounded-[18px] border border-gym-line bg-gym-surface shadow-2xl">
                  <div className="relative aspect-[16/10] overflow-hidden bg-gym-surface2">
                    <Photo pkey={k} alt={title} className="h-full w-full object-cover object-[50%_25%]" />
                  </div>
                  <div className="flex flex-col gap-1.5 p-4">
                    <h3 className="font-display text-xl font-black uppercase">{title}</h3>
                    <div className="font-display text-xl font-black text-[var(--accent)]">{res}</div>
                    <p className="text-sm text-gym-muted">{desc}</p>
                  </div>
                </TiltCard>
              ))
            )}
          </div>
        </section>
      )}

      {/* Trainers (single card capped cleanly at 380px) */}
      <section id="sec-trainers" className="mx-auto max-w-[1180px] px-4 pt-16">
        <header className="mb-7 flex flex-col gap-2">
          <span className="eyebrow">Meet Our Team</span>
          <h2 className="h-display text-[clamp(2rem,5vw,3.4rem)]">Certified Trainers</h2>
          <p className="text-sm text-gym-muted">Need guidance? Reach out to a coach directly via phone or WhatsApp.</p>
        </header>
        <div
          className={`stagger grid gap-4 ${
            team.length === 1 ? 'grid-cols-1 max-w-[380px]' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {team.map((t, i) => (
            <TrainerCard key={t.id || t.name} t={t} index={i} />
          ))}
        </div>
      </section>

      {/* Owner & Leadership (capped portrait/card styling instead of raw stretched letter box) */}
      <section id="sec-owner" className="mx-auto max-w-[1180px] px-4 pt-16">
        <header className="mb-7 flex flex-col gap-2">
          <span className="eyebrow">Leadership</span>
          <h2 className="h-display text-[clamp(2rem,5vw,3.4rem)]">Owner &amp; Gym Story</h2>
        </header>
        <div className="grid grid-cols-1 items-center gap-7 md:grid-cols-[320px_1fr]">
          <TiltCard className="relative aspect-square w-full max-w-[320px] overflow-hidden rounded-3xl border border-gym-line bg-gym-surface2 shadow-2xl">
            {ownerImg ? (
              <img src={ownerImg} alt={g.ownerName} className="h-full w-full object-cover" />
            ) : (
              <img src="/img/owner.jpg" alt={g.ownerName || 'Arjun Mehta'} className="h-full w-full object-cover" />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 right-4">
              <span className="eyebrow">Founder &amp; Owner</span>
              <div className="font-display text-xl font-black uppercase text-white">{g.ownerName || 'Arjun Mehta'}</div>
            </div>
          </TiltCard>
          <div className="flex flex-col gap-3">
            <div>
              <span className="eyebrow">Founder &amp; Owner</span>
              <h3 className="font-display text-4xl font-black uppercase">{g.ownerName || 'Arjun Mehta'}</h3>
            </div>
            <p className="max-w-[68ch] whitespace-pre-wrap text-[#d4d3d0]">
              {g.ownerBio || 'Dedicated to building an accountability-driven training floor with transparent coaching, structured programming, and clean equipment.'}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {g.ownerPhone && <a href={telLink(g.ownerPhone)} className="btn-3d">Call {g.ownerPhone}</a>}
              {g.ownerPhone && (
                <a href={waLink(g.ownerWhatsapp || g.ownerPhone, 'Hello!')} target="_blank" rel="noopener noreferrer" className="btn-3d wa">
                  WhatsApp
                </a>
              )}
              {g.ownerEmail && <span className="font-mono font-semibold">{g.ownerEmail}</span>}
            </div>
          </div>
        </div>
        {g.storyText && (
          <div className="panel-gym mt-6 flex flex-col gap-2">
            <span className="eyebrow">Our Story</span>
            <h3 className="font-display text-xl font-black uppercase">{g.storyTitle || 'How It All Started'}</h3>
            <p className="max-w-[68ch] whitespace-pre-wrap text-[#d4d3d0]">{g.storyText}</p>
          </div>
        )}
      </section>

      {/* Location */}
      <section id="sec-location" className="mx-auto max-w-[1180px] px-4 pt-16">
        <header className="mb-7 flex flex-col gap-2">
          <span className="eyebrow">Visit Us</span>
          <h2 className="h-display text-[clamp(2rem,5vw,3.4rem)]">Hours &amp; Location</h2>
        </header>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.25fr_1fr]">
          <MapCard gym={g} onCopy={onCopy} />
          <div className="flex flex-col gap-4">
            <div className="overflow-x-auto rounded-[14px] border border-gym-line bg-gym-surface">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-gym-line text-left font-display text-xs uppercase tracking-wider text-gym-muted">
                    <th className="p-3">Days</th>
                    <th className="p-3">Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {timings.map((r, i) => (
                    <tr key={i} className="border-b border-gym-line last:border-0">
                      <td className="p-3">{r.days}</td>
                      <td className="p-3 font-mono">{r.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="panel-gym flex flex-col gap-3">
              <span className="eyebrow">Address</span>
              <p className="text-lg font-semibold">{g.address || 'Main Market Road, Sector 14'}</p>
              <div className="flex flex-wrap gap-2.5">
                <a href={mapUrlFor(g)} target="_blank" rel="noopener noreferrer" className="btn-3d">
                  Open in Google Maps
                </a>
                {g.ownerPhone && (
                  <a href={telLink(g.ownerPhone)} className="btn-3d ghost">
                    Call for Directions
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="sec-contact" className="mx-auto max-w-[1180px] px-4 pt-16">
        <header className="mb-7 flex flex-col gap-2">
          <span className="eyebrow">Contact</span>
          <h2 className="h-display text-[clamp(2rem,5vw,3.4rem)]">Have a Question?</h2>
        </header>
        <form onSubmit={submitContact} className="panel-glass flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
              Full Name
              <input
                required
                maxLength={60}
                placeholder="Your name"
                value={contact.name}
                onChange={(e) => setContact({ ...contact, name: e.target.value })}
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
                value={contact.phone}
                onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                className="input-gym"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted sm:col-span-2">
              Message
              <textarea
                required
                maxLength={600}
                placeholder="Ask about membership fees, schedules, personal training..."
                value={contact.msg}
                onChange={(e) => setContact({ ...contact, msg: e.target.value })}
                className="input-gym min-h-[110px]"
              />
            </label>
          </div>
          <button type="submit" disabled={busy} className="btn-3d big self-start">
            Send Message
          </button>
        </form>
      </section>

      <Footer gym={g} onGoPage={onGoPage} onJump={onJump} />
    </div>
  );
}

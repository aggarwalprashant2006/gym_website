import { parseFeatures, parseTimings, telLink } from '../utils/format';
import { Icons } from './Icons';
import { Photo } from './Photo';

export function CtaBand({ gym, onJump }) {
  const feats = parseFeatures(gym);
  return (
    <section className="relative isolate mt-20 overflow-hidden py-20">
      <div className="absolute inset-x-0 -inset-y-12 -z-20">
        <Photo pkey="cta" alt="" className="h-full w-full object-cover" />
      </div>
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            'linear-gradient(100deg, color-mix(in srgb, var(--accent) 88%, #000) 0%, color-mix(in srgb, var(--accent) 55%, #000c) 55%, #000a)',
        }}
      />
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-6 px-4">
        <div>
          <span className="eyebrow !text-white/80">Start Your Journey</span>
          <h2 className="h-display mt-2 text-[clamp(2.4rem,6vw,4.2rem)] text-white">
            Not tomorrow.
            <em className="!text-[#111]">Start today.</em>
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          {feats.trial && (
            <button
              type="button"
              onClick={() => onJump('trial')}
              className="btn-3d big !bg-none !bg-white !text-[#111] !shadow-2xl"
            >
              Book Free Trial
            </button>
          )}
          <a
            href={telLink(gym?.ownerPhone)}
            className="btn-3d big ghost !border-white !text-white !shadow-[inset_0_0_0_2px_#fff]"
          >
            {Icons.phone} {gym?.ownerPhone}
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer({ gym, onGoPage, onJump }) {
  const rows = parseTimings(gym);
  return (
    <footer className="mt-20 border-t border-gym-line bg-gym-bg2 pb-24 pt-12 text-sm text-gym-muted">
      <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-7 px-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-2">
          <strong className="font-display text-3xl font-black uppercase leading-none text-gym-ink">{gym?.name}</strong>
          <p>{gym?.tagline || 'Strong body, strong mind.'}</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="eyebrow">Contact</span>
          <a href={telLink(gym?.ownerPhone)} className="text-gym-ink hover:text-[var(--accent-2)]">{gym?.ownerPhone}</a>
          {gym?.ownerEmail && <span>{gym.ownerEmail}</span>}
          <span>{gym?.address || ''}</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="eyebrow">Pages &amp; Links</span>
          <button type="button" onClick={() => onGoPage('programs')} className="text-left text-gym-ink hover:text-[var(--accent-2)]">
            Programs &amp; Plans
          </button>
          <button type="button" onClick={() => onGoPage('about')} className="text-left text-gym-ink hover:text-[var(--accent-2)]">
            Gallery &amp; Team
          </button>
          <button type="button" onClick={() => onJump('trial')} className="text-left text-gym-ink hover:text-[var(--accent-2)]">
            Book Free Trial
          </button>
          <button type="button" onClick={() => onJump('location')} className="text-left text-gym-ink hover:text-[var(--accent-2)]">
            Hours &amp; Location
          </button>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="eyebrow">Hours</span>
          {rows.map((r, i) => (
            <span key={i}>{r.days}: {r.time}</span>
          ))}
        </div>
      </div>
      <div className="mx-auto mt-9 flex max-w-[1180px] flex-wrap justify-between gap-2 border-t border-gym-line px-4 pt-4 text-xs">
        <span>© {new Date().getFullYear()} {gym?.name}</span>
        <span>Strength · Conditioning · Personal Coaching</span>
      </div>
    </footer>
  );
}

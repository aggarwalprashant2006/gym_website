import { useRef } from 'react';
import { fmtD, todayStr } from '../utils/format';

export function liveOffers(offers = []) {
  const t = todayStr();
  return offers.filter((o) => o.title && (!o.validTill || o.validTill >= t));
}

export function OfferRail({ offers = [] }) {
  const railRef = useRef(null);
  const live = liveOffers(offers);
  if (!live.length) return null;

  const scrollBy = (dir) => {
    const r = railRef.current;
    if (r) r.scrollBy({ left: dir * r.clientWidth * 0.9, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col gap-2">
      <div
        ref={railRef}
        id="rail"
        tabIndex={0}
        aria-label="Live Promotions"
        className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-0.5 py-1 pb-2"
      >
        {live.map((o, idx) => {
          const colorClass = `ob-${['red', 'blue', 'gold', 'green'].includes(o.color) ? o.color : 'red'}`;
          return (
            <article
              key={o.id || idx}
              className={`relative flex min-h-[150px] flex-[0_0_min(100%,520px)] snap-start flex-col gap-1.5 overflow-hidden rounded-[18px] px-6 py-5 text-white shadow-2xl ${colorClass}`}
            >
              <span className="eyebrow !text-white/80">
                Special Offer{o.validTill ? ` · Valid until ${fmtD(o.validTill)}` : ''}
              </span>
              <h3 className="max-w-[85%] font-display text-2xl font-black uppercase leading-tight">{o.title}</h3>
              <p className="text-white/90">{o.detail}</p>
              {o.code && (
                <span className="mt-1 self-start rounded-md border border-dashed border-white/70 bg-white/20 px-2.5 py-0.5 font-mono text-sm font-semibold">
                  Code: {o.code}
                </span>
              )}
            </article>
          );
        })}
      </div>
      {live.length > 1 && (
        <div className="flex gap-1.5">
          <button type="button" onClick={() => scrollBy(-1)} aria-label="Previous offer" className="btn-3d soft small">
            ‹
          </button>
          <button type="button" onClick={() => scrollBy(1)} aria-label="Next offer" className="btn-3d soft small">
            ›
          </button>
        </div>
      )}
    </div>
  );
}

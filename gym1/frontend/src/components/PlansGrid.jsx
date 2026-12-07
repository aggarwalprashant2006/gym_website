import { money } from '../utils/format';
import { TiltCard } from './TiltCard';

export function PlansGrid({ plans = [], ctaLabel = '', onSelect, onPayNow }) {
  if (!plans.length) {
    return (
      <div className="rounded-[14px] border-2 border-dashed border-gym-line p-6 text-center text-gym-muted">
        No membership plans added yet.
      </div>
    );
  }
  const best = plans.reduce((b, x, i) => (x.price / Math.max(1, x.months)) < (plans[b].price / Math.max(1, plans[b].months)) ? i : b, 0);

  return (
    <div className="stagger grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {plans.map((x, i) => {
        const isBest = i === best && plans.length > 1;
        const perks = String(x.perks || '')
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean);
        return (
          <TiltCard
            key={x.id || i}
            style={{ '--i': i, '--tz': isBest ? '10px' : '0px' }}
            className={`flex flex-col gap-2.5 rounded-[18px] p-6 shadow-xl ${
              isBest
                ? 'border-2 border-[var(--accent)] bg-[linear-gradient(170deg,color-mix(in_srgb,var(--accent)_18%,var(--surface-2)),var(--surface))]'
                : 'border border-gym-line bg-[linear-gradient(170deg,var(--surface-2),var(--surface))]'
            }`}
          >
            {isBest && (
              <span className="self-start rounded bg-[var(--accent)] px-2.5 py-0.5 font-display text-[0.68rem] font-extrabold uppercase tracking-widest text-white">
                Best Value
              </span>
            )}
            <span className="eyebrow">{x.name}</span>
            <span className="font-display text-5xl font-black leading-none" style={{ transform: 'translateZ(18px)' }}>
              {money(x.price)}
            </span>
            <span className="text-sm text-gym-muted">
              {x.months} month{x.months > 1 ? 's' : ''} · {money(Math.round(x.price / Math.max(1, x.months)))}/mo
            </span>
            {perks.length ? (
              <ul className="my-1 flex flex-1 list-disc flex-col gap-1 pl-4 text-sm text-[#cfcfcc] marker:text-[var(--accent)]">
                {perks.map((p, idx) => (
                  <li key={idx}>{p}</li>
                ))}
              </ul>
            ) : (
              <div className="flex-1" />
            )}
            <div className="mt-1 flex flex-col gap-2">
              {onPayNow && (
                <button
                  type="button"
                  onClick={() => onPayNow(x, i)}
                  className={`btn-3d ${isBest ? '' : 'soft'}`}
                >
                  Pay {money(x.price)} Now
                </button>
              )}
              {ctaLabel && onSelect && (
                <button
                  type="button"
                  onClick={() => onSelect(x, i)}
                  className={onPayNow ? 'btn-3d ghost small' : `btn-3d ${isBest ? '' : 'soft'}`}
                >
                  {ctaLabel}
                </button>
              )}
            </div>
          </TiltCard>
        );
      })}
    </div>
  );
}

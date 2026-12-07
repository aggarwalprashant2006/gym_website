import { parseTimings } from '../utils/format';
import { Icons } from './Icons';

export function InfoBar({ gym }) {
  if (!gym) return null;
  const rows = parseTimings(gym);
  const t0 = rows[0] || { days: 'Mon–Sat', time: '5–11 AM, 4–10 PM' };
  return (
    <div className="border-b border-gym-line bg-gym-bg2 text-xs text-gym-muted">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-6 gap-y-1.5 px-4 py-2">
        <span className="inline-flex items-center gap-1.5">
          {Icons.clock}
          {t0.days}: {t0.time}
        </span>
        {gym.address && (
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            {Icons.pin}
            {gym.address}
          </span>
        )}
        {gym.ownerPhone && (
          <a href={`tel:+${gym.ownerPhone.replace(/\D/g, '')}`} className="inline-flex items-center gap-1.5 hover:text-gym-ink">
            <span className="text-[var(--accent)]">{Icons.phone}</span>
            {gym.ownerPhone}
          </a>
        )}
      </div>
    </div>
  );
}

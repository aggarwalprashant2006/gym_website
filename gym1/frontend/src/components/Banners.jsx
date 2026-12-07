import { daysBetween, fmtD, memberStatus, parseFeatures, todayStr } from '../utils/format';

export function Banners({ gym, holidays = [], forMember = null, onPayOnline }) {
  if (!gym) return null;
  const t = todayStr();
  const feats = parseFeatures(gym);
  const items = [];

  if (gym.maintenanceOn) {
    items.push(
      <div key="maint" className="flex items-start gap-3.5 rounded-[14px] border-l-[6px] border-[#f3b54a] bg-[#35280f] px-4 py-3.5 text-gym-ink shadow-lg">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-[3px] border-[#f3b54a] font-display font-black text-[#f3b54a]">i</div>
        <div>
          <strong className="block font-display uppercase tracking-wider">Scheduled Maintenance</strong>
          <span>{gym.maintenanceMessage || 'Some online features are temporarily unavailable.'}</span>
        </div>
      </div>
    );
  }

  if (gym.emergencyClosed) {
    items.push(
      <div key="emerg" role="alert" className="flex items-start gap-3.5 rounded-[14px] bg-[#a3161d] px-4 py-3.5 text-white shadow-lg">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-[3px] border-white font-display font-black">!</div>
        <div>
          <strong className="block font-display uppercase tracking-wider">
            Gym Closed{gym.emergencyDate ? ` · ${fmtD(gym.emergencyDate)}` : ''}
          </strong>
          <span>{gym.emergencyMessage || 'The gym is temporarily closed due to an emergency.'}</span>
          {gym.emergencyReopen && <div className="opacity-90">Reopens: {fmtD(gym.emergencyReopen)}</div>}
        </div>
      </div>
    );
  }

  if (!forMember && gym.announcementActive && (gym.announcementTitle || gym.announcementText)) {
    items.push(
      <div
        key="annc"
        className="flex items-start gap-3.5 rounded-[14px] border border-[color-mix(in_srgb,var(--accent)_55%,var(--line))] bg-[linear-gradient(120deg,color-mix(in_srgb,var(--accent)_26%,var(--surface-2)),var(--surface))] px-4 py-3.5 text-gym-ink shadow-lg"
      >
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-[3px] border-[var(--accent)] font-display font-black text-[var(--accent)]">★</div>
        <div>
          <strong className="block font-display uppercase tracking-wider">{gym.announcementTitle || 'Featured Announcement'}</strong>
          <span>{gym.announcementText}</span>
        </div>
      </div>
    );
  }

  holidays
    .filter((h) => h.date && h.date >= t && daysBetween(t, h.date) <= 10)
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((h) => {
      items.push(
        <div key={`hol-${h.id || h.date}`} className="flex items-start gap-3.5 rounded-[14px] bg-gym-surface2 px-4 py-3.5 text-gym-ink shadow-lg">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-[3px] border-[var(--accent)] font-display font-black text-[var(--accent)]">H</div>
          <div>
            <strong className="block font-display uppercase tracking-wider">Holiday · {fmtD(h.date)}</strong>
            <span>{h.title || 'Gym Holiday'}{h.date === t ? ' · Closed today.' : ' · Closed on this date.'}</span>
          </div>
        </div>
      );
    });

  if (forMember) {
    const st = memberStatus(forMember);
    if (st.cls !== 'ok') {
      items.push(
        <div key="renew" className="flex items-start gap-3.5 rounded-[14px] border-l-[6px] border-[#f3b54a] bg-[#35280f] px-4 py-3.5 text-gym-ink shadow-lg">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-[3px] border-[#f3b54a] font-display font-black text-[#f3b54a]">₹</div>
          <div className="flex flex-wrap items-center gap-2">
            <div>
              <strong className="block font-display uppercase tracking-wider">Membership Renewal Alert</strong>
              <span>
                {st.days == null
                  ? 'No active payment record found.'
                  : st.days < 0
                    ? `Your membership expired on ${fmtD(forMember.validTill)}. Please renew.`
                    : `Your membership expires ${st.days === 0 ? 'today' : `in ${st.days} days`} (${fmtD(forMember.validTill)}).`}
              </span>
            </div>
            {feats.onlinePay && gym.upiId && onPayOnline && (
              <button type="button" onClick={onPayOnline} className="btn-3d small">
                Pay Online Now
              </button>
            )}
          </div>
        </div>
      );
    }
  }

  if (!items.length) return null;
  return <div className="mt-3.5 flex flex-col gap-2.5">{items}</div>;
}

import { useEffect } from 'react';
import { PAGES, parseFeatures, telLink, waLink } from '../utils/format';

export function NavDrawer({ open, gym, page, showingPublic, session, onClose, onGoPage, onJump, onLogin, onViewDash, onLogout }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape' && open) onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!gym) return null;
  const feats = parseFeatures(gym);
  const roleLabel = { OWNER: 'Owner', TRAINER: 'Trainer', CLIENT: 'Client', ADMIN: 'Admin' };

  const sections = [
    ['programs', 'Training Programs'],
    ['plans', 'Membership Plans'],
    ...(feats.trial ? [['trial', 'Book Free Trial']] : []),
    ['trainers', 'Meet Our Trainers'],
    ...(feats.gallery ? [['gallery', 'Workout Gallery']] : []),
    ...(feats.stories ? [['stories', 'Transformations']] : []),
    ['location', 'Hours & Location'],
    ['contact', 'Contact Us'],
  ];

  return (
    <>
      <div
        className={`drawer-backdrop ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden={!open}
      />
      <aside
        id="navDrawer"
        role="dialog"
        aria-modal="true"
        aria-label="Site Navigation"
        aria-hidden={!open}
        className={`drawer-panel ${open ? 'open' : ''}`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-gym-line pb-3.5">
          <div>
            <span className="eyebrow">Navigation</span>
            <div className="font-display text-xl font-black uppercase leading-tight text-gym-ink">
              {gym.name}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="grid h-9 w-9 place-items-center rounded-[10px] border border-gym-line bg-gym-surface2 text-xl text-gym-ink hover:border-gym-ink"
          >
            &times;
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="px-2 font-display text-[0.7rem] font-extrabold uppercase tracking-[0.16em] text-gym-muted">
            Pages
          </span>
          {PAGES.map((p) => {
            const active = showingPublic && page === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onGoPage(p.id)}
                className={`drawer-link flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[0.95rem] font-semibold ${
                  active
                    ? 'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_16%,var(--surface-2))] text-white'
                    : 'border-transparent text-gym-ink hover:border-gym-line hover:bg-gym-surface2'
                }`}
              >
                <span>
                  {p.label}
                  <small className="block text-xs font-normal text-gym-muted">{p.sub}</small>
                </span>
                <span>›</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="px-2 font-display text-[0.7rem] font-extrabold uppercase tracking-[0.16em] text-gym-muted">
            Quick Sections
          </span>
          {sections.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onJump(id)}
              className="drawer-link flex w-full items-center justify-between gap-2.5 rounded-xl border border-transparent px-3 py-2 text-left text-[0.93rem] font-semibold text-gym-ink hover:border-gym-line hover:bg-gym-surface2"
            >
              <span>{label}</span>
              <span>→</span>
            </button>
          ))}
        </div>

        <div className="mt-auto flex flex-col gap-2 border-t border-gym-line pt-3.5">
          {session ? (
            <>
              <button type="button" onClick={onViewDash} className="btn-3d w-full">
                Open {roleLabel[session.role] || session.role} Dashboard
              </button>
              <button type="button" onClick={onLogout} className="btn-3d ghost w-full">
                Logout
              </button>
            </>
          ) : (
            <>
              {feats.trial && (
                <button type="button" onClick={() => onJump('trial')} className="btn-3d w-full">
                  Book Free Trial
                </button>
              )}
              <button type="button" onClick={onLogin} className="btn-3d soft w-full">
                Member / Staff Login
              </button>
            </>
          )}
          <div className="flex gap-2">
            {gym.ownerPhone && (
              <a href={telLink(gym.ownerPhone)} className="btn-3d ghost small flex-1">
                Call Now
              </a>
            )}
            {feats.whatsapp && gym.ownerPhone && (
              <a
                href={waLink(gym.ownerWhatsapp || gym.ownerPhone, `Hello! I would like to know more about ${gym.name}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d wa small flex-1"
              >
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

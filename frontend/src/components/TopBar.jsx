import { telLink } from '../utils/format';
import { Icons } from './Icons';

export function TopBar({ gym, session, view, drawerOpen, onToggleDrawer, onHome, onLogin, onViewSite, onViewDash, onLogout }) {
  const roleLabel = { OWNER: 'Owner', TRAINER: 'Trainer', CLIENT: 'Client', ADMIN: 'Admin' };
  return (
    <header className="sticky top-0 z-30 border-b border-gym-line bg-gym-bg/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-2.5 px-4 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {gym && (
            <button
              id="menuBtn"
              type="button"
              onClick={onToggleDrawer}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="navDrawer"
              className="inline-flex shrink-0 items-center gap-2 rounded-[10px] border border-gym-line bg-gym-surface px-3 py-2 font-display text-xs font-extrabold uppercase tracking-wider text-gym-ink transition hover:border-gym-ink hover:bg-gym-surface2"
            >
              {Icons.menu}
              <span className="hidden sm:inline">Menu</span>
            </button>
          )}
          <button
            type="button"
            onClick={onHome}
            className="min-w-0 truncate text-left font-display text-[clamp(1.05rem,3.4vw,1.45rem)] font-black uppercase leading-none tracking-wide text-gym-ink"
          >
            {gym?.name || 'Iron Temple Fitness'}
            <small className="mt-0.5 hidden truncate font-body text-[0.72rem] font-medium normal-case tracking-normal text-gym-muted md:block">
              {gym?.tagline || 'Fitness Club'}
            </small>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {session ? (
            <>
              <span className="hidden max-w-[24vw] truncate rounded-full bg-gym-surface2 px-3 py-1 text-xs font-semibold text-gym-ink md:inline-block">
                {roleLabel[session.role] || session.role}: {session.name}
              </span>
              {view === 'site' ? (
                <button type="button" onClick={onViewDash} className="btn-3d small">
                  Dashboard
                </button>
              ) : (
                <button type="button" onClick={onViewSite} className="btn-3d soft small">
                  Public Site
                </button>
              )}
              <button type="button" onClick={onLogout} className="btn-3d ghost small">
                Logout
              </button>
            </>
          ) : (
            <>
              {view !== 'login' && gym?.ownerPhone && (
                <a href={telLink(gym.ownerPhone)} className="btn-3d small hidden sm:inline-flex">
                  Call Now
                </a>
              )}
              {view === 'login' ? (
                <button type="button" onClick={onHome} className="btn-3d ghost small">
                  Home
                </button>
              ) : (
                <button type="button" onClick={onLogin} className="btn-3d ghost small">
                  Login
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}

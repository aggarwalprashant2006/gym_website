import { useCallback, useEffect, useState } from 'react';
import { api, getSavedAuth, saveAuth } from './api/client';
import { PAGES, parseFeatures, SEC_PAGE, waLink } from './utils/format';
import { Icons } from './components/Icons';
import { InfoBar } from './components/InfoBar';
import { NavDrawer } from './components/NavDrawer';
import { RazorpayModal } from './components/RazorpayModal';
import { TopBar } from './components/TopBar';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { ClientDashboard } from './pages/ClientDashboard';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { OwnerDashboard } from './pages/OwnerDashboard';
import { ProgramsPage } from './pages/ProgramsPage';
import { TrainerDashboard } from './pages/TrainerDashboard';

const ACCENT_HEX = { red: '#c8202f', blue: '#1f5fbf', orange: '#c4531a', green: '#1d7a46' };

function parseHashRoute() {
  const raw = (location.hash || '').replace(/^#/, '');
  if (!raw) return { page: 'home', sec: '', view: '' };
  if (raw === 'login') return { page: 'home', sec: '', view: 'login' };
  if (PAGES.some((p) => p.id === raw)) return { page: raw, sec: '', view: '' };
  const sec = raw.replace(/^sec-/, '');
  if (SEC_PAGE[sec]) return { page: SEC_PAGE[sec], sec, view: '' };
  return { page: 'home', sec: '', view: '' };
}

export default function App() {
  const init = parseHashRoute();
  const saved = getSavedAuth();

  const [session, setSession] = useState(saved?.user || null);
  const [view, setView] = useState(saved?.user ? 'dash' : init.view || 'home');
  const [page, setPage] = useState(init.page);
  const [pendingSec, setPendingSec] = useState(init.sec);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [prefPlan, setPrefPlan] = useState('');
  const [payModalPlan, setPayModalPlan] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const [pubData, setPubData] = useState(null);
  const [dashData, setDashData] = useState(null);
  const [errMsg, setErrMsg] = useState('');

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(''), 2800);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const loadPublic = useCallback(async () => {
    try {
      const data = await api.bootstrap();
      setPubData(data);
      setErrMsg('');
    } catch (e) {
      setErrMsg(e.message || 'Could not reach backend API');
    }
  }, []);

  const loadDash = useCallback(async () => {
    if (!getSavedAuth()) return;
    try {
      const data = await api.dashboardState();
      setDashData(data);
      setPubData(data);
    } catch {
      saveAuth(null, null);
      setSession(null);
      setView('home');
    }
  }, []);

  const refreshAll = useCallback(async () => {
    if (getSavedAuth()) await loadDash();
    else await loadPublic();
  }, [loadDash, loadPublic]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // Apply accent color from SQL gym_config
  const activeConfig = (dashData || pubData)?.config;
  useEffect(() => {
    const color = activeConfig?.accentColor;
    if (color && ACCENT_HEX[color]) {
      document.documentElement.style.setProperty('--accent', ACCENT_HEX[color]);
    } else {
      document.documentElement.style.removeProperty('--accent');
    }
  }, [activeConfig?.accentColor]);

  // Scroll to section after page switch
  useEffect(() => {
    if (!pendingSec) return;
    const sec = pendingSec;
    setPendingSec('');
    requestAnimationFrame(() => {
      document.getElementById(`sec-${sec}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  }, [pendingSec, page, view]);

  // Sync browser back/forward hash changes
  useEffect(() => {
    function onHash() {
      const r = parseHashRoute();
      if (r.view === 'login' && !session) {
        setView('login');
        return;
      }
      setPage(r.page);
      setPendingSec(r.sec);
      setView(session ? 'site' : 'home');
    }
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [session]);

  const showingPublic = (!session && view !== 'login') || (session && view === 'site');

  function syncHash(targetPage, sec = '') {
    const target = sec ? `#sec-${sec}` : targetPage === 'home' ? '#home' : `#${targetPage}`;
    if (location.hash !== target) history.replaceState(null, '', target);
  }

  function goPage(id) {
    const target = PAGES.some((p) => p.id === id) ? id : 'home';
    setPage(target);
    setView(session ? 'site' : 'home');
    setDrawerOpen(false);
    syncHash(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function jumpTo(sec) {
    const targetPage = SEC_PAGE[sec] || 'home';
    setDrawerOpen(false);
    const needSwitch = !showingPublic || page !== targetPage;
    setPage(targetPage);
    setView(session ? 'site' : 'home');
    syncHash(targetPage, sec);
    if (needSwitch) {
      setPendingSec(sec);
      return;
    }
    document.getElementById(`sec-${sec}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  async function handleLoginSuccess(token, user) {
    saveAuth(token, user);
    setSession(user);
    setView('dash');
    showToast('Logged in successfully');
    await loadDash();
    window.scrollTo(0, 0);
  }

  function handleLogout() {
    saveAuth(null, null);
    setSession(null);
    setDashData(null);
    setView('home');
    setDrawerOpen(false);
    syncHash(page);
    showToast('Logged out');
    loadPublic();
  }

  async function copyText(txt) {
    try {
      await navigator.clipboard.writeText(txt);
      showToast('Copied to clipboard');
    } catch {
      showToast('Copy failed. Please copy manually: ' + txt);
    }
  }

  const data = dashData || pubData;
  const gym = data?.config;
  const feats = parseFeatures(gym);

  return (
    <div className="min-h-screen bg-gym-bg text-gym-ink">
      <TopBar
        gym={gym}
        session={session}
        view={view}
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen((o) => !o)}
        onHome={() => goPage('home')}
        onLogin={() => {
          setView('login');
          setDrawerOpen(false);
          history.replaceState(null, '', '#login');
          window.scrollTo(0, 0);
        }}
        onViewSite={() => {
          setView('site');
          setPage('home');
          setDrawerOpen(false);
          syncHash('home');
          window.scrollTo(0, 0);
        }}
        onViewDash={() => {
          setView('dash');
          setDrawerOpen(false);
          window.scrollTo(0, 0);
        }}
        onLogout={handleLogout}
      />

      <NavDrawer
        open={drawerOpen}
        gym={gym}
        page={page}
        showingPublic={showingPublic}
        session={session}
        onClose={() => setDrawerOpen(false)}
        onGoPage={goPage}
        onJump={jumpTo}
        onLogin={() => {
          setView('login');
          setDrawerOpen(false);
          history.replaceState(null, '', '#login');
          window.scrollTo(0, 0);
        }}
        onViewDash={() => {
          setView('dash');
          setDrawerOpen(false);
          window.scrollTo(0, 0);
        }}
        onLogout={handleLogout}
      />

      <main>
        {showingPublic && gym && <InfoBar gym={gym} />}
        {!data ? (
          <div className="mx-auto max-w-[1180px] px-4 py-12">
            <div className="rounded-[14px] border-2 border-dashed border-gym-line p-8 text-center text-gym-muted">
              {errMsg || 'Loading gym data from SQL backend…'}
            </div>
          </div>
        ) : view === 'login' && !session ? (
          <LoginPage gym={gym} onLoginSuccess={handleLoginSuccess} />
        ) : session && view !== 'site' ? (
          session.role === 'OWNER' ? (
            <OwnerDashboard state={data} onRefresh={loadDash} onToast={showToast} />
          ) : session.role === 'TRAINER' ? (
            <TrainerDashboard
              state={data}
              session={session}
              onRefresh={loadDash}
              onViewSite={() => {
                setView('site');
                setPage('home');
                syncHash('home');
                window.scrollTo(0, 0);
              }}
              onToast={showToast}
            />
          ) : session.role === 'CLIENT' ? (
            <ClientDashboard
              state={data}
              session={session}
              onRefresh={loadDash}
              onOpenRazorpay={(plan) => setPayModalPlan(plan)}
              onToast={showToast}
              onCopy={copyText}
            />
          ) : (
            <AdminDashboard state={data} onRefresh={loadDash} onToast={showToast} />
          )
        ) : page === 'programs' ? (
          <ProgramsPage
            data={data}
            prefPlan={prefPlan}
            onSetPrefPlan={setPrefPlan}
            onSelectPayPlan={(plan) => setPayModalPlan(plan)}
            onGoPage={goPage}
            onJump={jumpTo}
            onToast={showToast}
          />
        ) : page === 'about' ? (
          <AboutPage data={data} onGoPage={goPage} onJump={jumpTo} onToast={showToast} onCopy={copyText} />
        ) : (
          <HomePage data={data} onGoPage={goPage} onJump={jumpTo} />
        )}
      </main>

      {payModalPlan && (
        <RazorpayModal
          plan={payModalPlan}
          gym={gym}
          session={session}
          onClose={() => setPayModalPlan(null)}
          onPaid={refreshAll}
          onToast={showToast}
        />
      )}

      {gym && feats.whatsapp && !session && view !== 'login' && (gym.ownerWhatsapp || gym.ownerPhone) && (
        <a
          href={waLink(gym.ownerWhatsapp || gym.ownerPhone, `Hello! I would like to know more about ${gym.name}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-5 right-5 z-20 inline-flex items-center gap-2 rounded-full bg-[#1f9e55] px-4 py-3 font-display font-extrabold text-white shadow-[0_14px_30px_-10px_#000,0_0_0_4px_#1f9e5533]"
        >
          {Icons.whatsapp}
          <span>WhatsApp</span>
        </a>
      )}

      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 z-40 max-w-[calc(100%-32px)] -translate-x-1/2 rounded-xl bg-gym-ink px-4 py-2.5 font-semibold text-gym-bg shadow-2xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

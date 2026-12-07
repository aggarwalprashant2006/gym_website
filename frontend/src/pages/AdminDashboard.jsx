import { useState } from 'react';
import { api } from '../api/client';
import { parseFeatures } from '../utils/format';
import { Banners } from '../components/Banners';
import { TabsBar } from '../components/DashboardWidgets';

const FEAT_LABELS = {
  trial: 'Free trial form',
  gallery: 'Workout gallery',
  stories: 'Transformation stories',
  whatsapp: 'WhatsApp chat button',
  onlinePay: 'Online / UPI fees',
  referral: 'Referral bonus',
};
const ACCENTS = { red: '#c8202f', blue: '#1f5fbf', orange: '#c4531a', green: '#1d7a46' };

export function AdminDashboard({ state, onRefresh, onToast }) {
  const { config: g = {}, counts = {}, messages = [], leads = [], payments = [] } = state;
  const [tab, setTab] = useState('sys');
  const [sys, setSys] = useState({
    maintenanceOn: !!g.maintenanceOn,
    maintenanceMessage: g.maintenanceMessage || '',
    accentColor: g.accentColor || 'red',
    features: parseFeatures(g),
  });
  const [pins, setPins] = useState({ ownerPin: '', adminPin: '', clientPhone: '', clientPin: '' });

  async function saveSys(e) {
    e.preventDefault();
    try {
      await api.updateSystem({
        maintenanceOn: sys.maintenanceOn,
        maintenanceMessage: sys.maintenanceMessage,
        accentColor: sys.accentColor,
        featuresJson: JSON.stringify(sys.features),
      });
      onToast('System settings saved');
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  }

  async function savePins(e) {
    e.preventDefault();
    try {
      const res = await api.resetPins(pins);
      if (res.updated > 0) {
        onToast(`${res.updated} PIN(s) updated`);
        setPins({ ownerPin: '', adminPin: '', clientPhone: '', clientPin: '' });
      }
    } catch (err) {
      onToast(err.message);
    }
  }

  async function downloadBackup() {
    try {
      const data = await api.backup();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `gym-sql-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 1500);
    } catch (err) {
      onToast(err.message);
    }
  }

  async function runCleanup(kind) {
    try {
      await api.cleanup(kind);
      onToast('Cleanup completed');
      await onRefresh();
    } catch (err) {
      onToast(err.message);
    }
  }

  const solvedMsgs = messages.filter((m) => m.status === 'DONE').length;
  const doneLeads = leads.filter((l) => l.status === 'DONE').length;
  const rejPays = payments.filter((p) => p.status === 'REJECTED').length;

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-16">
      <Banners gym={g} />
      <TabsBar
        tabs={[
          ['sys', 'System Controls'],
          ['data', 'Data & Backup'],
        ]}
        active={tab}
        onSelect={setTab}
      />

      <div className="mt-6 flex flex-col gap-5">
        {tab === 'sys' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">System Controls</h2>
            </div>
            <form onSubmit={saveSys} className="panel-gym flex flex-col gap-4">
              <h3 className="font-display text-lg font-black uppercase">Maintenance Mode</h3>
              <label className="flex items-center gap-2.5 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={sys.maintenanceOn}
                  onChange={(e) => setSys({ ...sys, maintenanceOn: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                Show maintenance banner and pause online payments
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                Banner Message
                <input
                  maxLength={140}
                  value={sys.maintenanceMessage}
                  onChange={(e) => setSys({ ...sys, maintenanceMessage: e.target.value })}
                  className="input-gym"
                />
              </label>

              <h3 className="mt-2 font-display text-lg font-black uppercase">Feature Toggles</h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(FEAT_LABELS).map(([k, label]) => (
                  <label key={k} className="flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={sys.features[k] !== false}
                      onChange={(e) =>
                        setSys({ ...sys, features: { ...sys.features, [k]: e.target.checked } })
                      }
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    {label}
                  </label>
                ))}
              </div>

              <h3 className="mt-2 font-display text-lg font-black uppercase">Theme Accent Color</h3>
              <div className="flex flex-wrap gap-4">
                {Object.entries(ACCENTS).map(([k, hex]) => (
                  <label key={k} className="flex items-center gap-2 text-sm font-semibold capitalize">
                    <input
                      type="radio"
                      name="accent"
                      value={k}
                      checked={sys.accentColor === k}
                      onChange={() => setSys({ ...sys, accentColor: k })}
                      className="accent-[var(--accent)]"
                    />
                    <span className="inline-block h-4 w-4 rounded-full" style={{ background: hex }} />
                    {k}
                  </label>
                ))}
              </div>
              <div>
                <button type="submit" className="btn-3d">Save System Settings</button>
              </div>
            </form>

            <form onSubmit={savePins} className="panel-gym flex flex-col gap-3.5">
              <h3 className="font-display text-lg font-black uppercase">PIN Reset</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  New Owner PIN
                  <input
                    type="password"
                    inputMode="numeric"
                    pattern="[0-9]{4,6}"
                    maxLength={6}
                    value={pins.ownerPin}
                    onChange={(e) => setPins({ ...pins, ownerPin: e.target.value })}
                    className="input-gym"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  New Admin PIN
                  <input
                    type="password"
                    inputMode="numeric"
                    pattern="[0-9]{4,6}"
                    maxLength={6}
                    value={pins.adminPin}
                    onChange={(e) => setPins({ ...pins, adminPin: e.target.value })}
                    className="input-gym"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Client Mobile
                  <input
                    inputMode="tel"
                    maxLength={15}
                    value={pins.clientPhone}
                    onChange={(e) => setPins({ ...pins, clientPhone: e.target.value })}
                    className="input-gym"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
                  Client New PIN
                  <input
                    inputMode="numeric"
                    pattern="[0-9]{4,6}"
                    maxLength={6}
                    value={pins.clientPin}
                    onChange={(e) => setPins({ ...pins, clientPin: e.target.value })}
                    className="input-gym"
                  />
                </label>
              </div>
              <button type="submit" className="btn-3d self-start">Update PINs</button>
              <p className="text-sm text-gym-muted">Leave any field blank to keep its current PIN.</p>
            </form>
          </>
        )}

        {tab === 'data' && (
          <>
            <div className="border-b-2 border-gym-line pb-2.5">
              <h2 className="h-display text-3xl">SQL Data &amp; Backup</h2>
            </div>
            <div className="overflow-x-auto rounded-[14px] border border-gym-line bg-gym-surface">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-gym-line text-left font-display text-xs uppercase tracking-wider text-gym-muted">
                    <th className="p-3">Table</th>
                    <th className="p-3">Records</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(counts).map(([k, v]) => (
                    <tr key={k} className="border-b border-gym-line last:border-0">
                      <td className="p-3 capitalize">{k}</td>
                      <td className="p-3 font-mono">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="panel-gym flex flex-col gap-2.5">
              <h3 className="font-display text-lg font-black uppercase">Backup</h3>
              <p className="text-sm text-gym-muted">Exports the SQL database state as a JSON snapshot.</p>
              <div>
                <button type="button" onClick={downloadBackup} className="btn-3d">Download Backup</button>
              </div>
            </div>

            <div className="panel-gym flex flex-col gap-2.5">
              <h3 className="font-display text-lg font-black uppercase">Cleanup</h3>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => runCleanup('messages')} className="btn-3d soft">
                  Remove Resolved Messages ({solvedMsgs})
                </button>
                <button type="button" onClick={() => runCleanup('leads')} className="btn-3d soft">
                  Remove Completed Leads ({doneLeads})
                </button>
                <button type="button" onClick={() => runCleanup('payments')} className="btn-3d soft">
                  Remove Rejected Payments ({rejPays})
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

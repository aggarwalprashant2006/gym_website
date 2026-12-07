import { useState } from 'react';
import { api } from '../api/client';

const ROLES = [
  { id: 'CLIENT', label: 'Client', help: 'Clients receive their PIN from the gym owner upon registration.' },
  { id: 'TRAINER', label: 'Trainer', help: 'Trainer PINs are configured by the gym owner.' },
  { id: 'OWNER', label: 'Owner', help: 'Enter the Owner PIN to manage revenue, members, and website settings.' },
  { id: 'ADMIN', label: 'Admin', help: 'Admin PIN unlocks system controls, feature toggles, and backups.' },
];

export function LoginPage({ gym, onLoginSuccess }) {
  const [role, setRole] = useState('CLIENT');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const needsPhone = role === 'CLIENT' || role === 'TRAINER';
  const roleInfo = ROLES.find((r) => r.id === role);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.login({ role, phone: needsPhone ? phone : '', pin });
      onLoginSuccess(res.token, res.user);
    } catch (err) {
      setError(err.message || 'Incorrect mobile number or PIN');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="page-stage mx-auto mt-10 flex max-w-[480px] flex-col gap-4 px-4 pb-20">
      <div>
        <span className="eyebrow">{gym?.name || 'Iron Temple Fitness'}</span>
        <h1 className="h-display mt-1 text-5xl">Login</h1>
      </div>

      <div className="grid grid-cols-2 gap-1 rounded-xl border border-gym-line bg-gym-surface p-1 sm:grid-cols-4" role="group" aria-label="Select login role">
        {ROLES.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => {
              setRole(r.id);
              setError('');
            }}
            aria-pressed={role === r.id}
            className={`rounded-lg py-2.5 font-display text-xs font-extrabold uppercase tracking-wider transition ${
              role === r.id ? 'bg-[var(--accent)] text-white shadow-lg' : 'text-gym-muted hover:text-gym-ink'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="panel-gym flex flex-col gap-3.5">
        {needsPhone && (
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
            Mobile Number
            <input
              id="l-phone"
              required
              inputMode="tel"
              maxLength={15}
              placeholder="e.g. 9876543211"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (error) setError('');
              }}
              className="input-gym"
            />
          </label>
        )}
        <label className="flex flex-col gap-1.5 text-xs font-semibold text-gym-muted">
          PIN
          <input
            id="l-pin"
            required
            type="password"
            inputMode="numeric"
            maxLength={6}
            placeholder="Enter 4–6 digit PIN"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              if (error) setError('');
            }}
            aria-invalid={!!error}
            className={`input-gym ${error ? '!border-[#ff7b72]' : ''}`}
          />
          {error && (
            <span role="alert" className="text-xs font-semibold text-[#ff7b72]">
              {error}
            </span>
          )}
        </label>
        <button type="submit" disabled={busy} className="btn-3d">
          {busy ? 'Signing in…' : 'Login'}
        </button>
        <p className="text-sm text-gym-muted">{roleInfo?.help}</p>
      </form>
    </section>
  );
}

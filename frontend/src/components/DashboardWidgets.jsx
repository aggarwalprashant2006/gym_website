import { useEffect, useState } from 'react';
import { fmtD, memberStatus, money, waLink } from '../utils/format';

export function ConfirmButton({ label = 'Delete', className = 'btn-3d danger small', onConfirm }) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(id);
  }, [armed]);

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else {
          setArmed(true);
        }
      }}
    >
      {armed ? 'Confirm?' : label}
    </button>
  );
}

export function TabsBar({ tabs, active, onSelect }) {
  return (
    <nav className="no-scrollbar mt-5 flex gap-0.5 overflow-x-auto border-b border-gym-line lg:flex-wrap" role="tablist">
      {tabs.map(([id, label, badge]) => {
        const selected = active === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onSelect(id)}
            className={`-mb-px inline-flex flex-none items-center gap-1.5 whitespace-nowrap border-b-[3px] px-2.5 py-2 font-display text-[0.72rem] font-extrabold uppercase tracking-wider transition ${
              selected ? 'border-[var(--accent)] text-gym-ink' : 'border-transparent text-gym-muted hover:text-gym-ink'
            }`}
          >
            {label}
            {badge ? (
              <span className="rounded-full bg-[var(--accent)] px-1.5 py-0 font-mono text-[0.68rem] text-white">
                {badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}

export function StatCard({ eyebrow, value, sub, lead = false, color }) {
  return (
    <div
      className={`rounded-[14px] border p-4 shadow-md ${
        lead
          ? 'border-transparent bg-[linear-gradient(160deg,var(--accent-2),var(--accent))] text-white'
          : 'border-gym-line bg-[linear-gradient(165deg,var(--surface-2),var(--surface))]'
      }`}
    >
      <div className={`eyebrow ${lead ? '!text-white/85' : ''}`}>{eyebrow}</div>
      <div className="mt-1 font-display text-3xl font-black leading-tight" style={color ? { color } : undefined}>
        {value}
      </div>
      {sub && <div className={`text-sm ${lead ? 'text-white/85' : 'text-gym-muted'}`}>{sub}</div>}
    </div>
  );
}

export function MemberTable({
  members = [],
  batches = [],
  gymName = 'Gym',
  filter = 'all',
  search = '',
  canManage = false,
  onFilter,
  onSearch,
  onCollectFee,
  onDeleteMember,
}) {
  const q = search.trim().toLowerCase();
  const mapped = members.map((m) => ({ m, s: memberStatus(m) }));
  let list = mapped;
  if (filter === 'alert') list = list.filter((x) => x.s.cls !== 'ok');
  else if (filter !== 'all') list = list.filter((x) => x.s.cls === filter);
  if (q) list = list.filter((x) => String(x.m.name).toLowerCase().includes(q) || String(x.m.phone).includes(q));
  list.sort((a, b) => (a.s.days ?? -9999) - (b.s.days ?? -9999));

  const chipCls = {
    ok: 'bg-[#12301f] text-[#4fd18b]',
    warn: 'bg-[#35280f] text-[#f3b54a]',
    bad: 'bg-[#3a1715] text-[#ff7b72]',
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-2">
          {[
            ['all', 'All'],
            ['alert', 'Renewal Alert'],
            ['bad', 'Expired'],
            ['warn', 'Expiring ≤5d'],
            ['ok', 'Active'],
          ].map(([k, l]) => (
            <button
              key={k}
              type="button"
              aria-pressed={filter === k}
              onClick={() => onFilter(k)}
              className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
                filter === k
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-gym-line bg-gym-surface text-gym-ink'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
        {onSearch && (
          <input
            placeholder="Search by name or phone"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="input-gym min-w-[200px] flex-1"
          />
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard eyebrow="Total Members" value={members.length} />
        <StatCard eyebrow="Active" value={mapped.filter((x) => x.s.cls !== 'bad').length} color="var(--ok)" />
        <StatCard eyebrow="Expiring (≤5d)" value={mapped.filter((x) => x.s.cls === 'warn').length} color="var(--warn)" />
        <StatCard eyebrow="Expired" value={mapped.filter((x) => x.s.cls === 'bad').length} color="var(--bad)" />
      </div>

      {!members.length ? (
        <div className="rounded-[14px] border-2 border-dashed border-gym-line p-6 text-center text-gym-muted">No members added yet.</div>
      ) : !list.length ? (
        <div className="rounded-[14px] border-2 border-dashed border-gym-line p-6 text-center text-gym-muted">No members match this filter.</div>
      ) : (
        <div className="overflow-x-auto rounded-[14px] border border-gym-line bg-gym-surface">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-gym-line text-left font-display text-xs uppercase tracking-wider text-gym-muted">
                <th className="p-3">Name</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Batch</th>
                <th className="p-3">Last Fee</th>
                <th className="p-3">Valid Until</th>
                <th className="p-3">Status</th>
                {canManage && <th className="p-3" />}
              </tr>
            </thead>
            <tbody>
              {list.map(({ m, s }) => {
                const b = batches.find((x) => (x.memberIds || []).includes(m.id));
                return (
                  <tr key={m.id} className="border-b border-gym-line last:border-0">
                    <td className="p-3 font-semibold">{m.name}</td>
                    <td className="p-3 font-mono">{m.phone}</td>
                    <td className="p-3">{b ? b.name : '—'}</td>
                    <td className="p-3">
                      {m.lastPaid ? (
                        <>
                          <div>{fmtD(m.lastPaid)}</div>
                          <div className="text-xs text-gym-muted">
                            {money(m.lastAmount)} · {m.lastMode === 'online' ? 'Online' : 'Cash'}
                          </div>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="p-3">{fmtD(m.validTill)}</td>
                    <td className="p-3">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${chipCls[s.cls]}`}>
                        {s.label}
                      </span>
                    </td>
                    {canManage && (
                      <td className="whitespace-nowrap p-3">
                        <div className="flex gap-1.5">
                          <button type="button" onClick={() => onCollectFee(m)} className="btn-3d small">
                            Collect Fee
                          </button>
                          {s.cls !== 'ok' && (
                            <a
                              href={waLink(
                                m.phone,
                                `Hello ${m.name}, reminder from ${gymName}: your membership ${
                                  s.days == null
                                    ? 'fee is pending'
                                    : s.days < 0
                                      ? `expired on ${fmtD(m.validTill)}`
                                      : `expires on ${fmtD(m.validTill)}`
                                }. Please renew at your convenience.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-3d wa small"
                            >
                              Reminder
                            </a>
                          )}
                          <ConfirmButton onConfirm={() => onDeleteMember(m.id)} />
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function MessagesList({ messages = [], trainers = [], canReply = false, onReply, onResolve }) {
  const [replies, setReplies] = useState({});
  const trainerName = (id) => trainers.find((t) => t.id === id)?.name || '';

  if (!messages.length) {
    return (
      <div className="rounded-[14px] border-2 border-dashed border-gym-line p-6 text-center text-gym-muted">
        {canReply ? 'No messages received yet.' : 'You have not sent any messages yet.'}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {messages.map((m) => (
        <article key={m.id} className="panel-gym flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong>{m.memberName}</strong>{' '}
              <span className="text-sm text-gym-muted">→ {trainerName(m.trainerId) || 'Any available trainer'}</span>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                m.status === 'DONE'
                  ? 'bg-[#12301f] text-[#4fd18b]'
                  : m.reply
                    ? 'bg-gym-surface3 text-gym-ink'
                    : 'bg-[#35280f] text-[#f3b54a]'
              }`}
            >
              {m.status === 'DONE' ? 'Resolved' : m.reply ? 'Replied' : 'New'}
            </span>
          </div>
          <div className="text-xs text-gym-muted">
            {m.topic || 'Question'} · {new Date(m.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
            {canReply && m.memberPhone ? ` · ${m.memberPhone}` : ''}
          </div>
          <p className="whitespace-pre-wrap">{m.text}</p>
          {m.reply && (
            <div className="rounded-xl bg-gym-surface2 px-3 py-2.5">
              <div className="eyebrow">Reply from {m.repliedBy || 'Trainer'}</div>
              <p className="mt-1 whitespace-pre-wrap">{m.reply}</p>
            </div>
          )}
          {canReply && m.status !== 'DONE' && (
            <form
              className="flex flex-wrap gap-2 pt-1"
              onSubmit={(e) => {
                e.preventDefault();
                const txt = (replies[m.id] || '').trim();
                if (!txt) return;
                onReply(m.id, txt);
                setReplies((prev) => ({ ...prev, [m.id]: '' }));
              }}
            >
              <input
                placeholder="Write a reply…"
                maxLength={500}
                value={replies[m.id] || ''}
                onChange={(e) => setReplies((prev) => ({ ...prev, [m.id]: e.target.value }))}
                className="input-gym min-w-[200px] flex-1"
              />
              <button type="submit" className="btn-3d small">Reply</button>
              <button type="button" onClick={() => onResolve(m.id)} className="btn-3d soft small">
                Mark Resolved
              </button>
            </form>
          )}
        </article>
      ))}
    </div>
  );
}

export function BatchesList({ batches = [], trainers = [], members = [], manage = false, onEdit, onDelete }) {
  const trainerName = (id) => trainers.find((t) => t.id === id)?.name || '';
  if (!batches.length) {
    return (
      <div className="rounded-[14px] border-2 border-dashed border-gym-line p-6 text-center text-gym-muted">
        No batches created yet.
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {batches.map((b) => {
        const mem = (b.memberIds || []).map((id) => members.find((m) => m.id === id)).filter(Boolean);
        return (
          <div key={b.id} className="panel-gym flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-extrabold uppercase">{b.name}</h3>
                <div className="text-sm text-gym-muted">
                  {b.time}
                  {b.days ? ` · ${b.days}` : ''}
                  {trainerName(b.trainerId) ? ` · Trainer: ${trainerName(b.trainerId)}` : ''} · {mem.length} members
                </div>
              </div>
              {manage && (
                <div className="flex gap-2">
                  <button type="button" onClick={() => onEdit(b)} className="btn-3d soft small">Edit</button>
                  <ConfirmButton onConfirm={() => onDelete(b.id)} />
                </div>
              )}
            </div>
            {mem.length > 0 ? (
              <div className="overflow-x-auto rounded-xl border border-gym-line">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-gym-line text-left font-display text-xs uppercase tracking-wider text-gym-muted">
                      <th className="p-2.5">Member</th>
                      <th className="p-2.5">Phone</th>
                      <th className="p-2.5">Fee Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mem.map((m) => {
                      const s = memberStatus(m);
                      return (
                        <tr key={m.id} className="border-b border-gym-line last:border-0">
                          <td className="p-2.5">{m.name}</td>
                          <td className="p-2.5 font-mono">{m.phone}</td>
                          <td className="p-2.5">{s.label}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-gym-muted">No members assigned to this batch yet.</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

import { initials, safeImg, telLink, waLink } from '../utils/format';
import { Photo } from './Photo';
import { TiltCard } from './TiltCard';

export const SAMPLE_TRAINERS = [
  {
    name: 'Rahul Verma - Head Coach',
    specialty: 'Strength & Bodybuilding',
    timing: '6–11 AM',
    experienceYears: 8,
    qualifications: 'ACE Certified Personal Trainer, Sports Nutrition',
    bio: 'Leads structured strength cycles, hypertrophy blocks, and barbell technique coaching.',
    ph: 't1',
  },
  {
    name: 'Neha Kapoor - Conditioning Coach',
    specialty: 'Fat Loss & Functional',
    timing: '5–9 PM',
    experienceYears: 5,
    qualifications: 'Functional Training, HIIT & Mobility',
    bio: 'Designs sustainable fat-loss circuits, metabolic conditioning, and women-focused batches.',
    ph: 't2',
  },
  {
    name: 'Vikram Singh - Power Coach',
    specialty: 'Powerlifting & Mobility',
    timing: '7 AM–12 PM',
    experienceYears: 6,
    qualifications: 'Powerlifting Coach, Mobility Specialist',
    bio: 'Specializes in squat, bench, deadlift mechanics and injury-resilient athletic prep.',
    ph: 't3',
  },
];

export function TrainerCard({ t, index = 0, manage = false, onEdit, onDelete }) {
  const img = safeImg(t.photo);
  const fallbackKey = t.ph || ['t1', 't2', 't3'][index % 3];
  const av = t.availability || 'available';
  const avMap = {
    available: { label: 'Available Now', cls: 'text-[#4fd18b]' },
    busy: { label: 'In Session', cls: 'text-[#f3b54a]' },
    off: { label: 'Off Today', cls: 'text-[#ff7b72]' },
  };
  const avInfo = avMap[av] || avMap.available;
  const quals = String(t.qualifications || '')
    .split(',')
    .map((q) => q.trim())
    .filter(Boolean);

  return (
    <TiltCard
      style={{ '--i': index }}
      className="flex w-full max-w-[380px] flex-col overflow-hidden rounded-[18px] border border-gym-line bg-gym-surface shadow-2xl"
    >
      <div className="relative grid aspect-[4/5] place-items-center overflow-hidden bg-gym-surface2">
        {img ? (
          <img src={img} alt={t.name} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <Photo pkey={fallbackKey} alt={t.name} className="absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/75" />
        <span className="absolute left-2.5 top-2.5 z-[2] rounded-full bg-black/70 px-2.5 py-0.5 font-display text-[0.68rem] font-extrabold tracking-widest text-white">
          {initials(t.name)}
        </span>
        <span className={`absolute right-2.5 top-2.5 z-[2] inline-flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-0.5 text-xs font-semibold ${avInfo.cls}`}>
          <span className="h-2 w-2 rounded-full bg-current" />
          {avInfo.label}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-display text-2xl font-black uppercase leading-none">{t.name}</h3>
        {t.specialty && <div className="font-semibold text-[var(--accent)]">{t.specialty}</div>}
        <div className="flex flex-wrap gap-x-3.5 gap-y-1 text-sm text-gym-muted">
          {t.experienceYears != null && t.experienceYears !== '' && (
            <span><b className="text-gym-ink">{t.experienceYears}</b> yrs</span>
          )}
          {t.timing && (
            <span>
              {t.timing}
              {t.availNote ? ` · ${t.availNote}` : ''}
            </span>
          )}
        </div>
        {quals.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {quals.map((q, i) => (
              <span key={i} className="rounded-md bg-gym-surface3 px-2 py-0.5 text-xs font-semibold">
                {q}
              </span>
            ))}
          </div>
        )}
        {t.bio && <p className="text-sm text-gym-muted">{t.bio}</p>}
        {t.phone && (
          <>
            <div className="select-all font-mono font-semibold">{t.phone}</div>
            <div className="flex flex-wrap gap-2">
              <a href={telLink(t.phone)} className="btn-3d small">Call</a>
              <a
                href={waLink(t.whatsapp || t.phone, `Hello ${t.name}, I have a question about training.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d wa small"
              >
                WhatsApp
              </a>
              {manage && onEdit && (
                <button type="button" onClick={() => onEdit(t)} className="btn-3d soft small">
                  Edit
                </button>
              )}
              {manage && onDelete && (
                <button type="button" onClick={() => onDelete(t.id)} className="btn-3d danger small">
                  Delete
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </TiltCard>
  );
}

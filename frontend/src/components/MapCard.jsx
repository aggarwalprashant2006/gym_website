import { safeUrl } from '../utils/format';
import { TiltCard } from './TiltCard';

export function MapCard({ gym, onCopy }) {
  const q = gym?.address || gym?.name || 'Gym';
  const dir = safeUrl(gym?.mapLink) || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  const embed = `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;

  return (
    <TiltCard className="relative min-h-[420px] overflow-hidden rounded-[20px] border border-gym-line bg-[#16171b] shadow-2xl">
      <iframe
        src={embed}
        title={`${gym?.name || 'Gym'} location map`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0 grayscale-[0.3] contrast-105"
      />
      <div
        style={{ transform: 'translateZ(36px)' }}
        className="absolute bottom-4 left-4 right-4 z-[3] flex max-w-[360px] flex-col gap-1 rounded-2xl border border-white/15 bg-[linear-gradient(160deg,#202126f2,#141417f5)] p-4 shadow-2xl backdrop-blur-md"
      >
        <span className="eyebrow">Find Us Here</span>
        <strong className="font-display text-xl font-black uppercase">{gym?.name}</strong>
        <span className="text-sm text-gym-ink">{gym?.address || 'Add your address in the Owner panel'}</span>
        {gym?.landmark && <span className="text-xs text-gym-muted">Landmark: {gym.landmark}</span>}
        <div className="mt-2 flex gap-2">
          <a href={dir} target="_blank" rel="noopener noreferrer" className="btn-3d small">
            Directions
          </a>
          <button type="button" onClick={() => onCopy(gym?.address || '')} className="btn-3d soft small">
            Copy Address
          </button>
        </div>
      </div>
    </TiltCard>
  );
}

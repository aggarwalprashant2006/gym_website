export const money = (n) => '₹' + (Number(n) || 0).toLocaleString('en-IN');
export const rs = (n) => 'Rs. ' + (Number(n) || 0).toLocaleString('en-IN');

const pad = (n) => String(n).padStart(2, '0');
export const toStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayStr = () => toStr(new Date());

export function parseD(s) {
  const [y, m, d] = String(s || '').split('-').map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1);
}

export function fmtD(s) {
  return s ? parseD(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
}

export function fmtM(ym) {
  return parseD(ym + '-01').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

export function addDays(s, n) {
  const d = parseD(s);
  d.setDate(d.getDate() + Number(n));
  return toStr(d);
}

export function addMonths(s, n) {
  const d = parseD(s);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + Number(n));
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return toStr(d);
}

export function shiftMonth(ym, n) {
  return addMonths(ym + '-01', n).slice(0, 7);
}

export function daysBetween(a, b) {
  return Math.round((parseD(b) - parseD(a)) / 86400000);
}

export const digits = (p) => String(p || '').replace(/\D/g, '');
export const phone10 = (p) => digits(p).slice(-10);
export const waNum = (p) => {
  const d = digits(p);
  return d.length === 10 ? '91' + d : d;
};
export const waLink = (p, text) => `https://wa.me/${waNum(p)}${text ? '?text=' + encodeURIComponent(text) : ''}`;
export const telLink = (p) => `tel:+${waNum(p)}`;
export const safeImg = (s) => (typeof s === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(s) ? s : '');
export const safeUrl = (s) => (typeof s === 'string' && /^https:\/\//.test(s) ? s : '');
export const mapUrlFor = (g) =>
  safeUrl(g?.mapLink) ||
  (g?.address || g?.name
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(g?.address || g?.name)}`
    : '');
export const initials = (n) =>
  String(n || '?')
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export function memberStatus(m) {
  if (!m?.validTill) return { cls: 'bad', label: 'Unpaid', days: null };
  const d = daysBetween(todayStr(), m.validTill);
  if (d < 0) return { cls: 'bad', label: `Expired (${-d}d overdue)`, days: d };
  if (d <= 5) return { cls: 'warn', label: d === 0 ? 'Expires today' : `${d}d left`, days: d };
  return { cls: 'ok', label: `${d}d left`, days: d };
}

export function parseTimings(cfg) {
  try {
    const arr = JSON.parse(cfg?.timingsJson || '[]');
    if (Array.isArray(arr) && arr.length) return arr;
  } catch {
    // fallback below
  }
  return [
    { days: 'Mon–Sat', time: '5–11 AM, 4–10 PM' },
    { days: 'Sunday', time: '6–10 AM' },
  ];
}

export function parseFeatures(cfg) {
  const base = { trial: true, gallery: true, stories: true, whatsapp: true, onlinePay: true, referral: true };
  try {
    return { ...base, ...(JSON.parse(cfg?.featuresJson || '{}') || {}) };
  } catch {
    return base;
  }
}

export function shrinkImage(file, max = 640) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s);
      c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not open image file'));
    };
    img.src = url;
  });
}

export const PHOTOS = {
  hero: ['Qu70BExHRkQ', 'gallery-barbell'],
  heroCard: ['tZFPbr1ITMk', 'trainer-2'],
  about1: ['rbSNsoXk-3A', 'gallery-dumbbells'],
  about2: ['k47w6BeapCs', 'gallery-bench'],
  about3: ['jlf9QyI250Y', 'gallery-kettlebells'],
  cardio: ['h9t94gzm6q8', 'gallery-boxes'],
  strength: ['wcOGQeT1jIw', 'gallery-barbell'],
  women: ['IYLLF511aOY', 'gallery-kettlebells'],
  pt: ['k47w6BeapCs', 'trainer-1'],
  trial: ['To5Qg4lqOnU', 'gallery-plates'],
  g1: ['AzX5iNFYBMY', 'gallery-barbell'],
  g2: ['3yWb5a3P-Tc', 'gallery-dumbbells'],
  g3: ['2e4lbLTqPIo', 'gallery-boxes'],
  g4: ['TsVN31Dzyv4', 'gallery-kettlebells'],
  g5: ['wDuqdlIjV-A', 'gallery-plates'],
  g6: ['rbSNsoXk-3A', 'gallery-bench'],
  t1: ['V3GnMeRhnjk', 'trainer-1'],
  t2: ['ncIFK0M24ro', 'trainer-2'],
  t3: ['Qu70BExHRkQ', 'trainer-3'],
  s1: ['tZFPbr1ITMk', 'story-1-after'],
  s2: ['k47w6BeapCs', 'story-2-after'],
  cta: ['wDuqdlIjV-A', 'gallery-plates'],
};

export function photoUrls(key) {
  const [id, local] = PHOTOS[key] || PHOTOS.g1;
  return {
    remote: `https://unsplash.com/photos/${id}/download?force=true&w=1400`,
    local: `/img/${local}.jpg`,
  };
}

export const PAGES = [
  { id: 'home', label: 'Home & Offers', sub: 'Overview, highlights & promos' },
  { id: 'programs', label: 'Programs & Plans', sub: 'Training, pricing & free trial' },
  { id: 'about', label: 'Gallery, Team & Contact', sub: 'Photos, stories, coaches & map' },
];

export const SEC_PAGE = {
  home: 'home',
  'about-us': 'home',
  programs: 'programs',
  plans: 'programs',
  trial: 'programs',
  gallery: 'about',
  stories: 'about',
  trainers: 'about',
  owner: 'about',
  location: 'about',
  contact: 'about',
};

// Loads the reel list from reels.json (edited through admin.html) and fills in
// everything that can be worked out automatically: initials, profile link, short handle.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function makeInitials(name) {
  const words = String(name).replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/)
    .filter(w => w && !/^(the|of|and)$/i.test(w));
  return ((words[0] || '?')[0] + (words[1] ? words[1][0] : (words[0] || '')[1] || '')).toUpperCase();
}

export function shortHandle(h) { return h.length > 16 ? h.slice(0, 11) + '...' : h; }

export async function loadReels() {
  let list = [];
  try {
    const res = await fetch(new URL('reels.json', import.meta.url) + '?v=' + Date.now(), { cache: 'no-store' });
    list = await res.json();
  } catch (e) { console.warn('Could not load reels.json', e); }
  return (Array.isArray(list) ? list : [])
    .filter(r => r && /^[\w-]+$/.test(r.id || '') && /^[\w.]+$/.test(r.handle || '') && r.brand)
    .map(r => ({
      id: r.id,
      brand: esc(r.brand),
      handle: esc(shortHandle(r.handle)),
      initials: esc(makeInitials(r.brand)),
      profile: `https://www.instagram.com/${r.handle}/`,
      views: esc(r.views || ''),
      color: /^#[0-9a-f]{3,8}$/i.test(r.color || '') ? r.color : undefined,
      video: r.video ? esc(r.video) : undefined,
      poster: r.poster ? esc(r.poster) : undefined
    }));
}

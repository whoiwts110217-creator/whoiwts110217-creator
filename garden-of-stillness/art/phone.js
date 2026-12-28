// How much this device can carry. A phone closes a page that asks for too much memory, opens it once more, and then gives up;
// so phones get finer-packed pictures from the start, and one that has already closed the garden gets a lighter one the next time.
export function deviceCare({ store, coarse, reloaded = false, now = () => Date.now(), build = '1' }) {
  const KEY = 'garden-phone-care', read = () => { try { const v = JSON.parse(store.getItem(KEY)); return v && v.build === build ? v : { build }; } catch { return { build }; } }, write = v => { try { store.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } };
  const was = read(), shut = coarse && (Number.isFinite(was.open) && now() - was.open < 9e5 || was.open === undefined && !was.light && reloaded && !write({ build })), light = coarse && (!!was.light || shut);
  const mark = on => { if (coarse) write({ build, ...(light ? { light: 1 } : {}), ...(on ? { open: now() } : {}) }); };
  // the note stays only while the garden is on screen: leaving, or putting the phone down, is not a crash
  return { level: coarse ? light ? 2 : 1 : 0, here: () => mark(true), gone: () => mark(false) };
}
const seen = () => { try { return globalThis.localStorage; } catch { return null; } };
export const care = deviceCare({ store: seen(), coarse: !!globalThis.matchMedia?.('(pointer: coarse)').matches, reloaded: globalThis.performance?.getEntriesByType?.('navigation')[0]?.type === 'reload', build: '20261228' });
export const LEVEL = care.level, FINE = [1, .7, .5][LEVEL], SHADOW = [2048, 1536, 1024][LEVEL], DENSE = [2, 2, 1.5][LEVEL];
if (globalThis.document?.addEventListener && LEVEL) { document.hidden || care.here(); document.addEventListener('visibilitychange', () => document.hidden ? care.gone() : care.here()); addEventListener('pagehide', care.gone); setInterval(() => document.hidden || care.here(), 6e4); }

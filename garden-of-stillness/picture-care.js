// A phone may take the 3D picture back, usually while the garden is in the background. Nothing is lost: the place is kept, and the picture is made again.
const KEY = 'garden-picture-returns';
// some browsers refuse saved data altogether
const kept = () => { try { return globalThis.sessionStorage; } catch { return { getItem: () => null, setItem() { throw Error('blocked'); } }; } };
export function carePicture(canvas, { save = () => { }, load, text, store = kept(), doc = document, reload = () => location.reload(), now = () => Date.now(), plain = () => { } }) {
  let lost = false; const recent = () => { try { return JSON.parse(store.getItem(KEY) || '[]').filter(t => Number.isFinite(t) && now() - t < 120000); } catch { return []; } };
  const again = () => { if (!lost || doc.hidden) return; const r = recent(); if (r.length >= 2) return; try { store.setItem(KEY, JSON.stringify([...r, now()])); } catch { return; } reload(); };
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault(); if (lost) return; lost = true; save(); load.hidden = false; text.textContent = 'Your phone set the picture down for a moment. Your place is kept; bringing the garden back…';
    const b = doc.createElement('button'); b.type = 'button'; b.textContent = 'Bring the garden back'; b.onclick = () => reload(); load.append(b); if (recent().length >= 2) { text.textContent = 'This device is having trouble keeping the picture. Your place is kept. Try again, or choose Battery saver in Settings.'; plain(); } else setTimeout(again, 900);
  });
  doc.addEventListener('visibilitychange', again); return { get lost() { return lost; } };
}

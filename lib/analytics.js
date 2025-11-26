// app/lib/analytics.js
const listeners = {};

export function onEvent(name, cb) {
  if (!listeners[name]) listeners[name] = [];
  listeners[name].push(cb);
  return () => { listeners[name] = listeners[name].filter(x => x !== cb); };
}

export function emitEvent(name, payload) {
  (listeners[name] || []).forEach(cb => {
    try { cb(payload); } catch (e) { console.error(e); }
  });
}

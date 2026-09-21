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

export function trackEvent(name, payload = {}) {
  if (typeof window === "undefined") return;
  const eventPayload = {
    event: name,
    ...payload,
  };

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(eventPayload);

  if (typeof window.gtag === "function") {
    window.gtag("event", name, payload);
  }

  emitEvent(name, payload);
}

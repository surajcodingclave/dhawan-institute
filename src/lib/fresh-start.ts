// One-time, explicitly requested reset of this application's browser records.
// A separate marker ensures newly entered records survive subsequent reloads.
if (typeof window !== 'undefined') {
  const marker = 'dhawan-fresh-start-2026-01';
  if (localStorage.getItem(marker) !== 'done') {
    const keys = Object.keys(localStorage).filter((key) => key.startsWith('educlave-'));
    keys.forEach((key) => localStorage.removeItem(key));
    localStorage.setItem(marker, 'done');
  }
}

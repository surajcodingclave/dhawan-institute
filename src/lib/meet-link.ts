export function createMeetRoom(seed: string) {
  return `EduClave-${seed}-${Date.now().toString(36)}`.replace(/[^A-Za-z0-9-]/g, '').slice(0, 72);
}

export function createMeetUrl(seed: string) {
  return `/meet/${createMeetRoom(seed)}`;
}

export function isMeetUrl(value: string) {
  try {
    const url = new URL(value.trim(), 'https://educlave.local');
    if (url.pathname.startsWith('/meet/')) return true;
    return url.protocol === 'https:' && (
      url.hostname.includes('meet.google.com') ||
      url.hostname.includes('zoom.us')
    );
  } catch {
    return false;
  }
}

export function roomFromMeetUrl(meetUrl: string) {
  try {
    const url = new URL(meetUrl, 'https://educlave.local');
    const part = url.pathname.split('/').filter(Boolean).pop() || '';
    return decodeURIComponent(part);
  } catch {
    return meetUrl.replace(/^\/meet\//, '');
  }
}

export function absoluteJoinUrl(meetUrl: string, origin = typeof window !== 'undefined' ? window.location.origin : '') {
  const value = meetUrl.trim();
  if (!value) return origin;
  try {
    const url = new URL(value, origin || 'https://educlave.local');
    if (url.hostname.includes('meet.google.com') || url.hostname.includes('zoom.us')) return url.href;
    if (url.hostname.includes('meet.jit.si') || url.hostname.includes('meet.ffmuc.net')) {
      return `${origin}/meet/${encodeURIComponent(url.pathname.split('/').filter(Boolean).pop() || '')}`;
    }
    if (url.pathname.startsWith('/meet/')) return `${origin}${url.pathname}`;
    return url.href;
  } catch {
    return value.startsWith('/') ? `${origin}${value}` : `${origin}/meet/${encodeURIComponent(value)}`;
  }
}

export function peerRoomId(room: string) {
  return room.replace(/[^A-Za-z0-9]/g, '').slice(0, 60) || 'EduClaveClass';
}

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Copy, Hand, Maximize, MessageSquare, Mic, MicOff, MonitorUp, PhoneOff, Users, Video, VideoOff,
} from 'lucide-react';
import { peerRoomId, roomFromMeetUrl } from '@/lib/meet-link';
import { Button } from '@/components/ui/button';

type PeerCtor = new (id?: string, options?: object) => PeerLike;
type DataConn = {
  peer: string;
  open: boolean;
  send: (data: unknown) => void;
  close: () => void;
  on: (event: string, cb: (...args: never[]) => void) => void;
};
type MediaConn = {
  peer: string;
  close: () => void;
  answer: (stream?: MediaStream) => void;
  peerConnection?: RTCPeerConnection;
  on: (event: string, cb: (...args: never[]) => void) => void;
};
type PeerLike = {
  id: string;
  on: (event: string, cb: (...args: never[]) => void) => void;
  connect: (id: string, options?: object) => DataConn;
  call: (id: string, stream: MediaStream) => MediaConn;
  destroy: () => void;
};
type ChatItem = { id: string; name: string; text: string; self?: boolean };
type Signal = { type: 'chat' | 'hand' | 'join' | 'leave'; name?: string; text?: string; raised?: boolean };

function loadPeer(): Promise<PeerCtor> {
  const existing = (window as unknown as { Peer?: PeerCtor }).Peer;
  if (existing) return Promise.resolve(existing);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
    script.async = true;
    script.onload = () => {
      const Peer = (window as unknown as { Peer?: PeerCtor }).Peer;
      if (Peer) resolve(Peer);
      else reject(new Error('PeerJS failed to load'));
    };
    script.onerror = () => reject(new Error('PeerJS failed to load'));
    document.body.appendChild(script);
  });
}

function attach(el: HTMLVideoElement | null, stream: MediaStream | null, mute = false) {
  if (!el) return;
  el.srcObject = stream;
  el.muted = mute;
  if (stream) el.play().catch(() => undefined);
}

async function replaceVideo(calls: MediaConn[], track: MediaStreamTrack | null) {
  await Promise.all(calls.map(async (call) => {
    const videoSender = call.peerConnection?.getSenders().find((item) => item.track?.kind === 'video');
    await videoSender?.replaceTrack(track);
  }));
}

export default function MeetRoomPage() {
  const params = useParams<{ room: string }>();
  const router = useRouter();
  const room = peerRoomId(roomFromMeetUrl(decodeURIComponent(params.room || '')));
  const stageRef = useRef<HTMLVideoElement>(null);
  const selfRef = useRef<HTMLVideoElement>(null);
  const peerRef = useRef<PeerLike | null>(null);
  const cameraRef = useRef<MediaStream | null>(null);
  const outboundRef = useRef<MediaStream | null>(null);
  const screenTrackRef = useRef<MediaStreamTrack | null>(null);
  const callsRef = useRef<MediaConn[]>([]);
  const dataRef = useRef<DataConn[]>([]);
  const retryRef = useRef<number>(0);
  const [role, setRole] = useState<'host' | 'student' | null>(null);
  const [name, setName] = useState('Guest');
  const [status, setStatus] = useState('Preparing class…');
  const [error, setError] = useState('');
  const [joined, setJoined] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [handUp, setHandUp] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [peopleOpen, setPeopleOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [people, setPeople] = useState<{ id: string; name: string; hand?: boolean }[]>([]);

  useEffect(() => {
    fetch('/api/auth/session', { credentials: 'include', cache: 'no-store' })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        const user = payload?.user as { role?: string; name?: string } | undefined;
        setName(user?.name || 'Guest');
        setRole(user?.role === 'admin' || user?.role === 'teacher' || user?.role === 'super-admin' ? 'host' : 'student');
      })
      .catch(() => setRole('student'));
  }, []);

  const broadcast = (payload: Signal) => {
    dataRef.current.forEach((conn) => {
      if (conn.open) conn.send(payload);
    });
  };

  const pushChat = (item: ChatItem) => setChats((prev) => [...prev.slice(-80), item]);

  const handleSignal = useCallback((peerId: string, data: Signal, asHost: boolean) => {
    if (data.type === 'join' && data.name) {
      setPeople((prev) => prev.some((p) => p.id === peerId) ? prev : [...prev, { id: peerId, name: data.name || 'Student' }]);
      setStatus('Live class');
    }
    if (data.type === 'leave') setPeople((prev) => prev.filter((p) => p.id !== peerId));
    if (data.type === 'hand') setPeople((prev) => prev.map((p) => p.id === peerId ? { ...p, hand: !!data.raised } : p));
    if (data.type === 'chat' && data.text) {
      pushChat({ id: `${peerId}-${data.text.slice(0, 12)}`, name: data.name || 'Student', text: data.text });
      if (asHost) dataRef.current.forEach((conn) => { if (conn.peer !== peerId && conn.open) conn.send(data); });
    }
  }, []);

  const start = useCallback(async (asHost: boolean) => {
    setError('');
    setStatus(asHost ? 'Starting host…' : 'Joining class…');
    try {
      const Peer = await loadPeer();
      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      cameraRef.current = media;
      outboundRef.current = media;
      attach(selfRef.current, media, true);
      if (asHost) attach(stageRef.current, media, true);
      const options = { host: '0.peerjs.com', port: 443, path: '/', secure: true, debug: 0 };
      const peer = asHost ? new Peer(room, options) : new Peer(undefined, options);
      peerRef.current = peer;

      const wireData = (conn: DataConn) => {
        dataRef.current = [...dataRef.current.filter((item) => item.peer !== conn.peer), conn];
        conn.on('data', ((payload: Signal) => handleSignal(conn.peer, payload, asHost)) as never);
        conn.on('close', (() => {
          dataRef.current = dataRef.current.filter((item) => item.peer !== conn.peer);
          setPeople((prev) => prev.filter((p) => p.id !== conn.peer));
        }) as never);
      };

      if (asHost) {
        setPeople([{ id: 'host', name }]);
        peer.on('open', () => {
          setJoined(true);
          setStatus('Live — waiting for students');
        });
        peer.on('error', ((err: { type?: string }) => {
          if (err?.type === 'unavailable-id') setError('This room is already live. Join as student, or wait for the host to leave.');
          else setError('Could not start the live room. Check camera permission and internet.');
        }) as (err: never) => void);
        peer.on('connection', ((conn: DataConn) => {
          conn.on('open', () => {
            wireData(conn);
            const live = outboundRef.current || media;
            const call = peer.call(conn.peer, live);
            callsRef.current = [...callsRef.current.filter((item) => item.peer !== conn.peer), call];
          });
        }) as never);
        peer.on('call', ((call: MediaConn) => {
          call.answer(outboundRef.current || media);
          callsRef.current = [...callsRef.current.filter((item) => item.peer !== call.peer), call];
        }) as never);
      } else {
        const dial = () => {
          const conn = peer.connect(room, { reliable: true });
          conn.on('open', () => {
            wireData(conn);
            conn.send({ type: 'join', name });
            setStatus('Connected — waiting for teacher video');
          });
        };
        peer.on('open', () => {
          setJoined(true);
          setPeople([{ id: 'me', name }]);
          setStatus('Connecting to teacher…');
          dial();
        });
        peer.on('error', ((err: { type?: string }) => {
          if (err?.type === 'peer-unavailable') setStatus('Teacher has not started yet. Retrying…');
          else setError('Could not join. Allow camera/mic and try again.');
        }) as (err: never) => void);
        peer.on('call', ((call: MediaConn) => {
          call.answer(outboundRef.current || media);
          call.on('stream', ((remote: MediaStream) => {
            attach(stageRef.current, remote);
            setStatus('Live class');
          }) as never);
        }) as never);
        retryRef.current = window.setInterval(() => {
          if (stageRef.current?.srcObject) {
            window.clearInterval(retryRef.current);
            return;
          }
          try { dial(); } catch { /* host may still be offline */ }
        }, 3000);
      }
    } catch {
      setError('Camera and microphone permission is required. Allow access in the browser, then tap Join.');
    }
  }, [handleSignal, name, room]);

  useEffect(() => () => {
    window.clearInterval(retryRef.current);
    screenTrackRef.current?.stop();
    cameraRef.current?.getTracks().forEach((track) => track.stop());
    peerRef.current?.destroy();
  }, []);

  const toggleMic = () => {
    const next = !muted;
    cameraRef.current?.getAudioTracks().forEach((track) => { track.enabled = !next; });
    outboundRef.current?.getAudioTracks().forEach((track) => { track.enabled = !next; });
    setMuted(next);
  };

  const toggleCam = () => {
    if (sharing) return;
    const next = !cameraOff;
    cameraRef.current?.getVideoTracks().forEach((track) => { track.enabled = !next; });
    setCameraOff(next);
  };

  const stopShare = async () => {
    screenTrackRef.current?.stop();
    screenTrackRef.current = null;
    const camera = cameraRef.current?.getVideoTracks()[0] || null;
    if (camera && outboundRef.current) {
      const old = outboundRef.current.getVideoTracks()[0];
      if (old) outboundRef.current.removeTrack(old);
      outboundRef.current.addTrack(camera);
    }
    await replaceVideo(callsRef.current, camera);
    attach(role === 'host' ? stageRef.current : selfRef.current, cameraRef.current, true);
    setSharing(false);
  };

  const startShare = async () => {
    if (sharing) {
      await stopShare();
      return;
    }
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 15 }, audio: true });
      const screen = display.getVideoTracks()[0];
      if (!screen) return;
      screenTrackRef.current = screen;
      screen.onended = () => { void stopShare(); };
      if (outboundRef.current) {
        const old = outboundRef.current.getVideoTracks()[0];
        if (old) outboundRef.current.removeTrack(old);
        outboundRef.current.addTrack(screen);
      }
      await replaceVideo(callsRef.current, screen);
      attach(role === 'host' ? stageRef.current : selfRef.current, display, true);
      setSharing(true);
    } catch {
      setError('Screen share was cancelled or blocked by the browser.');
    }
  };

  const sendChat = () => {
    const text = draft.trim();
    if (!text) return;
    const payload: Signal = { type: 'chat', name, text };
    broadcast(payload);
    pushChat({ id: `${name}-${text.slice(0, 16)}`, name: 'You', text, self: true });
    setDraft('');
  };

  const toggleHand = () => {
    const next = !handUp;
    setHandUp(next);
    broadcast({ type: 'hand', name, raised: next });
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
  };

  const fullscreen = () => {
    const node = stageRef.current;
    if (!node) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void node.requestFullscreen();
  };

  const leave = () => {
    broadcast({ type: 'leave', name });
    window.clearInterval(retryRef.current);
    screenTrackRef.current?.stop();
    cameraRef.current?.getTracks().forEach((track) => track.stop());
    peerRef.current?.destroy();
    router.back();
  };

  return (
    <div className="flex h-screen flex-col bg-[#0b1220] text-white">
      <header className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">EduClave Live Class</p>
          <p className="truncate text-xs text-slate-300">{status}{sharing ? ' · Sharing screen' : ''} · {people.length} in class</p>
        </div>
        <Button size="sm" variant="secondary" onClick={() => void copyLink()}><Copy className="mr-1 h-3.5 w-3.5" />Copy link</Button>
      </header>
      <div className="flex min-h-0 flex-1">
        <main className="relative min-w-0 flex-1 px-3 pb-24">
          <video ref={stageRef} className="h-full w-full rounded-2xl bg-slate-900 object-contain" autoPlay playsInline />
          <video ref={selfRef} className="absolute bottom-28 right-6 h-28 w-40 rounded-xl border border-white/20 bg-black object-cover shadow-lg sm:bottom-8" autoPlay muted playsInline />
          {sharing && <span className="absolute left-6 top-4 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold">You are sharing your screen</span>}
          {!joined && (
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <div className="w-full max-w-md rounded-2xl bg-white p-6 text-slate-900">
                <h1 className="text-lg font-bold">Join live class</h1>
                <p className="mt-2 text-sm text-slate-600">Camera, microphone, screen share, chat, and raise-hand are available in this room.</p>
                {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
                <div className="mt-5 flex flex-col gap-2">
                  {role !== 'student' && <Button onClick={() => start(true)}><Video className="mr-2 h-4 w-4" />Start as teacher</Button>}
                  <Button variant={role === 'host' ? 'outline' : 'default'} onClick={() => start(false)}>Join as student</Button>
                </div>
              </div>
            </div>
          )}
        </main>
        {joined && (chatOpen || peopleOpen) && (
          <aside className="hidden w-80 shrink-0 border-l border-white/10 bg-slate-950 p-3 md:flex md:flex-col">
            {peopleOpen && (
              <div className="mb-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Participants</p>
                <ul className="space-y-2 text-sm">
                  {people.map((person) => (
                    <li key={person.id} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
                      <span>{person.name}{person.id === 'host' || person.id === 'me' ? ' (you)' : ''}</span>
                      {person.hand && <Hand className="h-4 w-4 text-amber-400" />}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {chatOpen && (
              <div className="flex min-h-0 flex-1 flex-col">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Chat</p>
                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto text-sm">
                  {chats.map((item, index) => (
                    <p key={`${item.id}-${index}`} className={item.self ? 'text-indigo-200' : ''}><span className="font-semibold">{item.name}: </span>{item.text}</p>
                  ))}
                  {!chats.length && <p className="text-slate-500">No messages yet.</p>}
                </div>
                <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); sendChat(); }}>
                  <input className="min-w-0 flex-1 rounded-lg bg-white/10 px-3 py-2 text-sm" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Message the class" />
                  <Button type="submit" size="sm">Send</Button>
                </form>
              </div>
            )}
          </aside>
        )}
      </div>
      {joined && (
        <div className="fixed bottom-4 left-1/2 flex max-w-[95vw] -translate-x-1/2 flex-wrap justify-center gap-1 rounded-full bg-slate-900/95 p-2 shadow-xl">
          <Button size="sm" variant="secondary" onClick={toggleMic} title="Microphone">{muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}</Button>
          <Button size="sm" variant="secondary" onClick={toggleCam} title="Camera">{cameraOff ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4" />}</Button>
          <Button size="sm" variant={sharing ? 'default' : 'secondary'} onClick={() => void startShare()} title="Share screen"><MonitorUp className="h-4 w-4" /></Button>
          <Button size="sm" variant={handUp ? 'default' : 'secondary'} onClick={toggleHand} title="Raise hand"><Hand className="h-4 w-4" /></Button>
          <Button size="sm" variant={chatOpen ? 'default' : 'secondary'} onClick={() => { setChatOpen((v) => !v); setPeopleOpen(false); }} title="Chat"><MessageSquare className="h-4 w-4" /></Button>
          <Button size="sm" variant={peopleOpen ? 'default' : 'secondary'} onClick={() => { setPeopleOpen((v) => !v); setChatOpen(false); }} title="People"><Users className="h-4 w-4" /></Button>
          <Button size="sm" variant="secondary" onClick={fullscreen} title="Full screen"><Maximize className="h-4 w-4" /></Button>
          <Button size="sm" variant="destructive" onClick={leave} title="Leave"><PhoneOff className="h-4 w-4" /></Button>
        </div>
      )}
    </div>
  );
}

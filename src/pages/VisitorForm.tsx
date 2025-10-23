import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { compressImage } from '../lib/utils';
import { saveOfflineVisitor } from '../lib/db';
import { requestNotificationPermission, registerPush } from '../lib/push';
import { useVisitorStore } from '../store/useVisitorStore';

export default function VisitorForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [flat, setFlat] = useState('');
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [hasStream, setHasStream] = useState(false);            // track camera state
  const [uploadedName, setUploadedName] = useState<string>(''); // show chosen file name

  // NEW: flat dropdown data
  const [flatOptions, setFlatOptions] = useState<string[]>([]);
  const [loadingFlats, setLoadingFlats] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const { pushEnabled, setPushEnabled } = useVisitorStore();

  useEffect(() => {
    (async () => {
      if (!pushEnabled) {
        const granted = await requestNotificationPermission();
        if (granted) {
          await registerPush();
          setPushEnabled(true);
        }
      }
    })();
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      setHasStream(false);
    };
  }, [pushEnabled, setPushEnabled]);

  // ---------- Fetch flat dropdown options ----------
  useEffect(() => {
    const fetchFlats = async () => {
      try {
        setLoadingFlats(true);
        const base = (import.meta as any).env?.VITE_API_BASE_URL || '';
        const norm = (s: string) => s.replace(/\/+$/, '');
        const apiBase = norm(base || '');

        // Prefer /flats; if not present, fall back to /flat-owners
        const urls = [`${apiBase}/flats`, `${apiBase}/flat-owners`];

        let rows: any[] = [];
        for (const u of urls) {
          try {
            const res = await fetch(u);
            if (res.ok) {
              const json = await res.json();
              if (Array.isArray(json)) {
                rows = json;
                break;
              }
            }
          } catch {
            // try next url
          }
        }

        const options = rows
          .map((x) => {
            // tolerate different API shapes: flat_number / number / flatNumber
            const block = x.block ?? '';
            const num =
              x.flat_number ??
              x.number ??
              x.flatNumber ??
              '';
            const combined = [block, num].filter(Boolean).join('-');
            return combined;
          })
          .filter(Boolean);

        // de-dupe + sort
        setFlatOptions([...new Set(options)].sort((a, b) => a.localeCompare(b)));
      } catch {
        setFlatOptions([]);
      } finally {
        setLoadingFlats(false);
      }
    };

    fetchFlats();
  }, []);
  // -------------------------------------------------

  const startCamera = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setHasStream(true);
    } catch {
      setError('Unable to access camera. Try file upload.');
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setHasStream(false);
  };

  const captureFrame = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(videoRef.current, 0, 0);
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const compressed = await compressImage(blob);
      const url = URL.createObjectURL(compressed);
      setImgUrl(url);
      stopCamera();
    }, 'image/jpeg');
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploadedName(f.name);
    const c = await compressImage(f);
    setImgUrl(URL.createObjectURL(c));
  };

  const reset = () => {
    setName(''); setPhone(''); setFlat(''); setImgUrl(null);
    setUploadedName(''); setError(null); setSuccess(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); setSuccess(null);
    if (!imgUrl) return setError('Please capture or upload a photo.');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', name);
      fd.append('phone', phone);
      fd.append('flat', flat);
      const blob = await fetch(imgUrl).then((r) => r.blob());
      fd.append('photo', blob, 'visitor.jpg');

      if (navigator.onLine) {
        await api.createVisitor(fd);
        setSuccess('Visitor checked in ✅');
      } else {
        await saveOfflineVisitor({
          name, phone, flat, imageUrl: imgUrl, status: 'pending', createdAt: new Date().toISOString(),
        } as any);
        setSuccess('Saved offline. Will sync when online.');
      }
      reset();
    } catch (err: any) {
      setError(err?.message ?? 'Failed to save visitor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-[680px] px-4 py-4">
        <div className="text-center mb-6">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Visitor Check-in</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Capture a photo and fill the details below.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {/* Photo card */}
          <section className="card p-5 md:p-6">
            <h2 className="text-lg font-semibold">Photo</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Use camera or upload a clear face photo.</p>

            <div className="mt-4">
              {!imgUrl ? (
                <>
                  <div className="w-full rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-black/50">
                    <div className="relative mx-auto aspect-[4/3] h-56 sm:h-64 md:h-72">
                      <video
                        ref={videoRef}
                        className="absolute inset-0 h-full w-full object-cover"
                        muted
                        playsInline
                      />
                      {/* Inactive placeholder */}
                      {!hasStream && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="rounded-xl border-2 border-dashed border-white/15 px-5 py-8 text-center">
                            <div className="text-sm text-gray-400">
                              Camera inactive — click <span className="font-semibold">Start Camera</span><br />
                              or use <span className="font-semibold">Upload</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Mobile-friendly buttons */}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2 w-full">
                    <button type="button" onClick={startCamera} className="btn w-full">Start Camera</button>
                    <button
                      type="button"
                      onClick={captureFrame}
                      disabled={!hasStream}
                      className="btn w-full disabled:opacity-50"
                    >
                      Capture
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInput.current?.click()}
                      className="btn-secondary w-full"
                    >
                      Upload
                    </button>
                    <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={onFile} />
                  </div>

                  {/* Show chosen file name */}
                  {uploadedName && (
                    <div className="mt-2 text-xs text-gray-400">
                      Selected: <span className="text-gray-200">{uploadedName}</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="relative mx-auto w-full">
                  <img
                    src={imgUrl}
                    alt="preview"
                    className="w-full h-64 md:h-72 object-cover rounded-xl border border-black/10 dark:border-white/10"
                  />
                  <button
                    className="absolute top-3 right-3 btn-ghost px-3 py-1.5"
                    onClick={() => { setImgUrl(null); setUploadedName(''); }}
                    type="button"
                  >
                    Retake
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300 px-4 py-3 text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-4 py-3 text-sm">
                {success}
              </div>
            )}
          </section>

          {/* Details card */}
          <section className="card p-5 md:p-6">
            <h2 className="text-lg font-semibold">Details</h2>

            <form className="mt-4 space-y-5" onSubmit={submit}>
              <div className="grid gap-2">
                <label htmlFor="name" className="label">Name</label>
                <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Rakesh Kumar" required />
              </div>
              <div className="grid gap-2">
                <label htmlFor="phone" className="label">Phone</label>
                <input id="phone" className="input" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g., 98765 43210" required />
              </div>

              {/* Flat / Block with dropdown suggestions */}
              <div className="grid gap-2">
                <label htmlFor="flat" className="label">Flat / Block</label>
                <input
                  id="flat"
                  className="input"
                  value={flat}
                  onChange={(e) => setFlat(e.target.value)}
                  placeholder={loadingFlats ? 'Loading flats…' : 'e.g., B-604'}
                  list="flat-options"
                  required
                />
                <datalist id="flat-options">
                  {flatOptions.map((opt) => (
                    <option key={opt} value={opt} />
                  ))}
                </datalist>
                <p className="text-[11px] text-gray-500">
                  {loadingFlats ? 'Loading available flats…' : 'Choose from list or type manually.'}
                </p>
              </div>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button disabled={loading} className="btn w-full">
                  {loading ? 'Saving…' : 'Check In Visitor'}
                </button>
                <button type="button" onClick={reset} className="btn-ghost w-full">
                  Clear
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

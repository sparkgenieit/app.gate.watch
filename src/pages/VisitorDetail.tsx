import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

const placeholderSvg =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='480' viewBox='0 0 800 480'>
      <rect width='100%' height='100%' fill='#0b0f14'/>
      <rect x='8' y='8' width='784' height='464' rx='18' fill='rgba(16,185,129,0.12)' stroke='rgba(255,255,255,0.08)'/>
      <g fill='rgba(255,255,255,0.6)' font-family='system-ui,Segoe UI,Roboto' font-size="18" font-weight='600'>
        <text x='400' y='250' text-anchor='middle'>No Photo</text>
      </g>
    </svg>`
  );

export default function VisitorDetail() {
  const { id } = useParams();
  const numericId = Number(id);
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: visitor, isLoading } = useQuery({
    queryKey: ['visitor', numericId],
    queryFn: async () => {
      const all = await api.getVisitors();
      return all.find((v: any) => v.id === numericId);
    },
    enabled: Number.isFinite(numericId),
  });

  const mut = useMutation({
    mutationFn: (status: 'allowed' | 'denied') => api.updateVisitor(String(numericId), status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['visitors'] });
      navigate('/visitors');
    },
  });

  if (isLoading || !visitor) {
    return <div className="mx-auto max-w-3xl text-zinc-400">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/60 shadow-xl shadow-black/30">
        <div className="h-72 w-full overflow-hidden bg-black/40 relative">
          <img
            src={visitor.imageUrl} // relative path → proxied by Vite
            alt={visitor.name || 'Visitor photo'}
            className="h-full w-full object-cover"
            onError={(e) => { (e.currentTarget as HTMLImageElement).src = placeholderSvg; }}
          />
        </div>
        <div className="p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">{visitor.name}</h1>
              <div className="mt-1 text-sm text-zinc-400">
                Flat {visitor.flat} • {new Date(visitor.createdAt).toLocaleString()}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg text-xs bg-teal-500/15 text-teal-300 ring-1 ring-teal-500/30">
              {visitor.status}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => mut.mutate('allowed')}
              className="inline-flex items-center justify-center rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 px-5 py-3 font-semibold transition"
            >
              Allow
            </button>
            <button
              onClick={() => mut.mutate('denied')}
              className="inline-flex items-center justify-center rounded-xl bg-rose-600 hover:bg-rose-500 active:bg-rose-700 px-5 py-3 font-semibold transition"
            >
              Deny
            </button>
          </div>

          <button
            onClick={() => navigate('/visitors')}
            className="mt-6 text-sm text-teal-300 hover:text-teal-200 underline underline-offset-4"
          >
            ← Back to list
          </button>
        </div>
      </div>
    </div>
  );
}

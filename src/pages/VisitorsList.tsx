import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';

const statusChip: Record<string, string> = {
  pending: 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30',
  allowed: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30',
  denied:  'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30',
};

const placeholderSvg =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'>
      <rect width='100%' height='100%' fill='#0b0f14'/>
      <rect x='1' y='1' width='398' height='298' rx='16' fill='rgba(16,185,129,0.12)' stroke='rgba(255,255,255,0.08)'/>
      <g fill='rgba(255,255,255,0.6)' font-family='system-ui,Segoe UI,Roboto' font-size='16' font-weight='600'>
        <text x='200' y='160' text-anchor='middle'>No Photo</text>
      </g>
    </svg>`
  );

export default function VisitorsList() {
  const { data: visitors = [], isLoading, isError } = useQuery({
    queryKey: ['visitors'],
    queryFn: api.getVisitors,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-white/10 bg-zinc-900/50 h-48" />
          ))}
        </div>
      </div>
    );
  }
  if (isError) return <div className="text-rose-300">Failed to load visitors</div>;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-emerald-400">
          Recent Visitors
        </h1>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visitors.map((v: any) => (
          <Link
            to={`/visitors/${v.id}`}
            key={v.id}
            className="group overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/60 hover:bg-zinc-900/60 transition shadow-xl shadow-black/30"
          >
            <div className="relative w-full aspect-[4/3] bg-black/40 overflow-hidden">
              <img
                src={v.imageUrl} // relative path like "/uploads/xxxx.jpg" → proxied by Vite
                alt={v.name || 'Visitor photo'}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = placeholderSvg; }}
              />
            </div>

            <div className="p-4">
              <div className="flex items-center justify-between">
                <div className="text-lg font-semibold">{v.name}</div>
                <span
                  className={`px-2 py-0.5 rounded-lg text-xs ${
                    statusChip[v.status] ?? 'bg-zinc-800 text-zinc-300 ring-1 ring-white/10'
                  }`}
                >
                  {v.status}
                </span>
              </div>
              <div className="mt-1 text-sm text-zinc-400">Flat {v.flat}</div>
              <div className="mt-1 text-xs text-zinc-500">
                {new Date(v.createdAt).toLocaleString()}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

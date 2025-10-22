import { Routes, Route, Navigate, NavLink } from 'react-router-dom';
import VisitorForm from './pages/VisitorForm';
import VisitorsList from './pages/VisitorsList';
import VisitorDetail from './pages/VisitorDetail';

function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen text-gray-900 dark:text-gray-100">
      <header className="sticky top-0 z-20 border-b border-black/10 dark:border-white/10 backdrop-blur bg-white/70 dark:bg-zinc-950/70">
        {/* removed mx-auto/max-w to pin brand to the true left; bumped header height */}
        <div className="w-full px-4 h-16 flex items-center justify-between">
          <NavLink
            to="/visitors"
            className="font-extrabold tracking-tight leading-none text-2xl sm:text-3xl"
          >
            <span className="text-emerald-500">Gate</span>Watch
          </NavLink>

          <nav className="flex items-center gap-2 text-sm">
            <NavLink
              to="/check-in"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg transition ${
                  isActive ? 'bg-emerald-600 text-white' : 'hover:bg-black/5 dark:hover:bg-white/5'
                }`
              }
            >
              Check-in
            </NavLink>
            <NavLink
              to="/visitors"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg transition ${
                  isActive ? 'bg-emerald-600 text-white' : 'hover:bg-black/5 dark:hover:bg-white/5'
                }`
              }
            >
              Visitors
            </NavLink>
          </nav>
        </div>
      </header>

      {/* keep the rest as-is; this centers pages—remove the flex wrapper below if you also want pages left-aligned */}
      <main className="px-4 py-8 md:py-10">
        <div className="mx-auto max-w-6xl w-full flex justify-center">
          {children}
        </div>
      </main>

      <footer className="mx-auto max-w-6xl px-4 py-8 text-xs text-gray-500">
        © {new Date().getFullYear()} GateWatch • PWA
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/check-in" element={<VisitorForm />} />
        <Route path="/visitors" element={<VisitorsList />} />
        <Route path="/visitors/:id" element={<VisitorDetail />} />
        <Route path="/" element={<Navigate to="/check-in" replace />} />
        <Route path="*" element={<Navigate to="/check-in" replace />} />
      </Routes>
    </AppShell>
  );
}

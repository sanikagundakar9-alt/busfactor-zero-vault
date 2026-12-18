import { useState } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
} from 'react-router-dom';
import {
  ShieldAlert,
  LayoutDashboard,
  UserMinus,
  BookOpen,
  ClipboardCheck,
  LogOut,
} from 'lucide-react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ExitSimulator from './pages/ExitSimulator';
import KnowledgeVault from './pages/KnowledgeVault';
import Handovers from './pages/Handovers';

function Layout({ user, setUser, children }) {
  const location = useLocation();

  const logout = () => {
    localStorage.removeItem('userInfo');
    setUser(null);
  };

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/simulator', label: 'Exit Simulator', icon: UserMinus },
    { path: '/knowledge', label: 'Knowledge Vault', icon: BookOpen },
    { path: '/handovers', label: 'Handovers', icon: ClipboardCheck },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col p-4">
        <div className="flex items-center gap-2.5 px-2 mb-8">
          <ShieldAlert className="w-7 h-7 text-rose-400" />
          <div>
            <h1 className="font-bold text-white leading-tight">BusFactor Zero</h1>
            <p className="text-[11px] text-slate-400">Handover Vault</p>
          </div>
        </div>

        <nav className="space-y-1.5 flex-1">
          {navItems.map(({ path, label, icon: Icon }) => {
            const active = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-slate-800">
          <div className="px-2 mb-3">
            <div className="text-sm font-medium text-white">{user?.name}</div>
            <div className="text-xs text-slate-400">{user?.jobTitle}</div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('userInfo');
    return saved ? JSON.parse(saved) : null;
  });

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={user ? <Navigate to="/" /> : <Login setUser={setUser} />}
        />
        <Route
          path="/"
          element={
            user ? (
              <Layout user={user} setUser={setUser}>
                <Dashboard />
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/simulator"
          element={
            user ? (
              <Layout user={user} setUser={setUser}>
                <ExitSimulator />
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/knowledge"
          element={
            user ? (
              <Layout user={user} setUser={setUser}>
                <KnowledgeVault />
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/handovers"
          element={
            user ? (
              <Layout user={user} setUser={setUser}>
                <Handovers />
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Routes>
    </Router>
  );
}
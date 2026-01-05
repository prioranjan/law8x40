
import React from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { store, useStoreUpdate } from './store';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Shop } from './pages/Shop';
import { Tournaments } from './pages/Tournaments';
import { AddMoney } from './pages/AddMoney';
import { Withdraw } from './pages/Withdraw';
import { AdminLogin } from './pages/Admin/AdminLogin';
import { AdminDashboard } from './pages/Admin/AdminDashboard';
import { AdminPayments } from './pages/Admin/AdminPayments';
import { AdminWithdrawals } from './pages/Admin/AdminWithdrawals';
import { AdminUsers } from './pages/Admin/AdminUsers';
import { AdminTournaments } from './pages/Admin/AdminTournaments';
import { AdminProducts } from './pages/Admin/AdminProducts';
import { AdminSettings } from './pages/Admin/AdminSettings';
import { AdminOrders } from './pages/Admin/AdminOrders';
import { AdminStorageSettings } from './pages/Admin/AdminStorageSettings';
import { AdminCloudVerify } from './pages/Admin/AdminCloudVerify';
import { AdminBulkAdd } from './pages/Admin/AdminBulkAdd';

// --- Auth Route Wrappers ---

const PrivateRoute = ({ children, adminOnly = false }: { children?: React.ReactNode, adminOnly?: boolean }) => {
  const user = store.getCurrentUser();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

const PublicOnlyRoute = ({ children }: { children?: React.ReactNode }) => {
  const user = store.getCurrentUser();
  if (user) return <Navigate to={user.role === 'admin' ? "/admin" : "/dashboard"} replace />;
  return <>{children}</>;
};

// --- Shared Components ---

const Navbar = () => {
  const navigate = useNavigate();
  const user = store.getCurrentUser();
  const { trigger } = useStoreUpdate();
  const handleLogout = () => { store.logout(); trigger(); navigate('/login'); };

  return (
    <nav className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800 px-4 py-3 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-zinc-950 font-gaming italic">8x1</div>
        <span className="font-gaming text-xl font-bold tracking-tight text-white uppercase">Law8x1 <span className="text-emerald-500">Gameshop</span></span>
      </Link>
      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-3">
            {user.role !== 'admin' && (
              <div className="hidden md:flex flex-col items-end leading-none mr-2">
                <span className="text-xs text-zinc-400 font-medium">Balance</span>
                <span className="text-sm text-emerald-400 font-bold">₹{user.balance.toLocaleString()}</span>
              </div>
            )}
            <Link to={user.role === 'admin' ? "/admin" : "/dashboard"} className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 hover:border-emerald-500 transition-colors">
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            </Link>
            <button onClick={handleLogout} className="text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"><svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg></button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Link to="/login" className="px-4 py-1.5 text-sm font-semibold text-zinc-400">Login</Link>
            <Link to="/register" className="px-4 py-1.5 text-sm font-bold bg-emerald-500 text-zinc-950 rounded-lg">Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

const BottomNav = () => {
  const location = useLocation();
  const user = store.getCurrentUser();
  if (!user || user.role === 'admin') return null;
  const links = [
    { to: '/', label: 'Home', icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> },
    { to: '/shop', label: 'Shop', icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg> },
    { to: '/tournaments', label: 'Play', icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg> },
    { to: '/dashboard', label: 'Profile', icon: <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> },
  ];
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-zinc-900 border-t border-zinc-800 h-16 flex items-center justify-around px-2">
      {links.map(link => (
        <Link key={link.to} to={link.to} className={`flex flex-col items-center gap-1 ${location.pathname === link.to ? 'text-emerald-500' : 'text-zinc-500'}`}>{link.icon}<span className="text-[10px] font-bold uppercase">{link.label}</span></Link>
      ))}
    </div>
  );
};

export default function App() {
  const { tick } = useStoreUpdate();
  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col pb-16 md:pb-0 bg-zinc-950 text-zinc-100">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
            <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
            <Route path="/admin/login" element={<PublicOnlyRoute><AdminLogin /></PublicOnlyRoute>} />
            <Route path="/" element={<PrivateRoute><Home /></PrivateRoute>} />
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/shop" element={<PrivateRoute><Shop /></PrivateRoute>} />
            <Route path="/tournaments" element={<PrivateRoute><Tournaments /></PrivateRoute>} />
            <Route path="/add-money" element={<PrivateRoute><AddMoney /></PrivateRoute>} />
            <Route path="/withdraw" element={<PrivateRoute><Withdraw /></PrivateRoute>} />
            <Route path="/admin" element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
            <Route path="/admin/orders" element={<PrivateRoute adminOnly><AdminOrders /></PrivateRoute>} />
            <Route path="/admin/payments" element={<PrivateRoute adminOnly><AdminPayments /></PrivateRoute>} />
            <Route path="/admin/withdrawals" element={<PrivateRoute adminOnly><AdminWithdrawals /></PrivateRoute>} />
            <Route path="/admin/users" element={<PrivateRoute adminOnly><AdminUsers /></PrivateRoute>} />
            <Route path="/admin/tournaments" element={<PrivateRoute adminOnly><AdminTournaments /></PrivateRoute>} />
            <Route path="/admin/products" element={<PrivateRoute adminOnly><AdminProducts /></PrivateRoute>} />
            <Route path="/admin/settings" element={<PrivateRoute adminOnly><AdminSettings /></PrivateRoute>} />
            <Route path="/admin/storage" element={<PrivateRoute adminOnly><AdminStorageSettings /></PrivateRoute>} />
            <Route path="/admin/verify" element={<PrivateRoute adminOnly><AdminCloudVerify /></PrivateRoute>} />
            <Route path="/admin/bulk-add" element={<PrivateRoute adminOnly><AdminBulkAdd /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <BottomNav />
      </div>
    </HashRouter>
  );
}

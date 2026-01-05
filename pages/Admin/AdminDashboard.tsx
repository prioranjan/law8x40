
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { store, useStoreUpdate } from '../../store';
import { User } from '../../types';

export const AdminDashboard = () => {
  const [users, setUsers] = useState<User[]>([]);
  const { tick } = useStoreUpdate();
  
  useEffect(() => {
    store.getAllUsers().then(setUsers);
  }, [tick]);

  const transactions = store.getTransactions();
  const productsCount = store.getProducts().length;
  const dbStatus = store.getDbStatus();
  
  const totalBalance = users.reduce((acc, u) => acc + u.balance, 0);
  const pendingDeposits = transactions.filter(t => t.type === 'deposit' && t.status === 'pending').length;
  const pendingWithdrawals = transactions.filter(t => t.type === 'withdraw' && t.status === 'pending').length;

  const stats = [
    { label: 'Total Users', value: users.length, icon: '👤', color: 'bg-blue-500/10 text-blue-500' },
    { label: 'Total Balance', value: `₹${totalBalance}`, icon: '💰', color: 'bg-emerald-500/10 text-emerald-500' },
    { label: 'Active Inventory', value: productsCount, icon: '📦', color: 'bg-purple-500/10 text-purple-500' },
    { label: 'Pending Deposits', value: pendingDeposits, icon: '📥', color: 'bg-amber-500/10 text-amber-500' },
  ];

  const adminMenu = [
    { to: '/admin/users', label: 'User Registry', desc: 'Sync balances & access', icon: <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
    { to: '/admin/bulk-add', label: 'Bulk User Add', desc: 'Mass provision accounts', icon: <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M12 5h8M16 1v8"/></svg> },
    { to: '/admin/orders', label: 'Order Processing', desc: 'Verify player credentials', icon: <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 17H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4"/><polyline points="12 17 12 21 8 21 8 17"/><path d="M16 21h-4"/></svg> },
    { to: '/admin/payments', label: 'Deposit Requests', desc: 'Approve Atlas commits', icon: <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="m21 8-4-4-4 4"/><path d="M17 4v16"/></svg>, count: pendingDeposits },
    { to: '/admin/withdrawals', label: 'Payout Requests', desc: 'Handle bank distributions', icon: <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>, count: pendingWithdrawals },
    { to: '/admin/verify', label: 'Verify & Report', desc: 'Atlas health & auto-email', icon: <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg> },
    { to: '/admin/tournaments', label: 'Tournament Ops', desc: 'Configure match arenas', icon: <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg> },
    { to: '/admin/products', label: 'Inventory Suite', desc: 'Package configurations', icon: <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg> },
    { to: '/admin/settings', label: 'Master Security', desc: 'Security protocols & auth', icon: <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><circle cx="12" cy="12" r="3"/></svg> },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto flex flex-col gap-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-gaming text-3xl font-extrabold uppercase italic text-white tracking-tighter">Atlas Control Center</h1>
          <p className="text-zinc-500 text-sm mt-1">Global Command & Diagnostic Panel</p>
        </div>
        <div className="flex flex-col items-end gap-2">
           <div className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${dbStatus.connected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-300">
              {dbStatus.provider}: {dbStatus.connected ? 'Active' : 'Offline'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-zinc-900 border border-zinc-800 p-6 rounded-[1.5rem] shadow-xl">
             <div className="flex justify-between items-start mb-4">
               <span className="text-2xl">{s.icon}</span>
               <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-widest ${s.color}`}>Verified</span>
             </div>
             <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">{s.label}</p>
             <h3 className="text-2xl font-gaming font-bold text-white tracking-tight">{s.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
        {adminMenu.map(item => (
          <Link key={item.to} to={item.to} className="group relative bg-zinc-900 border border-zinc-800 p-6 rounded-[2rem] hover:border-emerald-500/50 hover:bg-zinc-900/50 transition-all overflow-hidden shadow-lg">
            {item.count ? (
              <span className="absolute top-4 right-4 bg-red-500 text-zinc-950 text-[10px] font-extrabold px-3 py-1 rounded-full z-10 animate-pulse shadow-lg shadow-red-500/20">{item.count} Action</span>
            ) : null}
            <div className="text-emerald-500 mb-4 group-hover:scale-110 transition-transform">
              {item.icon}
            </div>
            <h3 className="font-gaming text-xl font-bold uppercase italic text-zinc-100 mb-1 tracking-tight">{item.label}</h3>
            <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-tight">{item.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

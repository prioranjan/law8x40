
import React, { useState, useEffect } from 'react';
import { store, useStoreUpdate } from '../../store';
import { User } from '../../types';

export const AdminUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { trigger, tick } = useStoreUpdate();
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUser, setNewUser] = useState({ username: '', email: '', mobile: '', password: '', balance: 0 });

  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      const data = await store.getAllUsers();
      setUsers(data);
      setIsLoading(false);
    };
    fetchUsers();
  }, [tick]);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    await store.adminAddUser(newUser);
    setShowAddModal(false);
    setNewUser({ username: '', email: '', mobile: '', password: '', balance: 0 });
    trigger();
  };

  const toggleBlock = (id: string) => {
    store.toggleBlockUser(id);
    trigger();
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-gaming text-3xl font-extrabold uppercase italic text-white tracking-tighter">Atlas User Registry</h1>
          <p className="text-zinc-500 text-sm mt-1">Live MongoDB Cloud Feed (Synced Across All Browsers)</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="px-6 py-3 bg-emerald-500 text-zinc-950 rounded-xl font-bold uppercase text-xs shadow-xl shadow-emerald-500/20 hover:bg-emerald-400 transition-all"
        >
          + Provision New User
        </button>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl overflow-x-auto relative min-h-[400px]">
        {isLoading && (
          <div className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm z-10 flex items-center justify-center">
             <div className="w-8 h-8 border-2 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
          </div>
        )}

        <table className="w-full text-left">
          <thead>
            <tr className="bg-zinc-950/50 text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800">
              <th className="px-6 py-4">Identity</th>
              <th className="px-6 py-4">Contact</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Balance</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {users.map(u => (
              <tr key={u._id} className={`text-sm transition-colors ${u.isBlocked ? 'bg-red-500/5 opacity-60' : 'hover:bg-zinc-800/20'}`}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center font-bold text-emerald-500 border border-zinc-700 shadow-inner">
                      {u.username[0].toUpperCase()}
                    </div>
                    <span className="font-bold text-white uppercase tracking-tight">{u.username}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-zinc-300 font-medium">{u.email}</span>
                    <span className="text-[10px] text-zinc-500 font-mono tracking-tighter">{u.mobile}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${u.role === 'admin' ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4 font-gaming font-bold text-emerald-500 text-lg">
                  ₹{u.balance.toLocaleString()}
                </td>
                <td className="px-6 py-4 text-right">
                  {u.role !== 'admin' && (
                    <button 
                      onClick={() => toggleBlock(u._id)} 
                      className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase transition-all ${u.isBlocked ? 'bg-emerald-500 text-zinc-950' : 'bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500 hover:text-white'}`}
                    >
                      {u.isBlocked ? 'Restore' : 'Suspend'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-zinc-950/90 backdrop-blur-md">
          <form onSubmit={handleAddUser} className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-8 rounded-[2.5rem] shadow-2xl flex flex-col gap-5">
            <div className="text-center mb-2">
              <h2 className="text-2xl font-gaming font-bold uppercase italic text-white tracking-tighter">Provision User</h2>
              <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Global Atlas Access</p>
            </div>

            <input 
              required
              className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white focus:border-emerald-500 outline-none"
              placeholder="Username"
              value={newUser.username}
              onChange={e => setNewUser({...newUser, username: e.target.value})}
            />
            <input 
              required
              type="email"
              className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white focus:border-emerald-500 outline-none"
              placeholder="Email Address"
              value={newUser.email}
              onChange={e => setNewUser({...newUser, email: e.target.value})}
            />
            <input 
              required
              className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white focus:border-emerald-500 outline-none"
              placeholder="Mobile Number"
              value={newUser.mobile}
              onChange={e => setNewUser({...newUser, mobile: e.target.value})}
            />
            <input 
              required
              type="password"
              className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white focus:border-emerald-500 outline-none"
              placeholder="Temporary Password"
              value={newUser.password}
              onChange={e => setNewUser({...newUser, password: e.target.value})}
            />
            <input 
              type="number"
              className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white focus:border-emerald-500 outline-none"
              placeholder="Initial Balance (₹)"
              value={newUser.balance}
              onChange={e => setNewUser({...newUser, balance: parseFloat(e.target.value) || 0})}
            />

            <div className="flex gap-4 mt-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-4 bg-zinc-800 text-zinc-400 font-bold uppercase rounded-xl text-[10px]">Cancel</button>
              <button type="submit" className="flex-1 py-4 bg-emerald-500 text-zinc-950 font-bold uppercase rounded-xl text-[10px]">Create Account</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

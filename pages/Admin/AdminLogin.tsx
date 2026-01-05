
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { store, useStoreUpdate } from '../../store';

export const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { trigger } = useStoreUpdate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      const res = await store.login(email, password);
      if (res.success) {
        if (res.role === 'admin') {
          trigger();
          navigate('/admin');
        } else {
          setError('Access Denied: Admin role required for this portal');
          store.logout(); // Clear token for security
        }
      } else {
        setError(res.message || 'Invalid Admin Credentials');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 px-6">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-2xl">
        <div className="text-center mb-10">
          <div className="inline-block px-3 py-1 bg-red-500/10 text-red-500 rounded text-[10px] font-bold uppercase tracking-[0.2em] border border-red-500/20 mb-2">Internal Access</div>
          <h1 className="text-3xl font-gaming font-extrabold uppercase italic text-white tracking-tighter">Admin Portal</h1>
          <p className="text-zinc-500 text-[10px] font-bold mt-2">SECURED LOGIN REQUIRED</p>
        </div>

        {error && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 text-red-500 text-sm font-bold uppercase rounded-lg text-center">{error}</div>}

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
           <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Admin Email</label>
            <input 
              type="text" 
              required
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-red-500 transition-colors text-white"
              placeholder="Law8x1@Admin2026"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Master Password</label>
            <input 
              type="password" 
              required
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-red-500 transition-colors text-white"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>
          <button className="w-full bg-red-500 py-4 rounded-xl text-zinc-950 font-bold uppercase tracking-widest hover:bg-red-400 transition-all shadow-xl shadow-red-500/20 active:scale-[0.98]">Authorize Login</button>
        </form>
        
        <div className="mt-8 text-center">
          <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">Protected by Law8x1 Cloud Security</p>
        </div>
      </div>
    </div>
  );
};

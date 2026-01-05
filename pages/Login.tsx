
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { store, useStoreUpdate } from '../store';

export const Login = () => {
  const [identifier, setIdentifier] = useState(''); 
  const [password, setPassword] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { trigger } = useStoreUpdate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);
    
    try {
      const res = await store.login(identifier, password);
      if (res.success) {
        setSuccess(res.message || 'Login successful!');
        trigger();
        setTimeout(() => navigate(res.role === 'admin' ? '/admin' : '/dashboard'), 1000);
      } else {
        setError(res.message || 'Invalid credentials');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpecialLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!mobileNumber) {
      setError('Please enter mobile number');
      return;
    }
    try {
      const res = await store.loginSpecial(mobileNumber);
      if (res.success) {
        setSuccess('Quick Access granted!');
        trigger();
        setTimeout(() => navigate('/dashboard'), 1500);
      } else {
        setError(res.message || 'Mobile profile not found');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-8 rounded-3xl shadow-2xl">
        <div className="flex flex-col items-center gap-2 mb-8 text-center">
          <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center font-bold text-zinc-950 font-gaming italic text-3xl shadow-xl shadow-emerald-500/20">8x1</div>
          <h2 className="text-3xl font-bold font-gaming uppercase tracking-tight text-white mt-2">Law8x1 Portal</h2>
          <p className="text-zinc-500 text-sm italic uppercase font-bold tracking-widest">Master Entry</p>
        </div>

        {error && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 text-red-500 text-[10px] font-bold uppercase rounded-xl text-center animate-shake">{error}</div>}
        {success && <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/50 text-emerald-500 text-[10px] font-bold uppercase rounded-xl text-center">{success}</div>}

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">Identity (Username)</label>
            <input 
              type="text" 
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors text-zinc-100 placeholder:text-zinc-700"
              placeholder="Username"
              value={identifier}
              onChange={e => setIdentifier(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Secret Key</label>
              <button type="button" className="text-[10px] text-emerald-500 font-bold uppercase hover:underline">Reset</button>
            </div>
            <input 
              type="password" 
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors text-zinc-100 placeholder:text-zinc-700"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-zinc-800 hover:bg-zinc-700 text-white py-4 rounded-xl font-bold font-gaming text-lg transition-all active:scale-95 uppercase border border-zinc-700 disabled:opacity-50 shadow-xl shadow-zinc-950/50"
          >
            {isLoading ? 'Decrypting Atlas Vault...' : 'Authorize Login'}
          </button>
        </form>

        <div className="flex items-center my-8 gap-4">
          <div className="flex-1 h-px bg-zinc-800"></div>
          <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.3em]">OR</span>
          <div className="flex-1 h-px bg-zinc-800"></div>
        </div>

        <form onSubmit={handleSpecialLogin} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest px-1">Direct Mobile Access</label>
            <input 
              type="text" 
              className="bg-zinc-950 border-2 border-emerald-500/10 rounded-xl px-4 py-4 focus:outline-none focus:border-emerald-500 transition-colors text-white text-center font-mono text-xl tracking-widest placeholder:text-zinc-800 placeholder:text-sm"
              placeholder="0000000000"
              value={mobileNumber}
              onChange={e => setMobileNumber(e.target.value)}
            />
          </div>
          <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 py-4 rounded-xl font-bold font-gaming text-xl transition-all shadow-xl shadow-emerald-500/20 active:scale-95 uppercase">
            Quick Access
          </button>
        </form>

        <div className="mt-10 flex flex-col gap-4">
          <p className="text-center text-zinc-500 text-[10px] font-bold uppercase tracking-widest">
            Identity Missing? <Link to="/register" className="text-emerald-500 hover:underline">Enroll Now</Link>
          </p>
          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
            <p className="text-[9px] text-zinc-600 font-bold uppercase leading-relaxed italic">
              Authentication secured by Law8x1 Atlas security protocols.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

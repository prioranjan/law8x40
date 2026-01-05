
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { store, useStoreUpdate } from '../store';

export const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState(''); // Added state
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { trigger } = useStoreUpdate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (mobile.length < 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }

    setIsLoading(true);
    try {
      // Direct write to Atlas Cloud Logic
      const res = await store.register(username, email, password, mobile);
      if (res.success) {
        trigger();
        navigate('/dashboard');
      } else {
        setError(res.message || 'Registration failed');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem] shadow-2xl">
        <div className="flex flex-col items-center gap-2 mb-8 text-center">
          <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center font-bold text-zinc-950 font-gaming italic text-3xl shadow-xl shadow-emerald-500/20">8x1</div>
          <h2 className="text-3xl font-bold font-gaming uppercase tracking-tight text-white mt-2">Join Law8x1</h2>
          <p className="text-zinc-500 text-sm">Create your global gaming profile</p>
        </div>

        {error && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 text-red-500 text-xs font-bold uppercase rounded-xl text-center animate-in fade-in slide-in-from-top-2">{error}</div>}

        <form onSubmit={handleRegister} className="flex flex-col gap-5">
           <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Username</label>
            <input 
              type="text" 
              required
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors text-zinc-100 placeholder:text-zinc-700"
              placeholder="e.g. GamerOne"
              value={username}
              onChange={e => setUsername(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Email Address</label>
            <input 
              type="email" 
              required
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors text-zinc-100 placeholder:text-zinc-700"
              placeholder="gamer@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Mobile Number</label>
            <input 
              type="tel" 
              required
              maxLength={10}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors text-zinc-100 placeholder:text-zinc-700"
              placeholder="10-digit number"
              value={mobile}
              onChange={e => setMobile(e.target.value.replace(/\D/g, ''))}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Password</label>
            <input 
              type="password" 
              required
              minLength={6}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors text-zinc-100 placeholder:text-zinc-700"
              placeholder="At least 6 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          <button 
            disabled={isLoading}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 py-4 rounded-xl font-bold font-gaming text-xl transition-all shadow-xl shadow-emerald-500/20 active:scale-95 uppercase tracking-tighter disabled:opacity-50"
          >
            {isLoading ? 'Syncing with Atlas...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-8 text-center text-zinc-500 text-[10px] font-bold uppercase tracking-widest">
          Already registered? <Link to="/login" className="text-emerald-500 hover:underline">Sign In Now</Link>
        </p>

        <div className="mt-8 p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
            <p className="text-[9px] text-zinc-600 font-bold uppercase leading-relaxed italic">
              Signup secured by Law8x1 Cloud. Data synchronized across all regions.
            </p>
          </div>
      </div>
    </div>
  );
};

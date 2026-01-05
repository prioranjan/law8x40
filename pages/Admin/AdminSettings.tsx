
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { store, useStoreUpdate } from '../../store';

export const AdminSettings = () => {
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const navigate = useNavigate();
  const { trigger } = useStoreUpdate();
  const user = store.getCurrentUser();

  // Fix: handlePasswordChange must be async to await changePassword
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!user) return;

    if (newPass !== confirmPass) {
      setError('Passwords do not match');
      return;
    }

    try {
      // Fix: AtlasStore now has changePassword implemented, and it's awaited for correct flow
      await store.changePassword(user._id || (user as any).id, currentPass, newPass);
      setSuccess('Password changed successfully! Logging out...');
      trigger();
      
      // Auto logout after 2 seconds
      setTimeout(() => {
        store.logout();
        trigger();
        navigate('/admin/login');
      }, 2000);
      
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="p-6 max-w-lg mx-auto">
      <div className="mb-8">
        <h1 className="font-gaming text-3xl font-extrabold uppercase italic text-white tracking-tighter">Admin Settings</h1>
        <p className="text-zinc-500 text-sm mt-1">Manage security and internal portal access</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-zinc-800">
           <div className="w-10 h-10 bg-emerald-500/10 text-emerald-500 rounded-lg flex items-center justify-center">
             <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
           </div>
           <div>
             <h2 className="text-lg font-bold text-white leading-tight">Security Center</h2>
             <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Change Master Password</p>
           </div>
        </div>

        {error && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 text-red-500 text-xs font-bold uppercase rounded-xl text-center">{error}</div>}
        {success && <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/50 text-emerald-500 text-xs font-bold uppercase rounded-xl text-center">{success}</div>}

        <form onSubmit={handlePasswordChange} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2 relative">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Current Master Password</label>
            <div className="relative">
              <input 
                type={showCurrent ? "text" : "password"} 
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors text-white"
                placeholder="••••••••"
                value={currentPass}
                onChange={e => setCurrentPass(e.target.value)}
              />
              <button 
                type="button" 
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
              >
                {showCurrent ? (
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                ) : (
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">New Master Password</label>
            <div className="relative">
              <input 
                type={showNew ? "text" : "password"} 
                required
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors text-white"
                placeholder="At least 6 characters"
                value={newPass}
                onChange={e => setNewPass(e.target.value)}
              />
               <button 
                type="button" 
                onClick={() => setShowNew(!showNew)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
              >
                {showNew ? (
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                ) : (
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Confirm New Password</label>
            <input 
              type="password" 
              required
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors text-white"
              placeholder="••••••••"
              value={confirmPass}
              onChange={e => setConfirmPass(e.target.value)}
            />
          </div>

          <div className="flex gap-4 mt-4">
            <button 
              type="button" 
              onClick={() => navigate('/admin')}
              className="flex-1 py-4 bg-zinc-800 text-zinc-300 font-bold uppercase rounded-xl hover:bg-zinc-700 transition-all text-sm"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="flex-1 py-4 bg-emerald-500 text-zinc-950 font-bold uppercase rounded-xl hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20 text-sm"
            >
              Save Password
            </button>
          </div>
        </form>

        <div className="mt-8 p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
           <p className="text-[10px] text-zinc-500 font-bold uppercase leading-relaxed text-center">
             * Changing the master password will invalidate the current session <br/>
             * Ensure you store the new password in a safe place
           </p>
        </div>
      </div>
    </div>
  );
};

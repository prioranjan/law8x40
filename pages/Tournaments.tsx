
import React, { useState } from 'react';
import { store, useStoreUpdate } from '../store';

export const Tournaments = () => {
  const tournaments = store.getTournaments();
  const user = store.getCurrentUser();
  const { trigger } = useStoreUpdate();
  const [msg, setMsg] = useState({ type: '', text: '' });

  const handleJoin = (tId: string) => {
    if (!user) {
      setMsg({ type: 'error', text: 'Please login to join tournaments' });
      return;
    }
    try {
      // Fix: Use _id instead of id
      store.joinTournament(user._id || (user as any).id, tId);
      setMsg({ type: 'success', text: 'Joined tournament successfully!' });
      trigger();
      setTimeout(() => setMsg({ type: '', text: '' }), 5000);
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
      setTimeout(() => setMsg({ type: '', text: '' }), 5000);
    }
  };

  return (
    <div className="px-6 py-8 pb-24 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="font-gaming text-3xl font-extrabold uppercase italic border-l-4 border-emerald-500 pl-4 tracking-tighter">Arena Matches</h1>
        <p className="text-zinc-500 text-sm mt-1">Join tournaments and win huge rewards</p>
      </div>

      {msg.text && (
        <div className={`mb-6 p-4 rounded-xl text-center font-bold uppercase tracking-tight text-sm border ${msg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500' : 'bg-red-500/10 border-red-500 text-red-500'}`}>
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8">
        {tournaments.map(t => {
          // Fix: Use _id instead of id
          const isJoined = user && t.joinedUsers.includes(user._id || (user as any).id);
          return (
            // Fix: Use _id instead of id
            <div key={t._id} className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-2xl">
              <div className="relative md:w-1/3 h-48 md:h-auto overflow-hidden">
                <img src={t.banner} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 md:bg-gradient-to-r md:from-transparent md:to-zinc-900/100" />
              </div>
              <div className="flex-1 p-6 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-[10px] font-bold rounded uppercase tracking-widest border border-emerald-500/20">Active</span>
                    <span className="text-zinc-500 text-xs font-bold uppercase">{new Date(t.time).toLocaleDateString()} at {new Date(t.time).toLocaleTimeString()}</span>
                  </div>
                  <h2 className="text-2xl font-gaming font-bold uppercase italic text-white mb-2">{t.name}</h2>
                  <div className="flex gap-4">
                    <div className="bg-zinc-950 px-3 py-1 rounded-lg border border-zinc-800">
                      <p className="text-[10px] text-zinc-500 font-bold uppercase leading-tight">Players Joined</p>
                      <p className="font-bold text-emerald-500">{t.joinedUsers.length} / 48</p>
                    </div>
                    <div className="bg-zinc-950 px-3 py-1 rounded-lg border border-zinc-800">
                      <p className="text-[10px] text-zinc-500 font-bold uppercase leading-tight">Winning Pool</p>
                      <p className="font-bold text-white">₹2,000</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-zinc-500 font-bold uppercase">Entry Fee</span>
                    <span className="text-xl font-gaming font-extrabold text-white">₹{t.entryFee}</span>
                  </div>
                  {isJoined ? (
                    <button disabled className="px-8 py-3 bg-zinc-800 text-zinc-500 rounded-xl font-bold uppercase text-xs border border-zinc-700">Already Joined</button>
                  ) : (
                    <button 
                      // Fix: Use _id instead of id
                      onClick={() => handleJoin(t._id)}
                      className="px-8 py-3 bg-emerald-500 text-zinc-950 rounded-xl font-bold uppercase text-xs hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20"
                    >
                      Join Arena
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

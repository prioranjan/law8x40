
import React, { useState } from 'react';
import { store, useStoreUpdate } from '../../store';
import { Tournament } from '../../types';

export const AdminTournaments = () => {
  const tournaments = store.getTournaments();
  const { trigger } = useStoreUpdate();
  const [editing, setEditing] = useState<Partial<Tournament> | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    // Fix: AtlasStore now has saveTournament implemented
    store.saveTournament(editing as Tournament);
    setEditing(null);
    trigger();
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-gaming text-3xl font-extrabold uppercase italic text-white tracking-tighter">Match Management</h1>
          <p className="text-zinc-500 text-sm mt-1">Configure arena matches and room details</p>
        </div>
        <button 
          onClick={() => setEditing({ name: '', banner: 'https://picsum.photos/800/400', time: '', entryFee: 0 })}
          className="bg-emerald-500 text-zinc-950 px-6 py-3 rounded-xl font-bold font-gaming uppercase tracking-tighter shadow-xl shadow-emerald-500/20 hover:scale-105 transition-transform"
        >
          + Create Match
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tournaments.map(t => (
          // Fix: Use _id instead of id
          <div key={t._id} className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl flex flex-col">
            <div className="relative h-40">
               <img src={t.banner} className="w-full h-full object-cover opacity-50" />
               <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 to-transparent" />
               <h3 className="absolute bottom-4 left-4 font-gaming text-2xl font-bold uppercase italic text-white">{t.name}</h3>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-zinc-500">
                <span>Joined: {t.joinedUsers.length} Players</span>
                <span>Time: {t.time}</span>
              </div>
              
              <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl space-y-2">
                 <div className="flex justify-between text-sm">
                   <span className="text-zinc-500">Room ID:</span>
                   <span className="font-bold text-white">{t.roomId || 'NOT SET'}</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span className="text-zinc-500">Password:</span>
                   <span className="font-bold text-white">{t.roomPassword || 'NOT SET'}</span>
                 </div>
              </div>
              
              <button 
                onClick={() => setEditing(t)}
                className="w-full py-2 bg-zinc-800 text-zinc-300 font-bold text-xs uppercase rounded-lg hover:bg-emerald-500 hover:text-zinc-950 transition-all"
              >
                Update Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-zinc-950/90 backdrop-blur-sm">
          <form onSubmit={handleSave} className="w-full max-w-lg bg-zinc-900 border border-zinc-800 p-8 rounded-3xl shadow-2xl flex flex-col gap-4 overflow-y-auto max-h-[90vh] no-scrollbar">
            <h2 className="text-2xl font-gaming font-bold uppercase italic text-emerald-500 mb-2">Edit Tournament</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Match Name</label>
                <input required className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white" value={editing.name} onChange={e => setEditing({...editing, name: e.target.value})} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Entry Fee (₹)</label>
                <input required type="number" className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white" value={editing.entryFee} onChange={e => setEditing({...editing, entryFee: parseFloat(e.target.value)})} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Date & Time</label>
                <input required type="datetime-local" className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white" value={editing.time} onChange={e => setEditing({...editing, time: e.target.value})} />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Banner Image URL</label>
              <input required className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white" value={editing.banner} onChange={e => setEditing({...editing, banner: e.target.value})} />
            </div>

            <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 mt-2">
               <h4 className="text-[10px] font-extrabold text-emerald-500 uppercase tracking-[0.2em] mb-3">Room Configuration</h4>
               <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Room ID</label>
                    <input className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-white" value={editing.roomId} onChange={e => setEditing({...editing, roomId: e.target.value})} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Password</label>
                    <input className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-white" value={editing.roomPassword} onChange={e => setEditing({...editing, roomPassword: e.target.value})} />
                  </div>
               </div>
            </div>

            <div className="flex gap-4 mt-6">
               <button type="button" onClick={() => setEditing(null)} className="flex-1 py-3 bg-zinc-800 text-zinc-300 font-bold uppercase rounded-xl">Cancel</button>
               <button type="submit" className="flex-1 py-3 bg-emerald-500 text-zinc-950 font-bold uppercase rounded-xl">Save Match</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

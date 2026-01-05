
import React, { useState } from 'react';
import { store, useStoreUpdate } from '../../store';

export const AdminStorageSettings = () => {
  // Fix: AtlasStore now has getStorageSettings implemented
  const settings = store.getStorageSettings();
  const { trigger } = useStoreUpdate();
  const [editingPath, setEditingPath] = useState(settings.basePath);
  const [storageType, setStorageType] = useState(settings.storageType);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const handleSave = () => {
    try {
      if (!editingPath.endsWith('/')) {
        setEditingPath(prev => prev + '/');
      }
      // Fix: AtlasStore now has updateStorageSettings implemented
      store.updateStorageSettings({
        basePath: editingPath,
        storageType: storageType,
        isConnected: true
      });
      setMsg({ type: 'success', text: 'Storage configuration updated. Folders synced.' });
      trigger();
      setTimeout(() => setMsg({ type: '', text: '' }), 3000);
    } catch (e) {
      setMsg({ type: 'error', text: 'Failed to update storage path.' });
    }
  };

  const folderStructure = [
    { path: 'admin/', files: ['admin_login_logs.json'], icon: '🛡️' },
    { path: 'users/logins/', files: ['user_login_logs.json'], icon: '👤' },
    { path: 'users/data/', files: ['users_data.json'], icon: '📊' },
    { path: 'payments/screenshots/', files: [], icon: '📸' },
    { path: 'payments/', files: ['payment_logs.json'], icon: '💸' },
    { path: 'products/images/', files: [], icon: '📦' },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto pb-24">
      <div className="mb-8">
        <h1 className="font-gaming text-3xl font-extrabold uppercase italic text-white tracking-tighter">Storage Config</h1>
        <p className="text-zinc-500 text-sm mt-1">Manage physical data location and logs structure</p>
      </div>

      {msg.text && (
        <div className={`mb-6 p-4 rounded-xl text-center font-bold uppercase text-xs border animate-in fade-in slide-in-from-top-2 ${msg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500' : 'bg-red-500/10 border-red-500 text-red-500'}`}>
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Settings Panel */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl shadow-xl">
             <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center">
                  <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                </div>
                <div>
                   <h2 className="text-lg font-bold text-white leading-tight">Data Root Selection</h2>
                   <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Select where app files are stored</p>
                </div>
             </div>

             <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                   <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Storage Type</label>
                   <div className="grid grid-cols-2 gap-3">
                      <button 
                        onClick={() => setStorageType('local')}
                        className={`py-3 rounded-xl border font-bold text-xs uppercase transition-all ${storageType === 'local' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500' : 'bg-zinc-950 border-zinc-800 text-zinc-500'}`}
                      >
                        Internal Storage
                      </button>
                      <button 
                        onClick={() => setStorageType('sd_card')}
                        className={`py-3 rounded-xl border font-bold text-xs uppercase transition-all ${storageType === 'sd_card' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500' : 'bg-zinc-950 border-zinc-800 text-zinc-500'}`}
                      >
                        SD Card / External
                      </button>
                   </div>
                </div>

                <div className="flex flex-col gap-2">
                   <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Base Path Directory</label>
                   <div className="relative">
                      <input 
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-4 text-white font-mono text-sm focus:border-emerald-500 outline-none transition-colors"
                        value={editingPath}
                        onChange={e => setEditingPath(e.target.value)}
                        placeholder="/storage/emulated/0/Law8x1/"
                      />
                      <button className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-[10px] font-bold uppercase transition-all">
                        Browse
                      </button>
                   </div>
                   <p className="text-[9px] text-zinc-600 italic font-bold uppercase px-1">Example: {storageType === 'sd_card' ? '/mnt/sdcard/Law8x1/' : '/Law8x1/'}</p>
                </div>

                <button 
                  onClick={handleSave}
                  className="w-full py-4 bg-emerald-500 text-zinc-950 font-bold rounded-xl uppercase tracking-widest hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20 mt-2"
                >
                  Save & Initialize Folders
                </button>
             </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl shadow-xl">
             <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4">Storage Status</h3>
             <div className="flex items-center justify-between p-4 bg-zinc-950 rounded-2xl border border-zinc-800">
                <div className="flex items-center gap-3">
                   <div className={`w-3 h-3 rounded-full animate-pulse ${settings.isConnected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-red-500'}`} />
                   <span className="text-sm font-bold text-white uppercase tracking-tighter">{settings.isConnected ? 'Storage Connected' : 'Error Accessing Path'}</span>
                </div>
                <span className="text-[10px] text-zinc-500 font-bold uppercase">Ready</span>
             </div>
          </div>
        </div>

        {/* Directory Explorer Panel */}
        <div className="flex flex-col gap-6">
           <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 flex flex-col h-full shadow-2xl">
              <h3 className="text-xs font-bold text-emerald-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                 <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                 Explorer
              </h3>

              <div className="flex flex-col gap-4">
                 <div className="flex items-center gap-2 text-zinc-300 font-mono text-[10px] bg-zinc-900 px-3 py-2 rounded border border-zinc-800">
                    <span className="text-emerald-500">root:</span>
                    <span>{settings.basePath}</span>
                 </div>

                 <div className="flex flex-col gap-1 pl-1">
                    {folderStructure.map(f => (
                       <div key={f.path} className="group flex flex-col">
                          <div className="flex items-center gap-2 py-1.5 hover:bg-zinc-900 rounded px-2 transition-colors cursor-default">
                             <span className="text-base">{f.icon}</span>
                             <span className="text-[11px] font-bold text-zinc-400 group-hover:text-emerald-500 transition-colors">{f.path}</span>
                          </div>
                          <div className="ml-8 flex flex-col gap-1 border-l border-zinc-800">
                             {f.files.map(file => (
                                <div key={file} className="flex items-center gap-2 py-1 px-3">
                                   <div className="w-1.5 h-1.5 rounded-full bg-zinc-700" />
                                   <span className="text-[10px] text-zinc-600 font-mono">{file}</span>
                                </div>
                             ))}
                          </div>
                       </div>
                    ))}
                 </div>
              </div>

              <div className="mt-auto pt-6 border-t border-zinc-800">
                 <p className="text-[10px] text-zinc-600 font-bold uppercase italic leading-tight text-center">
                    Data synced on <br/>
                    {new Date(settings.updatedAt).toLocaleString()}
                 </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

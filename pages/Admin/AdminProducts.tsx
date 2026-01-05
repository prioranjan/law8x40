
import React, { useState, useRef } from 'react';
import { store, useStoreUpdate } from '../../store';
import { Product } from '../../types';

export const AdminProducts = () => {
  const products = store.getProducts();
  const { trigger } = useStoreUpdate();
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
        setError('Invalid format. Only JPG, JPEG, and PNG are allowed.');
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        setError('File too large. Maximum size is 2MB.');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreview(base64);
        setEditing(prev => prev ? { ...prev, image: base64 } : null);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!editing) return;

    if (!editing.name?.trim()) {
      setError('Product name is required.');
      return;
    }

    if (!editing.price || editing.price <= 0) {
      setError('Price must be greater than 0.');
      return;
    }

    if (!editing.image) {
      setError('Product image is required.');
      return;
    }

    // Fix: AtlasStore now has saveProduct implemented
    store.saveProduct(editing as Product);
    setEditing(null);
    setPreview(null);
    trigger();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Permanently remove this product from inventory?')) {
      // Fix: AtlasStore now has deleteProduct implemented
      store.deleteProduct(id);
      trigger();
    }
  };

  const startEditing = (p: Partial<Product>) => {
    setEditing(p);
    setPreview(p.image || null);
    setError('');
  };

  return (
    <div className="p-6 max-w-6xl mx-auto pb-24">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="font-gaming text-3xl font-extrabold uppercase italic text-white tracking-tighter">Shop Inventory</h1>
          <p className="text-zinc-500 text-sm mt-1">Manage game top-up packages and digital goods</p>
        </div>
        <button 
          onClick={() => startEditing({ name: '', category: '', price: 0, image: '', description: '' })}
          className="bg-emerald-500 text-zinc-950 px-6 py-3 rounded-xl font-bold font-gaming uppercase tracking-tighter shadow-xl shadow-emerald-500/20 hover:scale-105 transition-transform"
        >
          + Add New Package
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map(p => (
          // Fix: Use _id instead of id
          <div key={p._id} className="group bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col gap-4 shadow-xl hover:border-emerald-500/30 transition-all">
             <div className="relative aspect-square overflow-hidden rounded-xl bg-zinc-950">
                <img src={p.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={p.name} />
                <div className="absolute top-2 left-2 px-2 py-0.5 bg-zinc-950/80 backdrop-blur-md rounded text-[9px] font-bold text-emerald-500 border border-zinc-800 uppercase tracking-widest">
                  {p.category}
                </div>
             </div>
             <div className="flex-1">
                <h3 className="font-bold text-white truncate text-sm">{p.name}</h3>
                <p className="text-emerald-500 font-bold font-gaming text-lg">₹{p.price}</p>
             </div>
             <div className="flex gap-2">
                <button onClick={() => startEditing(p)} className="flex-1 py-2 bg-zinc-800 text-zinc-300 text-[10px] font-bold uppercase rounded-lg hover:bg-zinc-700 transition-all">Edit</button>
                {/* Fix: Use _id instead of id */}
                <button onClick={() => handleDelete(p._id)} className="px-3 py-2 bg-red-500/10 text-red-500 text-[10px] font-bold uppercase rounded-lg hover:bg-red-500 hover:text-white transition-all">Delete</button>
             </div>
          </div>
        ))}
        {products.length === 0 && (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-zinc-800 rounded-3xl">
            <p className="text-zinc-600 font-bold uppercase tracking-widest text-xs">Inventory is empty</p>
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-zinc-950/90 backdrop-blur-sm overflow-y-auto no-scrollbar">
          <form onSubmit={handleSave} className="w-full max-w-xl bg-zinc-900 border border-zinc-800 p-8 rounded-3xl shadow-2xl flex flex-col gap-6 animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
              <h2 className="text-2xl font-gaming font-bold uppercase italic text-white tracking-tight">
                {editing._id ? 'Modify Package' : 'Create Package'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-zinc-500 hover:text-white transition-colors">
                 <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/50 text-red-500 text-[10px] font-bold uppercase rounded-xl text-center">
                {error}
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Image Upload */}
              <div className="flex flex-col gap-3">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Product Image</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative aspect-square border-2 border-dashed rounded-2xl cursor-pointer transition-all flex flex-col items-center justify-center overflow-hidden bg-zinc-950 ${preview ? 'border-emerald-500/50' : 'border-zinc-800 hover:border-zinc-700'}`}
                >
                  {preview ? (
                    <div className="absolute inset-0 group">
                      <img src={preview} className="w-full h-full object-cover" alt="Preview" />
                      <div className="absolute inset-0 bg-zinc-950/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity">
                         <span className="text-[10px] font-extrabold text-white uppercase bg-emerald-500 px-3 py-1 rounded">Change Photo</span>
                         <p className="text-[8px] text-emerald-400 mt-2 font-bold uppercase">MAX 2MB</p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 text-center">
                      <svg className="w-10 h-10 text-zinc-700 mx-auto mb-3" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4"/></svg>
                      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Select File</p>
                      <p className="text-[8px] text-zinc-700 mt-1 uppercase">JPG, PNG, JPEG</p>
                    </div>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden" 
                    accept="image/png, image/jpeg, image/jpg" 
                  />
                </div>
                {preview && (
                  <p className="text-[9px] text-zinc-600 italic text-center uppercase font-bold">Image Preview Active</p>
                )}
              </div>

              {/* Right Column: Details */}
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Package Name</label>
                  <input 
                    required 
                    className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white text-sm focus:border-emerald-500 outline-none transition-colors" 
                    placeholder="e.g. 100 Diamonds"
                    value={editing.name} 
                    onChange={e => setEditing({...editing, name: e.target.value})} 
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Category / Game</label>
                  <input 
                    required 
                    className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white text-sm focus:border-emerald-500 outline-none transition-colors" 
                    placeholder="e.g. Free Fire"
                    value={editing.category} 
                    onChange={e => setEditing({...editing, category: e.target.value})} 
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Price (₹)</label>
                  <input 
                    required 
                    type="number" 
                    className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-emerald-500 font-gaming font-bold text-xl focus:border-emerald-500 outline-none transition-colors" 
                    value={editing.price} 
                    onChange={e => setEditing({...editing, price: parseFloat(e.target.value) || 0})} 
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Product Description</label>
              <textarea 
                rows={3} 
                className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white text-sm focus:border-emerald-500 outline-none transition-colors resize-none" 
                placeholder="Details about delivery time, regions, etc."
                value={editing.description} 
                onChange={e => setEditing({...editing, description: e.target.value})} 
              />
            </div>

            <div className="flex gap-4 pt-4 border-t border-zinc-800">
               <button 
                 type="button" 
                 onClick={() => setEditing(null)} 
                 className="flex-1 py-4 bg-zinc-800 text-zinc-400 font-bold uppercase rounded-xl hover:bg-zinc-700 transition-all text-xs"
               >
                 Cancel
               </button>
               <button 
                 type="submit" 
                 className="flex-[2] py-4 bg-emerald-500 text-zinc-950 font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-all text-xs"
               >
                 {editing._id ? 'Update Inventory' : 'Add to Shop'}
               </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

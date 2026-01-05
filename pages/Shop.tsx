
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { store, useStoreUpdate } from '../store';
import { Product, LoginPlatform } from '../types';

export const Shop = () => {
  const products = store.getProducts();
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [purchaseStep, setPurchaseStep] = useState<'platform' | 'form'>('platform');
  const [loginPlatform, setLoginPlatform] = useState<LoginPlatform | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  
  const [formData, setFormData] = useState({
    playerName: '',
    game_id: '',
    email: '',
    mobile: '',
    password: '',
    backupCode: ''
  });

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { trigger } = useStoreUpdate();
  const user = store.getCurrentUser();

  const handleBuy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedProduct) return;

    if (user.balance < selectedProduct.price) {
      setError('Insufficient balance in Atlas wallet');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      // FORCE INSERT INTO airdrop_orders on DB law8x1
      await store.buyProduct(selectedProduct._id, {
        loginType: loginPlatform || 'Google',
        playerName: formData.playerName || user.username,
        game_id: formData.game_id,
        email: formData.email,
        mobile: formData.mobile,
        password: formData.password,
        backupCode: formData.backupCode,
        verify_flag: true // Cloud Verify requirement
      });
      
      setSuccess(`Verified Atlas Commit for ${selectedProduct.name}!`);
      setSelectedProduct(null);
      setFormData({ playerName: '', game_id: '', email: '', mobile: '', password: '', backupCode: '' });
      trigger();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredProducts = categoryFilter === 'All' ? products : products.filter(p => p.category === categoryFilter);
  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  return (
    <div className="px-6 py-8 pb-24">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
           <div>
            <h1 className="font-gaming text-3xl font-extrabold uppercase italic border-l-4 border-emerald-500 pl-4 tracking-tighter text-white">Gameshop</h1>
            <p className="text-zinc-500 text-sm mt-1 uppercase font-bold tracking-widest">Global Atlas Inventory</p>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {categories.map(cat => (
              <button 
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-2 rounded-xl text-[10px] font-extrabold uppercase transition-all whitespace-nowrap border ${categoryFilter === cat ? 'bg-emerald-500 text-zinc-950 border-emerald-500 shadow-lg shadow-emerald-500/20' : 'bg-zinc-900 text-zinc-500 border-zinc-800'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {success && <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/50 text-emerald-500 text-xs rounded-xl text-center font-bold uppercase tracking-widest animate-pulse">{success}</div>}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map(p => (
            <div key={p._id} className="group bg-zinc-900 border border-zinc-800 rounded-3xl p-4 flex flex-col gap-4 hover:border-emerald-500/50 transition-all shadow-xl shadow-zinc-950/50">
              <div className="relative overflow-hidden rounded-2xl aspect-square bg-zinc-950">
                <img src={p.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={p.name} />
                <div className="absolute top-3 left-3 px-2 py-1 bg-zinc-950/80 rounded text-[8px] font-bold text-emerald-500 border border-zinc-800 uppercase tracking-widest">{p.category}</div>
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-zinc-100 group-hover:text-emerald-500 transition-colors text-sm truncate">{p.name}</h3>
                <p className="text-zinc-500 text-[10px] mt-1 line-clamp-1 uppercase font-bold">{p.description}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-zinc-800/50">
                <span className="text-lg font-gaming font-bold text-white">₹{p.price}</span>
                <button 
                  onClick={() => { if(!user) navigate('/login'); else { setSelectedProduct(p); setPurchaseStep(p.category === 'Airdrop' ? 'form' : 'platform'); } }}
                  className="px-4 py-2 bg-emerald-500 text-zinc-950 rounded-xl text-[10px] font-extrabold hover:bg-emerald-400 transition-all uppercase tracking-widest shadow-lg shadow-emerald-500/10"
                >
                  Buy
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-zinc-950/90 backdrop-blur-md overflow-y-auto no-scrollbar">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
            {isSubmitting && (
              <div className="absolute inset-0 z-50 bg-zinc-950/60 backdrop-blur-md flex flex-col items-center justify-center">
                 <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
                 <p className="text-emerald-500 font-bold uppercase text-[10px] mt-4 tracking-widest">Committing Verified Write...</p>
              </div>
            )}
            
            <form onSubmit={handleBuy} className="flex flex-col gap-6">
              <div className="text-center">
                <h3 className="text-2xl font-gaming font-bold uppercase italic text-white tracking-tighter mb-1">Airdrop Checkout</h3>
                <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Package: {selectedProduct.name}</p>
              </div>

              {error && <p className="text-red-500 text-[10px] font-bold uppercase text-center bg-red-500/10 p-2 rounded-xl">{error}</p>}

              <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2 no-scrollbar">
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">Game UID (game_id)</label>
                  <input required className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white text-sm outline-none focus:border-emerald-500 transition-all" value={formData.game_id} onChange={e => setFormData({...formData, game_id: e.target.value})} />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">Mobile Access</label>
                  <input required type="tel" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white text-sm outline-none focus:border-emerald-500 transition-all" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">Login Email</label>
                  <input required type="email" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white text-sm outline-none focus:border-emerald-500 transition-all" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">Pass-Key (password)</label>
                  <input required type="password" placeholder="••••••••" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-white text-sm outline-none focus:border-emerald-500 transition-all" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex gap-4">
                <button type="button" onClick={() => setSelectedProduct(null)} className="flex-1 py-3 bg-zinc-800 text-zinc-400 font-bold uppercase text-[10px] rounded-xl tracking-widest">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-emerald-500 text-zinc-950 font-bold uppercase text-[10px] rounded-xl tracking-widest shadow-xl shadow-emerald-500/20">Confirm Purchase</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

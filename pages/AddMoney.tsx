
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { store, useStoreUpdate } from '../store';

export const AddMoney = () => {
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const user = store.getCurrentUser();
  const navigate = useNavigate();
  const { trigger } = useStoreUpdate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) { setError('JPG/PNG Proof Only'); return; }
      const reader = new FileReader();
      reader.onloadend = () => { setScreenshot(reader.result as string); setError(''); };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const amt = parseFloat(amount);
    
    if (isNaN(amt) || amt < 10) { setError('Minimum deposit is ₹10'); return; }
    if (reference.length < 6) { setError('Valid UTR Required (min 6 chars)'); return; }
    if (!screenshot) { setError('Proof Screenshot Required'); return; }

    setIsSyncing(true);
    setError('');
    try {
      // FORCE INSERT INTO payments collection on DB law8x1
      await store.addPayment({
        user_id: user._id, 
        amount: amt,
        reference_number: reference,
        screenshot_url: screenshot,
        payment_method: 'upi',
        type: 'deposit',
        description: `Atlas Deposit Request: ₹${amt}`,
        verify_flag: true // Cloud Verify requirement
      });
      setSubmitted(true);
      trigger();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSyncing(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center">
        <div className="w-24 h-24 bg-emerald-500/10 text-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-emerald-500/20 shadow-xl shadow-emerald-500/5">
           <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path d="m5 12 5 5L20 7"/></svg>
        </div>
        <h2 className="text-3xl font-gaming font-extrabold uppercase italic text-white tracking-tighter mb-2">Sync Successful</h2>
        <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-10">Document persistent in 'payments' collection.</p>
        <button onClick={() => navigate('/dashboard')} className="w-full py-4 bg-emerald-500 text-zinc-950 font-extrabold rounded-2xl uppercase tracking-widest hover:scale-[1.02] transition-all shadow-xl shadow-emerald-500/20">Return Dashboard</button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-6 py-10 pb-20">
      <div className="mb-10 text-center">
        <h1 className="font-gaming text-4xl font-extrabold uppercase italic text-white tracking-tighter">Add Money</h1>
        <p className="text-zinc-500 text-[10px] font-bold mt-1 uppercase tracking-[0.3em]">Verified Atlas Cluster Commit</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8 flex flex-col gap-8 shadow-2xl relative overflow-hidden">
        {isSyncing && (
          <div className="absolute inset-0 z-50 bg-zinc-950/80 backdrop-blur-md flex flex-col items-center justify-center gap-4">
             <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin shadow-2xl shadow-emerald-500/10" />
             <p className="text-emerald-500 font-bold uppercase text-[10px] tracking-widest animate-pulse">Scanning Atlas Connect...</p>
          </div>
        )}

        <div className="bg-zinc-950 p-8 rounded-3xl border border-zinc-800 flex flex-col items-center gap-6 shadow-inner">
          <div className="p-4 bg-white rounded-3xl shadow-2xl border-4 border-emerald-500/10 scale-110">
            <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=prioranjangarai@amazonpay%26pn=Law8x1" alt="UPI QR" className="w-36 h-36" />
          </div>
          <div className="text-center">
             <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">Official Wallet Sink</p>
             <p className="font-mono font-bold text-white tracking-tight select-all">prioranjangarai@amazonpay</p>
          </div>
        </div>

        {error && <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-500 text-[10px] font-bold uppercase rounded-2xl text-center animate-shake">{error}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-2 px-1">Amount (₹)</label>
            <input type="number" required className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-6 py-4 text-center text-3xl font-gaming font-bold text-emerald-500 outline-none focus:border-emerald-500 transition-all shadow-inner" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
          </div>
          <div>
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-2 px-1">UTR / Transaction ID</label>
            <input type="text" required className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-6 py-4 text-white font-mono text-sm outline-none focus:border-emerald-500 transition-all shadow-inner uppercase" placeholder="ENTER 12-DIGIT UTR" value={reference} onChange={e => setReference(e.target.value)} />
          </div>
          <div onClick={() => fileInputRef.current?.click()} className={`relative border-2 border-dashed rounded-[2rem] cursor-pointer p-8 flex flex-col items-center justify-center bg-zinc-950 transition-all min-h-[160px] ${screenshot ? 'border-emerald-500 shadow-xl shadow-emerald-500/5' : 'border-zinc-800 hover:border-zinc-700'}`}>
            {screenshot ? <img src={screenshot} className="w-full h-full object-contain rounded-2xl" /> : (
              <div className="text-center">
                 <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center text-zinc-500 mx-auto mb-3">+</div>
                 <p className="text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest">Upload Deposit Proof</p>
              </div>
            )}
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/png, image/jpeg, image/jpg" />
          </div>
          <button type="submit" className="w-full py-5 bg-emerald-500 text-zinc-950 font-extrabold uppercase tracking-widest rounded-2xl hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20 active:scale-95 text-xs">Verify & Commit</button>
        </form>
      </div>
    </div>
  );
};

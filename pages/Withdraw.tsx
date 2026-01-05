
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { store, useStoreUpdate } from '../store';

export const Withdraw = () => {
  const [amount, setAmount] = useState('');
  const [upiId, setUpiId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const user = store.getCurrentUser();
  const navigate = useNavigate();
  const { trigger } = useStoreUpdate();

  // Fix: Made handleWithdraw async and used existing addPayment method
  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const amt = parseFloat(amount);
    if (amt > user.balance) {
      setError('Insufficient balance');
      return;
    }
    if (amt < 100) {
      setError('Minimum withdrawal is ₹100');
      return;
    }

    // Deduct immediately to hold funds
    store.updateUserBalance(user._id, -amt);
    
    // Fix: Using addPayment as addTransaction does not exist. Status and ID are handled by store.
    await store.addPayment({
      amount: amt,
      type: 'withdraw',
      payment_method: 'UPI',
      upiId: upiId,
      description: `Withdrawal request to ${upiId}`
    });

    setSuccess(true);
    trigger();
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center">
        <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/30">
          <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>
        </div>
        <h2 className="text-2xl font-gaming font-bold uppercase italic text-white mb-2">Request Submitted</h2>
        <p className="text-zinc-400 mb-8">Your withdrawal request of ₹{amount} has been received. It will be processed within 24 hours to {upiId}.</p>
        <button onClick={() => navigate('/dashboard')} className="w-full py-4 bg-emerald-500 text-zinc-950 font-bold rounded-xl uppercase tracking-widest hover:bg-emerald-400 transition-all">Back to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-6 py-8">
      <div className="mb-8 text-center">
        <h1 className="font-gaming text-3xl font-extrabold uppercase italic text-white tracking-tighter">Withdraw Money</h1>
        <p className="text-zinc-500 text-sm mt-1">Get your winnings in your bank account</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 flex flex-col gap-6 shadow-2xl">
        <div className="text-center bg-zinc-950 p-4 rounded-xl border border-zinc-800">
           <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Available Balance</span>
           <p className="text-3xl font-gaming font-bold text-emerald-500">₹{user?.balance.toLocaleString()}</p>
        </div>

        {error && <div className="p-4 bg-red-500/10 border border-red-500/50 text-red-500 text-xs font-bold uppercase rounded-lg text-center">{error}</div>}

        <form onSubmit={handleWithdraw} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">UPI ID for Payment</label>
            <input 
              type="text" 
              required
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors text-white"
              placeholder="example@upi"
              value={upiId}
              onChange={e => setUpiId(e.target.value)}
            />
          </div>
          
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Amount to Withdraw</label>
            <input 
              type="number" 
              required
              min="100"
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors text-white font-gaming text-xl"
              placeholder="Min 100"
              value={amount}
              onChange={e => setAmount(e.target.value)}
            />
          </div>

          <button className="w-full bg-emerald-500 py-4 rounded-xl text-zinc-950 font-bold uppercase tracking-widest hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20 active:scale-95">Request Withdrawal</button>
        </form>
        
        <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800">
           <p className="text-[10px] text-zinc-500 leading-relaxed uppercase font-bold tracking-tighter">
             * Minimum withdrawal: ₹100 <br/>
             * Max withdrawal per day: ₹5,000 <br/>
             * Processing time: 2-24 hours
           </p>
        </div>
      </div>
    </div>
  );
};

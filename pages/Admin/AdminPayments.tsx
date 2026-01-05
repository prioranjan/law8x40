
import React, { useState, useEffect } from 'react';
import { store, useStoreUpdate } from '../../store';
import { Transaction, User } from '../../types';

export const AdminPayments = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewingTx, setViewingTx] = useState<Transaction | null>(null);
  const { trigger, tick } = useStoreUpdate();

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        // FIX 4: db.payments.find({})
        const [payData, userData] = await Promise.all([
          store.fetchAdminPayments(),
          store.getAllUsers()
        ]);
        setTransactions(payData.filter(t => t.type === 'deposit'));
        setUsers(userData);
      } catch (err) {
        console.error("Admin Fetch Failed", err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [tick]);

  const handleAction = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await store.updatePaymentStatus(id, status);
      trigger();
      setViewingTx(null);
    } catch (err: any) { alert(err.message); }
  };

  const getUsername = (id: string) => users.find(u => u._id === id)?.username || 'User';

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="font-gaming text-3xl font-extrabold uppercase italic text-white tracking-tighter">Deposit Review</h1>
        <p className="text-zinc-500 text-sm mt-1">Live MongoDB Atlas Collection: <span className="text-emerald-500 font-mono">payments</span></p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl relative min-h-[400px]">
        {isLoading && (
           <div className="absolute inset-0 bg-zinc-950/50 backdrop-blur-sm z-10 flex items-center justify-center">
             <div className="w-8 h-8 border-2 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
           </div>
        )}
        <table className="w-full text-left">
          <thead>
            <tr className="bg-zinc-950/50 text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800">
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Reference (UTR)</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Verification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {transactions.map(tx => (
              <tr key={tx._id} className="text-sm hover:bg-zinc-800/20">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-white uppercase">{getUsername(tx.user_id)}</span>
                    <span className="text-[9px] text-zinc-500 font-mono">{new Date(tx.created_at).toLocaleString()}</span>
                  </div>
                </td>
                <td className="px-6 py-4 font-gaming font-bold text-emerald-500 text-lg">₹{tx.amount}</td>
                <td className="px-6 py-4 font-mono text-zinc-400">{tx.reference_number || 'N/A'}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-widest ${
                    tx.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500' : tx.status === 'rejected' ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'
                  }`}>
                    {tx.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                   <button onClick={() => setViewingTx(tx)} className="bg-zinc-800 text-zinc-300 px-4 py-2 rounded-xl text-[10px] font-bold uppercase hover:bg-emerald-500 transition-all">Review Proof</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {viewingTx && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-zinc-950/95 backdrop-blur-md">
          <div className="w-full max-w-xl bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem] shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-start mb-6 text-white uppercase font-gaming font-bold">
              <h3>Verify Deposit Proof</h3>
              <button onClick={() => setViewingTx(null)}>X</button>
            </div>
            <div className="aspect-video bg-black rounded-3xl border border-zinc-800 overflow-hidden mb-8">
              <img src={viewingTx.screenshot_url} className="w-full h-full object-contain" alt="Proof" />
            </div>
            {viewingTx.status === 'pending' ? (
              <div className="flex gap-4">
                <button onClick={() => handleAction(viewingTx._id, 'rejected')} className="flex-1 py-4 bg-red-500/10 text-red-500 font-bold rounded-xl uppercase text-xs">Reject</button>
                <button onClick={() => handleAction(viewingTx._id, 'approved')} className="flex-1 py-4 bg-emerald-500 text-zinc-950 font-bold rounded-xl uppercase text-xs">Authorize ₹{viewingTx.amount}</button>
              </div>
            ) : (
              <p className="text-center font-bold text-zinc-500 uppercase text-xs">Transaction already {viewingTx.status}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

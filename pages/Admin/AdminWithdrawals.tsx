
import React from 'react';
import { store, useStoreUpdate } from '../../store';

export const AdminWithdrawals = () => {
  // Fix: replaced non-existent timestamp with created_at for sorting and fixed subtraction by converting ISO strings to timestamps
  const transactions = store.getTransactions()
    .filter(t => t.type === 'withdraw')
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    
  const { trigger } = useStoreUpdate();

  // Fix: use updatePaymentStatus instead of non-existent updateTransactionStatus
  const handleAction = async (id: string, status: 'approved' | 'rejected') => {
    await store.updatePaymentStatus(id, status);
    trigger();
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="font-gaming text-3xl font-extrabold uppercase italic text-white tracking-tighter">Withdrawal Requests</h1>
        <p className="text-zinc-500 text-sm mt-1">Send winnings to user UPI accounts</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-zinc-950/50 text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800">
              <th className="px-6 py-4">User ID</th>
              <th className="px-6 py-4">UPI ID</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {transactions.map(tx => (
              <tr key={tx._id} className="text-sm">
                <td className="px-6 py-4 font-mono text-zinc-400">{tx.user_id}</td>
                <td className="px-6 py-4 font-bold text-white select-all">{tx.upiId || 'N/A'}</td>
                <td className="px-6 py-4 font-gaming font-bold text-red-500 text-lg">₹{tx.amount}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${tx.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500' : tx.status === 'rejected' ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'}`}>
                    {tx.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  {tx.status === 'pending' && (
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleAction(tx._id, 'approved')} className="bg-emerald-500 text-zinc-950 px-3 py-1 rounded text-[10px] font-bold uppercase hover:bg-emerald-400 transition-all">Mark Paid</button>
                      <button onClick={() => handleAction(tx._id, 'rejected')} className="bg-red-500 text-white px-3 py-1 rounded text-[10px] font-bold uppercase hover:bg-red-400 transition-all">Refund</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr>
                <td colSpan={5} className="p-20 text-center text-zinc-500 uppercase tracking-widest font-bold">No requests found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
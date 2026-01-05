
import React, { useState, useEffect } from 'react';
import { store, useStoreUpdate } from '../../store';
import { Order, OrderStatus, User } from '../../types';

const CountdownTimer = ({ timestamp, onExpire }: { timestamp: number, onExpire: () => void }) => {
  const [timeLeft, setTimeLeft] = useState(300 - Math.floor((Date.now() - timestamp) / 1000));
  useEffect(() => {
    const timer = setInterval(() => {
      const next = 300 - Math.floor((Date.now() - timestamp) / 1000);
      setTimeLeft(next);
      if (next <= 0) { clearInterval(timer); onExpire(); }
    }, 1000);
    return () => clearInterval(timer);
  }, [timestamp, onExpire]);
  if (timeLeft <= 0) return <span className="text-red-500 font-extrabold uppercase text-[10px]">MASKED</span>;
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  return <span className="text-emerald-500 font-bold font-mono text-xs">{mins.toString().padStart(2, '0')}:{secs.toString().padStart(2, '0')}</span>;
};

export const AdminOrders = () => {
  const [users, setUsers] = useState<User[]>([]);
  const products = store.getProducts();
  const { trigger, tick } = useStoreUpdate();
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const loadData = async () => {
      // FETCH RULE: db.airdrop_orders.find({}).sort({created_at:-1})
      const [orderData, userData] = await Promise.all([
        store.getOrders(),
        store.getAllUsers()
      ]);
      setAllOrders(orderData);
      setUsers(userData);
    };
    loadData();
  }, [tick]);

  const handleStatusUpdate = (orderId: string, status: OrderStatus) => {
    store.updateOrderStatus(orderId, status);
    trigger();
  };

  const getProduct = (id: string) => products.find(p => p._id === id);
  const getUsername = (id: string) => users.find(u => u._id === id)?.username || 'User';

  return (
    <div className="p-6 max-w-6xl mx-auto pb-24">
      <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="font-gaming text-4xl font-extrabold uppercase italic text-white tracking-tighter">Airdrop Feed</h1>
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-1">Collection: <span className="text-emerald-500 font-mono">airdrop_orders</span></p>
        </div>
        <div className="bg-zinc-900 px-4 py-2 rounded-xl border border-zinc-800 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
           Sync: <span className="text-emerald-500">REAL-TIME</span>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-[2rem] overflow-hidden shadow-2xl overflow-x-auto relative">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-zinc-950/50 text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] border-b border-zinc-800">
              <th className="px-8 py-6">Player ID</th>
              <th className="px-6 py-6">Package</th>
              <th className="px-6 py-6">Login</th>
              <th className="px-6 py-6">Status</th>
              <th className="px-8 py-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {allOrders.map(ord => {
              const product = getProduct(ord.productId);
              return (
                <tr key={ord._id} className="group hover:bg-zinc-800/20 transition-all">
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="font-bold text-zinc-100 uppercase text-xs tracking-tight">{getUsername(ord.user_id)}</span>
                      <span className="text-[9px] text-zinc-500 font-mono mt-0.5">{new Date(ord.created_at).toLocaleString()}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-tight">{product?.name || 'Bundle'}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className="px-2 py-1 bg-zinc-950 text-zinc-500 border border-zinc-800 rounded font-bold uppercase text-[9px] tracking-widest">
                      {ord.loginType || 'Direct'}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-2 py-1 rounded text-[9px] font-extrabold uppercase tracking-widest ${
                      ord.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                    }`}>
                      {ord.status}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button onClick={() => setSelectedOrder(ord)} className="px-4 py-2 bg-zinc-800 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-500 hover:text-zinc-950 transition-all border border-zinc-700">Access</button>
                  </td>
                </tr>
              );
            })}
            {allOrders.length === 0 && (
              <tr><td colSpan={5} className="p-20 text-center font-bold text-zinc-700 uppercase tracking-[0.3em] text-[10px]">Empty Collection</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-zinc-950/95 backdrop-blur-xl">
          <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 p-10 rounded-[2.5rem] shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h3 className="text-2xl font-gaming font-bold uppercase italic text-white tracking-tighter">Vault Encryption</h3>
                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Order Reference: {selectedOrder._id}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-zinc-500 hover:text-white transition-colors">
                 <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>

            <div className="bg-zinc-950 p-8 rounded-3xl border border-zinc-800 mb-10 space-y-6">
               <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">Safety Mask Countdown</span>
                  <CountdownTimer timestamp={selectedOrder.created_at} onExpire={() => trigger()} />
               </div>
               <div className="grid grid-cols-1 gap-6">
                 <div>
                   <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-2">Game UID (game_id)</label>
                   <p className="font-mono font-bold text-sm p-4 bg-zinc-900 rounded-2xl border border-zinc-800 text-emerald-500 select-all tracking-tight">{selectedOrder.game_id}</p>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-2">Mobile</label>
                      <p className="font-mono font-bold text-xs p-4 bg-zinc-900 rounded-2xl border border-zinc-800 text-zinc-300 select-all">{selectedOrder.mobile}</p>
                    </div>
                    <div>
                      <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-2">Login Email</label>
                      <p className="font-mono font-bold text-[10px] p-4 bg-zinc-900 rounded-2xl border border-zinc-800 text-zinc-300 select-all truncate">{selectedOrder.email}</p>
                    </div>
                 </div>
                 <div>
                   <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block mb-2">Secret Key (password)</label>
                   <p className="font-mono font-bold text-sm p-4 bg-zinc-900 rounded-2xl border border-zinc-800 text-emerald-500 select-all tracking-tight">{selectedOrder.password}</p>
                 </div>
               </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => { handleStatusUpdate(selectedOrder._id, 'Processing'); setSelectedOrder(null); }} className="flex-1 py-4 bg-zinc-800 text-amber-500 font-bold rounded-2xl text-[10px] uppercase tracking-widest border border-zinc-700 hover:bg-zinc-700 transition-all">Queue</button>
              <button onClick={() => { handleStatusUpdate(selectedOrder._id, 'Completed'); setSelectedOrder(null); }} className="flex-1 py-4 bg-emerald-500 text-zinc-950 font-bold rounded-2xl text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:scale-105 transition-all">Deliver</button>
              <button onClick={() => { handleStatusUpdate(selectedOrder._id, 'Failed'); setSelectedOrder(null); }} className="flex-1 py-4 bg-red-500/10 text-red-500 font-bold rounded-2xl text-[10px] uppercase tracking-widest border border-red-500/20 hover:bg-red-500 hover:text-white transition-all">Fail</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { store, useStoreUpdate } from '../store';
import { Order, Transaction } from '../types';

const CountdownTimer = ({ timestamp, onExpire }: { timestamp: number, onExpire: () => void }) => {
  const [timeLeft, setTimeLeft] = useState(300 - Math.floor((Date.now() - timestamp) / 1000));
  useEffect(() => {
    if (timeLeft <= 0) { onExpire(); return; }
    const timer = setInterval(() => {
      const next = 300 - Math.floor((Date.now() - timestamp) / 1000);
      setTimeLeft(next);
      if (next <= 0) { clearInterval(timer); onExpire(); }
    }, 1000);
    return () => clearInterval(timer);
  }, [timestamp, timeLeft, onExpire]);
  if (timeLeft <= 0) return <span className="text-red-500 font-bold uppercase text-[10px]">MASKED</span>;
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  return <span className="text-emerald-500 font-bold font-mono text-[10px]">{mins.toString().padStart(2, '0')}:{secs.toString().padStart(2, '0')}</span>;
};

export const Dashboard = () => {
  const user = store.getCurrentUser();
  const { trigger, tick } = useStoreUpdate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'orders' | 'history'>('history');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        setIsLoading(true);
        const [userPayments, userOrders] = await Promise.all([
          store.fetchUserPayments(),
          store.getUserOrders()
        ]);
        setTransactions(userPayments);
        setOrders(userOrders);
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user?._id, tick]);

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 flex flex-col gap-8 pb-20">
      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl flex flex-col md:flex-row items-center gap-6 shadow-2xl">
        <div className="w-20 h-20 rounded-2xl bg-emerald-500 flex items-center justify-center text-3xl font-bold text-zinc-950">{user.username[0].toUpperCase()}</div>
        <div className="flex-1">
          <h1 className="text-2xl font-gaming font-extrabold text-white uppercase italic">{user.username}</h1>
          <p className="text-zinc-500 text-sm font-mono">{user.email}</p>
        </div>
        <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-800 text-center min-w-[160px]">
          <span className="text-[10px] text-zinc-500 font-bold uppercase mb-1 block">Atlas Balance</span>
          <span className="text-3xl font-gaming font-bold text-emerald-500">₹{user.balance.toLocaleString()}</span>
          <div className="flex gap-2 mt-4">
            <Link to="/add-money" className="flex-1 bg-emerald-500 text-zinc-950 py-2 rounded-xl text-[10px] font-extrabold uppercase">Add</Link>
            <Link to="/withdraw" className="flex-1 bg-zinc-800 text-zinc-400 py-2 rounded-xl text-[10px] font-extrabold uppercase">Payout</Link>
          </div>
        </div>
      </div>

      <div className="flex border-b border-zinc-800">
        <button onClick={() => setActiveTab('history')} className={`px-6 py-4 text-xs font-bold uppercase ${activeTab === 'history' ? 'text-emerald-500 border-b-2 border-emerald-500' : 'text-zinc-500'}`}>Transactions</button>
        <button onClick={() => setActiveTab('orders')} className={`px-6 py-4 text-xs font-bold uppercase ${activeTab === 'orders' ? 'text-emerald-500 border-b-2 border-emerald-500' : 'text-zinc-500'}`}>Orders</button>
      </div>

      <div className="bg-zinc-900/50 rounded-3xl border border-zinc-800 overflow-hidden relative min-h-[300px]">
        {isLoading && <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/20"><div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>}
        
        {activeTab === 'history' && transactions.map(tx => (
          <div key={tx._id} className="p-5 flex items-center justify-between border-b border-zinc-800/50">
            <div>
              <h4 className="font-bold text-zinc-100 text-sm uppercase">{tx.description}</h4>
              <p className="text-[10px] text-zinc-500 font-mono">{new Date(tx.created_at).toLocaleString()}</p>
            </div>
            <div className="text-right">
              <span className={`block font-gaming text-xl font-bold ${tx.type === 'deposit' ? 'text-emerald-500' : 'text-white'}`}>₹{tx.amount}</span>
              <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400">{tx.status}</span>
            </div>
          </div>
        ))}

        {activeTab === 'orders' && orders.map(ord => (
          <div key={ord._id} className="p-5 flex items-center justify-between border-b border-zinc-800/50 cursor-pointer" onClick={() => setSelectedOrder(ord)}>
            <div>
              <h4 className="font-bold text-zinc-100 text-sm">Airdrop Purchase</h4>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-zinc-500 font-bold uppercase">{ord.loginType || 'Google'}</span>
                {!ord.isMasked && <CountdownTimer timestamp={ord.created_at} onExpire={() => trigger()} />}
              </div>
            </div>
            <div className="text-right">
              <span className="block font-gaming text-xl font-bold text-white">₹{ord.amount}</span>
              <span className={`text-[9px] font-extrabold uppercase ${ord.status === 'Completed' ? 'text-emerald-500' : 'text-amber-500'}`}>{ord.status}</span>
            </div>
          </div>
        ))}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-zinc-950/90 backdrop-blur-md">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-8 rounded-[2.5rem] shadow-2xl">
            <div className="flex justify-between items-start mb-6 font-gaming font-bold text-white uppercase italic">
              <h3>Credential Safety</h3>
              <button onClick={() => setSelectedOrder(null)}>X</button>
            </div>
            <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800 flex flex-col gap-4 text-xs">
               <div>
                 <p className="text-[10px] text-zinc-500 font-bold uppercase mb-1">UID (game_id)</p>
                 <p className="font-mono font-bold p-3 bg-zinc-900 rounded-xl text-emerald-500">{selectedOrder.game_id}</p>
               </div>
               <div>
                 <p className="text-[10px] text-zinc-500 font-bold uppercase mb-1">Email (email)</p>
                 <p className="font-mono font-bold p-3 bg-zinc-900 rounded-xl text-white">{selectedOrder.email}</p>
               </div>
               <div>
                 <p className="text-[10px] text-zinc-500 font-bold uppercase mb-1">Secret (password)</p>
                 <p className="font-mono font-bold p-3 bg-zinc-900 rounded-xl text-emerald-500">{selectedOrder.password}</p>
               </div>
            </div>
            <p className="mt-4 text-[9px] text-zinc-600 text-center font-bold uppercase italic">Credentials auto-mask after 5 minutes.</p>
          </div>
        </div>
      )}
    </div>
  );
};


import React from 'react';
import { Link } from 'react-router-dom';
import { store } from '../store';

export const Home = () => {
  const tournaments = store.getTournaments().slice(0, 2);
  const products = store.getProducts().slice(0, 4);

  return (
    <div className="flex flex-col gap-10 pb-10">
      {/* Hero */}
      <section className="relative h-[400px] flex items-center px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/80 to-transparent z-10" />
        <img 
          src="https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop" 
          className="absolute inset-0 w-full h-full object-cover" 
          alt="Gaming background"
        />
        <div className="relative z-20 max-w-2xl flex flex-col gap-4">
          <span className="bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest self-start border border-emerald-500/20">
            Welcome to Law8x1
          </span>
          <h1 className="text-4xl md:text-6xl font-gaming font-extrabold text-white leading-tight uppercase italic tracking-tighter">
            Dominate the <span className="text-emerald-500">Arena</span>, <br />
            Fuel Your <span className="text-emerald-500">Game.</span>
          </h1>
          <p className="text-zinc-400 text-lg">Top-up diamonds, UC, and play in premium tournaments with instant rewards.</p>
          <div className="flex gap-4 mt-4">
            <Link to="/tournaments" className="px-8 py-3 bg-emerald-500 text-zinc-950 font-gaming font-extrabold rounded-lg hover:scale-105 transition-transform shadow-xl shadow-emerald-500/20 uppercase tracking-tight">Play Now</Link>
            <Link to="/shop" className="px-8 py-3 bg-zinc-800 text-white font-gaming font-extrabold rounded-lg hover:bg-zinc-700 transition-colors uppercase tracking-tight">Visit Shop</Link>
          </div>
        </div>
      </section>

      {/* Tournaments Teaser */}
      <section className="px-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-gaming text-2xl font-bold uppercase italic border-l-4 border-emerald-500 pl-4">Live Tournaments</h2>
          <Link to="/tournaments" className="text-emerald-500 font-bold text-sm hover:underline uppercase tracking-tight">View All</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tournaments.map(t => (
            // Fix: Use _id instead of id
            <div key={t._id} className="group relative rounded-2xl overflow-hidden border border-zinc-800 hover:border-emerald-500/50 transition-all shadow-lg bg-zinc-900/50">
              <img src={t.banner} alt={t.name} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500 opacity-60" />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between">
                <div>
                  <h3 className="font-gaming text-2xl font-bold text-white uppercase italic">{t.name}</h3>
                  <p className="text-zinc-400 text-sm mt-1">{new Date(t.time).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <span className="block text-zinc-400 text-xs font-bold uppercase">Entry</span>
                  <span className="text-emerald-500 text-xl font-bold font-gaming">₹{t.entryFee}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Shop */}
      <section className="px-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-gaming text-2xl font-bold uppercase italic border-l-4 border-emerald-500 pl-4">Popular Top-Ups</h2>
          <Link to="/shop" className="text-emerald-500 font-bold text-sm hover:underline uppercase tracking-tight">Shop All</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products.map(p => (
            // Fix: Use _id instead of id
            <div key={p._id} className="bg-zinc-900/40 border border-zinc-800 p-4 rounded-xl flex flex-col gap-3 hover:border-emerald-500/30 transition-colors">
              <img src={p.image} className="w-full aspect-square object-cover rounded-lg" alt={p.name} />
              <div>
                <span className="text-[10px] text-zinc-500 font-bold uppercase">{p.category}</span>
                <h3 className="text-sm font-bold truncate text-zinc-100">{p.name}</h3>
                <span className="text-emerald-500 font-bold">₹{p.price}</span>
              </div>
              <Link to="/shop" className="w-full py-2 bg-zinc-800 rounded-lg text-xs font-bold text-center hover:bg-emerald-500 hover:text-zinc-950 transition-all">BUY NOW</Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

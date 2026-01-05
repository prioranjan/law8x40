
import React, { useState, useEffect } from 'react';
import { store } from '../../store';

export const AdminCloudVerify = () => {
  const [report, setReport] = useState<any[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [emailData, setEmailData] = useState<any>(null);
  const [dbInfo, setDbInfo] = useState<any>(null);
  const [showEmailPreview, setShowEmailPreview] = useState(false);

  const runScan = async () => {
    setIsScanning(true);
    setEmailStatus('idle');
    setEmailData(null);
    
    // Diagnostic Delay
    await new Promise(r => setTimeout(r, 1200));
    const data = await store.getVerificationReport();
    setReport(data);
    setDbInfo(store.getDbStatus());
    setIsScanning(false);

    // Auto-Trigger Report Dispatch
    sendReport(data);
  };

  const sendReport = async (reportData: any[]) => {
    setEmailStatus('sending');
    await new Promise(r => setTimeout(r, 800)); // Network simulation
    const result = await store.sendCloudReportEmail(reportData);
    setEmailData(result);
    setEmailStatus('sent');
  };

  useEffect(() => {
    runScan();
  }, []);

  const allPassed = report.every(r => r.status === 'PASS');

  return (
    <div className="p-6 max-w-6xl mx-auto pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="font-gaming text-3xl font-extrabold uppercase italic text-white tracking-tighter">Atlas Cloud Diagnostic</h1>
          <p className="text-zinc-500 text-sm mt-1 uppercase font-bold tracking-widest">Database Sync: <span className="text-emerald-500">{dbInfo?.databaseName || 'SCANNING...'}</span></p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={runScan}
            disabled={isScanning}
            className={`px-8 py-3 rounded-xl font-bold uppercase text-xs transition-all shadow-xl ${isScanning ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400 shadow-emerald-500/20'}`}
          >
            {isScanning ? 'Pinging Atlas...' : 'Initiate Scan'}
          </button>
          {emailData && (
            <button 
              onClick={() => setShowEmailPreview(true)}
              className="px-6 py-3 bg-zinc-800 text-white rounded-xl font-bold uppercase text-xs border border-zinc-700 hover:bg-zinc-700 transition-all"
            >
              Verify Report Draft
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl">
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">Target Cluster</p>
          <p className="text-lg font-bold text-white leading-none">MongoDB Atlas</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl">
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">Auto Report</p>
          <p className={`text-lg font-bold leading-none ${emailStatus === 'sent' ? 'text-emerald-500' : 'text-amber-500'}`}>
            {emailStatus === 'sent' ? 'DISPATCHED' : 'PENDING'}
          </p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl">
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">Audit Mode</p>
          <p className="text-lg font-bold text-white leading-none">STRICT EXISTENCE</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl">
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">Health Factor</p>
          <p className={`text-lg font-bold leading-none ${allPassed ? 'text-emerald-500' : 'text-red-500'}`}>{allPassed ? 'SECURE' : 'ACTION_REQUIRED'}</p>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-[2rem] overflow-hidden shadow-2xl relative">
        {isScanning && (
          <div className="absolute inset-0 bg-zinc-950/70 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-4">
             <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
             <p className="text-emerald-500 font-bold uppercase text-[10px] tracking-widest animate-pulse">Running Diagnostic Sequence</p>
          </div>
        )}
        
        <table className="w-full text-left">
          <thead>
            <tr className="bg-zinc-950/50 text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] border-b border-zinc-800">
              <th className="px-8 py-6">Diagnostic Pipeline</th>
              <th className="px-6 py-6">Collection Mapping</th>
              <th className="px-8 py-6 text-right">Cluster Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {report.map(r => (
              <tr key={r.feature} className="group hover:bg-zinc-800/30 transition-colors">
                <td className="px-8 py-5">
                  <div className="flex flex-col">
                    <span className="font-bold text-zinc-100 uppercase text-xs tracking-tight">{r.feature}</span>
                    <span className="text-[9px] text-zinc-500 font-mono italic">{r.details}</span>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <span className="font-mono text-[10px] text-emerald-500/80 bg-emerald-500/5 px-2 py-1 rounded border border-emerald-500/20">{r.collection}</span>
                </td>
                <td className="px-8 py-5 text-right">
                  <span className={`px-4 py-1.5 rounded-xl text-[10px] font-extrabold uppercase tracking-widest ${r.status === 'PASS' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20 animate-pulse'}`}>
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showEmailPreview && emailData && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-zinc-950/95 backdrop-blur-xl">
           <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 p-8 rounded-[2.5rem] shadow-2xl animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh]">
              <div className="flex justify-between items-start mb-6">
                <div>
                   <h3 className="text-xl font-gaming font-bold uppercase italic text-white tracking-tighter">Sentry Email Payload</h3>
                   <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Recipient: {emailData.recipient}</p>
                </div>
                <button onClick={() => setShowEmailPreview(false)} className="text-zinc-500 hover:text-white transition-colors">
                  <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto rounded-3xl border border-zinc-800 bg-black p-4 no-scrollbar">
                 <div dangerouslySetInnerHTML={{ __html: emailData.content }} />
              </div>

              <div className="mt-8 p-4 bg-zinc-950 rounded-2xl border border-zinc-800 flex items-center gap-4">
                 <div className="w-8 h-8 bg-emerald-500/10 text-emerald-500 rounded flex items-center justify-center">
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                 </div>
                 <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest">
                    This report is auto-generated daily and synced to the law8x1 administrative cluster.
                 </p>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

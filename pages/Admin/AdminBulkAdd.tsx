
import React, { useState, useRef } from 'react';
import { store, useStoreUpdate } from '../../store';

export const AdminBulkAdd = () => {
  const [inputText, setInputText] = useState('');
  const [results, setResults] = useState<{ total: number, added: number, skipped: number, errors: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [activeMode, setActiveMode] = useState<'upload' | 'paste'>('upload');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { trigger } = useStoreUpdate();

  const parseData = (text: string) => {
    // Splits by lines and handles different newline formats
    const lines = text.split(/\r?\n/);
    const data: { username: string, password: string }[] = [];
    
    for (const line of lines) {
      if (!line.trim()) continue;
      // Split by first comma to handle passwords that might contain commas
      const commaIdx = line.indexOf(',');
      if (commaIdx !== -1) {
        data.push({
          username: line.substring(0, commaIdx).trim(),
          password: line.substring(commaIdx + 1).trim()
        });
      }
    }
    return data;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const parsedData = parseData(text);
      if (parsedData.length === 0) {
        setError('Invalid file format. Ensure lines follow: username,password');
        return;
      }
      processBatch(parsedData);
    };
    reader.onerror = () => setError('Critical: Failed to read file content.');
    reader.readAsText(file);
    e.target.value = ''; // Reset for re-upload same file
  };

  const processBatch = async (data: { username: string, password: string }[]) => {
    setError('');
    setIsProcessing(true);
    try {
      const report = await store.bulkAddUsers(data);
      setResults(report);
      trigger();
    } catch (err: any) {
      setError(err.message || 'System error during bulk ingest.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePasteSubmit = () => {
    const data = parseData(inputText);
    if (data.length === 0) {
      setError('Data buffer empty or invalid format. Required: username,password');
      return;
    }
    processBatch(data);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto pb-24">
      <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="font-gaming text-4xl font-extrabold uppercase italic text-white tracking-tighter">Bulk User Add</h1>
          <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-1">Database: <span className="text-emerald-500 font-mono">law8x1.users</span></p>
        </div>
        <div className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-2xl">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest">Atlas: Online</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Input Methods */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
            {isProcessing && (
              <div className="absolute inset-0 z-50 bg-zinc-950/80 backdrop-blur-md flex flex-col items-center justify-center gap-4">
                <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin shadow-2xl shadow-emerald-500/10" />
                <p className="text-emerald-500 font-bold uppercase text-[10px] tracking-[0.3em] animate-pulse">Syncing to MongoDB Atlas...</p>
              </div>
            )}

            <div className="flex gap-4 mb-8">
              <button 
                onClick={() => setActiveMode('upload')}
                className={`flex-1 py-4 rounded-2xl font-bold uppercase text-[10px] tracking-widest transition-all ${activeMode === 'upload' ? 'bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/10' : 'bg-zinc-800 text-zinc-400 hover:text-white'}`}
              >
                1. Upload File (TXT/CSV)
              </button>
              <button 
                onClick={() => setActiveMode('paste')}
                className={`flex-1 py-4 rounded-2xl font-bold uppercase text-[10px] tracking-widest transition-all ${activeMode === 'paste' ? 'bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/10' : 'bg-zinc-800 text-zinc-400 hover:text-white'}`}
              >
                2. Paste Content
              </button>
            </div>

            {activeMode === 'upload' ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group border-2 border-dashed border-zinc-800 hover:border-emerald-500/50 rounded-[2rem] p-16 flex flex-col items-center justify-center gap-4 bg-zinc-950 transition-all cursor-pointer"
              >
                <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center text-zinc-600 group-hover:text-emerald-500 transition-colors">
                  <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                </div>
                <div className="text-center">
                  <p className="text-zinc-300 font-bold uppercase tracking-widest text-sm">Select TXT or CSV File</p>
                  <p className="text-zinc-600 font-bold uppercase tracking-widest text-[9px] mt-1 italic">Each line: username,password</p>
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept=".txt,.csv" onChange={handleFileUpload} />
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                <textarea 
                  className="w-full h-80 bg-zinc-950 border border-zinc-800 rounded-[1.5rem] p-8 font-mono text-xs text-zinc-100 focus:border-emerald-500 outline-none resize-none no-scrollbar shadow-inner leading-relaxed placeholder:text-zinc-800"
                  placeholder="law55,779754&#10;law56,779755&#10;law57,779756..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
                <button 
                  onClick={handlePasteSubmit}
                  disabled={!inputText.trim()}
                  className="w-full py-5 bg-emerald-500 text-zinc-950 rounded-2xl font-gaming font-bold uppercase tracking-[0.2em] text-lg transition-all shadow-xl shadow-emerald-500/20 disabled:opacity-50"
                >
                  Process Paste Buffer
                </button>
              </div>
            )}

            {error && (
              <div className="mt-8 p-4 bg-red-500/10 border border-red-500/30 text-red-500 text-[10px] font-bold uppercase rounded-2xl text-center animate-shake">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Results Sidebar */}
        <div className="space-y-8">
           {results ? (
             <div className="bg-zinc-900 border border-emerald-500/30 p-8 rounded-[2.5rem] shadow-2xl animate-in fade-in slide-in-from-right-8 duration-500">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 bg-emerald-500 text-zinc-950 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/10">
                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-widest">Result Screen</h3>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Operation Finalized</p>
                  </div>
                </div>

                <div className="space-y-6">
                   <div className="flex justify-between items-center group">
                      <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Total Users</span>
                      <span className="text-white font-gaming text-3xl font-bold">{results.total}</span>
                   </div>
                   <div className="flex justify-between items-center py-5 border-y border-zinc-800 group">
                      <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Added (Success)</span>
                      <span className="text-emerald-500 font-gaming text-3xl font-bold">+{results.added}</span>
                   </div>
                   <div className="flex justify-between items-center group">
                      <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Skipped (Duplicate)</span>
                      <span className="text-amber-500 font-gaming text-3xl font-bold">{results.skipped}</span>
                   </div>
                   {results.errors > 0 && (
                    <div className="flex justify-between items-center pt-5 border-t border-zinc-800 group">
                        <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Invalid Entries</span>
                        <span className="text-red-500 font-gaming text-3xl font-bold">{results.errors}</span>
                    </div>
                   )}
                </div>

                <button 
                  onClick={() => { setResults(null); setInputText(''); }}
                  className="w-full mt-10 py-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 font-bold uppercase text-[10px] rounded-2xl transition-all border border-zinc-700"
                >
                  Ready for Next Batch
                </button>
             </div>
           ) : (
             <div className="bg-zinc-950 border border-zinc-800 p-10 rounded-[2.5rem] flex flex-col gap-8 shadow-xl">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-zinc-900 rounded-[1.25rem] flex items-center justify-center text-emerald-500 shadow-inner">
                     <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
                   </div>
                   <h3 className="text-sm font-bold text-white uppercase tracking-widest">Format Rules</h3>
                </div>
                
                <div className="p-6 bg-zinc-900 rounded-3xl font-mono text-[10px] text-zinc-400 space-y-3 leading-relaxed border border-zinc-800">
                   <p className="text-emerald-500 font-bold underline"># INPUT FORMAT (MANDATORY):</p>
                   <p className="text-zinc-100">username,password</p>
                   <p className="text-zinc-600">law55,779754</p>
                   <p className="text-zinc-600">law56,779755</p>
                   <p className="text-zinc-600">law57,779756</p>
                </div>

                <div className="space-y-4">
                   <div className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5" />
                      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight leading-relaxed italic">
                        Passwords are hashed using high-entropy SHA-256 before storage. Plain-text is never stored.
                      </p>
                   </div>
                   <div className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5" />
                      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight leading-relaxed italic">
                        Duplicate usernames in the 'law8x1' cluster are automatically identified and skipped.
                      </p>
                   </div>
                   <div className="flex items-start gap-3">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5" />
                      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight leading-relaxed italic">
                        Cross-browser login guarantee: Chrome, Firefox, and Mobile browsers share the same auth root.
                      </p>
                   </div>
                </div>
             </div>
           )}

           <div className="p-6 bg-zinc-900/50 border border-zinc-800 rounded-3xl">
              <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest text-center leading-relaxed">
                CAUTION: Committing to Atlas is permanent. Ensure valid source data formatting.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};

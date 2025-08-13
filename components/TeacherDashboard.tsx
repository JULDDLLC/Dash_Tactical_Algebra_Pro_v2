'use client';
import { useMemo, useRef, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';

type LogEntry = {
  id: string;
  tsStart: number;
  tsEnd: number;
  durationSec: number;
  name: string;
  type: string;
  prompt: string;
  userAnswer: string;
  correct: string;
  ok: boolean;
};

function getLogs(): LogEntry[] {
  try {
    const raw = localStorage.getItem('logs');
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export default function TeacherDashboard() {
  const [logs, setLogs] = useState<LogEntry[]>(getLogs());
  const [nameFilter, setNameFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const fileRef = useRef<HTMLInputElement|null>(null);

  const filtered = useMemo(()=> logs.filter(l => {
    const dateOk = !dateFilter || new Date(l.tsEnd).toISOString().slice(0,10) === dateFilter;
    const nameOk = !nameFilter || l.name.toLowerCase().includes(nameFilter.toLowerCase());
    return dateOk && nameOk;
  }), [logs, nameFilter, dateFilter]);

  const summary = useMemo(()=> {
    const attempts = filtered.length;
    const correct = filtered.filter(l=>l.ok).length;
    const totalSec = filtered.reduce((s,l)=> s + (l.durationSec||0), 0);
    const byType: Record<string, {attempts:number, correct:number}> = {};
    filtered.forEach(l=>{
      byType[l.type] = byType[l.type] || {attempts:0, correct:0};
      byType[l.type].attempts += 1;
      byType[l.type].correct += (l.ok?1:0);
    });
    return { attempts, correct, acc: attempts? Math.round(100*correct/attempts):0, totalMin: Math.round(totalSec/60), byType };
  }, [filtered]);

  function exportCSV() {
    const headers = ['id','date','name','type','prompt','userAnswer','correct','ok','durationSec'];
    const rows = filtered.map(l => [
      l.id,
      new Date(l.tsEnd).toLocaleString(),
      l.name, l.type,
      JSON.stringify(l.prompt).replaceAll('"','""'),
      JSON.stringify(l.userAnswer).replaceAll('"','""'),
      JSON.stringify(l.correct).replaceAll('"','""'),
      l.ok ? 'TRUE':'FALSE',
      String(l.durationSec||0)
    ]);
    const csv = [headers.join(','), ...rows.map(r=> r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'tactical-algebra-logs.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'tactical-algebra-logs.json'; a.click();
    URL.revokeObjectURL(url);
  }

  function importJSON(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const arr = JSON.parse(String(reader.result) || '[]');
        if (Array.isArray(arr)) {
          // merge
          const map = new Map<string,LogEntry>();
          [...logs, ...arr].forEach(l=> map.set(l.id, l));
          const merged = Array.from(map.values()).sort((a,b)=> b.tsEnd - a.tsEnd).slice(0,1000);
          localStorage.setItem('logs', JSON.stringify(merged));
          setLogs(merged);
        }
      } catch {}
    };
    reader.readAsText(f);
    e.target.value = '';
  }

  function clearAll() {
    if (confirm('Clear ALL logs in this browser?')) {
      localStorage.removeItem('logs');
      setLogs([]);
    }
  }

  return (
    <div className="mx-auto max-w-6xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold tracking-tight">Teacher Dashboard</h1>
        <div className="flex items-center gap-2">
          <button onClick={exportCSV} className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 inline-flex items-center gap-2"><Download size={14}/> CSV</button>
          <button onClick={exportJSON} className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10">JSON</button>
          <button onClick={clearAll} className="text-xs px-3 py-2 rounded-lg border border-rose-600/40 bg-rose-600/10 hover:bg-rose-600/20 inline-flex items-center gap-2"><Trash2 size={14}/> Clear</button>
        </div>
      </div>

      <div className="card-glass p-5">
        <div className="grid md:grid-cols-4 gap-3">
          <div>
            <label className="text-xs text-slate-400">Filter by date</label>
            <input type="date" value={dateFilter} onChange={(e)=>setDateFilter(e.target.value)} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2" />
          </div>
          <div>
            <label className="text-xs text-slate-400">Filter by name</label>
            <input value={nameFilter} onChange={(e)=>setNameFilter(e.target.value)} placeholder="e.g., Dash" className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2" />
          </div>
          <div className="flex items-end">
            <button onClick={()=>{ setDateFilter(''); setNameFilter(''); }} className="w-full rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2">Clear Filters</button>
          </div>
          <div className="flex items-end">
            <button onClick={()=> fileRef.current?.click()} className="w-full rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2 inline-flex items-center gap-2"><Upload size={14}/> Import JSON</button>
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={importJSON} />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-3">
        <Stat label="Attempts" value={String(summary.attempts)} />
        <Stat label="Correct" value={String(summary.correct)} />
        <Stat label="Accuracy" value={summary.acc + '%'} />
        <Stat label="Total time" value={summary.totalMin + ' min'} />
      </div>

      <div className="card-glass p-5">
        <h3 className="font-bold mb-2">Performance by Topic</h3>
        <div className="grid md:grid-cols-3 gap-3 text-sm">
          {Object.entries(summary.byType).map(([k,v])=> (
            <div key={k} className="rounded-lg border border-white/10 bg-white/5 p-3">
              <div className="font-semibold">{k}</div>
              <div>Attempts: {v.attempts}</div>
              <div>Correct: {v.correct}</div>
              <div>Accuracy: {Math.round(100*v.correct/Math.max(1,v.attempts))}%</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card-glass p-5">
        <h3 className="font-bold mb-2">Recent Attempts</h3>
        <div className="max-h-96 overflow-auto text-sm">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 bg-white/10">
              <tr>
                <th className="text-left p-2 border-b border-white/10">Date</th>
                <th className="text-left p-2 border-b border-white/10">Name</th>
                <th className="text-left p-2 border-b border-white/10">Type</th>
                <th className="text-left p-2 border-b border-white/10">Prompt</th>
                <th className="text-left p-2 border-b border-white/10">Your</th>
                <th className="text-left p-2 border-b border-white/10">Correct</th>
                <th className="text-left p-2 border-b border-white/10">OK</th>
                <th className="text-left p-2 border-b border-white/10">Time (s)</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(l => (
                <tr key={l.id} className="hover:bg-white/5">
                  <td className="p-2 border-b border-white/10">{new Date(l.tsEnd).toLocaleString()}</td>
                  <td className="p-2 border-b border-white/10">{l.name}</td>
                  <td className="p-2 border-b border-white/10">{l.type}</td>
                  <td className="p-2 border-b border-white/10 text-slate-300">{l.prompt}</td>
                  <td className="p-2 border-b border-white/10 text-slate-200">{l.userAnswer}</td>
                  <td className="p-2 border-b border-white/10 text-emerald-300">{l.correct}</td>
                  <td className="p-2 border-b border-white/10">{l.ok ? '✅' : '❌'}</td>
                  <td className="p-2 border-b border-white/10">{l.durationSec}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }:{label:string; value:string}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}

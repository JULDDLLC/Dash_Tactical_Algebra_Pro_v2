'use client';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { CONTEXT, Problem, categories, generators } from './algebra';
import ThreeAvatar from './ThreeAvatar';
import { Target, Trophy, Rocket, Crosshair, Activity } from 'lucide-react';

const choice = <T,>(arr:T[]) => arr[Math.floor(Math.random()*arr.length)];

function useLocal<T>(key:string, init:T) {
  const [val, setVal] = useState<T>(()=>{
    if (typeof window === 'undefined') return init;
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : init; } catch { return init; }
  });
  useEffect(()=>{ try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }, [key, val]);
  return [val, setVal] as const;
}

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

export default function MissionInner() {
  const params = useSearchParams();
  const playerName = (params.get('name') || '').trim() || 'Operator';
  const [selected, setSelected] = useLocal<(keyof typeof generators)[]>('modes', ['linear','distribute']);
  const [current, setCurrent] = useState<Problem|null>(null);
  const [input, setInput] = useState('');
  const [msg, setMsg] = useState('');
  const [xp, setXp] = useLocal<number>('xp', 0);
  const [streak, setStreak] = useLocal<number>('streak', 0);
  const [logs, setLogs] = useLocal<LogEntry[]>('logs', []);
  const [filter, setFilter] = useState<'all'|'ok'|'miss'>('all');
  const [bossMode, setBossMode] = useState(false);
  const [bossLeft, setBossLeft] = useState(10);
  const [badges, setBadges] = useLocal<string[]>('badges', []);
  const [startTs, setStartTs] = useState<number>(Date.now());

  useEffect(()=> roll(), []);

  const rank = useMemo(()=> xp>=600?'Commander': xp>=400?'Captain': xp>=250?'Lieutenant': xp>=120?'Specialist': xp>=60?'Operator':'Recruit', [xp]);

  function roll() {
    const m = choice(selected);
    setCurrent(generators[m]());
    setInput('');
    setMsg('');
    setStartTs(Date.now());
  }

  function normalize(s:string) {
    const t = s.replaceAll(' ', '');
    if (t.includes('/')) {
      const [n,d] = t.split('/').map(Number);
      if (!isNaN(n) && !isNaN(d) && d !== 0) {
        function gcd(a:number,b:number):number { return b===0?a:gcd(b,a%b); }
        const g = gcd(Math.abs(n),Math.abs(d));
        return `${n/g}/${d/g}`;
      }
    }
    // normalize solution list like x=2,3
    if (t.includes(',') && t.includes('x=')) {
      const parts = t.replace('x=','').split(',').map(Number).sort((a,b)=>a-b);
      return 'x='+parts.join(',');
    }
    return t;
  }

  function check() {
    if (!current) return;
    const ua = String(input).trim();
    const ok = normalize(ua) === normalize(String(current.answer));
    const end = Date.now();
    const entry: LogEntry = {
      id: Math.random().toString(36).slice(2,9),
      tsStart: startTs,
      tsEnd: end,
      durationSec: Math.max(1, Math.round((end - startTs)/1000)),
      name: playerName,
      type: current.type,
      prompt: current.prompt,
      userAnswer: ua,
      correct: String(current.answer),
      ok,
    };
    setLogs([entry, ...logs].slice(0,400));
    if (ok) {
      const gain = 10 + Math.min(streak*2, 20);
      setXp(xp + gain);
      setStreak(streak + 1);
      setMsg(`✅ Target down. +${gain} XP (streak ${streak+1})`);
      if (bossMode) {
        const left = bossLeft - 1;
        setBossLeft(left);
        if (left <= 0) {
          setBossMode(false);
          award('Boss Breaker');
          setMsg('🏆 Boss cleared! Badge earned: Boss Breaker');
        }
      }
      roll();
    } else {
      setMsg('❌ Miss. Toggle Copilot for steps. Review context panels below.');
      setStreak(0);
    }
  }

  function award(badge:string) {
    if (!badges.includes(badge)) setBadges([...badges, badge]);
  }

  // Daily mission badge on first correct of the day
  useEffect(()=>{
    const key = 'dailyMissionDate';
    const today = new Date().toISOString().slice(0,10);
    const met = localStorage.getItem(key) === today;
    if (!met && logs.some(l => new Date(l.tsEnd).toISOString().slice(0,10) === today && l.ok)) {
      localStorage.setItem(key, today);
      award('Daily Operator');
    }
  }, [logs]);

  const filtered = logs.filter(l => filter==='all' ? true : filter==='ok' ? l.ok : !l.ok);
  const ctx = current ? CONTEXT[current.type] : null;

  // HUD
  return (
    <div className="mx-auto max-w-6xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-slate-300">Player: <span className="text-cyan-300">{playerName}</span> • Rank: <span className="text-emerald-300">{rank}</span></div>
          <div className="text-xs text-slate-400">XP {xp} • Streak {streak}</div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={()=>setBossMode(true)} className="text-xs px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10"><Rocket size={14}/> Boss Fight</button>
          <button onClick={()=>setBossMode(false)} className="text-xs px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10">End Boss</button>
        </div>
      </div>

      <div className="grid md:grid-cols-[1fr,0.9fr] gap-6">
        <div className="card-glass p-4">
          <ThreeAvatar />
          <div className="text-xs text-slate-400 mt-2">3D avatar is a friendly training bot. Targets are abstract drones—no gore.</div>
        </div>
        <div className="card-glass p-5">
          <h3 className="font-bold text-lg mb-2 flex items-center gap-2"><Crosshair size={18}/> Mission Console</h3>
          {current && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/10 p-4 bg-white/5">
                <p className="text-sm uppercase text-emerald-300/80">Objective</p>
                <p className="text-lg font-semibold mt-1">{current.prompt}</p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  value={input}
                  onChange={(e)=>setInput(e.target.value)}
                  onKeyDown={(e)=> e.key==='Enter' && check()}
                  placeholder="Type your answer (e.g., x=3, 5/2, 24)"
                  className="flex-1 rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
                <button onClick={check} className="rounded-xl px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-semibold shadow">
                  Check
                </button>
                <button onClick={()=>setInput('')} className="rounded-xl px-4 py-3 border border-white/10 bg-white/5 hover:bg-white/10">Clear</button>
                <button onClick={()=>roll()} className="rounded-xl px-4 py-3 border border-white/10 bg-white/5 hover:bg-white/10">Reroll</button>
              </div>
              {msg && <div className={`rounded-xl border p-3 ${msg.startsWith('✅')?'border-emerald-600 bg-emerald-950/40 text-emerald-200':'border-rose-600 bg-rose-950/40 text-rose-200'}`}>{msg}</div>}
              <details className="rounded-xl border border-white/10 overflow-hidden">
                <summary className="cursor-pointer select-none font-semibold p-4">🤖 AI Copilot — Step-by-step Hints</summary>
                <ol className="list-decimal pl-6 p-4 space-y-1 text-slate-200">
                  {current.steps.map((s,i)=>(<li key={i}>{s}</li>))}
                </ol>
              </details>
              {ctx && (
                <div className="rounded-xl border border-white/10 p-4 bg-white/5 grid md:grid-cols-2 gap-4">
                  <Ctx label="Who uses this?" val={ctx.who}/>
                  <Ctx label="What is this?" val={ctx.what}/>
                  <Ctx label="Where it shows up" val={ctx.where}/>
                  <Ctx label="Why it matters" val={ctx.why}/>
                  <div className="md:col-span-2">
                    <div className="text-slate-200 font-semibold">Real‑life uses</div>
                    <ul className="list-disc pl-5 text-slate-300 text-sm">
                      {ctx.real.map((r,i)=>(<li key={i}>{r}</li>))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="card-glass p-5">
          <h3 className="font-bold text-lg mb-2">Select Missions</h3>
          <div className="grid grid-cols-2 gap-2">
            {categories.map(k => (
              <label key={k} className={`text-xs cursor-pointer rounded-lg px-2 py-2 border ${selected.includes(k)?'border-emerald-500 bg-emerald-950/30 text-emerald-200':'border-white/10 bg-white/5'}`}
                onClick={()=>{
                  const exists = selected.includes(k);
                  const next = exists ? selected.filter(x=>x!==k) : [...selected, k];
                  setSelected(next.length ? next : [k]);
                }}>
                <input type="checkbox" readOnly checked={selected.includes(k)} className="mr-2" /> {labelFor(k)}
              </label>
            ))}
          </div>
        </div>
        <div className="card-glass p-5">
          <h3 className="font-bold text-lg mb-2 flex items-center gap-2"><Target size={18}/> Mission Log</h3>
          <div className="text-xs flex gap-2 mb-2">
            <button onClick={()=>setFilter('all')} className={`px-2 py-1 rounded border ${filter==='all'?'border-emerald-500 text-emerald-300':'border-white/10'}`}>All</button>
            <button onClick={()=>setFilter('ok')} className={`px-2 py-1 rounded border ${filter==='ok'?'border-emerald-500 text-emerald-300':'border-white/10'}`}>Correct</button>
            <button onClick={()=>setFilter('miss')} className={`px-2 py-1 rounded border ${filter==='miss'?'border-emerald-500 text-emerald-300':'border-white/10'}`}>Wrong</button>
          </div>
          <div className="max-h-64 overflow-auto pr-2 text-sm">
            {filtered.length===0 ? <div className="text-slate-400">No attempts yet.</div> :
              <ul className="space-y-2">
                {filtered.map(l=>(
                  <li key={l.id} className="border-b border-white/10 pb-2">
                    <div className="flex justify-between">
                      <span className={`font-medium ${l.ok?'text-emerald-300':'text-rose-300'}`}>{l.ok?'✅ Correct':'❌ Incorrect'}</span>
                      <span className="text-slate-400">{new Date(l.tsEnd).toLocaleString()} • {l.durationSec}s</span>
                    </div>
                    <div className="text-slate-200">{l.prompt}</div>
                    <div className="text-slate-400">Your: <span className="text-slate-200">{l.userAnswer||'—'}</span> • Correct: <span className="text-emerald-300">{l.correct}</span></div>
                  </li>
                ))}
              </ul>
            }
          </div>
        </div>
        <div className="card-glass p-5">
          <h3 className="font-bold text-lg mb-2"><Trophy size={18}/> Badges</h3>
          <BadgeList badges={badges} />
          <div className="text-xs text-slate-400 mt-2">Clear boss fights, daily missions, and streaks to earn badges.</div>
        </div>
      </div>

      {bossMode && (
        <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} className="card-glass p-5 border-emerald-500/30">
          <h3 className="font-bold text-lg mb-2">Boss Fight</h3>
          <p className="text-sm text-slate-300">Clear {bossLeft} more targets to win!</p>
        </motion.div>
      )}
    </div>
  );
}

function labelFor(k: keyof typeof generators) {
  switch(k){
    case 'linear': return 'Solve ax+b=c';
    case 'distribute': return 'Distribute & Combine';
    case 'slope': return 'Slope from 2 points';
    case 'inequality': return 'Inequalities';
    case 'quadratic': return 'Quadratics (roots)';
    case 'function': return 'Function Notation';
  }
}

function Ctx({label, val}:{label:string; val:string}) {
  return (
    <div>
      <div className="text-slate-200 font-semibold">{label}</div>
      <p className="text-slate-300 text-sm">{val}</p>
    </div>
  );
}

function BadgeList({ badges }:{badges:string[]}) {
  const all = ['Daily Operator','Boss Breaker','Streak x5','Streak x10'];
  return (
    <div className="grid grid-cols-2 gap-2">
      {all.map(b=>(
        <div key={b} className={`rounded-lg border px-3 py-2 text-sm ${badges.includes(b)?'border-emerald-500 text-emerald-300 bg-emerald-900/20':'border-white/10 text-slate-400 bg-white/5'}`}>{b}</div>
      ))}
    </div>
  );
}

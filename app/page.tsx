'use client';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Moon, Sun, Sword, Gauge } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const r = useRouter();
  const [name, setName] = useState('');
  const [dark, setDark] = useState(true);

  useEffect(()=>{
    document.documentElement.classList.toggle('dark', dark);
  },[dark]);

  return (
    <main className="min-h-screen relative overflow-hidden parallax">
      <div className="pointer-events-none absolute inset-0 grid-noise opacity-30" />
      <div className="absolute inset-x-0 top-0 h-[40vh] bg-gradient-to-b from-emerald-500/10 to-transparent" />
      <div className="absolute inset-y-0 left-0 w-[40vw] bg-gradient-to-r from-cyan-500/10 to-transparent" />

      <div className="relative mx-auto max-w-3xl px-6 pt-24 pb-20">
        <div className="flex justify-between items-center">
          <button
            onClick={()=>setDark(!dark)}
            className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10">
              {dark ? <Sun size={16}/> : <Moon size={16}/>}
          </button>
          <Link href="/dashboard" className="text-xs px-3 py-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 inline-flex items-center gap-2">
            <Gauge size={14}/> Teacher Dashboard
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="card-glass p-8 mt-6">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Tactical Algebra Ops — Pro</h1>
          <p className="text-slate-300 mt-2">
            Gamified Algebra with XP, logs (timestamped), badges, 3D avatar, and AI-style hints. Enter a name to begin.
          </p>
          <div className="mt-6 grid gap-3 md:grid-cols-[1fr,auto]">
            <input
              value={name}
              onChange={(e)=>setName(e.target.value)}
              placeholder="Enter player name (required)"
              className="rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            <button
              onClick={()=> name.trim() && r.push(`/mission?name=${encodeURIComponent(name.trim())}`)}
              className="rounded-xl px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-semibold shadow">
              <span className="inline-flex items-center gap-2"><Sword size={18}/> Start Mission</span>
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-3">
            Your name personalizes ranks, logs, and badges.
          </p>
        </motion.div>
      </div>
    </main>
  );
}

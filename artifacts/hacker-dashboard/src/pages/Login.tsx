import { useState, useEffect } from 'react';
import { GlitchText } from '@/components/HackerUI';
import { useAuth } from '@/lib/auth';
import { MatrixRain } from '@/components/MatrixRain';
import { Terminal } from 'lucide-react';

export default function Login() {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'scanning' | 'denied' | 'granted'>('idle');
  const [logs, setLogs] = useState<string[]>([
    "INITIALIZING SECURE CONNECTION...",
    "ESTABLISHING HANDSHAKE...",
    "CONNECTION SECURED. WAITING FOR CREDENTIALS."
  ]);
  const { login } = useAuth();

  const addLog = (msg: string) => {
    setLogs(prev => [...prev, `[${new Date().toISOString().split('T')[1].substring(0,8)}] ${msg}`]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || status !== 'idle') return;

    setStatus('scanning');
    addLog(`ATTEMPTING AUTH WITH HASH: ${'*'.repeat(input.length)}`);
    
    setTimeout(() => {
      addLog("DECRYPTING PAYLOAD...");
      
      setTimeout(() => {
        const success = login(input);
        if (success) {
          setStatus('granted');
          addLog("ACCESS GRANTED. WELCOME ROOT.");
        } else {
          setStatus('denied');
          addLog("ACCESS DENIED. INTRUSION ATTEMPT LOGGED.");
          setTimeout(() => {
            setStatus('idle');
            setInput('');
          }, 2000);
        }
      }, 800);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#020603] text-primary flex items-center justify-center relative overflow-hidden font-mono selection:bg-primary selection:text-black">
      <MatrixRain />
      <div className="scanlines"></div>
      
      <div className={`relative z-10 w-full max-w-lg p-8 hacker-panel bg-black/80 backdrop-blur-xl border ${status === 'denied' ? 'border-danger shadow-[0_0_30px_rgba(255,0,64,0.4)]' : 'border-primary/50 shadow-[0_0_30px_rgba(0,255,65,0.2)]'} transition-colors duration-300`}>
        
        <div className="text-center mb-8">
          <Terminal className={`w-12 h-12 mx-auto mb-4 ${status === 'denied' ? 'text-danger' : 'text-primary'}`} />
          <GlitchText text="NEXUS_CORE // LOGIN" className={`text-3xl ${status === 'denied' ? 'text-danger hacker-glow-danger' : 'text-primary hacker-glow'}`} />
          <p className="mt-2 text-sm text-primary/60">AUTHORIZED PERSONNEL ONLY</p>
        </div>

        <div className="bg-[#050b07] border border-primary/20 p-4 h-48 overflow-y-auto mb-6 text-xs font-mono flex flex-col gap-1">
          {logs.map((log, i) => (
            <div key={i} className={`${log.includes('DENIED') ? 'text-danger' : log.includes('GRANTED') ? 'text-accent' : 'text-primary/70'}`}>
              {log}
            </div>
          ))}
          {status === 'scanning' && <div className="text-warning animate-pulse">&gt; SCANNING_MATRIX...</div>}
        </div>

        <form onSubmit={handleSubmit} className="relative">
          <div className="flex items-center">
            <span className={`pr-3 font-bold ${status === 'denied' ? 'text-danger' : 'text-primary'}`}>root@nexus:~#</span>
            <input
              type="password"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={status !== 'idle'}
              autoFocus
              className={`flex-1 bg-transparent border-none outline-none font-mono text-lg ${status === 'denied' ? 'text-danger' : 'text-primary'}`}
              placeholder={status === 'idle' ? "ENTER ACCESS CODE..." : ""}
              autoComplete="off"
              spellCheck="false"
            />
            {status === 'idle' && <span className="w-2 h-5 bg-primary animate-blink inline-block ml-1"></span>}
          </div>
          <div className="mt-2 h-1 w-full bg-primary/10 overflow-hidden">
             {status === 'scanning' && (
               <div className="h-full bg-warning animate-[scanline_1s_ease-in-out_infinite]" style={{width: '20%'}}></div>
             )}
          </div>
        </form>
        
        {status === 'denied' && (
          <div className="absolute inset-0 bg-danger/10 pointer-events-none animate-pulse"></div>
        )}
      </div>
    </div>
  );
}

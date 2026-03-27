import { useState, useEffect, useRef } from 'react';
import { HackerCard, GlitchText, HackerInput } from '@/components/HackerUI';
import { Activity, Cpu, HardDrive, Network, ShieldAlert, Terminal } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';

export default function Dashboard() {
  const [logs, setLogs] = useState<string[]>([]);
  const [chartData, setChartData] = useState(Array.from({ length: 20 }, (_, i) => ({ val: Math.random() * 100 })));
  const [termInput, setTermInput] = useState('');
  const logEndRef = useRef<HTMLDivElement>(null);

  // Fake logs generator
  useEffect(() => {
    const fakeLogMessages = [
      "Bypassing mainframe security protocols...",
      "Analyzing network packet #8942...",
      "Decrypting shadow node cluster...",
      "Firewall alert: Port scan detected on 443",
      "Injecting payload into virtual mem sector 7",
      "Routing through proxy chain (hops: 4)",
      "Garbage collection executed. Freed 420MB",
      "SYN flood initialized on target IP",
      "Compiling exploit binary...",
      "Connection to remote database successful."
    ];

    const addRandomLog = () => {
      const time = new Date().toISOString().split('T')[1].substring(0,12);
      const msg = fakeLogMessages[Math.floor(Math.random() * fakeLogMessages.length)];
      const isWarn = Math.random() > 0.8;
      setLogs(prev => [...prev.slice(-49), `<span class="text-primary/50">[${time}]</span> ${isWarn ? `<span class="text-warning">WARN: ${msg}</span>` : msg}`]);
    };

    const interval = setInterval(addRandomLog, 1200);
    return () => clearInterval(interval);
  }, []);

  // Auto scroll logs
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Fake chart data updater
  useEffect(() => {
    const interval = setInterval(() => {
      setChartData(prev => {
        const newData = [...prev.slice(1), { val: Math.random() * 100 }];
        return newData;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(!termInput.trim()) return;
    const time = new Date().toISOString().split('T')[1].substring(0,12);
    setLogs(prev => [...prev, `<span class="text-accent">[${time}]</span> <span class="text-white">&gt; ${termInput}</span>`, `<span class="text-primary/50">[${time}]</span> Command executed. Response null.`]);
    setTermInput('');
  };

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <GlitchText text="// SYS_TERMINAL_OVERVIEW" className="text-3xl text-primary mb-2" />
        <p className="text-primary/60">Monitoring all active nodes and network traffic.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <HackerCard className="flex flex-row items-center gap-4">
          <div className="p-3 bg-primary/10 border border-primary/30">
            <Activity className="w-6 h-6 text-accent" />
          </div>
          <div>
            <div className="text-xs text-primary/50">PACKETS_CAPTURED</div>
            <div className="text-2xl font-bold text-primary hacker-glow">84,392</div>
          </div>
        </HackerCard>
        
        <HackerCard className="flex flex-row items-center gap-4">
          <div className="p-3 bg-danger/10 border border-danger/30">
            <ShieldAlert className="w-6 h-6 text-danger" />
          </div>
          <div>
            <div className="text-xs text-primary/50">THREAT_LEVEL</div>
            <div className="text-2xl font-bold text-danger hacker-glow-danger">ELEVATED</div>
          </div>
        </HackerCard>

        <HackerCard className="flex flex-row items-center gap-4">
          <div className="p-3 bg-warning/10 border border-warning/30">
            <Cpu className="w-6 h-6 text-warning" />
          </div>
          <div>
            <div className="text-xs text-primary/50">CPU_LOAD</div>
            <div className="text-2xl font-bold text-warning">87.4%</div>
          </div>
        </HackerCard>

        <HackerCard className="flex flex-row items-center gap-4">
          <div className="p-3 bg-primary/10 border border-primary/30">
            <Network className="w-6 h-6 text-primary" />
          </div>
          <div>
            <div className="text-xs text-primary/50">ACTIVE_NODES</div>
            <div className="text-2xl font-bold text-primary">14 / 256</div>
          </div>
        </HackerCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Terminal Window */}
        <HackerCard title="LIVE_LOG_STREAM" className="lg:col-span-2 h-[500px] flex flex-col">
          <div className="flex-1 bg-black/50 border border-primary/20 p-4 overflow-y-auto font-mono text-sm leading-relaxed mb-4">
            {logs.length === 0 && <div className="text-primary/30">Awaiting data stream...</div>}
            {logs.map((log, i) => (
              <div key={i} dangerouslySetInnerHTML={{ __html: log }} className="mb-1 break-all" />
            ))}
            <div ref={logEndRef} />
          </div>
          <form onSubmit={handleTerminalSubmit} className="flex gap-2 items-center border-t border-primary/20 pt-4">
            <span className="text-accent font-bold">root@nexus:~#</span>
            <input 
              type="text" 
              value={termInput}
              onChange={(e) => setTermInput(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none text-primary"
              placeholder="_"
              autoFocus
            />
          </form>
        </HackerCard>

        {/* Side Panels */}
        <div className="space-y-6">
          <HackerCard title="NETWORK_TRAFFIC" className="h-[240px]">
            <div className="h-full w-full opacity-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <YAxis domain={[0, 100]} hide />
                  <Line 
                    type="step" 
                    dataKey="val" 
                    stroke="var(--color-primary)" 
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </HackerCard>

          <HackerCard title="SYS_INFO" className="h-[236px]">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-primary/20 pb-1">
                <span className="text-primary/60">OS</span>
                <span className="text-accent">NEXUS_CORE_4.2</span>
              </div>
              <div className="flex justify-between border-b border-primary/20 pb-1">
                <span className="text-primary/60">UPTIME</span>
                <span>42d 13h 4m</span>
              </div>
              <div className="flex justify-between border-b border-primary/20 pb-1">
                <span className="text-primary/60">MEM_USAGE</span>
                <span className="text-warning">14.2 GB / 32 GB</span>
              </div>
              <div className="flex justify-between border-b border-primary/20 pb-1">
                <span className="text-primary/60">ROOT_DIR</span>
                <span>/var/opt/nexus</span>
              </div>
              <div className="flex justify-between pb-1">
                <span className="text-primary/60">ENCRYPTION</span>
                <span className="text-primary hacker-glow">AES-256-GCM</span>
              </div>
            </div>
          </HackerCard>
        </div>
      </div>
    </div>
  );
}

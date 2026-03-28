import { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { MatrixRain } from './MatrixRain';
import { GlitchText } from './HackerUI';
import { useAuth } from '@/lib/auth';
import { Terminal, BookOpen, Database, Wrench, Cpu, LogOut, FileCode2, Zap, Lock, Globe, HardDrive } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const { logout } = useAuth();

  const navItems = [
    { path: '/', label: 'SYS_TERMINAL', icon: Terminal },
    { path: '/notes', label: 'SEC_NOTES', icon: BookOpen },
    { path: '/library', label: 'LIB_CORE', icon: Database },
    { path: '/tools', label: 'TOOL_BOX', icon: Wrench },
    { path: '/commands', label: 'CMD_REF', icon: FileCode2 },
    { path: '/payload-lab', label: 'PAYLOAD_LAB', icon: Zap },
    { path: '/crypto-tools', label: 'CRYPTO_TOOLS', icon: Lock },
    { path: '/net-tools', label: 'NET_TOOLS', icon: Globe },
    { path: '/file-vault', label: 'FILE_VAULT', icon: HardDrive },
    { path: '/ai-engine', label: 'AI_NEXUS', icon: Cpu },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background text-primary selection:bg-primary/30 selection:text-white">
      {/* CRT Scanlines Overlay */}
      <div className="scanlines"></div>
      <div className="scanlines crt-flicker mix-blend-overlay opacity-30"></div>
      
      <MatrixRain />

      {/* Sidebar */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-primary/30 hacker-panel rounded-none z-10 flex flex-col">
        <div className="p-6 border-b border-primary/30 text-center">
          <GlitchText text="NEXUS_CORE" className="text-2xl text-accent hacker-glow-accent block" />
          <div className="text-xs text-primary/60 mt-2">v4.2.0.89_STABLE</div>
          <div className="mt-4 flex justify-center gap-1">
             <div className="w-2 h-2 bg-primary animate-pulse-fast"></div>
             <div className="w-2 h-2 bg-primary animate-pulse-fast" style={{animationDelay: '200ms'}}></div>
             <div className="w-2 h-2 bg-primary animate-pulse-fast" style={{animationDelay: '400ms'}}></div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.path;
            const Icon = item.icon;
            
            return (
              <Link key={item.path} href={item.path} className={`
                flex items-center gap-3 p-3 transition-all relative group
                ${isActive ? 'bg-primary/20 text-primary border-l-2 border-primary' : 'text-primary/60 hover:text-primary hover:bg-primary/5 border-l-2 border-transparent'}
              `}>
                <Icon className={`w-4 h-4 ${isActive ? 'hacker-glow' : ''}`} />
                <span className="tracking-wider text-sm">{item.label}</span>
                {isActive && <span className="absolute right-3 animate-blink">_</span>}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent -translate-x-full group-hover:animate-[scanline_1s_ease-in-out]" />
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-primary/30">
          <button 
            onClick={logout}
            className="flex items-center gap-3 w-full p-3 text-danger/70 hover:text-danger hover:bg-danger/10 transition-colors border-l-2 border-transparent hover:border-danger group"
          >
            <LogOut className="w-4 h-4" />
            <span className="tracking-wider text-sm">TERMINATE_SESSION</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative z-10 p-4 md:p-6 lg:p-8 h-screen overflow-y-auto">
        {/* Top Status Bar */}
        <div className="flex justify-between items-center mb-6 pb-2 border-b border-primary/20 text-xs text-primary/50">
          <div className="flex gap-4">
            <span>USER: ROOT</span>
            <span className="hidden sm:inline">HOST: 127.0.0.1</span>
          </div>
          <div className="flex gap-4 items-center">
            <span className="animate-pulse text-accent">ENC_KEY: VALID</span>
            <span>[{new Date().toISOString().split('T')[1].substring(0,8)}]</span>
          </div>
        </div>

        <div className="h-full pb-20">
          {children}
        </div>
      </main>
    </div>
  );
}

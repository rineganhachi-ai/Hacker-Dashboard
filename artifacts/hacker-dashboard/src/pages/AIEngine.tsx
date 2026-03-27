import { GlitchText, HackerCard, HackerBadge } from '@/components/HackerUI';
import { BrainCircuit, Cpu, Zap, Network } from 'lucide-react';

export default function AIEngine() {
  const aiTools = [
    {
      category: "LLM_APIs",
      icon: <BrainCircuit className="w-5 h-5 text-accent" />,
      items: [
        { name: "OpenAI API", tier: "COMMERCIAL", desc: "GPT-4o, o1-preview. Highest general reasoning capability.", env: "OPENAI_API_KEY" },
        { name: "Anthropic", tier: "COMMERCIAL", desc: "Claude 3.5 Sonnet. Best for coding and large context windows.", env: "ANTHROPIC_API_KEY" },
        { name: "Groq", tier: "FREEMIUM", desc: "LPU inference engine. Extremely fast generation (800+ t/s).", env: "GROQ_API_KEY" },
        { name: "Together AI", tier: "COMMERCIAL", desc: "Access to open-source models (Llama 3.1, Qwen) via API.", env: "TOGETHER_API_KEY" }
      ]
    },
    {
      category: "CODE_INTELLIGENCE",
      icon: <Cpu className="w-5 h-5 text-warning" />,
      items: [
        { name: "Cursor", tier: "APPLICATION", desc: "AI-first code editor fork of VS Code. Best-in-class context awareness.", env: "N/A" },
        { name: "GitHub Copilot", tier: "EXTENSION", desc: "Industry standard autocomplete and chat.", env: "GITHUB_TOKEN" },
        { name: "Codeium", tier: "FREEMIUM", desc: "Fast autocomplete with generous free tier.", env: "N/A" },
        { name: "Continue.dev", tier: "OPEN_SOURCE", desc: "Open-source extension to connect any model to VSCode/JetBrains.", env: "LOCAL_CONFIG" }
      ]
    },
    {
      category: "LOCAL_INFERENCE",
      icon: <Network className="w-5 h-5 text-danger" />,
      items: [
        { name: "Ollama", tier: "OPEN_SOURCE", desc: "Run LLMs locally. Extremely easy setup and API.", env: "http://localhost:11434" },
        { name: "LM Studio", tier: "FREE", desc: "Desktop GUI to discover, download and run local GGUF models.", env: "http://localhost:1234" },
        { name: "vLLM", tier: "OPEN_SOURCE", desc: "High-throughput and memory-efficient LLM serving engine.", env: "CUSTOM_PORT" }
      ]
    }
  ];

  return (
    <div className="space-y-8 pb-10">
      <header className="mb-8">
        <GlitchText text="// AI_NEXUS_INTEGRATION" className="text-3xl text-primary mb-2" />
        <p className="text-primary/60">Neural pathways and synthetic intelligence endpoints.</p>
      </header>

      <div className="grid grid-cols-1 gap-8">
        {aiTools.map((section, idx) => (
          <section key={idx} className="space-y-4 border border-primary/20 bg-[#010402] p-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary to-transparent opacity-50"></div>
            
            <div className="flex items-center gap-3 border-b border-primary/20 pb-3 mb-4">
              {section.icon}
              <h2 className="text-xl font-bold tracking-widest text-white hacker-glow">:: {section.category}</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {section.items.map((item, i) => (
                <div key={i} className="bg-black/80 border border-primary/30 p-4 hover:border-accent transition-colors group">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg text-primary group-hover:text-accent transition-colors">{item.name}</h3>
                    <HackerBadge variant={item.tier === 'OPEN_SOURCE' ? 'default' : item.tier === 'COMMERCIAL' ? 'warning' : 'purple'}>
                      {item.tier}
                    </HackerBadge>
                  </div>
                  <p className="text-sm text-primary/60 mb-4 h-16">{item.desc}</p>
                  <div className="text-xs bg-primary/10 p-2 border border-primary/20 flex items-center justify-between">
                    <span className="text-primary/40">ENV_VAR:</span>
                    <span className="text-warning font-bold">{item.env}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      
      {/* Fake Neural Network Viz */}
      <HackerCard title="SYNTHETIC_CORTEX_STATUS">
        <div className="h-32 flex items-center justify-center border border-dashed border-primary/20 relative overflow-hidden bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-black to-black">
           <Zap className="w-12 h-12 text-accent absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20 animate-pulse" />
           <div className="text-center z-10 relative">
             <div className="text-primary hacker-glow font-bold text-lg">NEURAL_LINK_STABLE</div>
             <div className="text-xs text-primary/50 mt-1">LATENCY: 12ms | DROPOUT: 0.00%</div>
           </div>
        </div>
      </HackerCard>
    </div>
  );
}

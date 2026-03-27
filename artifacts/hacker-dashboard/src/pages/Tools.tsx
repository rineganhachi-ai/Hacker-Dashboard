import { GlitchText, HackerCard, HackerBadge } from '@/components/HackerUI';
import { TerminalSquare, Shield, Globe, Lock, Code, Server } from 'lucide-react';

export default function Tools() {
  const toolCategories = [
    {
      name: "RECONNAISSANCE",
      icon: <Globe className="w-5 h-5 text-accent" />,
      tools: [
        { name: "Nmap", desc: "Network exploration tool and security / port scanner", cmd: "nmap -sC -sV -p- <target>" },
        { name: "Masscan", desc: "TCP port scanner, spews SYN packets asynchronously", cmd: "masscan -p1-65535,U:1-65535 <target> --rate=1000" },
        { name: "Amass", desc: "In-depth Attack Surface Mapping and Asset Discovery", cmd: "amass enum -d example.com" },
        { name: "FFuF", desc: "Fast web fuzzer written in Go", cmd: "ffuf -w wordlist.txt -u https://target/FUZZ" }
      ]
    },
    {
      name: "EXPLOITATION",
      icon: <Shield className="w-5 h-5 text-danger" />,
      tools: [
        { name: "Metasploit", desc: "Penetration testing framework", cmd: "msfconsole -q" },
        { name: "MSFVenom", desc: "Payload Generator and Encoder", cmd: "msfvenom -p windows/meterpreter/reverse_tcp LHOST=<IP> LPORT=<PORT> -f exe" },
        { name: "SearchSploit", desc: "Command line search utility for Exploit-DB", cmd: "searchsploit wordpress core" },
        { name: "SQLMap", desc: "Automatic SQL injection and database takeover tool", cmd: "sqlmap -u \"http://target.com/page?id=1\" --dbs" }
      ]
    },
    {
      name: "CRYPTOGRAPHY",
      icon: <Lock className="w-5 h-5 text-warning" />,
      tools: [
        { name: "Hashcat", desc: "World's fastest and most advanced password recovery utility", cmd: "hashcat -m 1000 hashes.txt rockyou.txt" },
        { name: "John The Ripper", desc: "Advanced password cracker", cmd: "john --wordlist=rockyou.txt hashes.txt" },
        { name: "GPG", desc: "GNU Privacy Guard", cmd: "gpg --encrypt --recipient user@example.com file.txt" }
      ]
    },
    {
      name: "NETWORKING",
      icon: <Server className="w-5 h-5 text-primary" />,
      tools: [
        { name: "Wireshark", desc: "Network protocol analyzer", cmd: "wireshark (GUI) / tshark -i eth0" },
        { name: "Netcat", desc: "Utility for reading from and writing to network connections", cmd: "nc -lvnp 4444" },
        { name: "Socat", desc: "Multipurpose relay (SOcket CAT)", cmd: "socat TCP4-LISTEN:80,fork TCP4:192.168.1.10:80" },
        { name: "Proxychains", desc: "Forces TCP connections through proxy server", cmd: "proxychains nmap target" }
      ]
    }
  ];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Could add toast here, but relying on visual feedback or standard UI 
    // for this extreme aesthetic might be cleaner to just let it happen silently
  };

  return (
    <div className="space-y-8 pb-10">
      <header className="mb-8">
        <GlitchText text="// TOOL_BOX_ARSENAL" className="text-3xl text-primary mb-2" />
        <p className="text-primary/60">Pre-configured tactical tools and common execution strings.</p>
      </header>

      {toolCategories.map((category, idx) => (
        <section key={idx} className="space-y-4">
          <div className="flex items-center gap-3 border-b border-primary/30 pb-2">
            {category.icon}
            <h2 className="text-xl font-bold tracking-widest text-white hacker-glow">:: {category.name}</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {category.tools.map((tool, tIdx) => (
              <HackerCard key={tIdx} className="group">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-accent">{tool.name}</h3>
                  <HackerBadge variant="default">READY</HackerBadge>
                </div>
                <p className="text-sm text-primary/70 mb-4">{tool.desc}</p>
                
                <div className="relative">
                  <div className="bg-[#020603] p-3 text-sm font-mono text-primary/90 border border-primary/20 break-all select-all">
                    <span className="text-primary/40 select-none mr-2">$</span>
                    {tool.cmd}
                  </div>
                  <button 
                    onClick={() => copyToClipboard(tool.cmd)}
                    className="absolute top-2 right-2 p-1 bg-primary/10 text-primary/50 hover:text-white hover:bg-primary/30 border border-primary/30 transition-all opacity-0 group-hover:opacity-100"
                    title="COPY_PAYLOAD"
                  >
                    <TerminalSquare className="w-4 h-4" />
                  </button>
                </div>
              </HackerCard>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

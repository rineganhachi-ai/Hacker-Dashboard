import { useState } from 'react';
import { GlitchText } from '@/components/HackerUI';
import { Copy, Check } from 'lucide-react';

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      className="p-1 text-primary/30 hover:text-primary transition-colors">
      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

// Subnet Calculator
function ipToInt(ip: string): number {
  return ip.split('.').reduce((acc, oct) => (acc << 8) + parseInt(oct), 0) >>> 0;
}
function intToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

function SubnetCalc() {
  const [cidr, setCidr] = useState('192.168.1.0/24');
  const result = (() => {
    try {
      const [ip, prefixStr] = cidr.trim().split('/');
      const prefix = parseInt(prefixStr);
      if (!ip || isNaN(prefix) || prefix < 0 || prefix > 32) return null;
      const mask = prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0;
      const ipInt = ipToInt(ip);
      const network = (ipInt & mask) >>> 0;
      const broadcast = (network | (~mask >>> 0)) >>> 0;
      const first = prefix >= 31 ? network : network + 1;
      const last = prefix >= 31 ? broadcast : broadcast - 1;
      const hosts = prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.pow(2, 32 - prefix) - 2;
      return {
        ip, prefix,
        mask: intToIp(mask),
        wildcard: intToIp(~mask >>> 0),
        network: intToIp(network),
        broadcast: intToIp(broadcast),
        first: intToIp(first),
        last: intToIp(last),
        hosts: hosts.toLocaleString(),
        cidr: `${intToIp(network)}/${prefix}`,
        ipClass: prefix <= 8 ? 'A' : prefix <= 16 ? 'B' : prefix <= 24 ? 'C' : 'Subnet',
        ipBinary: ip.split('.').map(o => parseInt(o).toString(2).padStart(8, '0')).join('.'),
        maskBinary: intToIp(mask).split('.').map(o => parseInt(o).toString(2).padStart(8, '0')).join('.'),
      };
    } catch { return null; }
  })();

  const rows = result ? [
    { label: 'IP Address', value: result.ip, color: '#00ff41' },
    { label: 'Subnet Mask', value: result.mask },
    { label: 'Wildcard Mask', value: result.wildcard },
    { label: 'Network Address', value: result.network, color: '#00ffff' },
    { label: 'Broadcast Address', value: result.broadcast, color: '#ffd700' },
    { label: 'First Host', value: result.first, color: '#00ff9d' },
    { label: 'Last Host', value: result.last, color: '#00ff9d' },
    { label: 'Usable Hosts', value: result.hosts, color: '#a78bfa' },
    { label: 'CIDR Notation', value: result.cidr },
    { label: 'IP Class', value: 'Class ' + result.ipClass },
    { label: 'IP Binary', value: result.ipBinary },
    { label: 'Mask Binary', value: result.maskBinary },
  ] : [];

  return (
    <div className="border border-primary/20 p-4 space-y-3">
      <div className="text-xs font-bold text-cyan-400 tracking-widest">■ SUBNET_CALCULATOR</div>
      <div className="flex gap-2">
        <input
          value={cidr}
          onChange={e => setCidr(e.target.value)}
          placeholder="192.168.1.0/24"
          className="flex-1 bg-black/40 border border-primary/20 text-primary text-xs p-2 font-mono outline-none focus:border-primary/60"
        />
      </div>
      {result === null && cidr && <div className="text-xs text-red-400/70">ERROR: Format tidak valid. Contoh: 10.0.0.0/8</div>}
      {result && (
        <div className="divide-y divide-primary/5">
          {rows.map(({ label, value, color }) => (
            <div key={label} className="flex items-center justify-between py-1.5 gap-2">
              <span className="text-[11px] text-primary/40 w-36 flex-shrink-0">{label}</span>
              <div className="flex items-center gap-1 flex-1 justify-end">
                <code className="text-[11px] font-mono break-all" style={{ color: color || 'rgba(0,255,65,0.8)' }}>{value}</code>
                <CopyBtn text={value} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// IP Converter
function IpConverter() {
  const [ip, setIp] = useState('');
  const results = (() => {
    if (!ip.trim()) return null;
    try {
      // Check if decimal
      const asNum = parseInt(ip);
      if (!isNaN(asNum) && !ip.includes('.') && !ip.startsWith('0x')) {
        const dotted = intToIp(asNum >>> 0);
        return { decimal: asNum.toString(), dotted, hex: '0x' + (asNum >>> 0).toString(16).toUpperCase(), octal: '0' + (asNum >>> 0).toString(8) };
      }
      // Check if hex
      if (ip.startsWith('0x')) {
        const num = parseInt(ip, 16);
        return { decimal: num.toString(), dotted: intToIp(num >>> 0), hex: ip.toUpperCase(), octal: '0' + num.toString(8) };
      }
      // Dotted decimal
      if (ip.includes('.')) {
        const num = ipToInt(ip);
        return { decimal: num.toString(), dotted: ip, hex: '0x' + num.toString(16).toUpperCase().padStart(8, '0'), octal: '0' + num.toString(8) };
      }
      return null;
    } catch { return null; }
  })();

  return (
    <div className="border border-primary/20 p-4 space-y-3">
      <div className="text-xs font-bold text-green-400 tracking-widest">■ IP_CONVERTER (dotted ↔ decimal ↔ hex ↔ octal)</div>
      <input
        value={ip}
        onChange={e => setIp(e.target.value)}
        placeholder="192.168.1.1 atau 3232235777 atau 0xC0A80101"
        className="w-full bg-black/40 border border-primary/20 text-primary text-xs p-2 font-mono outline-none focus:border-primary/60"
      />
      {results && (
        <div className="divide-y divide-primary/5">
          {[
            { label: 'Dotted Decimal', value: results.dotted, color: '#00ff41' },
            { label: 'Decimal (Int)', value: results.decimal, color: '#00ffff' },
            { label: 'Hexadecimal', value: results.hex, color: '#ffd700' },
            { label: 'Octal', value: results.octal, color: '#a78bfa' },
          ].map(({ label, value, color }) => (
            <div key={label} className="flex items-center justify-between py-1.5">
              <span className="text-[11px] text-primary/40 w-32">{label}</span>
              <div className="flex items-center gap-1">
                <code className="text-[11px] font-mono" style={{ color }}>{value}</code>
                <CopyBtn text={value} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Common Ports Reference
const PORTS = [
  { port: 20, service: 'FTP-DATA', proto: 'TCP', desc: 'FTP data transfer' },
  { port: 21, service: 'FTP', proto: 'TCP', desc: 'FTP control — file transfer' },
  { port: 22, service: 'SSH', proto: 'TCP', desc: 'Secure Shell — remote access terenkripsi' },
  { port: 23, service: 'TELNET', proto: 'TCP', desc: 'Remote access TIDAK terenkripsi (legacy)' },
  { port: 25, service: 'SMTP', proto: 'TCP', desc: 'Simple Mail Transfer Protocol — kirim email' },
  { port: 53, service: 'DNS', proto: 'TCP/UDP', desc: 'Domain Name System — resolve hostname' },
  { port: 67, service: 'DHCP', proto: 'UDP', desc: 'Dynamic Host Config Protocol (server)' },
  { port: 68, service: 'DHCP', proto: 'UDP', desc: 'Dynamic Host Config Protocol (client)' },
  { port: 69, service: 'TFTP', proto: 'UDP', desc: 'Trivial File Transfer Protocol' },
  { port: 80, service: 'HTTP', proto: 'TCP', desc: 'HyperText Transfer Protocol — web tidak terenkripsi' },
  { port: 88, service: 'KERBEROS', proto: 'TCP/UDP', desc: 'Kerberos authentication — Active Directory' },
  { port: 110, service: 'POP3', proto: 'TCP', desc: 'Post Office Protocol v3 — ambil email' },
  { port: 111, service: 'RPC', proto: 'TCP/UDP', desc: 'Remote Procedure Call — sering dieksploitasi' },
  { port: 135, service: 'MSRPC', proto: 'TCP', desc: 'Microsoft RPC — Windows services' },
  { port: 137, service: 'NetBIOS-NS', proto: 'UDP', desc: 'NetBIOS Name Service' },
  { port: 138, service: 'NetBIOS-DGM', proto: 'UDP', desc: 'NetBIOS Datagram Service' },
  { port: 139, service: 'NetBIOS-SSN', proto: 'TCP', desc: 'NetBIOS Session Service — Windows file sharing' },
  { port: 143, service: 'IMAP', proto: 'TCP', desc: 'Internet Message Access Protocol — email' },
  { port: 161, service: 'SNMP', proto: 'UDP', desc: 'Simple Network Management Protocol' },
  { port: 162, service: 'SNMPTRAP', proto: 'UDP', desc: 'SNMP Trap notifications' },
  { port: 389, service: 'LDAP', proto: 'TCP/UDP', desc: 'Lightweight Directory Access Protocol' },
  { port: 443, service: 'HTTPS', proto: 'TCP', desc: 'HTTP Secure — web terenkripsi (TLS/SSL)' },
  { port: 445, service: 'SMB', proto: 'TCP', desc: 'Server Message Block — Windows file sharing — sering dieksploitasi (EternalBlue)' },
  { port: 465, service: 'SMTPS', proto: 'TCP', desc: 'SMTP over SSL' },
  { port: 500, service: 'IKE', proto: 'UDP', desc: 'Internet Key Exchange — VPN' },
  { port: 514, service: 'SYSLOG', proto: 'UDP', desc: 'System Logging Protocol' },
  { port: 587, service: 'SMTP-AUTH', proto: 'TCP', desc: 'SMTP submission port (terenkripsi)' },
  { port: 631, service: 'IPP', proto: 'TCP', desc: 'Internet Printing Protocol — CUPS' },
  { port: 636, service: 'LDAPS', proto: 'TCP', desc: 'LDAP over SSL' },
  { port: 993, service: 'IMAPS', proto: 'TCP', desc: 'IMAP over SSL' },
  { port: 995, service: 'POP3S', proto: 'TCP', desc: 'POP3 over SSL' },
  { port: 1080, service: 'SOCKS', proto: 'TCP', desc: 'SOCKS proxy server' },
  { port: 1433, service: 'MSSQL', proto: 'TCP', desc: 'Microsoft SQL Server' },
  { port: 1521, service: 'ORACLE', proto: 'TCP', desc: 'Oracle Database TNS listener' },
  { port: 2049, service: 'NFS', proto: 'TCP/UDP', desc: 'Network File System — sering misconfigured' },
  { port: 2181, service: 'ZOOKEEPER', proto: 'TCP', desc: 'Apache ZooKeeper' },
  { port: 3000, service: 'DEV-SERVER', proto: 'TCP', desc: 'Common dev server port (Node.js/Rails)' },
  { port: 3306, service: 'MYSQL', proto: 'TCP', desc: 'MySQL/MariaDB database' },
  { port: 3389, service: 'RDP', proto: 'TCP', desc: 'Remote Desktop Protocol — Windows remote access' },
  { port: 4444, service: 'METASPLOIT', proto: 'TCP', desc: 'Default Metasploit listener / reverse shell' },
  { port: 5000, service: 'DEV-SERVER', proto: 'TCP', desc: 'Flask/Python dev server default' },
  { port: 5432, service: 'POSTGRESQL', proto: 'TCP', desc: 'PostgreSQL database' },
  { port: 5900, service: 'VNC', proto: 'TCP', desc: 'Virtual Network Computing — remote desktop' },
  { port: 5985, service: 'WINRM-HTTP', proto: 'TCP', desc: 'Windows Remote Management (HTTP)' },
  { port: 5986, service: 'WINRM-HTTPS', proto: 'TCP', desc: 'Windows Remote Management (HTTPS)' },
  { port: 6379, service: 'REDIS', proto: 'TCP', desc: 'Redis — sering tanpa auth, bisa RCE' },
  { port: 6443, service: 'KUBERNETES', proto: 'TCP', desc: 'Kubernetes API Server' },
  { port: 8080, service: 'HTTP-ALT', proto: 'TCP', desc: 'HTTP alternative port — proxy/dev server' },
  { port: 8443, service: 'HTTPS-ALT', proto: 'TCP', desc: 'HTTPS alternative port' },
  { port: 8888, service: 'JUPYTER', proto: 'TCP', desc: 'Jupyter Notebook default port' },
  { port: 9000, service: 'PHP-FPM', proto: 'TCP', desc: 'PHP FastCGI Process Manager' },
  { port: 9090, service: 'PROMETHEUS', proto: 'TCP', desc: 'Prometheus metrics server' },
  { port: 9200, service: 'ELASTICSEARCH', proto: 'TCP', desc: 'Elasticsearch — sering exposed tanpa auth!' },
  { port: 9300, service: 'ELASTICSEARCH', proto: 'TCP', desc: 'Elasticsearch node communication' },
  { port: 11211, service: 'MEMCACHED', proto: 'TCP/UDP', desc: 'Memcached — sering accessible public' },
  { port: 27017, service: 'MONGODB', proto: 'TCP', desc: 'MongoDB — sering tanpa auth' },
  { port: 27018, service: 'MONGODB', proto: 'TCP', desc: 'MongoDB shard server' },
  { port: 50000, service: 'SAP', proto: 'TCP', desc: 'SAP ABAP dispatcher' },
];

function PortRef() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'danger'>('all');
  const dangerPorts = [21, 22, 23, 53, 80, 139, 443, 445, 1433, 3306, 3389, 4444, 5432, 6379, 9200, 27017, 11211];
  
  const filtered = PORTS.filter(p => {
    if (filter === 'danger' && !dangerPorts.includes(p.port)) return false;
    if (!search) return true;
    return String(p.port).includes(search) || p.service.toLowerCase().includes(search.toLowerCase()) || p.desc.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="border border-primary/20 p-4 space-y-3">
      <div className="text-xs font-bold text-orange-400 tracking-widest">■ PORT_REFERENCE ({PORTS.length} PORTS)</div>
      <div className="flex gap-2 flex-wrap">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="cari port/service..."
          className="flex-1 bg-black/40 border border-primary/20 text-primary text-xs p-2 font-mono outline-none focus:border-primary/60 min-w-32"
        />
        <div className="flex gap-1">
          {(['all', 'danger'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`text-[10px] px-2 py-1 border tracking-wider transition-colors ${filter === f ? 'border-orange-400 text-orange-400 bg-orange-400/10' : 'border-primary/20 text-primary/40'}`}
            >
              {f === 'danger' ? '⚠ HIGH RISK' : 'ALL'}
            </button>
          ))}
        </div>
      </div>
      <div className="max-h-96 overflow-y-auto">
        <table className="w-full text-[11px] font-mono">
          <thead className="sticky top-0 bg-black">
            <tr className="text-primary/40 text-[10px] tracking-widest">
              <th className="text-left py-1 pr-3 w-14">PORT</th>
              <th className="text-left py-1 pr-3 w-24">SERVICE</th>
              <th className="text-left py-1 pr-3 w-16">PROTO</th>
              <th className="text-left py-1">DESCRIPTION</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-primary/5">
            {filtered.map(p => {
              const isDanger = dangerPorts.includes(p.port);
              return (
                <tr key={p.port} className="hover:bg-primary/5 transition-colors group">
                  <td className="py-1 pr-3">
                    <div className="flex items-center gap-1">
                      <span className={isDanger ? 'text-red-400' : 'text-primary/70'}>{p.port}</span>
                      {isDanger && <span className="text-red-400/60 text-[9px]">⚠</span>}
                    </div>
                  </td>
                  <td className="py-1 pr-3 text-cyan-400/80">{p.service}</td>
                  <td className="py-1 pr-3 text-primary/40">{p.proto}</td>
                  <td className="py-1 text-primary/50">{p.desc}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="text-center py-8 text-primary/30 text-xs">// NO PORT FOUND</div>}
      </div>
    </div>
  );
}

// Nmap Cheatsheet
const NMAP_CMDS = [
  { label: 'Quick scan top 1000', cmd: 'nmap -T4 -F TARGET', desc: 'Cepat scan 100 port paling umum' },
  { label: 'Full port scan', cmd: 'nmap -p- -T4 TARGET', desc: 'Scan semua 65535 port' },
  { label: 'Service + version', cmd: 'nmap -sV -sC -p- TARGET', desc: 'Detect service, versi, dan default scripts' },
  { label: 'OS detection', cmd: 'nmap -O TARGET', desc: 'Deteksi sistem operasi target' },
  { label: 'Aggressive scan', cmd: 'nmap -A -T4 TARGET', desc: 'OS, version, scripts, traceroute (butuh root)' },
  { label: 'UDP scan', cmd: 'nmap -sU --top-ports 100 TARGET', desc: 'Scan 100 UDP port teratas (lambat)' },
  { label: 'Stealth SYN scan', cmd: 'nmap -sS TARGET', desc: 'SYN scan — tidak complete TCP handshake' },
  { label: 'Ping sweep', cmd: 'nmap -sn 192.168.1.0/24', desc: 'Cari host aktif di subnet (tanpa port scan)' },
  { label: 'Skip ping', cmd: 'nmap -Pn TARGET', desc: 'Anggap host aktif walaupun tidak reply ping' },
  { label: 'Save output', cmd: 'nmap -oA output TARGET', desc: 'Simpan hasil ke 3 format (txt, xml, grepable)' },
  { label: 'Scan subnet', cmd: 'nmap -sV 192.168.1.0/24', desc: 'Scan semua host dalam subnet' },
  { label: 'Script scan', cmd: 'nmap --script=vuln TARGET', desc: 'Jalankan vulnerability detection scripts' },
  { label: 'SMB scripts', cmd: 'nmap --script=smb-vuln* -p 445 TARGET', desc: 'Cek kerentanan SMB (EternalBlue, dll)' },
  { label: 'HTTP scripts', cmd: 'nmap --script=http-* -p 80,443,8080 TARGET', desc: 'Jalankan semua HTTP scripts' },
  { label: 'Firewall evasion', cmd: 'nmap -f --mtu 24 -D RND:10 TARGET', desc: 'Fragment packets + decoy untuk bypass firewall' },
];

function NmapCheatsheet() {
  return (
    <div className="border border-primary/20 p-4 space-y-2">
      <div className="text-xs font-bold text-green-400 tracking-widest mb-3">■ NMAP_CHEATSHEET</div>
      <div className="divide-y divide-primary/5">
        {NMAP_CMDS.map((c, i) => (
          <div key={i} className="py-2 hover:bg-primary/5 transition-colors px-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-accent/60 tracking-wider flex-shrink-0">{c.label}</span>
              <div className="ml-auto flex items-center gap-1">
                <code className="text-[11px] text-primary/80 font-mono">{c.cmd}</code>
                <CopyBtn text={c.cmd} />
              </div>
            </div>
            <p className="text-[10px] text-primary/35 mt-0.5">{c.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// HTTP Status codes reference
const HTTP_CODES = [
  { code: 200, label: 'OK', color: '#00ff41', desc: 'Request berhasil' },
  { code: 201, label: 'Created', color: '#00ff41', desc: 'Resource berhasil dibuat' },
  { code: 204, label: 'No Content', color: '#00ff9d', desc: 'Berhasil tapi tidak ada response body' },
  { code: 301, label: 'Moved Permanently', color: '#ffd700', desc: 'Redirect permanen ke URL baru' },
  { code: 302, label: 'Found', color: '#ffd700', desc: 'Redirect sementara' },
  { code: 304, label: 'Not Modified', color: '#ffd700', desc: 'Cache masih valid' },
  { code: 307, label: 'Temporary Redirect', color: '#ffd700', desc: 'Redirect dengan method yang sama' },
  { code: 400, label: 'Bad Request', color: '#ff6b35', desc: 'Syntax request tidak valid' },
  { code: 401, label: 'Unauthorized', color: '#ff6b35', desc: 'Butuh autentikasi' },
  { code: 403, label: 'Forbidden', color: '#ff4500', desc: 'Server menolak akses (auth != authz)' },
  { code: 404, label: 'Not Found', color: '#ff6b35', desc: 'Resource tidak ditemukan' },
  { code: 405, label: 'Method Not Allowed', color: '#ff6b35', desc: 'HTTP method tidak diizinkan' },
  { code: 408, label: 'Request Timeout', color: '#ff6b35', desc: 'Request timeout' },
  { code: 429, label: 'Too Many Requests', color: '#ff9500', desc: 'Rate limiting aktif — slow down' },
  { code: 500, label: 'Internal Server Error', color: '#ff0040', desc: 'Error di server — cek detail untuk info leak' },
  { code: 501, label: 'Not Implemented', color: '#ff0040', desc: 'Method tidak diimplementasi' },
  { code: 502, label: 'Bad Gateway', color: '#ff0040', desc: 'Proxy/gateway error upstream' },
  { code: 503, label: 'Service Unavailable', color: '#ff0040', desc: 'Server down/overloaded' },
];

function HttpCodes() {
  return (
    <div className="border border-primary/20 p-4 space-y-2">
      <div className="text-xs font-bold text-purple-400 tracking-widest mb-3">■ HTTP_STATUS_CODES</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
        {HTTP_CODES.map(c => (
          <div key={c.code} className="flex items-center gap-2 py-1 px-2 hover:bg-primary/5 transition-colors rounded">
            <span className="text-sm font-bold font-mono w-12 flex-shrink-0" style={{ color: c.color }}>{c.code}</span>
            <div>
              <div className="text-[11px] font-mono" style={{ color: c.color + 'cc' }}>{c.label}</div>
              <div className="text-[10px] text-primary/35">{c.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const TABS = [
  { id: 'subnet', label: 'SUBNET_CALC' },
  { id: 'ip', label: 'IP_CONVERTER' },
  { id: 'ports', label: 'PORT_REF' },
  { id: 'nmap', label: 'NMAP_CHEAT' },
  { id: 'http', label: 'HTTP_CODES' },
];

export default function NetTools() {
  const [tab, setTab] = useState('subnet');

  return (
    <div className="space-y-5 pb-10">
      <header>
        <GlitchText text="// NET_TOOLS :: NETWORK OPERATIONS" className="text-3xl text-primary mb-1" />
        <p className="text-primary/60 text-sm">Subnet calculator, IP converter, port reference, nmap cheatsheet, dan HTTP codes.</p>
      </header>

      <div className="flex flex-wrap gap-1.5">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 text-xs font-mono tracking-wider border transition-all ${tab === t.id ? 'border-primary text-primary bg-primary/10' : 'border-primary/20 text-primary/40 hover:text-primary hover:border-primary/40'}`}
          >
            &gt;_ {t.label}
          </button>
        ))}
      </div>

      {tab === 'subnet' && <SubnetCalc />}
      {tab === 'ip' && <IpConverter />}
      {tab === 'ports' && <PortRef />}
      {tab === 'nmap' && <NmapCheatsheet />}
      {tab === 'http' && <HttpCodes />}
    </div>
  );
}

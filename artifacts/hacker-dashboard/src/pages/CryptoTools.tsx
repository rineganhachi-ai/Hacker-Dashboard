import { useState, useCallback } from 'react';
import { GlitchText } from '@/components/HackerUI';
import { Copy, Check, RefreshCw } from 'lucide-react';

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { if (text) { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } }}
      className="p-1.5 text-primary/40 hover:text-primary border border-primary/20 hover:border-primary/60 transition-colors flex-shrink-0"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

// Hash functions via Web Crypto API
async function hashText(text: string, algo: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest(algo, data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function toHex(str: string): string {
  return Array.from(str).map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): string {
  try {
    const clean = hex.replace(/\s/g, '');
    return clean.match(/.{1,2}/g)?.map(byte => String.fromCharCode(parseInt(byte, 16))).join('') || '';
  } catch { return 'ERROR: Invalid hex'; }
}

function rot13(str: string): string {
  return str.replace(/[a-zA-Z]/g, c => String.fromCharCode((c <= 'Z' ? 90 : 122) >= (c = String(c.charCodeAt(0) + 13)) ? Number(c) : Number(c) - 26));
}

function toBin(str: string): string {
  return Array.from(str).map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
}

function fromBin(bin: string): string {
  try {
    return bin.trim().split(/\s+/).map(b => String.fromCharCode(parseInt(b, 2))).join('');
  } catch { return 'ERROR: Invalid binary'; }
}

function caesarCipher(text: string, shift: number): string {
  return text.replace(/[a-zA-Z]/g, c => {
    const base = c <= 'Z' ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + shift + 26) % 26) + base);
  });
}

// HASH TOOL
function HashTool() {
  const [input, setInput] = useState('');
  const [results, setResults] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const computeHashes = useCallback(async (text: string) => {
    if (!text) { setResults({}); return; }
    setLoading(true);
    const [sha1, sha256, sha384, sha512] = await Promise.all([
      hashText(text, 'SHA-1'),
      hashText(text, 'SHA-256'),
      hashText(text, 'SHA-384'),
      hashText(text, 'SHA-512'),
    ]);
    setResults({ SHA1: sha1, SHA256: sha256, SHA384: sha384, SHA512: sha512 });
    setLoading(false);
  }, []);

  return (
    <div className="border border-primary/20 p-4 space-y-3">
      <div className="flex items-center gap-2 text-xs text-accent font-bold tracking-widest mb-3">
        <span>■</span> HASH_GENERATOR
      </div>
      <textarea
        value={input}
        onChange={e => { setInput(e.target.value); computeHashes(e.target.value); }}
        placeholder="Ketik teks untuk di-hash..."
        className="w-full bg-black/40 border border-primary/20 text-primary text-xs p-2 font-mono outline-none focus:border-primary/60 resize-none h-16 placeholder:text-primary/20"
      />
      {loading && <div className="text-xs text-primary/40">COMPUTING...</div>}
      {Object.entries(results).map(([algo, hash]) => (
        <div key={algo} className="space-y-1">
          <div className="text-[10px] text-accent/60 tracking-widest">{algo}</div>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-[11px] text-primary/80 font-mono break-all bg-black/30 px-2 py-1">{hash}</code>
            <CopyBtn text={hash} />
          </div>
        </div>
      ))}
      <div className="text-[10px] text-primary/30 pt-1 border-t border-primary/10">
        ⚠ MD5 tidak didukung browser secara native — gunakan Python: <code className="text-primary/50">hashlib.md5(b"text").hexdigest()</code>
      </div>
    </div>
  );
}

// ENCODE/DECODE TOOL
type Mode = 'encode' | 'decode';

function EncoderTool({ title, encode, decode, color = '#00ff41' }: { title: string; encode: (s: string) => string; decode: (s: string) => string; color?: string }) {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<Mode>('encode');
  const output = input ? (mode === 'encode' ? (() => { try { return encode(input); } catch { return 'ERROR: encoding failed'; } })() : (() => { try { return decode(input); } catch { return 'ERROR: decoding failed'; } })()) : '';

  return (
    <div className="border border-primary/20 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-xs font-bold tracking-widest" style={{ color }}>■ {title}</div>
        <div className="flex gap-1">
          {(['encode', 'decode'] as Mode[]).map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`text-[10px] px-2 py-0.5 border tracking-widest transition-colors ${mode === m ? 'border-current bg-current/10' : 'border-primary/20 text-primary/40 hover:text-primary'}`}
              style={mode === m ? { color, borderColor: color } : {}}
            >
              {m.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <textarea
        value={input}
        onChange={e => setInput(e.target.value)}
        placeholder={`Input untuk di-${mode}...`}
        className="w-full bg-black/40 border border-primary/20 text-primary text-xs p-2 font-mono outline-none focus:border-primary/60 resize-none h-14 placeholder:text-primary/20"
      />
      {output && (
        <div className="space-y-1">
          <div className="text-[10px] text-primary/40 tracking-widest">OUTPUT</div>
          <div className="flex items-start gap-2">
            <code className="flex-1 text-[11px] text-primary/80 font-mono break-all bg-black/30 px-2 py-1 min-h-8">{output}</code>
            <CopyBtn text={output} />
          </div>
        </div>
      )}
    </div>
  );
}

// CAESAR CIPHER
function CaesarTool() {
  const [input, setInput] = useState('');
  const [shift, setShift] = useState(13);
  const output = input ? caesarCipher(input, shift) : '';

  return (
    <div className="border border-primary/20 p-4 space-y-3">
      <div className="text-xs font-bold tracking-widest text-yellow-400">■ CAESAR_CIPHER</div>
      <div className="flex items-center gap-3">
        <label className="text-xs text-primary/50">SHIFT:</label>
        <input
          type="number" min={1} max={25} value={shift}
          onChange={e => setShift(Number(e.target.value) % 26)}
          className="w-16 bg-black/40 border border-primary/20 text-primary text-xs p-1 font-mono outline-none text-center focus:border-primary/60"
        />
        <div className="flex gap-1">
          {[3, 7, 13, 18, 25].map(s => (
            <button key={s} onClick={() => setShift(s)}
              className={`text-[10px] px-2 py-0.5 border transition-colors ${shift === s ? 'border-yellow-400 text-yellow-400 bg-yellow-400/10' : 'border-primary/20 text-primary/40 hover:text-primary'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <textarea
        value={input}
        onChange={e => setInput(e.target.value)}
        placeholder="Teks untuk di-cipher..."
        className="w-full bg-black/40 border border-primary/20 text-primary text-xs p-2 font-mono outline-none focus:border-primary/60 resize-none h-14 placeholder:text-primary/20"
      />
      {output && (
        <div className="space-y-1">
          <div className="text-[10px] text-primary/40">OUTPUT (shift={shift})</div>
          <div className="flex items-start gap-2">
            <code className="flex-1 text-[11px] text-primary/80 font-mono break-all bg-black/30 px-2 py-1">{output}</code>
            <CopyBtn text={output} />
          </div>
        </div>
      )}
    </div>
  );
}

// BRUTE FORCE ALL CAESAR SHIFTS
function CaesarBrute() {
  const [input, setInput] = useState('');
  return (
    <div className="border border-primary/20 p-4 space-y-3">
      <div className="text-xs font-bold tracking-widest text-orange-400">■ CAESAR_BRUTE :: ALL 25 SHIFTS</div>
      <textarea
        value={input}
        onChange={e => setInput(e.target.value)}
        placeholder="Teks Caesar cipher (brute force semua shift)..."
        className="w-full bg-black/40 border border-primary/20 text-primary text-xs p-2 font-mono outline-none focus:border-primary/60 resize-none h-14 placeholder:text-primary/20"
      />
      {input && (
        <div className="max-h-64 overflow-y-auto space-y-0.5 border border-primary/10 p-2">
          {Array.from({ length: 25 }, (_, i) => i + 1).map(shift => (
            <div key={shift} className="flex items-center gap-2 hover:bg-primary/5 px-1 py-0.5 rounded">
              <span className="text-[10px] text-primary/30 w-8 flex-shrink-0">+{shift}</span>
              <code className="flex-1 text-[11px] text-primary/70 font-mono break-all">{caesarCipher(input, shift)}</code>
              <CopyBtn text={caesarCipher(input, shift)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// RANDOM GENERATORS
function RandomGen() {
  const [length, setLength] = useState(32);
  const [type, setType] = useState<'hex' | 'alphanum' | 'uuid' | 'password'>('hex');
  const [result, setResult] = useState('');

  const generate = () => {
    if (type === 'uuid') {
      const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0;
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
      });
      setResult(uuid);
    } else if (type === 'hex') {
      const arr = new Uint8Array(length / 2);
      crypto.getRandomValues(arr);
      setResult(Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join(''));
    } else if (type === 'alphanum') {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      const arr = new Uint32Array(length);
      crypto.getRandomValues(arr);
      setResult(Array.from(arr).map(n => chars[n % chars.length]).join(''));
    } else {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
      const arr = new Uint32Array(length);
      crypto.getRandomValues(arr);
      setResult(Array.from(arr).map(n => chars[n % chars.length]).join(''));
    }
  };

  return (
    <div className="border border-primary/20 p-4 space-y-3">
      <div className="text-xs font-bold tracking-widest text-cyan-400">■ RANDOM_GENERATOR</div>
      <div className="flex flex-wrap gap-2 items-center">
        <div className="flex gap-1">
          {(['hex', 'alphanum', 'password', 'uuid'] as const).map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`text-[10px] px-2 py-0.5 border tracking-wider transition-colors ${type === t ? 'border-cyan-400 text-cyan-400 bg-cyan-400/10' : 'border-primary/20 text-primary/40 hover:text-primary'}`}
            >
              {t.toUpperCase()}
            </button>
          ))}
        </div>
        {type !== 'uuid' && (
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-primary/40">LEN:</span>
            <input type="number" min={8} max={256} value={length} onChange={e => setLength(Number(e.target.value))}
              className="w-14 bg-black/40 border border-primary/20 text-primary text-xs p-1 font-mono outline-none text-center" />
          </div>
        )}
        <button onClick={generate}
          className="flex items-center gap-1 text-[10px] px-2 py-0.5 border border-cyan-400/50 text-cyan-400 hover:bg-cyan-400/10 transition-colors ml-auto">
          <RefreshCw className="w-3 h-3" /> GENERATE
        </button>
      </div>
      {result && (
        <div className="flex items-start gap-2">
          <code className="flex-1 text-[11px] text-primary/80 font-mono break-all bg-black/30 px-2 py-1">{result}</code>
          <CopyBtn text={result} />
        </div>
      )}
    </div>
  );
}

// JWT DECODER (client side, no verification)
function JwtDecoder() {
  const [token, setToken] = useState('');
  const decoded = (() => {
    if (!token.includes('.')) return null;
    try {
      const parts = token.split('.');
      const decode = (s: string) => {
        const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(atob(b64.padEnd(b64.length + (4 - b64.length % 4) % 4, '=')));
      };
      return { header: decode(parts[0]), payload: decode(parts[1]), signature: parts[2] };
    } catch { return null; }
  })();

  return (
    <div className="border border-primary/20 p-4 space-y-3">
      <div className="text-xs font-bold tracking-widest text-purple-400">■ JWT_DECODER (NO VERIFY)</div>
      <textarea
        value={token}
        onChange={e => setToken(e.target.value)}
        placeholder="Paste JWT token di sini..."
        className="w-full bg-black/40 border border-primary/20 text-primary text-xs p-2 font-mono outline-none focus:border-primary/60 resize-none h-16 placeholder:text-primary/20"
      />
      {token && !decoded && <div className="text-xs text-red-400/70">ERROR: Bukan JWT yang valid</div>}
      {decoded && (
        <div className="space-y-2">
          {['header', 'payload'].map(part => (
            <div key={part}>
              <div className="text-[10px] text-purple-400/60 tracking-widest mb-1">{part.toUpperCase()}</div>
              <div className="flex items-start gap-2">
                <pre className="flex-1 text-[11px] text-primary/80 font-mono bg-black/30 p-2 overflow-x-auto text-wrap">
                  {JSON.stringify(decoded[part as 'header' | 'payload'], null, 2)}
                </pre>
                <CopyBtn text={JSON.stringify(decoded[part as 'header' | 'payload'], null, 2)} />
              </div>
            </div>
          ))}
          <div>
            <div className="text-[10px] text-primary/30 tracking-widest mb-1">SIGNATURE (raw)</div>
            <code className="text-[11px] text-red-400/60 font-mono break-all">{decoded.signature}</code>
          </div>
          <div className="text-[10px] text-yellow-400/60">⚠ Signature TIDAK diverifikasi — tool ini hanya decode payload</div>
        </div>
      )}
    </div>
  );
}

export default function CryptoTools() {
  return (
    <div className="space-y-5 pb-10">
      <header>
        <GlitchText text="// CRYPTO_TOOLS :: ENCODE & DECODE LAB" className="text-3xl text-primary mb-1" />
        <p className="text-primary/60 text-sm">Hash, encode, decode, cipher — semua berjalan langsung di browser. Tidak ada data yang dikirim ke server.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Hash */}
        <div className="lg:col-span-2">
          <HashTool />
        </div>

        {/* Base64 */}
        <EncoderTool
          title="BASE64"
          color="#00ffff"
          encode={s => btoa(unescape(encodeURIComponent(s)))}
          decode={s => decodeURIComponent(escape(atob(s)))}
        />

        {/* URL Encode */}
        <EncoderTool
          title="URL_ENCODE"
          color="#00ff9d"
          encode={s => encodeURIComponent(s)}
          decode={s => decodeURIComponent(s)}
        />

        {/* Full URL Encode */}
        <EncoderTool
          title="FULL_URL_ENCODE (all chars)"
          color="#ffd700"
          encode={s => Array.from(s).map(c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase()).join('')}
          decode={s => decodeURIComponent(s)}
        />

        {/* HTML Encode */}
        <EncoderTool
          title="HTML_ENCODE"
          color="#ff6b35"
          encode={s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;')}
          decode={s => { const t = document.createElement('textarea'); t.innerHTML = s; return t.value; }}
        />

        {/* Hex */}
        <EncoderTool
          title="HEX_ENCODE"
          color="#a78bfa"
          encode={toHex}
          decode={fromHex}
        />

        {/* ROT13 */}
        <EncoderTool
          title="ROT13"
          color="#ff4500"
          encode={rot13}
          decode={rot13}
        />

        {/* Binary */}
        <EncoderTool
          title="BINARY_ENCODE"
          color="#00bfff"
          encode={toBin}
          decode={fromBin}
        />

        {/* JWT Decoder */}
        <div className="lg:col-span-2">
          <JwtDecoder />
        </div>

        {/* Caesar Cipher */}
        <CaesarTool />

        {/* Caesar Brute */}
        <CaesarBrute />

        {/* Random Generator */}
        <div className="lg:col-span-2">
          <RandomGen />
        </div>
      </div>
    </div>
  );
}

import { useState, useRef, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GlitchText } from '@/components/HackerUI';
import {
  Upload, Download, Trash2, Eye, FolderOpen, Folder,
  FileCode, FileText, File, Search, Plus, X, Check, Lock, AlertTriangle
} from 'lucide-react';

interface VaultFile {
  id: number;
  name: string;
  folder: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const EXT_MAP: Record<string, { color: string; label: string }> = {
  ts: { color: '#3178c6', label: 'TypeScript' },
  tsx: { color: '#3178c6', label: 'TSX' },
  js: { color: '#f7df1e', label: 'JavaScript' },
  jsx: { color: '#61dafb', label: 'JSX' },
  py: { color: '#3572A5', label: 'Python' },
  php: { color: '#4F5D95', label: 'PHP' },
  rb: { color: '#701516', label: 'Ruby' },
  go: { color: '#00ADD8', label: 'Go' },
  rs: { color: '#dea584', label: 'Rust' },
  java: { color: '#b07219', label: 'Java' },
  c: { color: '#555555', label: 'C' },
  cpp: { color: '#f34b7d', label: 'C++' },
  cs: { color: '#178600', label: 'C#' },
  sh: { color: '#00ff41', label: 'Bash' },
  bash: { color: '#00ff41', label: 'Bash' },
  sql: { color: '#e38c00', label: 'SQL' },
  html: { color: '#e34c26', label: 'HTML' },
  css: { color: '#563d7c', label: 'CSS' },
  json: { color: '#ffd700', label: 'JSON' },
  yaml: { color: '#cb171e', label: 'YAML' },
  yml: { color: '#cb171e', label: 'YAML' },
  toml: { color: '#9c4221', label: 'TOML' },
  env: { color: '#00ff9d', label: 'ENV' },
  md: { color: '#083fa1', label: 'Markdown' },
  txt: { color: '#aaaaaa', label: 'Text' },
  xml: { color: '#0060ac', label: 'XML' },
  lua: { color: '#000080', label: 'Lua' },
  kt: { color: '#A97BFF', label: 'Kotlin' },
  swift: { color: '#F05138', label: 'Swift' },
  zip: { color: '#f59e0b', label: 'ZIP' },
  rar: { color: '#f59e0b', label: 'RAR' },
  '7z': { color: '#f59e0b', label: '7Z' },
  tar: { color: '#f59e0b', label: 'TAR' },
  gz: { color: '#f59e0b', label: 'GZIP' },
  pdf: { color: '#ef4444', label: 'PDF' },
  png: { color: '#10b981', label: 'PNG' },
  jpg: { color: '#10b981', label: 'JPG' },
  jpeg: { color: '#10b981', label: 'JPEG' },
  gif: { color: '#10b981', label: 'GIF' },
  webp: { color: '#10b981', label: 'WEBP' },
};

const BINARY_EXTS = new Set([
  'zip','rar','7z','tar','gz','bz2','xz',
  'png','jpg','jpeg','gif','webp','bmp','ico','svg',
  'pdf','doc','docx','xls','xlsx','ppt','pptx',
  'exe','bin','so','dll','dmg','iso',
  'mp3','mp4','wav','avi','mkv','mov',
  'ttf','otf','woff','woff2',
]);

function getExt(name: string) {
  return name.split('.').pop()?.toLowerCase() || '';
}
function getExtInfo(name: string) {
  return EXT_MAP[getExt(name)] ?? { color: '#888888', label: (getExt(name) || 'FILE').toUpperCase() };
}
function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
function formatDate(d: string) {
  return new Date(d).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}
function isBinaryFile(mimeType: string, name: string): boolean {
  const ext = getExt(name);
  if (BINARY_EXTS.has(ext)) return true;
  if (!mimeType) return false;
  return (
    !mimeType.startsWith('text/') &&
    !mimeType.includes('json') &&
    !mimeType.includes('xml') &&
    !mimeType.includes('javascript') &&
    !mimeType.includes('typescript')
  );
}
function FileIcon({ name, size = 16 }: { name: string; size?: number }) {
  const ext = getExt(name);
  const { color } = getExtInfo(name);
  const isCode = Object.keys(EXT_MAP)
    .filter(e => !['txt','md','zip','rar','7z','tar','gz','pdf','png','jpg','jpeg','gif','webp'].includes(e))
    .includes(ext);
  const Icon = isCode ? FileCode : ext === 'md' || ext === 'txt' ? FileText : File;
  return <Icon style={{ color }} width={size} height={size} />;
}

// ── Read file as base64 ───────────────────────────────────────────────────────
function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // result = "data:application/zip;base64,<data>"
      resolve(result.split(',')[1]);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}

// ── API Calls ─────────────────────────────────────────────────────────────────
async function fetchFiles(folder?: string, search?: string): Promise<VaultFile[]> {
  const params = new URLSearchParams();
  if (folder && folder !== 'all') params.set('folder', folder);
  if (search) params.set('search', search);
  const res = await fetch(`/api/files?${params}`);
  if (!res.ok) throw new Error('Gagal mengambil file');
  return res.json();
}

async function fetchFileContent(id: number): Promise<{ content: string; name: string; mimeType: string; isBase64?: boolean }> {
  const res = await fetch(`/api/files/${id}/content`);
  if (!res.ok) throw new Error('Gagal mengambil konten file');
  return res.json();
}

async function uploadFile(data: {
  name: string;
  folder: string;
  mimeType: string;
  content: string;
  isBase64?: boolean;
}): Promise<VaultFile> {
  const res = await fetch('/api/files', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Gagal upload file');
  }
  return res.json();
}

async function deleteFile(id: number): Promise<void> {
  const res = await fetch(`/api/files/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Gagal menghapus file');
}

async function deleteFolderFiles(folder: string): Promise<void> {
  // Hapus semua file dalam folder satu per satu
  const files = await fetchFiles(folder);
  await Promise.all(files.map(f => deleteFile(f.id)));
}

// ── Preview Modal ─────────────────────────────────────────────────────────────
function PreviewModal({ file, onClose }: { file: VaultFile; onClose: () => void }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['file-content', file.id],
    queryFn: () => fetchFileContent(file.id),
  });

  const handleDownload = () => {
    if (!data) return;
    let blob: Blob;
    if (data.isBase64) {
      const binary = atob(data.content);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      blob = new Blob([bytes], { type: data.mimeType });
    } else {
      blob = new Blob([data.content], { type: data.mimeType });
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isBin = data?.isBase64 || isBinaryFile(file.mimeType, file.name);
  const lines = (!isBin && data?.content) ? data.content.split('\n') : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}>
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col border border-primary/40 bg-black">
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-primary/20 bg-black/60 flex-shrink-0">
          <FileIcon name={file.name} size={16} />
          <span className="text-primary font-mono text-sm">{file.name}</span>
          <span className="text-[10px] px-1.5 py-0.5 border border-current/30 font-mono"
            style={{ color: getExtInfo(file.name).color }}>
            {getExtInfo(file.name).label}
          </span>
          <span className="text-primary/40 text-xs ml-1">{formatSize(file.size)}</span>
          <div className="ml-auto flex gap-2">
            <button onClick={handleDownload} disabled={!data}
              className="flex items-center gap-1 text-xs px-3 py-1 border border-accent/50 text-accent hover:bg-accent/10 transition-colors disabled:opacity-30">
              <Download className="w-3 h-3" /> DOWNLOAD
            </button>
            <button onClick={onClose}
              className="flex items-center gap-1 text-xs px-3 py-1 border border-primary/30 text-primary/60 hover:text-primary hover:border-primary/60 transition-colors">
              <X className="w-3 h-3" /> CLOSE
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto font-mono text-xs">
          {isLoading && <div className="flex items-center justify-center h-40 text-primary/40">LOADING...</div>}
          {error && <div className="flex items-center justify-center h-40 text-red-400/70">ERROR: Gagal memuat konten</div>}
          {data && isBin && (
            <div className="flex flex-col items-center justify-center h-40 gap-3 text-primary/40">
              <FileIcon name={file.name} size={40} />
              <p className="text-sm">File binary — tidak bisa di-preview</p>
              <button onClick={handleDownload}
                className="text-xs px-4 py-2 border border-accent/50 text-accent hover:bg-accent/10 transition-colors">
                <Download className="w-3 h-3 inline mr-1" /> DOWNLOAD FILE
              </button>
            </div>
          )}
          {data && !isBin && (
            <div className="flex">
              <div className="flex-shrink-0 text-right pr-4 pl-4 py-4 text-primary/20 select-none border-r border-primary/10 bg-primary/5 min-w-[4rem]">
                {lines.map((_, i) => <div key={i}>{i + 1}</div>)}
              </div>
              <pre className="flex-1 p-4 text-primary/85 leading-relaxed overflow-x-auto whitespace-pre">
                {data.content}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Upload Zone ────────────────────────────────────────────────────────────────
function UploadZone({ folder, onClose }: { folder: string; onClose: () => void }) {
  const qc = useQueryClient();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ current: number; total: number } | null>(null);
  const [results, setResults] = useState<{ name: string; ok: boolean; msg?: string }[]>([]);
  const [targetFolder, setTargetFolder] = useState(folder === 'all' ? '/' : folder);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback(async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (!files.length) return;
    setUploading(true);
    setResults([]);
    setUploadProgress({ current: 0, total: files.length });
    const newResults: { name: string; ok: boolean; msg?: string }[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setUploadProgress({ current: i + 1, total: files.length });
      try {
        const binary = isBinaryFile(file.type, file.name);
        const content = binary ? await readAsBase64(file) : await file.text();

        // Untuk upload folder, pertahankan struktur path relatif
        const relativePath = (file as any).webkitRelativePath as string | undefined;
        let finalFolder = targetFolder || '/';
        if (relativePath) {
          // Ambil folder path dari relative path (buang nama file di akhir)
          const parts = relativePath.split('/');
          parts.pop(); // hapus nama file
          if (parts.length > 0) {
            finalFolder = (targetFolder || '').replace(/\/$/, '') + '/' + parts.join('/');
          }
        }

        await uploadFile({
          name: file.name,
          folder: finalFolder || '/',
          mimeType: file.type || (binary ? 'application/octet-stream' : 'text/plain'),
          content,
          isBase64: binary,
        });
        newResults.push({ name: relativePath || file.name, ok: true });
      } catch (err: any) {
        newResults.push({ name: file.name, ok: false, msg: err.message });
      }
    }

    setResults(newResults);
    setUploading(false);
    setUploadProgress(null);
    qc.invalidateQueries({ queryKey: ['vault-files'] });
  }, [targetFolder, qc]);

  // Drag & Drop — support folder via DataTransferItemList
  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setDragging(false), []);

  const onDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);

    // Coba baca folder via DataTransferItemList (support nested folder)
    const items = Array.from(e.dataTransfer.items);
    const allFiles: File[] = [];

    const readEntry = (entry: FileSystemEntry): Promise<void> => {
      return new Promise((resolve) => {
        if (entry.isFile) {
          (entry as FileSystemFileEntry).file((f) => {
            // Tambahkan relative path sebagai property
            Object.defineProperty(f, 'webkitRelativePath', {
              value: entry.fullPath.replace(/^\//, ''),
              writable: false,
            });
            allFiles.push(f);
            resolve();
          }, () => resolve());
        } else if (entry.isDirectory) {
          const reader = (entry as FileSystemDirectoryEntry).createReader();
          const readAll = () => {
            reader.readEntries(async (entries) => {
              if (!entries.length) return resolve();
              await Promise.all(entries.map(readEntry));
              readAll();
            }, () => resolve());
          };
          readAll();
        } else {
          resolve();
        }
      });
    };

    const hasEntries = items.some(item => item.webkitGetAsEntry);
    if (hasEntries) {
      const entries = items
        .map(item => item.webkitGetAsEntry())
        .filter(Boolean) as FileSystemEntry[];
      await Promise.all(entries.map(readEntry));
      if (allFiles.length) {
        processFiles(allFiles);
        return;
      }
    }

    // Fallback ke FileList biasa
    if (e.dataTransfer.files.length) {
      processFiles(e.dataTransfer.files);
    }
  }, [processFiles]);

  const successCount = results.filter(r => r.ok).length;
  const failCount = results.filter(r => !r.ok).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}>
      <div className="w-full max-w-lg border border-primary/40 bg-black p-6 space-y-4">
        <div className="flex items-center justify-between">
          <GlitchText text="// UPLOAD FILE" className="text-lg text-primary" />
          <button onClick={onClose} className="text-primary/40 hover:text-primary"><X className="w-4 h-4" /></button>
        </div>

        {/* Folder target */}
        <div className="space-y-1">
          <label className="text-[10px] text-primary/50 tracking-widest">FOLDER TUJUAN</label>
          <input
            value={targetFolder}
            onChange={e => setTargetFolder(e.target.value)}
            placeholder="/nama-folder"
            className="w-full bg-black border border-primary/30 text-primary text-xs p-2 font-mono outline-none focus:border-primary/70"
          />
          <p className="text-[10px] text-primary/30">Contoh: /exploits, /recon — kosongkan untuk root /</p>
        </div>

        {/* Drop zone */}
        <div
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={`border-2 border-dashed p-8 text-center transition-all ${dragging ? 'border-primary bg-primary/10' : 'border-primary/30 hover:border-primary/50 hover:bg-primary/5'}`}
        >
          <Upload className={`w-8 h-8 mx-auto mb-3 transition-colors ${dragging ? 'text-primary' : 'text-primary/40'}`} />
          <p className="text-sm text-primary/60 font-mono">DROP FILE / FOLDER DI SINI</p>
          <p className="text-xs text-primary/30 mt-1">Support ZIP, folder, dan semua jenis file</p>
        </div>

        {/* Tombol pilih */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center justify-center gap-2 text-xs py-2.5 border border-primary/40 text-primary/70 hover:text-primary hover:border-primary/70 transition-colors disabled:opacity-40"
          >
            <Upload className="w-3.5 h-3.5" /> PILIH FILE
          </button>
          <button
            onClick={() => folderInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center justify-center gap-2 text-xs py-2.5 border border-accent/40 text-accent/70 hover:text-accent hover:border-accent/70 transition-colors disabled:opacity-40"
          >
            <Folder className="w-3.5 h-3.5" /> PILIH FOLDER
          </button>
        </div>

        {/* Hidden inputs */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="*/*"
          className="hidden"
          onChange={e => { if (e.target.files) processFiles(e.target.files); e.target.value = ''; }}
        />
        {/* @ts-ignore — webkitdirectory tidak ada di React types tapi didukung semua browser modern */}
        <input
          ref={folderInputRef}
          type="file"
          multiple
          // @ts-ignore
          webkitdirectory=""
          mozdirectory=""
          className="hidden"
          onChange={e => { if (e.target.files) processFiles(e.target.files); e.target.value = ''; }}
        />

        {/* Progress */}
        {uploading && uploadProgress && (
          <div className="space-y-2">
            <div className="flex justify-between text-[10px] text-primary/50">
              <span className="animate-pulse">MENGUPLOAD...</span>
              <span>{uploadProgress.current}/{uploadProgress.total}</span>
            </div>
            <div className="h-1 bg-primary/10 w-full">
              <div
                className="h-1 bg-primary transition-all duration-300"
                style={{ width: `${(uploadProgress.current / uploadProgress.total) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Results */}
        {results.length > 0 && !uploading && (
          <div className="space-y-1">
            <div className="flex gap-3 text-[10px] pb-1 border-b border-primary/10">
              {successCount > 0 && <span className="text-green-400/70">✓ {successCount} berhasil</span>}
              {failCount > 0 && <span className="text-red-400/70">✗ {failCount} gagal</span>}
            </div>
            <div className="max-h-36 overflow-y-auto space-y-0.5">
              {results.map((r, i) => (
                <div key={i} className={`flex items-center gap-2 text-xs py-1 ${r.ok ? 'text-green-400/70' : 'text-red-400/80'}`}>
                  {r.ok
                    ? <Check className="w-3 h-3 flex-shrink-0" />
                    : <X className="w-3 h-3 flex-shrink-0" />}
                  <span className="font-mono truncate flex-1">{r.name}</span>
                  {r.msg && <span className="text-primary/30 text-[10px] truncate">{r.msg}</span>}
                </div>
              ))}
            </div>
            <button onClick={onClose}
              className="w-full mt-1 text-xs py-2 border border-primary/30 text-primary/60 hover:text-primary hover:border-primary/60 transition-colors">
              SELESAI
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── New Text File Modal ────────────────────────────────────────────────────────
function NewFileModal({ folder, onClose }: { folder: string; onClose: () => void }) {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [targetFolder, setTargetFolder] = useState(folder === 'all' ? '/' : folder);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!name.trim()) return void setError('Nama file wajib diisi');
    setSaving(true);
    setError('');
    try {
      await uploadFile({ name: name.trim(), folder: targetFolder || '/', mimeType: 'text/plain', content });
      qc.invalidateQueries({ queryKey: ['vault-files'] });
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}>
      <div className="w-full max-w-3xl border border-primary/40 bg-black flex flex-col" style={{ height: '80vh' }}>
        <div className="flex items-center gap-3 p-4 border-b border-primary/20 flex-shrink-0">
          <GlitchText text="// NEW FILE" className="text-base text-primary" />
          <button onClick={onClose} className="ml-auto text-primary/40 hover:text-primary"><X className="w-4 h-4" /></button>
        </div>
        <div className="grid grid-cols-2 gap-3 p-4 flex-shrink-0">
          <div>
            <label className="text-[10px] text-primary/50 tracking-widest">NAMA FILE</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="exploit.py"
              className="w-full mt-1 bg-black border border-primary/30 text-primary text-xs p-2 font-mono outline-none focus:border-primary/70" />
          </div>
          <div>
            <label className="text-[10px] text-primary/50 tracking-widest">FOLDER</label>
            <input value={targetFolder} onChange={e => setTargetFolder(e.target.value)} placeholder="/"
              className="w-full mt-1 bg-black border border-primary/30 text-primary text-xs p-2 font-mono outline-none focus:border-primary/70" />
          </div>
        </div>
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="// Tulis kode di sini..."
          className="flex-1 bg-black/60 border-t border-primary/10 text-primary text-xs p-4 font-mono outline-none resize-none leading-relaxed placeholder:text-primary/20"
        />
        <div className="p-4 border-t border-primary/20 flex items-center gap-3 flex-shrink-0">
          {error && <span className="text-red-400/80 text-xs flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{error}</span>}
          <div className="ml-auto flex gap-2">
            <button onClick={onClose} className="text-xs px-4 py-2 border border-primary/20 text-primary/50 hover:text-primary">BATAL</button>
            <button onClick={handleSave} disabled={saving}
              className="text-xs px-4 py-2 border border-primary/60 text-primary hover:bg-primary/10 transition-colors disabled:opacity-50">
              {saving ? 'MENYIMPAN...' : 'SIMPAN FILE'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export default function FileVault() {
  const qc = useQueryClient();
  const [activeFolder, setActiveFolder] = useState('all');
  const [search, setSearch] = useState('');
  const [preview, setPreview] = useState<VaultFile | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [deleteFolderConfirm, setDeleteFolderConfirm] = useState<string | null>(null);
  const [deletingFolder, setDeletingFolder] = useState(false);

  const { data: files = [], isLoading } = useQuery({
    queryKey: ['vault-files', activeFolder, search],
    queryFn: () => fetchFiles(activeFolder, search),
  });

  const deleteMut = useMutation({
    mutationFn: deleteFile,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vault-files'] });
      setDeleteConfirm(null);
    },
  });

  const { data: allFiles = [] } = useQuery({
    queryKey: ['vault-files', 'all', ''],
    queryFn: () => fetchFiles(),
  });

  const folders = ['all', ...Array.from(new Set(allFiles.map(f => f.folder))).sort()];
  const totalSize = allFiles.reduce((a, f) => a + f.size, 0);

  const handleDownload = async (file: VaultFile) => {
    const data = await fetchFileContent(file.id);
    let blob: Blob;
    if (data.isBase64) {
      const binary = atob(data.content);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      blob = new Blob([bytes], { type: file.mimeType });
    } else {
      blob = new Blob([data.content], { type: file.mimeType });
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteFolder = async (folder: string) => {
    setDeletingFolder(true);
    try {
      await deleteFolderFiles(folder);
      qc.invalidateQueries({ queryKey: ['vault-files'] });
      setActiveFolder('all');
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingFolder(false);
      setDeleteFolderConfirm(null);
    }
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div>
          <GlitchText text="// FILE_VAULT :: SECRET STORAGE" className="text-3xl text-primary mb-1" />
          <p className="text-primary/60 text-sm flex items-center gap-2">
            <Lock className="w-3.5 h-3.5" />
            Penyimpanan file rahasia terenkripsi — {allFiles.length} file · {formatSize(totalSize)}
          </p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button onClick={() => setShowNew(true)}
            className="flex items-center gap-1.5 text-xs px-3 py-2 border border-accent/50 text-accent hover:bg-accent/10 transition-colors">
            <Plus className="w-3.5 h-3.5" /> NEW FILE
          </button>
          <button onClick={() => setShowUpload(true)}
            className="flex items-center gap-1.5 text-xs px-3 py-2 border border-primary/50 text-primary hover:bg-primary/10 transition-colors">
            <Upload className="w-3.5 h-3.5" /> UPLOAD
          </button>
        </div>
      </header>

      <div className="flex gap-4">
        {/* Sidebar — Folders */}
        <aside className="w-44 flex-shrink-0 space-y-0.5">
          <div className="text-[10px] text-primary/40 tracking-widest px-2 pb-2">FOLDERS</div>
          {folders.map(f => {
            const count = f === 'all' ? allFiles.length : allFiles.filter(file => file.folder === f).length;
            const isActive = activeFolder === f;
            return (
              <div key={f} className={`group flex items-center gap-1 transition-colors ${isActive ? 'bg-primary/10' : 'hover:bg-primary/5'}`}>
                <button
                  onClick={() => setActiveFolder(f)}
                  className={`flex items-center gap-2 flex-1 min-w-0 px-2 py-1.5 text-xs text-left font-mono ${isActive ? 'text-primary' : 'text-primary/50 hover:text-primary'}`}
                >
                  {f === 'all'
                    ? <FolderOpen className="w-3.5 h-3.5 flex-shrink-0" />
                    : <Folder className="w-3.5 h-3.5 flex-shrink-0" />}
                  <span className="truncate">{f === 'all' ? 'Semua File' : f}</span>
                  <span className="ml-auto text-[10px] text-primary/30">{count}</span>
                </button>
                {/* Tombol hapus folder — hanya untuk folder bukan "all" */}
                {f !== 'all' && (
                  <button
                    onClick={() => setDeleteFolderConfirm(f)}
                    title={`Hapus folder ${f}`}
                    className="flex-shrink-0 pr-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-primary/20 hover:text-red-400"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </aside>

        {/* Main — File List */}
        <div className="flex-1 min-w-0 space-y-3">
          {/* Search */}
          <div className="flex items-center gap-2 border border-primary/30 px-3 py-2 focus-within:border-primary/60 transition-colors">
            <Search className="w-3.5 h-3.5 text-primary/40 flex-shrink-0" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="cari file..."
              className="flex-1 bg-transparent text-primary text-xs outline-none font-mono placeholder:text-primary/20"
            />
            {search && <button onClick={() => setSearch('')} className="text-primary/30 hover:text-primary text-xs">✕</button>}
          </div>

          {isLoading && (
            <div className="text-center py-20 text-primary/40 text-sm animate-pulse">LOADING VAULT...</div>
          )}

          {!isLoading && files.length === 0 && (
            <div className="text-center py-20 space-y-3">
              <Lock className="w-10 h-10 mx-auto text-primary/20" />
              <p className="text-primary/30 text-sm">VAULT KOSONG</p>
              <p className="text-primary/20 text-xs">Upload file atau buat file baru</p>
            </div>
          )}

          {files.length > 0 && (
            <div className="border border-primary/20 divide-y divide-primary/10">
              <div className="grid grid-cols-12 gap-2 px-3 py-2 text-[10px] text-primary/30 tracking-widest">
                <div className="col-span-5">NAMA FILE</div>
                <div className="col-span-2">FOLDER</div>
                <div className="col-span-2">TIPE</div>
                <div className="col-span-1 text-right">UKURAN</div>
                <div className="col-span-2 text-right">AKSI</div>
              </div>

              {files.map(file => {
                const extInfo = getExtInfo(file.name);
                const isDeleting = deleteConfirm === file.id;

                return (
                  <div key={file.id} className="grid grid-cols-12 gap-2 px-3 py-2.5 hover:bg-primary/5 transition-colors items-center group">
                    <div className="col-span-5 flex items-center gap-2 min-w-0">
                      <FileIcon name={file.name} size={14} />
                      <span className="text-primary/85 text-xs font-mono truncate">{file.name}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[10px] text-primary/40 font-mono truncate">{file.folder}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[10px] px-1.5 py-0.5 border border-current/20 font-mono"
                        style={{ color: extInfo.color }}>
                        {extInfo.label}
                      </span>
                    </div>
                    <div className="col-span-1 text-right">
                      <span className="text-[10px] text-primary/40">{formatSize(file.size)}</span>
                    </div>
                    <div className="col-span-2 flex items-center justify-end gap-1">
                      {isDeleting ? (
                        <>
                          <button onClick={() => deleteMut.mutate(file.id)}
                            className="text-[10px] px-2 py-1 border border-red-400/50 text-red-400 hover:bg-red-400/10 transition-colors">
                            YA
                          </button>
                          <button onClick={() => setDeleteConfirm(null)}
                            className="text-[10px] px-2 py-1 border border-primary/20 text-primary/50 hover:text-primary transition-colors">
                            BATAL
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => setPreview(file)} title="Preview"
                            className="p-1.5 text-primary/30 hover:text-accent border border-transparent hover:border-accent/30 transition-colors">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDownload(file)} title="Download"
                            className="p-1.5 text-primary/30 hover:text-primary border border-transparent hover:border-primary/30 transition-colors">
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => setDeleteConfirm(file.id)} title="Hapus"
                            className="p-1.5 text-primary/30 hover:text-red-400 border border-transparent hover:border-red-400/30 transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {files.length > 0 && (
            <div className="flex items-center gap-4 text-[10px] text-primary/25 pt-1">
              <span>{files.length} file ditampilkan</span>
              <span>Total: {formatSize(files.reduce((a, f) => a + f.size, 0))}</span>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {preview && <PreviewModal file={preview} onClose={() => setPreview(null)} />}
      {showUpload && <UploadZone folder={activeFolder} onClose={() => setShowUpload(false)} />}
      {showNew && <NewFileModal folder={activeFolder} onClose={() => setShowNew(false)} />}

      {/* Modal konfirmasi hapus folder */}
      {deleteFolderConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}>
          <div className="w-full max-w-sm border border-red-400/40 bg-black p-6 space-y-4">
            <div className="flex items-center gap-2 text-red-400">
              <Trash2 className="w-4 h-4" />
              <span className="font-mono text-sm tracking-wider">HAPUS FOLDER</span>
            </div>
            <div className="space-y-1">
              <p className="text-primary/70 text-xs">Folder yang akan dihapus:</p>
              <p className="text-primary font-mono text-sm border border-primary/20 px-3 py-2 bg-primary/5">
                {deleteFolderConfirm}
              </p>
              <p className="text-primary/40 text-[11px]">
                Semua <span className="text-red-400/70">
                  {allFiles.filter(f => f.folder === deleteFolderConfirm).length} file
                </span> di dalam folder ini akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.
              </p>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setDeleteFolderConfirm(null)}
                disabled={deletingFolder}
                className="flex-1 text-xs py-2 border border-primary/20 text-primary/50 hover:text-primary hover:border-primary/40 transition-colors disabled:opacity-40"
              >
                BATAL
              </button>
              <button
                onClick={() => handleDeleteFolder(deleteFolderConfirm)}
                disabled={deletingFolder}
                className="flex-1 text-xs py-2 border border-red-400/50 text-red-400 hover:bg-red-400/10 transition-colors disabled:opacity-40 flex items-center justify-center gap-1.5"
              >
                {deletingFolder ? (
                  <><span className="animate-pulse">MENGHAPUS...</span></>
                ) : (
                  <><Trash2 className="w-3 h-3" /> HAPUS SEMUA</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

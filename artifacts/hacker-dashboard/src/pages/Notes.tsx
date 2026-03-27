import { useState } from 'react';
import { useGetNotes, useCreateNote, useUpdateNote, useDeleteNote } from '@workspace/api-client-react';
import { HackerCard, HackerButton, HackerInput, HackerTextarea, HackerBadge, GlitchText, Modal } from '@/components/HackerUI';
import { format } from 'date-fns';
import { Search, Plus, Trash2, Edit2, Pin } from 'lucide-react';

type NoteCategory = "exploit" | "snippet" | "note" | "command" | "payload" | "reference";

export default function Notes() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCat, setFilterCat] = useState<string>('');
  
  const { data: notes, isLoading } = useGetNotes({ search: searchTerm || undefined, category: filterCat || undefined });
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<NoteCategory>('note');
  const [tags, setTags] = useState('');

  const getCatColor = (cat: string) => {
    switch(cat) {
      case 'exploit': return 'danger';
      case 'command': return 'warning';
      case 'snippet': return 'accent';
      case 'reference': return 'purple';
      case 'payload': return 'danger';
      default: return 'default';
    }
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setCategory('note');
    setTags('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (note: any) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category as NoteCategory);
    setTags(note.tags);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    const payload = { title, content, category, tags, isPinned: false };

    if (editingId) {
      updateNote.mutate({ id: editingId, data: payload }, {
        onSuccess: () => {
          setIsModalOpen(false);
        }
      });
    } else {
      createNote.mutate({ data: payload }, {
        onSuccess: () => {
          setIsModalOpen(false);
        }
      });
    }
  };

  const handleDelete = (id: number) => {
    if(confirm('WARN: DESTRUCTIVE ACTION. Confirm deletion of record?')) {
      deleteNote.mutate({ id });
    }
  };

  const handlePin = (id: number, currentPinned: boolean) => {
    updateNote.mutate({ id, data: { isPinned: !currentPinned } });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <GlitchText text="// SEC_NOTES_DB" className="text-3xl text-primary mb-2" />
          <p className="text-primary/60">Encrypted personal knowledge base and snippets.</p>
        </div>
        <HackerButton variant="primary" onClick={handleOpenCreate}>
          <Plus className="w-4 h-4" /> ADD_RECORD
        </HackerButton>
      </header>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/50" />
          <HackerInput 
            placeholder="SEARCH_DB..." 
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="bg-[#020804] border border-primary/30 text-primary p-2 text-sm focus:outline-none focus:border-primary w-full md:w-48 font-mono appearance-none"
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
        >
          <option value="">ALL_CATEGORIES</option>
          <option value="note">NOTE</option>
          <option value="snippet">SNIPPET</option>
          <option value="command">COMMAND</option>
          <option value="exploit">EXPLOIT</option>
          <option value="payload">PAYLOAD</option>
          <option value="reference">REFERENCE</option>
        </select>
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-primary animate-pulse">QUERYING_DATABASE...</div>
      ) : notes?.length === 0 ? (
        <div className="text-center py-20 text-primary/50 border border-dashed border-primary/20 bg-primary/5">
          NO_RECORDS_FOUND
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {notes?.map(note => (
            <HackerCard key={note.id} className="group hover:border-primary/60 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors">{note.title}</h3>
                    {note.isPinned && <Pin className="w-3 h-3 text-accent" />}
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <HackerBadge variant={getCatColor(note.category)}>{note.category}</HackerBadge>
                    {note.tags.split(',').map(t => t.trim()).filter(Boolean).map(tag => (
                      <span key={tag} className="text-xs text-primary/50 before:content-['#']">{tag}</span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handlePin(note.id, note.isPinned)} className="p-1.5 text-primary/50 hover:text-accent bg-background border border-primary/20 hover:border-accent">
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleOpenEdit(note)} className="p-1.5 text-primary/50 hover:text-warning bg-background border border-primary/20 hover:border-warning">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(note.id)} className="p-1.5 text-primary/50 hover:text-danger bg-background border border-primary/20 hover:border-danger">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              
              <div className="bg-black/60 p-3 text-sm text-primary/80 whitespace-pre-wrap border-l border-primary/30 mt-2 max-h-48 overflow-y-auto font-mono">
                {note.content}
              </div>
              
              <div className="mt-4 text-right text-xs text-primary/40">
                {format(new Date(note.createdAt), 'yyyy-MM-dd HH:mm:ss')}
              </div>
            </HackerCard>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'UPDATE_RECORD' : 'CREATE_RECORD'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-primary/70 mb-1">TITLE_IDENTIFIER *</label>
            <HackerInput required value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-xs text-primary/70 mb-1">CATEGORY_TAG *</label>
              <select 
                className="w-full bg-[#020804] border border-primary/30 text-primary p-2 text-sm focus:outline-none focus:border-primary font-mono appearance-none"
                value={category}
                onChange={(e) => setCategory(e.target.value as NoteCategory)}
              >
                <option value="note">NOTE</option>
                <option value="snippet">SNIPPET</option>
                <option value="command">COMMAND</option>
                <option value="exploit">EXPLOIT</option>
                <option value="payload">PAYLOAD</option>
                <option value="reference">REFERENCE</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs text-primary/70 mb-1">META_TAGS (comma separated)</label>
              <HackerInput value={tags} onChange={e => setTags(e.target.value)} placeholder="e.g. bash, linux, nmap" />
            </div>
          </div>

          <div>
            <label className="block text-xs text-primary/70 mb-1">RAW_DATA_PAYLOAD *</label>
            <HackerTextarea required rows={8} value={content} onChange={e => setContent(e.target.value)} />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-primary/20">
            <HackerButton type="button" variant="outline" onClick={() => setIsModalOpen(false)}>CANCEL</HackerButton>
            <HackerButton type="submit" variant="primary" isLoading={createNote.isPending || updateNote.isPending}>
              {editingId ? 'COMMIT_UPDATE' : 'COMMIT_INSERT'}
            </HackerButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

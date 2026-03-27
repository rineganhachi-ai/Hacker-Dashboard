import { useState } from 'react';
import { useGetLibraries, useCreateLibrary, useDeleteLibrary } from '@workspace/api-client-react';
import { HackerCard, HackerButton, HackerInput, HackerTextarea, GlitchText, Modal, HackerBadge } from '@/components/HackerUI';
import { Search, Plus, Trash2, ExternalLink, Code2 } from 'lucide-react';
import { format } from 'date-fns';

export default function Library() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { data: libraries, isLoading } = useGetLibraries({ search: searchTerm || undefined });
  const createLibrary = useCreateLibrary();
  const deleteLibrary = useDeleteLibrary();

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [language, setLanguage] = useState('');
  const [useCase, setUseCase] = useState('');
  const [tags, setTags] = useState('');

  const handleOpenCreate = () => {
    setName('');
    setDescription('');
    setUrl('');
    setLanguage('');
    setUseCase('');
    setTags('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description || !language || !useCase) return;

    createLibrary.mutate({
      data: { name, description, url, language, useCase, tags }
    }, {
      onSuccess: () => {
        setIsModalOpen(false);
      }
    });
  };

  const handleDelete = (id: number) => {
    if(confirm('WARN: Confirm deletion of library reference?')) {
      deleteLibrary.mutate({ id });
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <GlitchText text="// LIB_CORE_DEPENDENCIES" className="text-3xl text-primary mb-2" />
          <p className="text-primary/60">Centralized index of external modules and tools.</p>
        </div>
        <HackerButton variant="primary" onClick={handleOpenCreate}>
          <Plus className="w-4 h-4" /> ADD_DEPENDENCY
        </HackerButton>
      </header>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/50" />
        <HackerInput 
          placeholder="SEARCH_DEPENDENCY_TREE..." 
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-primary animate-pulse">INDEXING_LIBRARIES...</div>
      ) : libraries?.length === 0 ? (
        <div className="text-center py-20 text-primary/50 border border-dashed border-primary/20 bg-primary/5">
          NO_DEPENDENCIES_FOUND
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {libraries?.map(lib => (
            <HackerCard key={lib.id} className="group relative">
              <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button onClick={() => handleDelete(lib.id)} className="p-1.5 text-danger hover:bg-danger/20 border border-transparent hover:border-danger">
                    <Trash2 className="w-4 h-4" />
                  </button>
              </div>

              <div className="flex items-center gap-3 mb-4 border-b border-primary/20 pb-2">
                <div className="p-2 bg-primary/10 border border-primary/30">
                  <Code2 className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white hacker-glow">{lib.name}</h3>
                  <div className="text-xs text-primary/60">{lib.language}</div>
                </div>
              </div>

              <p className="text-sm text-primary/80 mb-4 h-10 overflow-hidden line-clamp-2">
                {lib.description}
              </p>

              <div className="space-y-2 mb-4 text-xs">
                <div className="flex gap-2">
                  <span className="text-primary/50 w-20">USE_CASE:</span>
                  <span className="text-warning">{lib.useCase}</span>
                </div>
                {lib.url && (
                   <div className="flex gap-2">
                    <span className="text-primary/50 w-20">REMOTE:</span>
                    <a href={lib.url} target="_blank" rel="noreferrer" className="text-accent hover:underline flex items-center gap-1">
                      SOURCE_LINK <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>

              <div className="flex gap-2 flex-wrap mt-auto pt-4 border-t border-primary/10">
                {lib.tags.split(',').map(t => t.trim()).filter(Boolean).map(tag => (
                  <HackerBadge key={tag}>{tag}</HackerBadge>
                ))}
              </div>
            </HackerCard>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="ADD_DEPENDENCY_REF">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-primary/70 mb-1">MODULE_NAME *</label>
              <HackerInput required value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-primary/70 mb-1">LANGUAGE_ENV *</label>
              <HackerInput required value={language} onChange={e => setLanguage(e.target.value)} placeholder="e.g. Python, TS" />
            </div>
          </div>

          <div>
            <label className="block text-xs text-primary/70 mb-1">DESCRIPTION *</label>
            <HackerInput required value={description} onChange={e => setDescription(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-primary/70 mb-1">USE_CASE *</label>
              <HackerInput required value={useCase} onChange={e => setUseCase(e.target.value)} placeholder="e.g. UI, Networking" />
            </div>
            <div>
              <label className="block text-xs text-primary/70 mb-1">TAGS (comma sep)</label>
              <HackerInput value={tags} onChange={e => setTags(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="block text-xs text-primary/70 mb-1">REMOTE_URL</label>
            <HackerInput value={url} onChange={e => setUrl(e.target.value)} placeholder="https://..." />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-primary/20">
            <HackerButton type="button" variant="outline" onClick={() => setIsModalOpen(false)}>CANCEL</HackerButton>
            <HackerButton type="submit" variant="primary" isLoading={createLibrary.isPending}>COMMIT_REF</HackerButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

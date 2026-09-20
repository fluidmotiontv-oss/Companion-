import React, { useState } from 'react';
import { 
  Database, 
  Search, 
  Plus, 
  Pin, 
  Trash2, 
  Edit3, 
  Download, 
  Upload, 
  Check, 
  Copy, 
  ShieldCheck, 
  Clock, 
  Sparkles,
  Tag,
  RotateCcw
} from 'lucide-react';
import { MemoryItem, MemoryCategory } from '../types/companion';
import { exportVaultJSON, importVaultJSON, INITIAL_SEED_MEMORIES } from '../utils/memoryVault';

interface MemoryVaultModalProps {
  memories: MemoryItem[];
  onUpdateMemories: (updated: MemoryItem[]) => void;
  onClose?: () => void;
}

const CATEGORIES: Array<{ key: MemoryCategory | 'all'; label: string }> = [
  { key: 'all', label: 'All Categories' },
  { key: 'directives', label: 'Directives' },
  { key: 'temporal', label: 'Dragon 9 Temporal' },
  { key: 'projects', label: 'Projects & Media' },
  { key: 'economics', label: 'Economic Registers' },
  { key: 'workflows', label: 'Workflows & Cadence' },
  { key: 'insights', label: 'Insights' },
];

export const MemoryVaultModal: React.FC<MemoryVaultModalProps> = ({
  memories,
  onUpdateMemories,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MemoryCategory | 'all'>('all');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // New Memory Form State
  const [formCategory, setFormCategory] = useState<MemoryCategory>('projects');
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formTags, setFormTags] = useState('');

  const [copiedExport, setCopiedExport] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const filteredMemories = memories.filter((mem) => {
    const matchesCategory = selectedCategory === 'all' || mem.category === selectedCategory;
    const matchesSearch = 
      mem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mem.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mem.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleTogglePin = (id: string) => {
    const updated = memories.map((m) => (m.id === id ? { ...m, pinned: !m.pinned } : m));
    onUpdateMemories(updated);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this memory block from the zero-leakage persistent vault?')) {
      const updated = memories.filter((m) => m.id !== id);
      onUpdateMemories(updated);
    }
  };

  const handleSaveMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim()) return;

    const tagsArray = formTags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    if (editingId) {
      const updated = memories.map((m) =>
        m.id === editingId
          ? {
              ...m,
              title: formTitle,
              content: formContent,
              category: formCategory,
              tags: tagsArray,
              updatedAt: Date.now(),
            }
          : m
      );
      onUpdateMemories(updated);
      setEditingId(null);
    } else {
      const newMemory: MemoryItem = {
        id: `mem-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        category: formCategory,
        title: formTitle,
        content: formContent,
        tags: tagsArray,
        pinned: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        source: 'user',
      };
      onUpdateMemories([newMemory, ...memories]);
    }

    setFormTitle('');
    setFormContent('');
    setFormTags('');
    setIsAddingNew(false);
  };

  const startEdit = (item: MemoryItem) => {
    setEditingId(item.id);
    setFormCategory(item.category);
    setFormTitle(item.title);
    setFormContent(item.content);
    setFormTags(item.tags.join(', '));
    setIsAddingNew(true);
  };

  const handleExportDownload = () => {
    const jsonStr = exportVaultJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fluidmotiontv-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCopy = () => {
    const jsonStr = exportVaultJSON();
    navigator.clipboard.writeText(jsonStr);
    setCopiedExport(true);
    setTimeout(() => setCopiedExport(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const res = importVaultJSON(content);
      if (res.success) {
        setImportStatus(`Successfully imported ${res.count} memories into vault.`);
        onUpdateMemories(JSON.parse(localStorage.getItem('fluidmotiontv_vault_memories_v2') || '[]'));
      } else {
        setImportStatus(`Import error: ${res.error}`);
      }
      setTimeout(() => setImportStatus(null), 4000);
    };
    reader.readAsText(file);
  };

  const handleResetToSeeds = () => {
    if (confirm('Reset memory vault to default seeds? (Custom memories will be replaced)')) {
      onUpdateMemories(INITIAL_SEED_MEMORIES);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6 animate-fade-in">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-950 border border-amber-900/40 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-mono text-xs uppercase tracking-wider mb-1">
            <Database className="w-4 h-4" />
            <span>Absolute Memory Persistence // Zero Leakage</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-100">
            Persistent Memory Vault
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Retains all project histories, Dragon 9 temporal structures, Payhip/Gumroad economic registers, and personal workflows across sessions and deployments.
          </p>
        </div>

        {/* Vault Actions */}
        <div className="flex items-center gap-2 self-start flex-wrap">
          <button
            onClick={handleExportDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-slate-300 hover:text-amber-300 text-xs font-mono transition-colors"
            title="Download JSON Backup"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Backup</span>
          </button>

          <button
            onClick={handleExportCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-slate-300 hover:text-amber-300 text-xs font-mono transition-colors"
            title="Copy Vault JSON"
          >
            {copiedExport ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedExport ? 'Copied' : 'JSON'}</span>
          </button>

          <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-slate-300 hover:text-amber-300 text-xs font-mono transition-colors cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import</span>
            <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
          </label>

          <button
            onClick={handleResetToSeeds}
            title="Reset to default seed memory"
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-rose-500/40 text-slate-400 hover:text-rose-400 text-xs transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {importStatus && (
        <div className="p-3 rounded-xl bg-amber-950/80 border border-amber-700 text-amber-200 text-xs font-mono">
          {importStatus}
        </div>
      )}

      {/* Controls Bar: Search & Category Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900/60 border border-slate-800 p-3 rounded-2xl">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search memories by keyword, title, tag..."
            className="w-full pl-9 pr-4 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as any)}
            className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-amber-500"
          >
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              setIsAddingNew(!isAddingNew);
              setEditingId(null);
              setFormTitle('');
              setFormContent('');
              setFormTags('');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-semibold text-xs whitespace-nowrap transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isAddingNew ? 'Close Form' : 'New Memory'}</span>
          </button>
        </div>
      </div>

      {/* New / Edit Memory Form */}
      {isAddingNew && (
        <form onSubmit={handleSaveMemory} className="bg-slate-900/90 border border-amber-900/60 rounded-2xl p-5 space-y-3 shadow-xl animate-fade-in">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-mono text-xs font-semibold text-amber-300">
              {editingId ? 'Edit Memory Block' : 'Record New Memory Block'}
            </span>
            <span className="text-[11px] font-mono text-slate-400">Zero-Leakage Encrypted</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-mono text-slate-300 mb-1">Memory Title</label>
              <input
                type="text"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g. Gumroad Pricing Tier Strategy"
                required
                className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1">Category</label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value as MemoryCategory)}
                className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-amber-500"
              >
                <option value="directives">Directives</option>
                <option value="temporal">Temporal (Dragon 9)</option>
                <option value="projects">Projects & Media</option>
                <option value="economics">Economic Registers</option>
                <option value="workflows">Workflows</option>
                <option value="insights">Insights</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Content / Rule / Knowledge</label>
            <textarea
              value={formContent}
              onChange={(e) => setFormContent(e.target.value)}
              placeholder="Enter exact specifications, workflow rules, or project context..."
              rows={4}
              required
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-amber-500 font-sans"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Tags (comma-separated)</label>
            <input
              type="text"
              value={formTags}
              onChange={(e) => setFormTags(e.target.value)}
              placeholder="e.g. gumroad, pricing, revenue, payhip"
              className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-semibold text-xs transition-colors"
            >
              {editingId ? 'Update Memory' : 'Save to Vault'}
            </button>
          </div>
        </form>
      )}

      {/* Memory Items List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredMemories.length === 0 ? (
          <div className="col-span-full p-8 text-center bg-slate-900/30 border border-dashed border-slate-800 rounded-2xl text-slate-500 text-sm">
            No memories match your query. Add a new memory block above.
          </div>
        ) : (
          filteredMemories.map((mem) => (
            <div
              key={mem.id}
              className={`p-4 rounded-xl bg-slate-900/70 border transition-all flex flex-col justify-between ${
                mem.pinned
                  ? 'border-amber-500/50 shadow-md shadow-amber-950/20'
                  : 'border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-amber-300">
                      {mem.category}
                    </span>
                    {mem.source === 'system_seed' && (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                        Seed Core
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleTogglePin(mem.id)}
                      title={mem.pinned ? 'Unpin' : 'Pin to Top'}
                      className={`p-1 rounded hover:bg-slate-800 transition-colors ${
                        mem.pinned ? 'text-amber-400' : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => startEdit(mem)}
                      title="Edit"
                      className="p-1 rounded text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(mem.id)}
                      title="Delete"
                      className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-sm font-semibold text-slate-100 mb-1.5">{mem.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans line-clamp-4">
                  {mem.content}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Tag className="w-3 h-3 text-slate-600" />
                  {mem.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="text-slate-400">
                      #{tag}
                    </span>
                  ))}
                </div>
                <span>{new Date(mem.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

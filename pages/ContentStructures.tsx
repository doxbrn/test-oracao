import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { ContentStructure } from '../types';
import { Plus, Trash2, Save, X, Edit2, FileStack, List } from 'lucide-react';

const ContentStructures: React.FC = () => {
  const { contentStructures, addStructure, updateStructure, deleteStructure } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<Partial<ContentStructure>>({
    name: '',
    description: '',
    content: ''
  });

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ name: '', description: '', content: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (structure: ContentStructure) => {
    setEditingId(structure.id);
    setFormData({ ...structure });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.content) return;

    if (editingId) {
      updateStructure(editingId, formData);
    } else {
      addStructure({
        id: `struct_${Date.now()}`,
        name: formData.name!,
        description: formData.description,
        content: formData.content!
      });
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this structure?")) {
      deleteStructure(id);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Content Structures</h2>
          <p className="text-slate-400 mt-1">Define templates and outlines for AI script generation.</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-medium shadow-lg shadow-brand-900/20"
        >
          <Plus size={18} />
          Create Structure
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {contentStructures.map(struct => (
          <div key={struct.id} className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden flex flex-col shadow-lg hover:border-brand-500/30 transition-all">
            <div className="p-6 border-b border-slate-700/50 flex justify-between items-start bg-slate-800/50">
              <div className="flex items-start gap-3">
                 <div className="p-2 bg-brand-500/10 text-brand-500 rounded-lg">
                    <FileStack size={24} />
                 </div>
                 <div>
                    <h3 className="text-xl font-bold text-white">{struct.name}</h3>
                    <p className="text-sm text-slate-400 mt-1">{struct.description || 'No description.'}</p>
                 </div>
              </div>
              <div className="flex gap-2">
                 <button 
                  onClick={() => openEditModal(struct)}
                  className="p-2 rounded bg-slate-700 text-slate-200 hover:text-white hover:bg-slate-600 transition-colors"
                  title="Edit"
                 >
                   <Edit2 size={16} />
                 </button>
                 <button 
                  onClick={() => handleDelete(struct.id)}
                  className="p-2 rounded bg-slate-700 text-slate-400 hover:text-red-300 hover:bg-slate-600 transition-colors"
                  title="Delete"
                 >
                   <Trash2 size={16} />
                 </button>
               </div>
            </div>
            
            <div className="p-6 bg-slate-900/50 flex-1">
               <div className="flex items-center gap-2 mb-3">
                 <List size={14} className="text-slate-500" />
                 <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">Template Preview</span>
               </div>
               <div className="relative h-48 overflow-y-auto pr-2 custom-scrollbar">
                  <p className="text-sm text-slate-300 font-mono whitespace-pre-wrap leading-relaxed">
                    {struct.content}
                  </p>
               </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-2xl shadow-2xl max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-slate-700 flex justify-between items-center flex-shrink-0">
              <h3 className="text-xl font-bold text-white">
                {editingId ? 'Edit Structure' : 'New Content Structure'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-5 overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Structure Name</label>
                <input
                  autoFocus
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-brand-500 focus:outline-none"
                  placeholder="e.g. 5-Step Tutorial"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Description (Optional)</label>
                <input
                  type="text"
                  value={formData.description || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-brand-500 focus:outline-none"
                  placeholder="Short description of when to use this..."
                />
              </div>

              <div className="flex-1">
                <label className="block text-sm font-medium text-slate-400 mb-1">
                   Structure Content / Steps
                   <span className="text-xs font-normal text-slate-500 ml-2">(The AI will strictly follow this)</span>
                </label>
                <textarea
                  required
                  rows={15}
                  value={formData.content}
                  onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-brand-500 focus:outline-none text-sm font-mono leading-relaxed"
                  placeholder={`1. INTRO\n- Hook the audience...\n\n2. MAIN POINT 1\n...`}
                />
              </div>

              <div className="flex justify-end pt-4 gap-3 flex-shrink-0">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="bg-brand-600 hover:bg-brand-700 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2"
                >
                  <Save size={18} />
                  Save Structure
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContentStructures;
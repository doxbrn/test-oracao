import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { ImageStyle } from '../types';
import { Plus, Trash2, Save, Palette, X, Edit2, Image as ImageIcon } from 'lucide-react';

const PRESET_COLORS = [
  'bg-purple-500', 'bg-blue-500', 'bg-green-500', 'bg-red-500', 
  'bg-orange-500', 'bg-amber-500', 'bg-teal-500', 'bg-pink-500', 
  'bg-indigo-500', 'bg-slate-600'
];

const ImageStyles: React.FC = () => {
  const { imageStyles, addImageStyle, updateImageStyle, deleteImageStyle } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<Partial<ImageStyle>>({
    name: '',
    prompt: '',
    previewColor: 'bg-blue-500',
    imageUrl: ''
  });

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ name: '', prompt: '', previewColor: 'bg-blue-500', imageUrl: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (style: ImageStyle) => {
    setEditingId(style.id);
    setFormData({ ...style });
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.prompt) return;

    if (editingId) {
      updateImageStyle(editingId, formData);
    } else {
      addImageStyle({
        id: `style_${Date.now()}`,
        name: formData.name!,
        prompt: formData.prompt!,
        previewColor: formData.previewColor || 'bg-blue-500',
        imageUrl: formData.imageUrl
      });
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this style?")) {
      deleteImageStyle(id);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Image Styles</h2>
          <p className="text-slate-400 mt-1">Manage reusable visual prompts for your channels.</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-medium shadow-lg shadow-brand-900/20"
        >
          <Plus size={18} />
          Create Style
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {imageStyles.map(style => (
          <div key={style.id} className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden hover:border-slate-500 transition-colors group flex flex-col shadow-lg">
            <div className={`h-40 relative overflow-hidden ${style.previewColor} flex items-center justify-center`}>
               {style.imageUrl ? (
                 <img src={style.imageUrl} alt={style.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
               ) : (
                 <Palette className="text-white/30 w-12 h-12" />
               )}
               
               {/* Overlay buttons */}
               <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 p-1 rounded-lg backdrop-blur-sm">
                 <button 
                  onClick={() => openEditModal(style)}
                  className="p-1.5 rounded bg-slate-700/80 text-slate-200 hover:text-white hover:bg-slate-600"
                  title="Edit"
                 >
                   <Edit2 size={14} />
                 </button>
                 <button 
                  onClick={() => handleDelete(style.id)}
                  className="p-1.5 rounded bg-slate-700/80 text-red-300 hover:text-red-200 hover:bg-slate-600"
                  title="Delete"
                 >
                   <Trash2 size={14} />
                 </button>
               </div>
            </div>
            
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="text-xl font-bold text-white mb-3">{style.name}</h3>
              <div className="relative flex-1">
                <p className="text-sm text-slate-400 bg-slate-900/50 p-3 rounded border border-slate-700/50 font-mono leading-relaxed h-full max-h-32 overflow-y-auto text-xs">
                  {style.prompt}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-700 flex justify-between items-center sticky top-0 bg-slate-900 z-10">
              <h3 className="text-xl font-bold text-white">
                {editingId ? 'Edit Style' : 'New Image Style'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Style Name</label>
                <input
                  autoFocus
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-brand-500 focus:outline-none"
                  placeholder="e.g. Cyberpunk Noir"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Example Image URL (Optional)</label>
                <div className="relative">
                  <ImageIcon className="absolute left-3 top-2.5 text-slate-500" size={18} />
                  <input
                    type="url"
                    value={formData.imageUrl || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-white focus:border-brand-500 focus:outline-none"
                    placeholder="https://..."
                  />
                </div>
                {formData.imageUrl && (
                  <div className="mt-2 h-32 rounded-lg overflow-hidden border border-slate-700">
                    <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Prompt Instructions</label>
                <textarea
                  required
                  rows={4}
                  value={formData.prompt}
                  onChange={(e) => setFormData(prev => ({ ...prev, prompt: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-brand-500 focus:outline-none text-sm"
                  placeholder="Detailed instructions for the image generator..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Default Color (Fallback)</label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_COLORS.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, previewColor: color }))}
                      className={`w-8 h-8 rounded-full transition-all ${color} ${formData.previewColor === color ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'}`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-4 gap-3">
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
                  Save Style
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageStyles;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { Channel } from '../types';
import { Save, ArrowLeft, Trash2, Palette, Mic, Globe, Info, Check, FileStack, MessageSquareDashed } from 'lucide-react';

const AVAILABLE_COLORS = [
  'bg-blue-600', 'bg-red-600', 'bg-green-600', 'bg-purple-600', 
  'bg-amber-600', 'bg-pink-600', 'bg-indigo-600', 'bg-teal-600',
  'bg-slate-600', 'bg-orange-600'
];

const MOCK_VOICES = [
  { id: 'en-US-Male-Deep', name: 'English US - Male Deep' },
  { id: 'en-US-Female-Soft', name: 'English US - Female Soft' },
  { id: 'pt-BR-Male-Energetic', name: 'Portuguese BR - Male Energetic' },
  { id: 'pt-BR-Male-Soft', name: 'Portuguese BR - Male Soft' },
  { id: 'es-ES-Female-News', name: 'Spanish - Female News' },
];

const MOCK_LANGUAGES = ['English', 'Portuguese', 'Spanish', 'French', 'German'];

const ChannelConfig: React.FC = () => {
  const { channelId } = useParams<{ channelId: string }>();
  const navigate = useNavigate();
  const { getChannel, addChannel, updateChannel, deleteChannel, imageStyles, contentStructures } = useApp();
  
  const isEditMode = !!channelId;

  const [formData, setFormData] = useState<Channel>({
    id: '',
    name: '',
    description: '',
    style: '',
    voiceId: 'en-US-Male-Deep',
    targetLanguage: 'English',
    coverColor: 'bg-blue-600',
    defaultStructureId: '',
    additionalInstructions: ''
  });

  useEffect(() => {
    if (isEditMode && channelId) {
      const existing = getChannel(channelId);
      if (existing) {
        setFormData(existing);
      } else {
        navigate('/channels');
      }
    }
  }, [channelId, isEditMode, getChannel, navigate]);

  const handleChange = (field: keyof Channel, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleStyleSelect = (prompt: string) => {
    setFormData(prev => ({ ...prev, style: prompt }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) return;

    if (isEditMode && channelId) {
      updateChannel(channelId, formData);
    } else {
      addChannel({
        ...formData,
        id: `ch_${Date.now()}`
      });
    }
    navigate('/channels');
  };

  const handleDelete = () => {
    if (isEditMode && channelId) {
      if (window.confirm('Are you sure you want to delete this channel? All associated projects will be hidden.')) {
        deleteChannel(channelId);
        navigate('/channels');
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            type="button" 
            className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white">
              {isEditMode ? 'Configure Channel' : 'New Channel'}
            </h1>
            <p className="text-slate-400 mt-1">
              {isEditMode ? 'Update your channel preferences and style.' : 'Set up the identity for your new automation.'}
            </p>
          </div>
        </div>
        {isEditMode && (
          <button 
            onClick={handleDelete}
            type="button"
            className="text-red-500 hover:text-red-400 hover:bg-red-500/10 px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            <Trash2 size={18} />
            Delete Channel
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Basic Info */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Info className="text-brand-500" size={20} />
            Basic Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-medium text-slate-400 mb-1">Channel Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-brand-500 focus:outline-none"
                placeholder="e.g. Tech Future Now"
              />
            </div>
            
            <div className="col-span-2 md:col-span-1">
               <label className="block text-sm font-medium text-slate-400 mb-1">Primary Language</label>
               <div className="relative">
                 <Globe className="absolute left-3 top-2.5 text-slate-500" size={18} />
                 <select
                  value={formData.targetLanguage}
                  onChange={(e) => handleChange('targetLanguage', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-white focus:border-brand-500 focus:outline-none appearance-none"
                 >
                   {MOCK_LANGUAGES.map(lang => (
                     <option key={lang} value={lang}>{lang}</option>
                   ))}
                 </select>
               </div>
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                rows={3}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-brand-500 focus:outline-none"
                placeholder="What is this channel about?"
              />
            </div>
          </div>
        </div>

        {/* Content Strategy */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-4">
           <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <FileStack className="text-green-500" size={20} />
            Content Strategy
          </h3>
          
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Default Content Structure</label>
              <p className="text-xs text-slate-500 mb-2">Select a default template for generating scripts for this channel.</p>
              <div className="relative">
                 <select
                  value={formData.defaultStructureId || ''}
                  onChange={(e) => handleChange('defaultStructureId', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-brand-500 focus:outline-none appearance-none"
                 >
                   <option value="">-- No specific structure (AI decides) --</option>
                   {contentStructures.map(struct => (
                     <option key={struct.id} value={struct.id}>{struct.name}</option>
                   ))}
                 </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">
                <div className="flex items-center gap-2">
                  <MessageSquareDashed size={16} />
                  Additional Instructions
                </div>
              </label>
              <p className="text-xs text-slate-500 mb-2">
                Specific rules for the AI (e.g., "Always include a Bible verse", "Use slang", "Avoid controversial topics").
              </p>
              <textarea
                value={formData.additionalInstructions || ''}
                onChange={(e) => handleChange('additionalInstructions', e.target.value)}
                rows={4}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-brand-500 focus:outline-none"
                placeholder="E.g., 'Keep the tone very casual', 'Start every video with a joke', 'Always ask a question at the end'..."
              />
            </div>
          </div>
        </div>

        {/* Identity & Style */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-6">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Palette className="text-purple-500" size={20} />
            Style & Identity
          </h3>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-3">Choose a Style Preset</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-4">
              {imageStyles.map(style => {
                const isSelected = formData.style === style.prompt;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => handleStyleSelect(style.prompt)}
                    className={`relative rounded-xl overflow-hidden group text-left transition-all border h-32 shadow-lg ${
                      isSelected 
                        ? 'border-brand-500 ring-2 ring-brand-500 ring-offset-2 ring-offset-slate-800' 
                        : 'border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {/* Background Image or Color */}
                    {style.imageUrl ? (
                      <>
                         <img src={style.imageUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
                         <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/50 to-transparent" />
                      </>
                    ) : (
                      <div className={`absolute inset-0 ${style.previewColor} opacity-40 group-hover:opacity-50 transition-opacity bg-gradient-to-b from-transparent to-slate-950`} />
                    )}

                    {/* Content */}
                    <div className="relative z-10 p-3 flex flex-col h-full justify-end">
                       <span className={`block text-sm font-bold truncate shadow-black drop-shadow-md ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                        {style.name}
                       </span>
                    </div>

                    {/* Selection Indicator */}
                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-brand-600 rounded-full p-1 text-white shadow-lg">
                        <Check size={12} strokeWidth={3} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <label className="block text-sm font-medium text-slate-400 mb-1">Visual Style Prompt (Editable)</label>
            <textarea
              required
              value={formData.style}
              onChange={(e) => handleChange('style', e.target.value)}
              rows={3}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-brand-500 focus:outline-none text-sm"
              placeholder="Describe the visual style for AI generation..."
            />
            <p className="text-xs text-slate-500 mt-1">This prompt is sent to the image generator for every scene.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-700/50 pt-6">
             <div>
               <label className="block text-sm font-medium text-slate-400 mb-1">Voice Persona</label>
               <div className="relative">
                 <Mic className="absolute left-3 top-2.5 text-slate-500" size={18} />
                 <select
                  value={formData.voiceId}
                  onChange={(e) => handleChange('voiceId', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-white focus:border-brand-500 focus:outline-none appearance-none"
                 >
                   {MOCK_VOICES.map(voice => (
                     <option key={voice.id} value={voice.id}>{voice.name}</option>
                   ))}
                 </select>
               </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Card Color</label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_COLORS.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => handleChange('coverColor', color)}
                    className={`w-8 h-8 rounded-full transition-all ${color} ${formData.coverColor === color ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            className="bg-brand-600 hover:bg-brand-700 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-brand-900/20"
          >
            <Save size={20} />
            {isEditMode ? 'Save Changes' : 'Create Channel'}
          </button>
        </div>

      </form>
    </div>
  );
};

export default ChannelConfig;

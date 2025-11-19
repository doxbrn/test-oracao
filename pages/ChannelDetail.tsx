import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { ArrowLeft, Plus, Play, FileText, Clock, CheckCircle2, Settings } from 'lucide-react';
import { Content, AppStep } from '../types';

const ChannelDetail: React.FC = () => {
  const { channelId } = useParams<{ channelId: string }>();
  const { getChannel, getChannelContents, addContent } = useApp();
  const navigate = useNavigate();
  
  const channel = getChannel(channelId || '');
  const contents = getChannelContents(channelId || '');

  const [isCreating, setIsCreating] = useState(false);
  const [newTopic, setNewTopic] = useState('');

  if (!channel) {
    return <div className="text-white p-8">Channel not found</div>;
  }

  const handleCreateContent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;

    const newContent: Content = {
      id: `content_${Date.now()}`,
      channelId: channel.id,
      topic: newTopic,
      status: 'draft',
      currentStep: AppStep.TOPIC,
      createdAt: Date.now()
    };

    addContent(newContent);
    setIsCreating(false);
    setNewTopic('');
    // Navigate immediately to the workflow
    navigate(`/workflow/${newContent.id}`);
  };

  const getStepLabel = (step: number) => {
    switch(step) {
      case AppStep.TOPIC: return "Topic & Script";
      case AppStep.TRANSLATION: return "Translation";
      case AppStep.SCENES: return "Scene Setup";
      case AppStep.AUDIO: return "Audio Gen";
      case AppStep.IMAGES: return "Visuals";
      case AppStep.VIDEO: return "Rendering";
      default: return "Unknown";
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/channels" className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h2 className="text-3xl font-bold text-white">{channel.name}</h2>
            <div className="flex items-center gap-2 text-slate-400 text-sm mt-1">
               <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700">{channel.targetLanguage}</span>
               <span>•</span>
               <span>{contents.length} Projects</span>
            </div>
          </div>
        </div>
        <Link 
          to={`/channels/edit/${channel.id}`}
          className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-4 py-2 rounded-lg flex items-center gap-2 border border-slate-700 transition-colors"
        >
          <Settings size={18} />
          Settings
        </Link>
      </div>

      {/* Create New Content Section */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg shadow-black/20">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <Plus className="text-brand-500" />
            Create New Content
          </h3>
        </div>
        
        {isCreating ? (
          <form onSubmit={handleCreateContent} className="flex gap-4">
            <input
              type="text"
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              placeholder="Enter a topic/theme for the video (e.g., 'Top 10 Futuristic Inventions')"
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500 transition-colors"
              autoFocus
            />
            <button type="submit" className="bg-brand-600 hover:bg-brand-700 text-white px-6 py-2 rounded-lg font-medium shadow-lg shadow-brand-900/20">
              Start Workflow
            </button>
            <button 
              type="button" 
              onClick={() => setIsCreating(false)}
              className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg"
            >
              Cancel
            </button>
          </form>
        ) : (
          <button 
            onClick={() => setIsCreating(true)}
            className="w-full py-8 border-2 border-dashed border-slate-700 rounded-lg text-slate-500 hover:border-brand-500 hover:text-brand-400 hover:bg-slate-800/50 transition-all flex flex-col items-center gap-2 group"
          >
            <div className="p-3 bg-slate-800 rounded-full group-hover:bg-brand-900/30 transition-colors">
               <Plus size={24} />
            </div>
            <span>Click to start a new video project</span>
          </button>
        )}
      </div>

      {/* Content List */}
      <div>
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <Clock size={20} className="text-slate-400" />
          Project History
        </h3>
        <div className="space-y-4">
          {contents.map(content => {
            // Calculate progress percentage (approximate based on steps 1-6)
            const progressPercent = content.status === 'completed' ? 100 : Math.max(5, ((content.currentStep - 1) / 5) * 100);
            
            return (
              <div key={content.id} className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-brand-500/50 transition-colors group">
                <div className="flex items-start justify-between mb-4">
                   <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${content.status === 'completed' ? 'bg-green-500/10 text-green-500' : 'bg-brand-500/10 text-brand-500'}`}>
                      {content.status === 'completed' ? <Play size={24} /> : <FileText size={24} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-lg group-hover:text-brand-400 transition-colors">{content.topic}</h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Created {new Date(content.createdAt).toLocaleDateString()} • ID: {content.id.slice(-6)}
                      </p>
                    </div>
                  </div>
                  
                  <Link 
                    to={`/workflow/${content.id}`}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                      content.status === 'completed' 
                      ? 'bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-900/20' 
                      : 'bg-slate-700 hover:bg-brand-600 text-white'
                    }`}
                  >
                    {content.status === 'completed' ? 'View Result' : 'Continue'}
                    {content.status !== 'completed' && <ArrowLeft className="rotate-180" size={16} />}
                  </Link>
                </div>

                {/* Progress Bar Section */}
                <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/50">
                  <div className="flex justify-between text-xs text-slate-400 mb-2 font-medium">
                    <span className="flex items-center gap-1.5">
                       {content.status === 'completed' ? <CheckCircle2 size={14} className="text-green-500" /> : <Clock size={14} />}
                       Current Stage: <span className="text-white">{getStepLabel(content.currentStep)}</span>
                    </span>
                    <span>{Math.round(progressPercent)}%</span>
                  </div>
                  <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ease-out ${content.status === 'completed' ? 'bg-green-500' : 'bg-brand-500'}`} 
                      style={{ width: `${progressPercent}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between mt-2 text-[10px] text-slate-600 uppercase tracking-wider font-bold">
                    <span className={content.currentStep >= AppStep.TOPIC ? 'text-brand-500' : ''}>Script</span>
                    <span className={content.currentStep >= AppStep.TRANSLATION ? 'text-brand-500' : ''}>Trans</span>
                    <span className={content.currentStep >= AppStep.SCENES ? 'text-brand-500' : ''}>Scene</span>
                    <span className={content.currentStep >= AppStep.AUDIO ? 'text-brand-500' : ''}>Audio</span>
                    <span className={content.currentStep >= AppStep.IMAGES ? 'text-brand-500' : ''}>Visual</span>
                    <span className={content.status === 'completed' ? 'text-green-500' : ''}>Final</span>
                  </div>
                </div>
              </div>
            );
          })}
          
          {contents.length === 0 && !isCreating && (
            <div className="text-center py-12 text-slate-500 bg-slate-800/30 rounded-xl border border-dashed border-slate-700">
              <FileText size={48} className="mx-auto mb-3 opacity-20" />
              <p>No projects yet. Start by creating new content above.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChannelDetail;
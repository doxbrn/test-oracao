import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { Plus, ArrowRight, Settings2 } from 'lucide-react';

const Channels: React.FC = () => {
  const { channels } = useApp();
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Channels</h2>
          <p className="text-slate-400 mt-1">Manage your YouTube channels and configurations.</p>
        </div>
        <Link 
          to="/channels/new"
          className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-medium"
        >
          <Plus size={18} />
          New Channel
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {channels.map(channel => (
          <div key={channel.id} className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden hover:border-brand-500 transition-colors group">
            <div className={`h-24 ${channel.coverColor}`}></div>
            <div className="p-6">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-bold text-white group-hover:text-brand-400 transition-colors">
                  {channel.name}
                </h3>
                <button 
                  onClick={() => navigate(`/channels/edit/${channel.id}`)}
                  className="text-slate-500 hover:text-white cursor-pointer p-1 rounded hover:bg-slate-700 transition-colors"
                >
                   <Settings2 size={18} />
                </button>
              </div>
              <p className="text-slate-400 text-sm mt-2 line-clamp-2 h-10">
                {channel.description}
              </p>
              
              <div className="mt-4 pt-4 border-t border-slate-700 flex flex-col gap-2 text-xs text-slate-500">
                 <div className="flex justify-between">
                    <span>Lang: <span className="text-slate-300">{channel.targetLanguage}</span></span>
                 </div>
                 <div className="flex justify-between">
                    <span>Style: <span className="text-slate-300">{channel.style.split(',')[0]}...</span></span>
                 </div>
              </div>

              <Link 
                to={`/channels/${channel.id}`}
                className="mt-6 w-full bg-slate-700 hover:bg-slate-600 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                Manage Content
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        ))}

        {channels.length === 0 && (
           <div className="col-span-full py-12 flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-slate-800 rounded-xl">
              <p>No channels found.</p>
              <Link to="/channels/new" className="text-brand-500 hover:underline mt-2">Create your first channel</Link>
           </div>
        )}
      </div>
    </div>
  );
};

export default Channels;
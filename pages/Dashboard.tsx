
import React, { useRef } from 'react';
import { useApp } from '../contexts/AppContext';
import { Tv2, Video, Activity, Download, Upload, Database } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { channels, contents, exportData, importData } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = [
    { label: 'Total Channels', value: channels.length, icon: Tv2, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Total Projects', value: contents.length, icon: Video, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { label: 'Completed Videos', value: contents.filter(c => c.status === 'completed').length, icon: Activity, color: 'text-green-500', bg: 'bg-green-500/10' },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        importData(event.target.result as string);
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Dashboard</h2>
          <p className="text-slate-400 mt-1">Welcome back to your content factory.</p>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={exportData}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 px-4 py-2 rounded-lg transition-colors"
          >
            <Download size={16} />
            Backup Data
          </button>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 px-4 py-2 rounded-lg transition-colors"
          >
            <Upload size={16} />
            Restore Data
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept=".json" 
            onChange={handleFileUpload}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">{stat.label}</p>
                <p className="text-4xl font-bold text-white mt-2">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bg}`}>
                <stat.icon className={`w-8 h-8 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-700 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
          <div className="text-xs flex items-center gap-1 text-slate-500">
             <Database size={12} />
             Local Storage
          </div>
        </div>
        <div className="p-6">
          {contents.length === 0 ? (
            <p className="text-slate-500">No activity yet. Start by creating content in a channel.</p>
          ) : (
            <div className="space-y-4">
              {contents.slice(0, 5).map(content => (
                <div key={content.id} className="flex items-center justify-between py-2 border-b border-slate-700/50 last:border-0">
                  <div>
                    <p className="text-white font-medium">{content.topic}</p>
                    <p className="text-sm text-slate-400">
                      Step: {content.currentStep}/6 • Status: {content.status}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500">
                    {new Date(content.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

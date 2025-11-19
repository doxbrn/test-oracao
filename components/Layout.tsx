import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Tv2, Palette, FileStack } from 'lucide-react';

const Layout: React.FC = () => {
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
      isActive 
        ? 'bg-brand-600 text-white' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`;

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-slate-950 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold flex items-center gap-2 text-white">
            <Tv2 className="w-6 h-6 text-brand-500" />
            TubeFactory
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <NavLink to="/" className={navClass}>
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/channels" className={navClass}>
            <Tv2 size={20} />
            <span>Channels</span>
          </NavLink>
          <NavLink to="/structures" className={navClass}>
            <FileStack size={20} />
            <span>Structures</span>
          </NavLink>
          <NavLink to="/styles" className={navClass}>
            <Palette size={20} />
            <span>Image Styles</span>
          </NavLink>
        </nav>

        <div className="p-4 border-t border-slate-800 text-xs text-slate-500">
          v1.0.0 - Internal Tool
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-slate-900">
        <div className="max-w-7xl mx-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
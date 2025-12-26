
import React from 'react';
import { ViewState } from '../types';

interface NavbarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, setView }) => {
  return (
    <nav className="bg-slate-900/80 backdrop-blur-md text-white shadow-2xl sticky top-0 z-50 border-b border-indigo-500/20">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div 
          className="flex items-center space-x-3 cursor-pointer group" 
          onClick={() => setView('USER_FEED')}
        >
          <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-black text-xl group-hover:bg-indigo-500 group-hover:scale-110 transition-all shadow-lg shadow-indigo-500/40">
            TP
          </div>
          <span className="font-black text-2xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-indigo-300">Toxic Panel Zone</span>
        </div>
        
        <div className="flex items-center space-x-1 md:space-x-2">
          {[
            { id: 'USER_FEED', label: 'Home', icon: 'fa-home' },
            { id: 'ABOUT', label: 'About', icon: 'fa-info-circle' },
            { id: 'ADMIN_DASHBOARD', label: 'Admin', icon: 'fa-lock' }
          ].map((nav) => (
            <button 
              key={nav.id}
              onClick={() => setView(nav.id as ViewState)}
              className={`px-4 py-2 rounded-xl font-black transition-all text-sm flex items-center gap-2 ${
                currentView === nav.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <i className={`fas ${nav.icon} text-xs`}></i>
              <span className="hidden sm:inline">{nav.label}</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

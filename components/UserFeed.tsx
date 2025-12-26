
import React, { useEffect, useState, useMemo } from 'react';
import { Post, CommunityInfo, Category } from '../types';

interface UserFeedProps {
  posts: Post[];
  community: CommunityInfo;
  onDownload: (id: string) => void;
}

const CATEGORIES: Category[] = ['BYPASS', 'PANEL', 'USER-PASS'];

const UserFeed: React.FC<UserFeedProps> = ({ posts, community, onDownload }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<Category | 'ALL'>('ALL');

  useEffect(() => {
    document.title = `${community.name} - Official Hub`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', community.about);
    }
  }, [community]);

  const filteredPosts = useMemo(() => {
    return posts.filter(post => {
      const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           post.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = activeFilter === 'ALL' || post.category === activeFilter;
      return matchesSearch && matchesFilter;
    });
  }, [posts, searchQuery, activeFilter]);

  const groupedPosts = useMemo(() => {
    return CATEGORIES.reduce((acc, cat) => {
      const catPosts = filteredPosts.filter(p => p.category === cat);
      if (catPosts.length > 0) {
        acc[cat] = catPosts;
      }
      return acc;
    }, {} as Record<string, Post[]>);
  }, [filteredPosts]);

  return (
    <div className="max-w-7xl mx-auto space-y-8 md:space-y-12 py-6 md:py-10 px-4">
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-in {
          animation: slideIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .nav-list-item {
          background: rgba(15, 23, 42, 0.45);
          border: 1px solid rgba(71, 85, 105, 0.3);
          transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }
        .nav-list-item:hover {
          background: rgba(30, 41, 59, 0.85);
          border-color: rgba(99, 102, 241, 0.5);
          box-shadow: 
            0 20px 50px -12px rgba(0, 0, 0, 0.6),
            0 0 30px -5px rgba(79, 70, 229, 0.2);
          transform: translateY(-6px) scale(1.005);
        }
        .nav-list-item::after {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 50%;
          height: 100%;
          background: linear-gradient(
            to right,
            transparent,
            rgba(255, 255, 255, 0.03),
            transparent
          );
          transform: skewX(-25deg);
          transition: 0.75s;
        }
        .nav-list-item:hover::after {
          left: 150%;
        }
        .category-tab {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        }
        .glow-text {
          text-shadow: 0 0 20px rgba(99, 102, 241, 0.3);
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* High-End Header */}
      <header className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6 md:gap-10 border-b border-slate-800 pb-8 md:pb-16">
        <div className="space-y-4 md:space-y-6">
          <div className="inline-flex items-center gap-2 md:gap-3 px-3 md:px-4 py-1.5 bg-emerald-500/10 rounded-full border border-emerald-500/20">
            <span className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[9px] md:text-[11px] font-black text-emerald-500 uppercase tracking-[0.4em] md:tracking-[0.5em]">Network Online</span>
          </div>
          <h1 className="text-4xl md:text-8xl font-black text-white tracking-tighter leading-tight glow-text">
            {community.name}
          </h1>
          <p className="text-slate-400 font-bold text-lg md:text-2xl max-w-3xl leading-relaxed opacity-80">
            {community.about}
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
          <div className="relative group flex-grow">
            <i className="fas fa-search absolute left-5 md:left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors text-base md:text-lg"></i>
            <input 
              type="text" 
              placeholder="Search archives..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full lg:w-96 pl-12 md:pl-14 pr-6 md:pr-8 py-4 md:py-5 bg-slate-900 border border-slate-800 rounded-2xl md:rounded-[2rem] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none text-base md:text-lg font-bold text-white placeholder-slate-600 transition-all shadow-inner"
            />
          </div>
        </div>
      </header>

      {/* Category Selection Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 md:gap-8">
        <div className="relative overflow-hidden group w-full md:w-auto">
          <nav className="flex flex-nowrap gap-2 p-1.5 bg-slate-900 rounded-2xl md:rounded-[2rem] border border-slate-800 overflow-x-auto hide-scrollbar touch-pan-x">
            <button 
              onClick={() => setActiveFilter('ALL')}
              className={`whitespace-nowrap px-6 md:px-10 py-3 md:py-4 rounded-xl md:rounded-[1.5rem] text-[11px] md:text-[13px] font-black tracking-[0.2em] md:tracking-[0.25em] transition-all uppercase category-tab shrink-0 ${
                activeFilter === 'ALL' 
                  ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-500/40' 
                  : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              All
            </button>
            {CATEGORIES.map(cat => (
              <button 
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className={`whitespace-nowrap px-6 md:px-10 py-3 md:py-4 rounded-xl md:rounded-[1.5rem] text-[11px] md:text-[13px] font-black tracking-[0.2em] md:tracking-[0.25em] transition-all uppercase category-tab shrink-0 ${
                  activeFilter === cat 
                    ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-500/40' 
                    : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="text-[10px] md:text-xs font-black text-slate-600 uppercase tracking-[0.3em] md:tracking-[0.4em] block bg-slate-900/50 px-4 md:px-6 py-3 md:py-4 rounded-xl md:rounded-2xl border border-slate-800 self-start md:self-auto shrink-0">
          INDEXED: <span className="text-indigo-400 ml-1 md:ml-2">{filteredPosts.length} ASSETS</span>
        </div>
      </div>

      {/* The Feed */}
      <div className="space-y-12 md:space-y-20 pb-20 md:pb-40">
        {filteredPosts.length === 0 ? (
          <div className="text-center py-24 md:py-40 bg-slate-900/20 rounded-3xl md:rounded-[4rem] border-2 border-dashed border-slate-800/50 px-6">
            <div className="w-16 h-16 md:w-24 md:h-24 bg-slate-800 rounded-2xl md:rounded-[2rem] flex items-center justify-center mx-auto mb-6 md:mb-8 shadow-inner">
              <i className="fas fa-database text-2xl md:text-4xl text-slate-700"></i>
            </div>
            <p className="text-slate-500 font-black uppercase tracking-[0.2em] md:tracking-[0.4em] text-sm md:text-lg">No assets found in the local archive</p>
          </div>
        ) : (
          (Object.entries(groupedPosts) as [string, Post[]][]).map(([cat, catPosts], catIndex) => (
            <div key={cat} className="animate-slide-in" style={{ animationDelay: `${catIndex * 0.1}s` }}>
              <div className="flex items-center gap-4 md:gap-8 mb-6 md:mb-8 px-4 md:px-6">
                <span className="text-xs md:text-sm font-black text-indigo-500 uppercase tracking-[0.4em] md:tracking-[0.5em]">{cat}</span>
                <div className="h-px flex-grow bg-gradient-to-r from-slate-800 via-slate-800 to-transparent"></div>
              </div>

              <div className="space-y-3 md:space-y-4">
                {catPosts.map((post) => (
                  <div 
                    key={post.id}
                    className="nav-list-item group flex flex-col md:flex-row md:items-center justify-between p-6 md:py-8 md:px-12 rounded-2xl md:rounded-[2.5rem] gap-6 md:gap-8"
                  >
                    <div className="flex items-center gap-5 md:gap-10 flex-grow min-w-0">
                      <div className="w-14 h-14 md:w-20 md:h-20 shrink-0 rounded-xl md:rounded-[2rem] bg-slate-800 border border-slate-700 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-400 transition-all duration-500 shadow-xl">
                        <i className={`fas ${cat === 'PANEL' ? 'fa-terminal' : cat === 'BYPASS' ? 'fa-bolt-lightning' : 'fa-id-card-clip'} text-xl md:text-3xl transition-transform duration-500`}></i>
                      </div>
                      <div className="min-w-0 space-y-1">
                        <h3 className="text-xl md:text-3xl font-black text-slate-50 group-hover:text-indigo-300 transition-colors truncate tracking-tight">
                          {post.title}
                        </h3>
                        <p className="text-sm md:text-lg text-slate-500 font-bold truncate max-w-2xl group-hover:text-slate-300 transition-colors leading-relaxed">
                          {post.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-6 md:gap-12">
                      <div className="flex items-center gap-6 md:gap-10 border-l-2 border-slate-800/50 pl-6 md:pl-12 hidden sm:flex">
                        <div className="text-right space-y-0.5 md:space-y-1">
                          <p className="text-[8px] md:text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] md:tracking-[0.3em]">Deployment</p>
                          <p className="text-xs md:text-base font-black text-slate-400 tabular-nums">
                            {new Date(post.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                        <div className="text-right space-y-0.5 md:space-y-1 hidden md:block">
                          <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Integrity</p>
                          <div className="flex items-center gap-2 justify-end">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            <p className="text-base font-black text-emerald-500 tracking-tight">Verified</p>
                          </div>
                        </div>
                      </div>

                      <button 
                        onClick={() => onDownload(post.id)}
                        className="w-full md:w-auto px-8 md:px-12 py-4 md:py-6 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm md:text-lg rounded-xl md:rounded-2xl tracking-[0.2em] md:tracking-[0.3em] uppercase transition-all flex items-center justify-center gap-3 md:gap-4 group/btn shadow-2xl active:scale-95 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1"
                      >
                        GET NOW
                        <i className="fas fa-arrow-right-long text-base md:text-xl group-hover/btn:translate-x-1.5 transition-transform"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      <footer className="py-12 md:py-20 flex flex-col items-center gap-4 md:gap-6 opacity-20">
        <div className="h-px w-32 md:w-48 bg-gradient-to-r from-transparent via-slate-700 to-transparent"></div>
        <p className="text-[8px] md:text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] md:tracking-[0.8em] text-center">
          SYSTEM SCAN COMPLETE • END OF DATA
        </p>
      </footer>
    </div>
  );
};

export default UserFeed;
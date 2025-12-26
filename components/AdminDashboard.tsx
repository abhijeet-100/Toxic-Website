
import React, { useState, useMemo } from 'react';
import { Post, CommunityInfo, Category } from '../types';
import { generatePostDescription } from '../services/geminiService';

interface AdminDashboardProps {
  posts: Post[];
  community: CommunityInfo;
  onAddPost: (post: Post) => void;
  onDeletePost: (id: string) => void;
  onUpdatePost: (post: Post) => void;
  onBulkDelete: (ids: string[]) => void;
  onUpdateCommunity: (info: CommunityInfo) => void;
}

const CATEGORIES: Category[] = ['BYPASS', 'PANEL', 'USER-PASS'];

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  posts, 
  community, 
  onAddPost, 
  onDeletePost, 
  onUpdatePost,
  onBulkDelete,
  onUpdateCommunity 
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [isEditingCommunity, setIsEditingCommunity] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('BYPASS');

  const [cName, setCName] = useState(community.name);
  const [cAbout, setCAbout] = useState(community.about);

  const [bulkKeyword, setBulkKeyword] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const matchingPostsForBulkDelete = useMemo(() => {
    return posts.filter(post => {
      const matchesKeyword = bulkKeyword === '' || 
        post.title.toLowerCase().includes(bulkKeyword.toLowerCase()) || 
        post.description.toLowerCase().includes(bulkKeyword.toLowerCase());
      
      const postDate = new Date(post.createdAt);
      postDate.setHours(0, 0, 0, 0);
      
      const start = startDate ? new Date(startDate) : null;
      if (start) start.setHours(0, 0, 0, 0);
      
      const end = endDate ? new Date(endDate) : null;
      if (end) end.setHours(23, 59, 59, 999);

      const matchesDate = (!start || postDate >= start) && (!end || postDate <= end);
      return matchesKeyword && matchesDate;
    });
  }, [posts, bulkKeyword, startDate, endDate]);

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !url) return;
    
    if (editingPostId) {
      const existingPost = posts.find(p => p.id === editingPostId);
      const updatedPost: Post = {
        ...existingPost!,
        title,
        url,
        category,
        description: description || 'No description provided.',
      };
      onUpdatePost(updatedPost);
    } else {
      const newPost: Post = {
        id: Date.now().toString(),
        title,
        url,
        category,
        description: description || 'No description provided.',
        createdAt: Date.now(),
        analytics: { impressions: 0, clicks: 0 }
      };
      onAddPost(newPost);
    }
    resetPostForm();
  };

  const resetPostForm = () => {
    setTitle('');
    setUrl('');
    setDescription('');
    setCategory('BYPASS');
    setIsAdding(false);
    setEditingPostId(null);
  };

  const handleEditClick = (post: Post) => {
    setTitle(post.title);
    setUrl(post.url);
    setDescription(post.description);
    setCategory(post.category);
    setEditingPostId(post.id);
    setIsAdding(true);
    setIsBulkDeleting(false);
    setIsEditingCommunity(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCommunitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCommunity({ name: cName, about: cAbout });
    setIsEditingCommunity(false);
  };

  const handleBulkDeleteConfirm = () => {
    if (matchingPostsForBulkDelete.length === 0) return;
    const confirmMsg = `Permanently delete ${matchingPostsForBulkDelete.length} posts?`;
    if (window.confirm(confirmMsg)) {
      onBulkDelete(matchingPostsForBulkDelete.map(p => p.id));
      setBulkKeyword('');
      setStartDate('');
      setEndDate('');
      setIsBulkDeleting(false);
    }
  };

  const handleAIGenerate = async () => {
    if (!title || !url) {
      alert("Please enter a title and URL first!");
      return;
    }
    setLoadingAI(true);
    const aiDesc = await generatePostDescription(title, url);
    setDescription(aiDesc);
    setLoadingAI(false);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 py-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tighter">Admin Dashboard</h1>
          <p className="text-slate-400 font-bold text-lg mt-1">Command center for Toxic Panel Zone resources.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={() => setIsEditingCommunity(!isEditingCommunity)}
            className="px-5 py-3 bg-slate-800 border-2 border-slate-700 rounded-2xl font-black text-slate-200 hover:bg-slate-700 hover:border-indigo-500/50 transition-all flex items-center gap-2"
          >
            <i className="fas fa-palette"></i>
            Branding
          </button>
          <button 
            onClick={() => {
                setIsBulkDeleting(!isBulkDeleting);
                setIsAdding(false);
                setIsEditingCommunity(false);
                setEditingPostId(null);
            }}
            className={`px-5 py-3 border-2 rounded-2xl font-black transition-all flex items-center gap-2 ${
              isBulkDeleting 
                ? 'bg-red-600 border-red-500 text-white' 
                : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-red-900/30 hover:border-red-500/50'
            }`}
          >
            <i className="fas fa-trash-sweep"></i>
            Bulk Wipe
          </button>
          <button 
            onClick={() => {
                if (isAdding) resetPostForm();
                else {
                    setIsAdding(true);
                    setIsBulkDeleting(false);
                    setIsEditingCommunity(false);
                }
            }}
            className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-500/20 flex items-center gap-2 active:scale-95"
          >
            <i className={`fas ${isAdding ? 'fa-times' : 'fa-plus'}`}></i>
            {isAdding ? 'Close Editor' : 'Create Post'}
          </button>
        </div>
      </div>

      {isEditingCommunity && (
        <div className="bg-slate-900 p-8 rounded-3xl shadow-2xl border-2 border-indigo-500/30 animate-fade-in">
          <h2 className="text-2xl font-black mb-6 text-white uppercase tracking-wider flex items-center gap-3">
            <i className="fas fa-bullhorn text-indigo-500"></i> Community Identity
          </h2>
          <form onSubmit={handleCommunitySubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-black text-slate-300 uppercase tracking-widest ml-1">Community Name</label>
              <input 
                type="text" 
                value={cName} 
                onChange={(e) => setCName(e.target.value)}
                className="w-full px-5 py-4 bg-slate-950 border-2 border-slate-800 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-bold text-white placeholder-slate-600 transition-all shadow-inner"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-black text-slate-300 uppercase tracking-widest ml-1">About Section</label>
              <textarea 
                value={cAbout} 
                onChange={(e) => setCAbout(e.target.value)}
                rows={4}
                className="w-full px-5 py-4 bg-slate-950 border-2 border-slate-800 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-bold text-white placeholder-slate-600 transition-all shadow-inner"
              />
            </div>
            <div className="md:col-span-2 flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setIsEditingCommunity(false)} className="px-6 py-3 text-slate-400 font-black hover:text-white transition-colors">Discard</button>
              <button type="submit" className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-black shadow-lg shadow-indigo-500/20">Update Brand</button>
            </div>
          </form>
        </div>
      )}

      {isBulkDeleting && (
        <div className="bg-slate-900 p-8 rounded-3xl shadow-2xl border-2 border-red-500/30 animate-fade-in space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-red-500 uppercase tracking-wider flex items-center gap-3">
              <i className="fas fa-exclamation-triangle"></i> Mass Post Deletion
            </h2>
            <button onClick={() => setIsBulkDeleting(false)} className="text-slate-500 hover:text-red-500 p-2">
              <i className="fas fa-times text-2xl"></i>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Filter by Keyword</label>
              <div className="relative">
                <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"></i>
                <input 
                  type="text" 
                  value={bulkKeyword}
                  onChange={(e) => setBulkKeyword(e.target.value)}
                  placeholder="Search titles..."
                  className="w-full pl-12 pr-5 py-4 bg-slate-950 border-2 border-slate-800 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none font-bold text-white"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">From Date</label>
              <input 
                type="date" 
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-5 py-4 bg-slate-950 border-2 border-slate-800 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none font-bold text-white [color-scheme:dark]"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">To Date</label>
              <input 
                type="date" 
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-5 py-4 bg-slate-950 border-2 border-slate-800 rounded-2xl focus:ring-2 focus:ring-red-500 outline-none font-bold text-white [color-scheme:dark]"
              />
            </div>
          </div>
          
          <div className="bg-red-950/20 border-2 border-red-500/20 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-inner">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-red-600 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-red-500/30">
                <i className="fas fa-skull text-2xl"></i>
              </div>
              <div>
                <span className="block font-black text-white text-xl">{matchingPostsForBulkDelete.length} Posts Flagged</span>
                <span className="text-sm text-red-400 font-bold uppercase tracking-tight">Destructive action: Permanent removal</span>
              </div>
            </div>
            <button 
              disabled={matchingPostsForBulkDelete.length === 0}
              onClick={handleBulkDeleteConfirm}
              className={`px-10 py-4 rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl ${
                matchingPostsForBulkDelete.length === 0 
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed border-2 border-slate-700' 
                : 'bg-red-600 text-white hover:bg-red-500 shadow-red-500/20 border-2 border-red-400 active:scale-95'
              }`}
            >
              Confirm Wipe
            </button>
          </div>
        </div>
      )}

      {isAdding && (
        <div className="bg-slate-900 p-8 rounded-3xl shadow-2xl border-2 border-indigo-500/30 animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[100px] pointer-events-none"></div>
          <h2 className="text-2xl font-black mb-8 text-white uppercase tracking-wider flex items-center gap-3">
            <i className={`fas ${editingPostId ? 'fa-pen-to-square' : 'fa-plus-circle'} text-indigo-500`}></i>
            {editingPostId ? 'Edit Resource' : 'New Community Resource'}
          </h2>
          <form onSubmit={handlePostSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="block text-sm font-black text-slate-300 uppercase tracking-widest ml-1">Post Title</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-5 py-4 bg-slate-950 border-2 border-slate-800 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-bold text-white placeholder-slate-600 transition-all shadow-inner"
                  placeholder="e.g. Master Graphics Mod v2.1"
                  required
                />
              </div>
              <div className="space-y-3">
                <label className="block text-sm font-black text-slate-300 uppercase tracking-widest ml-1">Mediafire URL</label>
                <input 
                  type="url" 
                  value={url} 
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-5 py-4 bg-slate-950 border-2 border-slate-800 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-bold text-white placeholder-slate-600 transition-all shadow-inner"
                  placeholder="https://www.mediafire.com/file/..."
                  required
                />
              </div>
              <div className="space-y-3">
                <label className="block text-sm font-black text-slate-300 uppercase tracking-widest ml-1">Category</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full px-5 py-4 bg-slate-950 border-2 border-slate-800 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-bold text-white transition-all shadow-inner"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-1 px-1">
                <label className="block text-sm font-black text-slate-300 uppercase tracking-widest">Description</label>
                <button 
                  type="button"
                  onClick={handleAIGenerate}
                  disabled={loadingAI}
                  className="text-xs text-indigo-400 font-black hover:text-indigo-300 flex items-center gap-2 uppercase tracking-tighter transition-colors bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20"
                >
                  <i className={`fas ${loadingAI ? 'fa-spinner fa-spin' : 'fa-sparkles'}`}></i>
                  {loadingAI ? 'AI Writing...' : 'AI Suggestion'}
                </button>
              </div>
              <textarea 
                value={description} 
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-5 py-4 bg-slate-950 border-2 border-slate-800 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-bold text-white placeholder-slate-600 transition-all shadow-inner resize-none"
                placeholder="Briefly explain what this resource does..."
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                type="submit" 
                className="flex-grow py-5 bg-indigo-600 text-white font-black text-xl rounded-2xl hover:bg-indigo-500 shadow-2xl shadow-indigo-500/20 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all"
              >
                {editingPostId ? 'SAVE CHANGES' : 'PUBLISH TO FEED'}
              </button>
              {editingPostId && (
                <button 
                  type="button" 
                  onClick={resetPostForm}
                  className="px-10 py-5 bg-slate-800 text-slate-300 font-black rounded-2xl hover:bg-slate-700 transition-colors border-2 border-slate-700 shadow-lg"
                >
                  CANCEL
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      <div className="bg-slate-900 rounded-[2rem] shadow-2xl border-2 border-slate-800/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950 border-b-2 border-slate-800">
              <tr>
                <th className="px-8 py-6 text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Resource</th>
                <th className="px-8 py-6 text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Category</th>
                <th className="px-8 py-6 text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Ad Performance</th>
                <th className="px-8 py-6 text-xs font-black text-slate-500 uppercase tracking-[0.2em] text-right">Control</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-800/50">
              {posts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center text-slate-600 font-black text-xl uppercase tracking-widest italic">
                    The feed is empty. Share something.
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post.id} className={`group transition-all hover:bg-slate-800/40 ${editingPostId === post.id ? 'bg-indigo-950/20 border-l-4 border-l-indigo-600' : ''}`}>
                    <td className="px-8 py-6">
                      <div className="font-black text-white text-xl leading-none mb-2 group-hover:text-indigo-400 transition-colors">{post.title}</div>
                      <div className="text-xs text-slate-500 font-black flex items-center gap-2 uppercase tracking-wider">
                        <i className="far fa-clock text-indigo-500/60"></i>
                        {new Date(post.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-xs font-black text-indigo-400 px-3 py-1 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
                        {post.category}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-wrap gap-3">
                        <span className="inline-flex items-center px-4 py-1.5 rounded-xl text-xs font-black bg-blue-500/10 text-blue-400 border border-blue-500/30 shadow-lg shadow-blue-500/5">
                          {post.analytics?.impressions || 0} VIEWS
                        </span>
                        <span className="inline-flex items-center px-4 py-1.5 rounded-xl text-xs font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-lg shadow-emerald-500/5">
                          {post.analytics?.clicks || 0} CLICKS
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex justify-end gap-3">
                        <button 
                          onClick={() => handleEditClick(post)}
                          className="w-12 h-12 bg-slate-950 border-2 border-slate-800 text-indigo-400 hover:bg-indigo-600 hover:text-white hover:border-indigo-500 rounded-2xl transition-all shadow-md group/btn"
                          title="Modify Entry"
                        >
                          <i className="fas fa-edit group-hover/btn:scale-110 transition-transform"></i>
                        </button>
                        <button 
                          onClick={() => onDeletePost(post.id)}
                          className="w-12 h-12 bg-slate-950 border-2 border-slate-800 text-red-500 hover:bg-red-600 hover:text-white hover:border-red-500 rounded-2xl transition-all shadow-md group/btn"
                          title="Wipe Entry"
                        >
                          <i className="fas fa-trash-alt group-hover/btn:scale-110 transition-transform"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

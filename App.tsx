
import React, { useState, useEffect, useCallback } from 'react';
import { Post, ViewState, CommunityInfo } from './types';
import Navbar from './components/Navbar';
import UserFeed from './components/UserFeed';
import AdminDashboard from './components/AdminDashboard';
import DownloadFlow from './components/DownloadFlow';
import AboutPage from './components/AboutPage';
import AdminLogin from './components/AdminLogin';

const STORAGE_KEY = 'linkhub_posts';
const COMMUNITY_KEY = 'linkhub_community';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('USER_FEED');
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  // Authorization is now purely in-memory (useState) so it resets on page refresh.
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [community, setCommunity] = useState<CommunityInfo>({
    name: 'Toxic Panel Zone',
    about: 'The ultimate hub for community mods, tools, and shared resources. Join our growing network of enthusiasts today!'
  });

  // Initial Data Load
  useEffect(() => {
    const savedPosts = localStorage.getItem(STORAGE_KEY);
    const savedCommunity = localStorage.getItem(COMMUNITY_KEY);
    
    if (savedPosts) {
      try {
        setPosts(JSON.parse(savedPosts));
      } catch (e) {
        console.error("Corrupt post data found");
      }
    }
    if (savedCommunity) {
      try {
        setCommunity(JSON.parse(savedCommunity));
      } catch (e) {
        console.error("Corrupt community data found");
      }
    }
  }, []);

  // Real-time Cross-Tab Synchronization
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        setPosts(JSON.parse(e.newValue));
      }
      if (e.key === COMMUNITY_KEY && e.newValue) {
        setCommunity(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Global scroll reset on view change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [view]);

  // Unified Persistence Actions
  const handleStartDownload = (id: string) => {
    setActivePostId(id);
    setView('DOWNLOAD_FLOW');
  };

  const handleAuthSuccess = () => {
    setIsAuthorized(true);
  };

  const addPost = useCallback((newPost: Post) => {
    setPosts(prev => {
      const updated = [newPost, ...prev];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deletePost = useCallback((id: string) => {
    setPosts(prev => {
      const updated = prev.filter(p => p.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updatePost = useCallback((updatedPost: Post) => {
    setPosts(prev => {
      const updated = prev.map(p => p.id === updatedPost.id ? updatedPost : p);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const bulkDeletePosts = useCallback((ids: string[]) => {
    setPosts(prev => {
      const updated = prev.filter(p => !ids.includes(p.id));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateCommunity = useCallback((info: CommunityInfo) => {
    setCommunity(info);
    localStorage.setItem(COMMUNITY_KEY, JSON.stringify(info));
  }, []);

  const trackAdActivity = useCallback((postId: string, type: 'impression' | 'click') => {
    setPosts(prev => {
      const updated = prev.map(p => {
        if (p.id === postId) {
          const analytics = p.analytics || { impressions: 0, clicks: 0 };
          return {
            ...p,
            analytics: {
              impressions: analytics.impressions + (type === 'impression' ? 1 : 0),
              clicks: analytics.clicks + (type === 'click' ? 1 : 0),
            }
          };
        }
        return p;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-50">
      <Navbar currentView={view} setView={setView} />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        {view === 'USER_FEED' && (
          <UserFeed 
            posts={posts} 
            community={community} 
            onDownload={handleStartDownload} 
          />
        )}
        
        {view === 'ADMIN_DASHBOARD' && (
          !isAuthorized ? (
            <AdminLogin onSuccess={handleAuthSuccess} />
          ) : (
            <AdminDashboard 
              posts={posts} 
              community={community}
              onAddPost={addPost} 
              onDeletePost={deletePost}
              onUpdatePost={updatePost}
              onBulkDelete={bulkDeletePosts}
              onUpdateCommunity={updateCommunity}
            />
          )
        )}

        {view === 'ABOUT' && (
          <AboutPage community={community} />
        )}

        {view === 'DOWNLOAD_FLOW' && activePostId && (
          <DownloadFlow 
            post={posts.find(p => p.id === activePostId) || null} 
            onCancel={() => setView('USER_FEED')}
            onTrackAd={trackAdActivity}
          />
        )}
      </main>

      <footer className="bg-slate-900/50 border-t border-slate-800/50 py-10 text-center text-slate-500 text-sm">
        <div className="mb-4">
           <span className="font-black text-white text-lg tracking-tighter uppercase">{community.name}</span>
        </div>
        <div className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">
           &copy; {new Date().getFullYear()} Toxic Panel Zone • Encrypted Infrastructure
        </div>
      </footer>
    </div>
  );
};

export default App;

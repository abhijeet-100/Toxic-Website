
import React, { useEffect, useState, useCallback } from 'react';
import { CommunityInfo } from '../types';

interface AboutPageProps {
  community: CommunityInfo;
}

const AboutPage: React.FC<AboutPageProps> = ({ community }) => {
  const [memberCount, setMemberCount] = useState<number | null>(null);
  const [onlineCount, setOnlineCount] = useState<number | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isUsingCache, setIsUsingCache] = useState(false);

  const INVITE_CODE = 'rYPQyqDQyj';
  const DISCORD_URL = `https://discord.com/invite/${INVITE_CODE}`;

  const fetchDiscordStatus = useCallback(async () => {
    if (isSyncing) return;
    
    setIsSyncing(true);
    try {
      // Fetching from Discord's public invite API which provides counts
      const response = await fetch(`https://discord.com/api/v9/invites/${INVITE_CODE}?with_counts=true`);
      
      if (!response.ok) throw new Error('API_LIMIT_OR_NOT_FOUND');
      
      const data = await response.json();
      
      if (data.approximate_member_count) setMemberCount(data.approximate_member_count);
      if (data.approximate_presence_count) setOnlineCount(data.approximate_presence_count);
      
      setLastUpdated(new Date());
      setIsUsingCache(false);
    } catch (error) {
      console.debug('Discord Sync Error: Fallback to cached/estimated values.');
      setIsUsingCache(true);
      // Fallback baseline values if nothing has been fetched yet
      if (memberCount === null) setMemberCount(3618);
      if (onlineCount === null) setOnlineCount(412);
      setLastUpdated(new Date()); // Mark last attempt
    } finally {
      // Ensure the "Syncing" visual lasts long enough to be noticeable
      setTimeout(() => setIsSyncing(false), 800);
    }
  }, [INVITE_CODE, isSyncing, memberCount, onlineCount]);

  useEffect(() => {
    document.title = `Corporate Intelligence - ${community.name}`;
    fetchDiscordStatus();
    
    // Refresh every 60 seconds
    const interval = setInterval(fetchDiscordStatus, 60000);
    return () => clearInterval(interval);
  }, [community.name, fetchDiscordStatus]);

  const socialLinks = [
    { name: 'Discord', icon: 'fa-discord', url: DISCORD_URL, color: 'hover:bg-[#5865F2]', shadow: 'hover:shadow-[#5865F2]/40' },
    { name: 'Twitter', icon: 'fa-x-twitter', url: 'https://twitter.com/toxicpanelzone', color: 'hover:bg-black', shadow: 'hover:shadow-white/10' },
    { name: 'Telegram', icon: 'fa-telegram', url: 'https://t.me/toxicpanelzone', color: 'hover:bg-[#0088cc]', shadow: 'hover:shadow-[#0088cc]/40' },
    { name: 'YouTube', icon: 'fa-youtube', url: 'https://www.youtube.com/@TOXICPANELZONE-z8b', color: 'hover:bg-[#FF0000]', shadow: 'hover:shadow-[#FF0000]/40' },
    { name: 'GitHub', icon: 'fa-github', url: 'https://github.com/toxicpanelzone', color: 'hover:bg-[#24292e]', shadow: 'hover:shadow-white/10' },
    { name: 'Instagram', icon: 'fa-instagram', url: 'https://instagram.com/toxicpanelzone', color: 'hover:bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]', shadow: 'hover:shadow-[#ee2a7b]/40' },
  ];

  return (
    <div className="max-w-6xl mx-auto py-24 px-6 space-y-24 animate-slide-in">
      <style>{`
        .number-font {
          font-family: 'JetBrains Mono', 'Fira Code', 'Courier New', monospace;
        }
        @keyframes pulse-red {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.2); opacity: 0.5; }
        }
        .live-pulse {
          animation: pulse-red 2s infinite ease-in-out;
        }
      `}</style>

      <div className="bg-slate-900 border border-white/10 rounded-[4rem] overflow-hidden shadow-2xl relative">
        <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-indigo-500/5 blur-[120px] pointer-events-none"></div>
        
        <div className="relative bg-indigo-600 px-10 py-32 md:p-40 text-center overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none transition-transform duration-1000 group-hover:scale-110">
            <i className="fas fa-network-wired text-[40rem] -ml-40 -mt-40"></i>
          </div>
          
          <div className="relative z-10 space-y-12">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-4 bg-white/10 px-6 py-2 rounded-full border border-white/20 backdrop-blur-md">
                 <span className={`w-2 h-2 rounded-full ${isUsingCache ? 'bg-amber-400' : 'bg-emerald-400'} live-pulse shadow-[0_0_10px_currentColor]`}></span>
                 <span className="text-[10px] font-black uppercase tracking-[0.5em] text-white">
                   {isUsingCache ? 'Archive Link Active' : 'Real-time Node Connected'}
                 </span>
              </div>
              <h1 className="text-7xl md:text-[10rem] font-black text-white tracking-tighter leading-none drop-shadow-2xl">
                TOXIC PANEL
              </h1>
              
              <div className="flex flex-col items-center gap-4">
                <div className="flex items-center justify-center gap-12">
                  <div className="flex flex-col items-center">
                    <span className="text-4xl md:text-5xl font-black text-white number-font tracking-tight transition-all duration-1000">
                      {onlineCount?.toLocaleString() || '---'}
                    </span>
                    <span className="text-[9px] font-black text-white/50 uppercase tracking-widest">Live Presence</span>
                  </div>
                  <div className="w-px h-12 bg-white/20"></div>
                  <div className="flex flex-col items-center">
                    <span className="text-4xl md:text-5xl font-black text-white number-font tracking-tight transition-all duration-1000">
                      {memberCount?.toLocaleString() || '---'}
                    </span>
                    <span className="text-[9px] font-black text-white/50 uppercase tracking-widest">Global Index</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.3em] font-mono">
                    {lastUpdated ? `Last Sync: ${lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}` : 'Initializing Link...'}
                  </span>
                  <button 
                    onClick={fetchDiscordStatus}
                    disabled={isSyncing}
                    className={`text-white/40 hover:text-white transition-all ${isSyncing ? 'animate-spin' : ''}`}
                    title="Manual Force Refresh"
                  >
                    <i className="fas fa-rotate text-xs"></i>
                  </button>
                </div>
              </div>
            </div>

            <a 
              href={DISCORD_URL}
              target="_blank"
              className="inline-flex items-center gap-6 px-20 py-8 bg-white text-slate-950 rounded-3xl font-black text-3xl shadow-[0_20px_60px_rgba(255,255,255,0.2)] hover:-translate-y-2 transition-all active:scale-95 group/btn"
            >
              <i className="fab fa-discord"></i>
              RECRUIT NOW
            </a>
          </div>
        </div>
        
        <div className="p-16 md:p-24 space-y-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-8">
              <h2 className="text-4xl font-black text-white uppercase tracking-tight">System Infrastructure</h2>
              <p className="text-slate-400 text-2xl font-medium leading-relaxed italic border-l-4 border-indigo-500 pl-8">
                "{community.about}"
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
               <div className="p-10 bg-slate-950 rounded-[2.5rem] border border-white/5 space-y-6 hover:border-indigo-500/30 transition-all">
                  <div className="w-14 h-14 bg-indigo-600/10 rounded-2xl flex items-center justify-center text-indigo-400">
                    <i className="fas fa-lock-open text-2xl"></i>
                  </div>
                  <h3 className="text-xl font-black text-white uppercase">Decentralized</h3>
                  <p className="text-slate-500 font-bold leading-relaxed text-sm">Resilient mirror distribution network ensuring persistent availability.</p>
               </div>
               <div className="p-10 bg-slate-950 rounded-[2.5rem] border border-white/5 space-y-6 hover:border-emerald-500/30 transition-all">
                  <div className="w-14 h-14 bg-emerald-600/10 rounded-2xl flex items-center justify-center text-emerald-400">
                    <i className="fas fa-microchip text-2xl"></i>
                  </div>
                  <h3 className="text-xl font-black text-white uppercase">Optimized</h3>
                  <p className="text-slate-500 font-bold leading-relaxed text-sm">Low-latency throughput tailored for large asset synchronization.</p>
               </div>
            </div>
          </div>

          <div className="space-y-12">
            <div className="text-center space-y-4">
              <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.6em]">Communication Channels</h3>
              <p className="text-slate-500 font-black text-xs uppercase tracking-widest opacity-40">Official External Synchronization Points</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {socialLinks.map((social) => (
                <a 
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  className={`group bg-slate-950 border border-white/5 p-8 rounded-[2rem] flex flex-col items-center gap-6 transition-all duration-500 hover:-translate-y-4 ${social.color}`}
                >
                  <div className="text-4xl text-slate-500 group-hover:text-white transition-colors">
                    <i className={`fab ${social.icon}`}></i>
                  </div>
                  <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest group-hover:text-white transition-colors">
                    {social.name}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;

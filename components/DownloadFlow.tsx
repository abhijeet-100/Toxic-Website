
import React, { useState, useEffect } from 'react';
import { Post } from '../types';

interface DownloadFlowProps {
  post: Post | null;
  onCancel: () => void;
  onTrackAd: (postId: string, type: 'impression' | 'click') => void;
}

const DownloadFlow: React.FC<DownloadFlowProps> = ({ post, onCancel, onTrackAd }) => {
  const [step, setStep] = useState(1);
  const [timer, setTimer] = useState(10);
  const [progress, setProgress] = useState(0);
  const [showShareMenu, setShowShareMenu] = useState(false);

  useEffect(() => {
    if (post) {
      document.title = `Access Point: ${post.title}`;
    }
  }, [post]);

  // Handle impressions and initial scroll on step transition only
  useEffect(() => {
    if (post && (step >= 1 && step <= 4)) {
      onTrackAd(post.id, 'impression');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [step]); // Only trigger when step changes

  useEffect(() => {
    if (step === 1 || step === 3) {
      const waitTime = step === 1 ? 12 : 8;
      setTimer(waitTime);
      setProgress(0);
    }
  }, [step]);

  useEffect(() => {
    let interval: any;
    if (timer > 0 && (step === 1 || step === 3)) {
      interval = setInterval(() => {
        setTimer(prev => {
          const newTime = prev - 1;
          const waitTime = step === 1 ? 12 : 8;
          const currentProgress = ((waitTime - newTime) / waitTime) * 100;
          setProgress(Math.min(100, currentProgress));
          return newTime;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer, step]);

  if (!post) return null;

  const handleAdClick = () => {
    window.open('https://www.google.com/search?q=secure+hosting+offers', '_blank');
    onTrackAd(post.id, 'click');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, text: post.description, url: window.location.href });
      } catch (err) { setShowShareMenu(true); }
    } else { setShowShareMenu(true); }
  };

  const FakeAd = ({ label }: { label: string }) => (
    <div 
      onClick={handleAdClick}
      className="relative group cursor-pointer overflow-hidden rounded-3xl border-2 border-indigo-500/20 bg-slate-900/50 p-8 text-center transition-all hover:border-indigo-500/50"
    >
      <div className="absolute top-0 right-0 p-3">
        <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Sponsored Content</span>
      </div>
      <p className="text-2xl font-black text-white leading-tight mb-6">{label}</p>
      <button className="px-8 py-3 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest group-hover:bg-indigo-500 transition-colors">
        Learn More
      </button>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 space-y-10 animate-slide-in">
      <style>{`
         .step-bar {
           height: 4px;
           transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
         }
         @keyframes fadeIn {
           from { opacity: 0; transform: translateY(10px); }
           to { opacity: 1; transform: translateY(0); }
         }
         .progress-glow {
           box-shadow: 0 0 15px rgba(99, 102, 241, 0.5);
         }
      `}</style>

      {/* Steps Indicator */}
      <div className="flex gap-4">
        {[1, 2, 3, 4].map(s => (
          <div 
            key={s} 
            className={`step-bar flex-grow rounded-full ${step >= s ? 'bg-indigo-500 shadow-[0_0_10px_rgba(79,70,229,0.5)]' : 'bg-slate-800'}`}
          />
        ))}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] shadow-2xl overflow-hidden relative">
        {(step === 1 || step === 3) && (
          <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-950 z-20">
            <div 
              className="h-full bg-indigo-500 transition-all duration-300 ease-linear progress-glow" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        )}

        {/* Terminal Header */}
        <div className="bg-slate-950 px-8 py-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-indigo-600/10 border border-indigo-500/30 rounded-xl flex items-center justify-center text-indigo-400">
               <i className="fas fa-lock text-sm"></i>
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Secure Access Point</p>
              <h2 className="text-xl font-black text-white">{post.title}</h2>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleShare} className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-indigo-500 transition-all">
              <i className="fas fa-share-alt"></i>
            </button>
            <button onClick={onCancel} className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-500 hover:border-red-500 transition-all">
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>

        <div className="p-10 md:p-16">
          {step === 1 && (
            <div className="space-y-12 text-center">
              <FakeAd label="Need high-speed cloud nodes? Deploy your instance in seconds." />
              <div className="space-y-4">
                <h3 className="text-4xl font-black text-white tracking-tighter">Initializing Download</h3>
                <p className="text-slate-400 font-bold max-w-md mx-auto">Allocating server resources and generating dynamic decryption keys.</p>
              </div>
              
              <div className="w-full max-w-lg mx-auto space-y-6 bg-slate-950/50 p-8 rounded-3xl border border-slate-800/50 shadow-inner">
                <div className="flex justify-between items-end mb-2">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Resource Indexing</span>
                  <span className="text-2xl font-black text-indigo-400 tabular-nums">{Math.round(progress)}%</span>
                </div>
                <div className="h-4 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                   <div 
                     className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 transition-all duration-300 ease-linear progress-glow" 
                     style={{ width: `${progress}%` }}
                   ></div>
                </div>
                <div className="text-sm font-black text-slate-500 uppercase tracking-widest">
                  Estimated wait: <span className="text-white">{timer}s</span>
                </div>
              </div>

              <button 
                disabled={timer > 0}
                onClick={() => setStep(2)}
                className={`w-full py-6 rounded-2xl font-black text-xl transition-all ${
                  timer > 0 ? 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-700' : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-xl shadow-indigo-500/20 active:scale-95'
                }`}
              >
                {timer > 0 ? `PREPARING (${timer}S)` : 'CONTINUE'}
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-12 text-center">
              <FakeAd label="The premium community experience. No wait times, direct links." />
              <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-3xl p-10 space-y-6">
                <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center mx-auto text-white shadow-xl shadow-indigo-500/20">
                   <i className="fas fa-user-check text-3xl"></i>
                </div>
                <h3 className="text-3xl font-black text-white tracking-tight">Access Verification</h3>
                <p className="text-slate-400 font-medium">To protect our database from automated requests, please complete the manual handshake.</p>
                <div 
                  onClick={() => setTimeout(() => setStep(3), 800)}
                  className="bg-slate-950 border border-slate-800 p-5 rounded-2xl cursor-pointer hover:border-indigo-500 transition-all inline-flex items-center gap-6"
                >
                   <div className="w-6 h-6 border-2 border-slate-700 rounded bg-slate-900"></div>
                   <span className="text-lg font-black text-slate-300">AUTHORIZE REQUEST</span>
                   <i className="fas fa-shield-alt text-indigo-500"></i>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-12 text-center">
              <FakeAd label="Join 50k+ members in our private developer forums." />
              <div className="space-y-2">
                 <h3 className="text-3xl font-black text-white">Finalizing Assets</h3>
                 <p className="text-slate-400 font-bold">Bridging the connection to our Mediafire mirrors.</p>
              </div>
              
              <div className="relative w-64 h-64 mx-auto flex items-center justify-center">
                <svg className="absolute w-full h-full -rotate-90 drop-shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                  <circle className="text-slate-800/50" strokeWidth="12" stroke="currentColor" fill="transparent" r="100" cx="128" cy="128" />
                  <circle 
                    className="text-indigo-500 transition-all duration-300 ease-linear" 
                    strokeWidth="12" 
                    strokeDasharray={628} 
                    strokeDashoffset={628 - (progress/100)*628} 
                    strokeLinecap="round" 
                    stroke="currentColor" 
                    fill="transparent" 
                    r="100" 
                    cx="128" 
                    cy="128" 
                  />
                </svg>
                <div className="flex flex-col items-center">
                  <div className="text-6xl font-black text-white tabular-nums">{timer}</div>
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Seconds</div>
                </div>
              </div>

              <button 
                disabled={timer > 0}
                onClick={() => setStep(4)}
                className={`w-full py-6 rounded-2xl font-black text-xl transition-all ${
                  timer > 0 ? 'bg-slate-800 text-slate-600' : 'bg-emerald-600 text-white hover:bg-emerald-500 animate-pulse'
                }`}
              >
                {timer > 0 ? 'SYNCHRONIZING...' : 'GET DECRYPTED LINK'}
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-12 text-center animate-slide-in">
              <div className="space-y-4">
                <div className="w-24 h-24 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-500">
                  <i className="fas fa-check-circle text-5xl"></i>
                </div>
                <h3 className="text-5xl font-black text-white tracking-tighter">Verified</h3>
                <p className="text-slate-400 font-bold text-lg">Resource decapsulated successfully.</p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-3xl p-8 text-left space-y-6 relative group">
                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                  <i className="fas fa-cloud-download-alt text-8xl text-indigo-500"></i>
                </div>
                <div className="flex items-center gap-4">
                   <div className="w-14 h-14 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center text-indigo-400">
                      <i className="fas fa-file-export text-2xl"></i>
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Mediafire Mirror</p>
                      <h4 className="text-2xl font-black text-white">{post.title}</h4>
                   </div>
                </div>
                
                <div className="space-y-4">
                  <div className="p-5 bg-slate-900 rounded-2xl border border-slate-800 font-mono text-sm text-slate-300 truncate shadow-inner">
                    {post.url}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                 <a 
                   href={post.url} 
                   target="_blank" 
                   className="w-full py-6 bg-indigo-600 text-white font-black text-xl rounded-2xl hover:bg-indigo-500 shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-3 transition-all hover:scale-[1.01] active:scale-95 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1"
                 >
                   <i className="fas fa-download"></i>
                   START DOWNLOAD
                 </a>
              </div>
              
              <button 
                onClick={onCancel}
                className="w-full py-4 text-slate-500 font-black text-sm uppercase tracking-[0.3em] hover:text-slate-300 transition-colors"
              >
                Return to Index
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DownloadFlow;

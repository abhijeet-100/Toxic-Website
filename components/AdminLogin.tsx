import React, { useState } from 'react';

// Simulated KeyAuth SDK for Browser Environment
class KeyAuth {
  name: string;
  ownerid: string;
  version: string;

  constructor(config: { name: string; ownerid: string; version: string }) {
    this.name = config.name;
    this.ownerid = config.ownerid;
    this.version = config.version;
  }

  // Mimics the KeyAuth login method
  async login(user: string, pass: string): Promise<boolean> {
    // Simulated credential check
    const MASTER_USER = 'admin';
    const MASTER_PASS = 'TOXIC-ADMIN-2025';
    
    // Simulate network handshake latency
    await new Promise(r => setTimeout(r, 1500));
    return user === MASTER_USER && pass === MASTER_PASS;
  }
}

// Initializing the KeyAuthApp with provided credentials
const KeyAuthApp = new KeyAuth({
  name: "Toxic_Website_admin",
  ownerid: "TGfYWUvSGk",
  version: "1.0",
});

interface AdminLoginProps {
  onSuccess: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'IDLE' | 'VERIFYING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev.slice(-4), msg]);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;

    setStatus('VERIFYING');
    setLogs([]);
    
    addLog(`Target: ${KeyAuthApp.name} v${KeyAuthApp.version}`);
    await new Promise(r => setTimeout(r, 400));
    addLog("Initializing KeyAuth Secure Session...");
    await new Promise(r => setTimeout(r, 400));
    addLog(`Handshaking with Owner: ${KeyAuthApp.ownerid}...`);
    
    try {
      const isAuthorized = await KeyAuthApp.login(username, password);

      if (isAuthorized) {
        addLog("Server: Request Verified. Token generated.");
        setStatus('SUCCESS');
        setTimeout(() => onSuccess(), 1000);
      } else {
        addLog("KeyAuth: Access Denied. Check credentials.");
        setStatus('ERROR');
        setTimeout(() => setStatus('IDLE'), 2000);
      }
    } catch (err) {
      addLog("KeyAuth: Link aborted. Server Unreachable.");
      setStatus('ERROR');
      setTimeout(() => setStatus('IDLE'), 2000);
    }
  };

  return (
    <div className="max-w-md mx-auto py-20 px-6 animate-slide-in">
      <div className="bg-slate-900 border border-white/10 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden">
        {/* Progress Header */}
        <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500/10">
          <div className={`h-full bg-indigo-500 transition-all duration-[2000ms] ${status === 'VERIFYING' ? 'w-full' : 'w-0'}`}></div>
        </div>

        <div className="space-y-8 relative z-10">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto text-white shadow-xl shadow-indigo-500/20">
              <i className={`fas ${status === 'ERROR' ? 'fa-user-slash' : 'fa-user-shield'} text-2xl`}></i>
            </div>
            <h2 className="text-2xl font-black text-white uppercase tracking-widest">Operator Access</h2>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
              ID: {KeyAuthApp.name}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Identity UID */}
            <div className="space-y-2">
              <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Identity UID</label>
              <div className="relative group">
                <i className="fas fa-user absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors"></i>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={status === 'VERIFYING' || status === 'SUCCESS'}
                  placeholder="Username"
                  className={`w-full pl-14 pr-6 py-4 bg-slate-950 border rounded-2xl outline-none text-white transition-all font-bold placeholder:text-slate-700 ${
                    status === 'ERROR' ? 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'border-white/5 focus:border-indigo-500'
                  }`}
                />
              </div>
            </div>

            {/* Access Token */}
            <div className="space-y-2">
              <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Access Token</label>
              <div className="relative group">
                <i className="fas fa-lock absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors"></i>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={status === 'VERIFYING' || status === 'SUCCESS'}
                  placeholder="Password"
                  className={`w-full pl-14 pr-6 py-4 bg-slate-950 border rounded-2xl outline-none text-white transition-all font-bold placeholder:text-slate-700 ${
                    status === 'ERROR' ? 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'border-white/5 focus:border-indigo-500'
                  }`}
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={status === 'VERIFYING' || status === 'SUCCESS'}
              className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.4em] transition-all flex items-center justify-center gap-3 ${
                status === 'VERIFYING' ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 
                status === 'SUCCESS' ? 'bg-emerald-600 text-white' : 
                'bg-white text-slate-950 hover:bg-indigo-500 hover:text-white active:scale-95 shadow-xl'
              }`}
            >
              {status === 'VERIFYING' ? <i className="fas fa-circle-notch fa-spin"></i> : null}
              {status === 'VERIFYING' ? 'Authenticating' : status === 'SUCCESS' ? 'Authorized' : 'Establish Link'}
            </button>
          </form>

          {/* KeyAuth Terminal Output */}
          <div className="bg-slate-950 border border-white/5 p-5 rounded-2xl h-36 font-mono text-[10px] space-y-1.5 overflow-hidden">
            {logs.length === 0 ? (
              <div className="flex flex-col gap-1">
                <span className="text-slate-700 italic">System Ready...</span>
                <span className="text-slate-800 uppercase tracking-tighter">APP: {KeyAuthApp.name}</span>
                <span className="text-slate-800 uppercase tracking-tighter">VER: {KeyAuthApp.version}</span>
              </div>
            ) : (
              logs.map((log, i) => (
                <div key={i} className="flex gap-3">
                  <span className="text-indigo-500/50 shrink-0">[{new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' })}]</span>
                  <span className={log.includes('Denied') || log.includes('Error') ? 'text-red-400' : 'text-slate-400'}>
                    {log}
                  </span>
                </div>
              ))
            )}
            {status === 'VERIFYING' && <span className="inline-block w-2 h-3 bg-indigo-500 animate-pulse ml-1"></span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

import React, { useState, useEffect } from 'react';
import { AppTab, UserProfile } from '../types';
import { api } from '../services/api';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  user: UserProfile;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, user }) => {
  const [isOnline, setIsOnline] = useState<boolean | null>(null);
  const isVendor = user.type === 'Vendor';
  const isPro = user.type === 'Professional';
  const isBride = user.type === 'Bride';

  useEffect(() => {
    const check = async () => {
      const status = await api.checkConnection();
      setIsOnline(status);
    };
    check();
    const interval = setInterval(check, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b px-4 py-3 flex justify-between items-center shadow-sm">
        <div 
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => onTabChange(AppTab.STYLING)}
        >
          <div className="w-10 h-10 bg-maroon rounded-full flex items-center justify-center text-white font-bold text-xl">Z</div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-maroon leading-none">Zoon<span className="text-tilla">Ai</span></h1>
            <div className="flex items-center gap-1 mt-0.5">
              <div className={`w-1.5 h-1.5 rounded-full ${isOnline === true ? 'bg-green-500 animate-pulse' : isOnline === false ? 'bg-orange-500' : 'bg-gray-300'}`}></div>
              <span className="text-[7px] font-black uppercase tracking-widest text-gray-400">
                {isOnline === true ? 'Cloud Active' : isOnline === false ? 'Offline Mode' : 'Syncing...'}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-4 items-center">
          <div className="hidden sm:block text-[10px] font-black text-maroon bg-maroon/5 px-3 py-1 rounded-full uppercase tracking-tighter">
            {user.type} Mode
          </div>
          <button className="text-gray-500 hover:text-maroon transition-colors relative">
            <i className="fa-solid fa-bell text-xl"></i>
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
          </button>
          <div 
            onClick={() => onTabChange(AppTab.PROFILE)}
            className={`w-9 h-9 rounded-full border-2 transition-all cursor-pointer overflow-hidden ${activeTab === AppTab.PROFILE ? 'border-tilla scale-110' : 'border-gray-200'}`}
          >
            <img src={user.avatar || `https://picsum.photos/seed/${user.id}/100`} alt="profile" className="w-full h-full object-cover" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around items-center py-3 px-2 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] z-50">
        <NavButton 
          icon={isBride ? "fa-wand-magic-sparkles" : "fa-palette"} 
          label={isBride ? "AI Styler" : "Creative Lab"} 
          active={activeTab === AppTab.STYLING} 
          onClick={() => onTabChange(AppTab.STYLING)} 
        />
        
        {isBride ? (
          <NavButton 
            icon="fa-magnifying-glass" 
            label="Discover" 
            active={activeTab === AppTab.DISCOVERY} 
            onClick={() => onTabChange(AppTab.DISCOVERY)} 
          />
        ) : (
          <NavButton 
            icon="fa-address-book" 
            label="Leads" 
            active={activeTab === AppTab.DISCOVERY} 
            onClick={() => onTabChange(AppTab.DISCOVERY)} 
          />
        )}

        {isBride ? (
          <NavButton 
            icon="fa-calendar-heart" 
            label="Planner" 
            active={activeTab === AppTab.PLANNER} 
            onClick={() => onTabChange(AppTab.PLANNER)} 
          />
        ) : (
          <NavButton 
            icon={isVendor ? "fa-building-columns" : "fa-rocket"} 
            label={isVendor ? "HQ Console" : "Growth"} 
            active={activeTab === AppTab.DASHBOARD} 
            onClick={() => onTabChange(AppTab.DASHBOARD)} 
          />
        )}

        <NavButton 
          icon="fa-user-circle" 
          label="Profile" 
          active={activeTab === AppTab.PROFILE} 
          onClick={() => onTabChange(AppTab.PROFILE)} 
        />
      </nav>
    </div>
  );
};

const NavButton: React.FC<{ icon: string; label: string; active: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-all duration-200 ${active ? 'text-maroon' : 'text-gray-400'}`}
  >
    <div className={`w-10 h-6 flex items-center justify-center rounded-full transition-colors ${active ? 'bg-maroon/5' : ''}`}>
      <i className={`fa-solid ${icon} ${active ? 'scale-110' : ''}`}></i>
    </div>
    <span className="text-[9px] font-bold uppercase tracking-widest leading-none">{label}</span>
  </button>
);

export default Layout;


import React, { useState } from 'react';
import { View, LayoutMode, User } from '../types';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
  layoutMode: LayoutMode;
  onToggleLayout: () => void;
  user: User;
  setUser: (user: User) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, layoutMode, onToggleLayout, user, setUser, onLogout }) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(user.name);

  const navItems = [
    { id: View.Dashboard, label: '대시보드', icon: 'dashboard' },
    { id: View.Maintenance, label: '정비 기록', icon: 'car_repair' },
    { id: View.CarWash, label: '세차 이력', icon: 'local_car_wash' },
    { id: View.Settings, label: '설정', icon: 'settings' },
  ];

  const handleNameSave = () => {
    setUser({ ...user, name: tempName });
    setIsEditingName(false);
  };

  const isMobile = layoutMode === LayoutMode.Mobile;
  const avatarUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuDs10LuA5eWc_p4nZ0s1OWNYxYETMeJmmoLccmObQk6qQ15lR1KJAMuLLzx6wLI0_HK3k3OPYVmvliEa8eOLy0SruBY9HC-qLN6ZFYOLhIe8QOsVvwYeMVTfJL0K5c8Xlvj3IRvJqSlvFc4wZNlfXA8idRFBtgeRejUlCs7hSffp1HYD_8Vj5cygJgAKeHXhkJNJySCsxPX3Bp-quD_HETouA-ZV98vDf8VNqLuZ20vA5OlZHBC8T-FISQbaGBSwNWOBKo-cEF2JOA";

  if (isMobile) {
    return (
      <aside className="w-full bg-[#0D1218] border-b border-white/5 px-5 py-3.5 z-50 backdrop-blur-md bg-opacity-80">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
             <div 
               className="bg-center bg-no-repeat bg-cover rounded-full h-8 w-8 ring-1 ring-primary ring-offset-1 ring-offset-[#0D1218]" 
               style={{ backgroundImage: `url("${avatarUrl}")` }} 
             />
             <div className="flex flex-col">
                {isEditingName ? (
                  <input 
                    autoFocus
                    className="bg-transparent text-white text-[11px] font-bold border-b border-primary outline-none w-20"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    onBlur={handleNameSave}
                    onKeyDown={(e) => e.key === 'Enter' && handleNameSave()}
                  />
                ) : (
                  <h1 onClick={() => setIsEditingName(true)} className="text-white text-[11px] font-bold leading-none cursor-pointer hover:text-primary transition-colors">{user.name}</h1>
                )}
                <p className="text-primary text-[8px] font-black tracking-widest uppercase">PREMIUM</p>
             </div>
          </div>
          <div className="flex gap-1.5">
            {navItems.slice(0, 3).map((item) => (
              <button 
                key={item.id} 
                onClick={() => setView(item.id)} 
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                  currentView === item.id ? 'bg-primary text-black' : 'text-text-secondary hover:bg-white/5'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
              </button>
            ))}
            <div className="w-[1px] h-4 bg-white/10 mx-1 self-center"></div>
            <button 
              onClick={onToggleLayout}
              className="w-9 h-9 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-black flex items-center justify-center transition-all border border-primary/20"
              title="PC 모드로 전환"
            >
              <span className="material-symbols-outlined text-[18px]">desktop_windows</span>
            </button>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-72 flex flex-col border-r border-border-dark bg-[#0D1218] h-full transition-all duration-500 font-display">
      <div className="flex h-full flex-col justify-between p-6">
        <div className="flex flex-col gap-10">
          <div className="flex items-center gap-4 px-2">
            <div className="relative">
              <div 
                className="bg-center bg-no-repeat bg-cover rounded-full h-12 w-12 ring-2 ring-primary ring-offset-2 ring-offset-background-dark" 
                style={{ backgroundImage: `url("${avatarUrl}")` }}
              />
              <div className="absolute bottom-0 right-0 h-3 w-3 bg-primary rounded-full border-2 border-[#0D1218]"></div>
            </div>
            <div className="flex flex-col">
              {isEditingName ? (
                <input 
                  autoFocus
                  className="bg-transparent text-white text-base font-bold border-b border-primary outline-none w-24"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  onBlur={handleNameSave}
                  onKeyDown={(e) => e.key === 'Enter' && handleNameSave()}
                />
              ) : (
                <h1 onClick={() => setIsEditingName(true)} className="text-white text-base font-bold leading-none mb-1 cursor-pointer hover:text-primary transition-colors">{user.name}</h1>
              )}
              <p className="text-text-secondary text-xs font-medium tracking-wide uppercase">PREMIUM MEMBER</p>
            </div>
          </div>

          <nav className="flex flex-col gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all ${
                  currentView === item.id
                    ? 'bg-primary text-black shadow-[0_0_20px_rgba(226,246,78,0.2)]'
                    : 'text-text-secondary hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined font-light text-[22px]">{item.icon}</span>
                <p className="text-sm font-bold tracking-tight">{item.label}</p>
              </button>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-3 px-2">
          {/* PC Mode button moved above Logout */}
          <button 
            onClick={onToggleLayout}
            className="flex w-full items-center gap-3 px-4 py-3.5 rounded-xl bg-white/5 text-text-secondary hover:text-primary border border-white/5 transition-all group"
          >
            <span className="material-symbols-outlined text-[20px] group-hover:scale-110 transition-transform">{layoutMode === LayoutMode.PC ? 'smartphone' : 'desktop_windows'}</span>
            <p className="text-sm font-bold">{layoutMode === LayoutMode.PC ? '모바일 모드 (9:16)' : 'PC 모드 (16:9)'}</p>
          </button>
          <button 
            onClick={onLogout}
            className="flex w-full items-center gap-3 px-4 py-3.5 rounded-xl text-text-secondary hover:text-white hover:bg-red-500/10 transition-colors group"
          >
            <span className="material-symbols-outlined text-[20px] group-hover:rotate-180 transition-transform duration-500">logout</span>
            <p className="text-sm font-medium">로그아웃</p>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

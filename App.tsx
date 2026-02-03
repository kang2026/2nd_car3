
import React, { useState } from 'react';
import { View, LayoutMode, User } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Maintenance from './pages/Maintenance';
import CarWash from './pages/CarWash';

// 간단한 인메모리 사용자 저장소 (실제 앱에서는 서버/DB 연동)
interface RegisteredUser extends User {
  password: string;
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.Dashboard);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(LayoutMode.Mobile);
  const [user, setUser] = useState<User | null>(null);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  
  // 초기 더미 사용자 데이터
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([
    { username: 'test', password: '123', name: '홍길동', isLoggedIn: false }
  ]);

  const [isSigningUp, setIsSigningUp] = useState(false);
  const [authForm, setAuthForm] = useState({ username: '', password: '', name: '' });
  const [authError, setAuthError] = useState('');

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    // 관리자 로그인 체크
    if (authForm.username === 'Admin' && authForm.password === '9053') {
      setIsAdminLoggedIn(true);
      setUser({ username: 'Admin', name: '관리자', isLoggedIn: true });
      return;
    }

    if (isSigningUp) {
      // 회원가입 로직
      if (registeredUsers.some(u => u.username === authForm.username)) {
        setAuthError('이미 존재하는 아이디입니다.');
        return;
      }
      const newUser: RegisteredUser = {
        username: authForm.username,
        password: authForm.password,
        name: authForm.name || '새 사용자',
        isLoggedIn: true
      };
      setRegisteredUsers([...registeredUsers, newUser]);
      setUser(newUser);
    } else {
      // 로그인 로직
      const foundUser = registeredUsers.find(
        u => u.username === authForm.username && u.password === authForm.password
      );
      if (foundUser) {
        setUser({ ...foundUser, isLoggedIn: true });
      } else {
        setAuthError('회원이 아닙니다. 아이디와 비밀번호를 확인해주세요.');
      }
    }
  };

  const handleLogout = () => {
    setUser(null);
    setIsAdminLoggedIn(false);
    setCurrentView(View.Dashboard);
    setAuthForm({ username: '', password: '', name: '' });
  };

  const renderView = () => {
    if (isAdminLoggedIn) {
      return (
        <div className="p-8 md:p-12 flex flex-col gap-8 animate-in fade-in duration-500">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-black text-white tracking-tight">관리자 패널</h1>
            <p className="text-text-secondary">시스템에 등록된 전체 회원 리스트입니다.</p>
          </div>
          <div className="bg-surface-dark border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl">
            <table className="w-full text-left">
              <thead className="bg-white/5 text-[11px] font-black uppercase tracking-widest text-primary">
                <tr>
                  <th className="p-6">사용자 아이디</th>
                  <th className="p-6">성함</th>
                  <th className="p-6">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {registeredUsers.map((u, i) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors">
                    <td className="p-6 font-mono text-white">{u.username}</td>
                    <td className="p-6 text-text-secondary font-bold">{u.name}</td>
                    <td className="p-6">
                      <span className="px-3 py-1 bg-green-500/10 text-green-400 text-[10px] font-black rounded-full border border-green-500/20">Active</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    switch (currentView) {
      case View.Dashboard:
        return <Dashboard />;
      case View.Maintenance:
        return <Maintenance />;
      case View.CarWash:
        return <CarWash />;
      case View.Settings:
        return <div className="p-12 text-center text-text-secondary">설정 페이지 준비 중...</div>;
      default:
        return <Dashboard />;
    }
  };

  const toggleLayout = () => {
    setLayoutMode(prev => prev === LayoutMode.PC ? LayoutMode.Mobile : LayoutMode.PC);
  };

  if (!user || !user.isLoggedIn) {
    return (
      <div className="min-h-screen bg-background-dark flex items-center justify-center p-6 font-display">
        <div className="w-full max-w-md bg-surface-dark border border-white/5 p-10 rounded-[2.5rem] shadow-2xl animate-in zoom-in-95 duration-500">
          <div className="flex flex-col items-center gap-6 mb-10">
            <div className="w-20 h-20 bg-primary rounded-3xl flex items-center justify-center shadow-glow">
              <span className="material-symbols-outlined text-black text-4xl font-black">directions_car</span>
            </div>
            <div className="text-center">
              <h2 className="text-3xl font-black text-white tracking-tight">DrivePure Premium</h2>
              <p className="text-text-secondary mt-2 font-medium">프리미엄 차량 관리를 시작하세요</p>
            </div>
          </div>

          <form onSubmit={handleAuth} className="flex flex-col gap-5">
            {authError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-xs font-bold animate-pulse text-center">
                {authError}
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">아이디</label>
              <input 
                required
                type="text" 
                placeholder="Username" 
                className="bg-black/40 border border-white/10 rounded-2xl px-5 py-4 text-white outline-none focus:border-primary transition-all font-bold"
                value={authForm.username}
                onChange={(e) => setAuthForm({...authForm, username: e.target.value})}
              />
            </div>
            {isSigningUp && (
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">이름</label>
                <input 
                  required
                  type="text" 
                  placeholder="Full Name" 
                  className="bg-black/40 border border-white/10 rounded-2xl px-5 py-4 text-white outline-none focus:border-primary transition-all font-bold"
                  value={authForm.name}
                  onChange={(e) => setAuthForm({...authForm, name: e.target.value})}
                />
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">비밀번호</label>
              <input 
                required
                type="password" 
                placeholder="Password" 
                className="bg-black/40 border border-white/10 rounded-2xl px-5 py-4 text-white outline-none focus:border-primary transition-all font-bold"
                value={authForm.password}
                onChange={(e) => setAuthForm({...authForm, password: e.target.value})}
              />
            </div>
            <button type="submit" className="bg-primary text-black font-black h-14 rounded-2xl mt-4 shadow-glow hover:scale-[1.02] active:scale-95 transition-all">
              {isSigningUp ? '계정 생성' : '로그인'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button 
              onClick={() => { setIsSigningUp(!isSigningUp); setAuthError(''); }}
              className="text-text-secondary text-sm font-bold hover:text-primary transition-colors"
            >
              {isSigningUp ? '이미 계정이 있으신가요? 로그인' : '처음이신가요? 회원가입'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-0 lg:p-4 overflow-hidden font-display">
      <div 
        className={`bg-background-dark shadow-[0_0_100px_rgba(0,0,0,0.8)] border border-white/5 flex transition-all duration-700 ease-in-out overflow-hidden relative
          ${layoutMode === LayoutMode.PC 
            ? 'w-full h-full max-w-[1600px] max-h-[900px] aspect-[16/9] rounded-none lg:rounded-[2.5rem]' 
            : 'w-full h-full max-w-[480px] max-h-[853px] aspect-[9/16] rounded-none lg:rounded-[3.5rem]'
          }`}
      >
        <div className={`flex w-full h-full ${layoutMode === LayoutMode.Mobile ? 'flex-col' : 'flex-row'}`}>
          <Sidebar 
            currentView={currentView} 
            setView={setCurrentView} 
            layoutMode={layoutMode} 
            onToggleLayout={toggleLayout} 
            user={user}
            setUser={(updatedUser) => setUser({...user, ...updatedUser})}
            onLogout={handleLogout}
          />
          <main className="flex-1 overflow-y-auto h-full relative scroll-smooth bg-background-dark custom-scrollbar">
            {renderView()}
          </main>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(226, 246, 78, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(226, 246, 78, 0.3);
        }
      `}</style>
    </div>
  );
};

export default App;


import React, { useState, useEffect } from 'react';
import { Screen, UserRole, User } from './types';
import Login from './screens/Login';
import Signup from './screens/Signup';
import Home from './screens/Home';
import Shop from './screens/Shop';
import Alerts from './screens/Alerts';
import Profile from './screens/Profile';
import Payments from './screens/Payments';
import IdCard from './screens/IdCard';
import Schedule from './screens/Schedule';
import Stats from './screens/Stats';
import QRPayment from './screens/QRPayment';
import Confirmation from './screens/Confirmation';
import Admin from './screens/Admin';
import Rules from './screens/Rules';
import { motion, AnimatePresence } from 'motion/react';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [isOverdue, setIsOverdue] = useState(true);

  // Simple persistence check
  useEffect(() => {
    const savedRole = localStorage.getItem('hope_fc_role');
    const currentUserId = localStorage.getItem('hope_fc_current_user_id');
    
    if (savedRole && currentUserId) {
      setUserRole(savedRole as UserRole);
      setCurrentScreen('home');
    }
  }, []);

  const handleLogin = (role: UserRole) => {
    setUserRole(role);
    localStorage.setItem('hope_fc_role', role || '');
    setCurrentScreen('home');
  };

  const handleLogout = () => {
    setUserRole(null);
    localStorage.removeItem('hope_fc_role');
    localStorage.removeItem('hope_fc_current_user_id');
    localStorage.removeItem('hope_fc_user_data');
    setCurrentScreen('login');
  };

  // STAFF logic: Admins and Coaches don't pay mensualities and bypass blocks
  const isStaff = userRole === 'ADMIN' || userRole === 'COACH';

  const renderScreen = () => {
    if (!userRole && !['login', 'signup'].includes(currentScreen)) {
      return <Login onLogin={handleLogin} onNavigate={setCurrentScreen} />;
    }

    switch (currentScreen) {
      case 'login': return <Login onLogin={handleLogin} onNavigate={setCurrentScreen} />;
      case 'signup': return <Signup onNavigate={setCurrentScreen} onRegisterSuccess={() => handleLogin('PLAYER')} />;
      case 'home': return <Home onNavigate={setCurrentScreen} isOverdue={isStaff ? false : isOverdue} isAdmin={userRole === 'ADMIN'} onLogout={handleLogout} />;
      case 'shop': return <Shop onNavigate={setCurrentScreen} />;
      case 'alerts': return <Alerts onNavigate={setCurrentScreen} />;
      case 'profile': return <Profile onNavigate={setCurrentScreen} onLogout={handleLogout} />;
      case 'payments': return <Payments onNavigate={setCurrentScreen} isAdmin={userRole === 'ADMIN'} />;
      case 'id-card': return <IdCard onNavigate={setCurrentScreen} isOverdue={isStaff ? false : isOverdue} />;
      case 'schedule': return <Schedule onNavigate={setCurrentScreen} />;
      case 'stats': return <Stats onNavigate={setCurrentScreen} />;
      case 'qr-payment': return <QRPayment onNavigate={setCurrentScreen} />;
      case 'confirmation': return <Confirmation onNavigate={setCurrentScreen} />;
      case 'admin': return <Admin onNavigate={setCurrentScreen} />;
      case 'rules': return <Rules onNavigate={setCurrentScreen} />;
      default: return <Home onNavigate={setCurrentScreen} isOverdue={isStaff ? false : isOverdue} isAdmin={userRole === 'ADMIN'} onLogout={handleLogout} />;
    }
  };

  return (
    <div className="flex justify-center bg-gray-100 min-h-screen">
      <div className="w-full max-w-md bg-white min-h-screen shadow-2xl relative flex flex-col overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScreen}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
        
        {/* Navigation Bar - Only show if logged in and not on specific screens */}
        {userRole && !['id-card', 'qr-payment', 'confirmation', 'admin', 'login', 'signup'].includes(currentScreen) && (
          <nav className="fixed bottom-0 w-full max-w-md bg-white/90 dark:bg-slate-900/90 ios-blur border-t border-slate-200 dark:border-slate-800 px-6 py-3 pb-8 flex justify-between items-center z-50">
            <button 
              onClick={() => setCurrentScreen('home')}
              className={`flex flex-col items-center gap-1 ${currentScreen === 'home' ? 'text-primary' : 'text-slate-400'}`}
            >
              <span className="material-icons-round">home</span>
              <span className="text-[10px] font-bold uppercase">Inicio</span>
            </button>
            <button 
              onClick={() => setCurrentScreen('shop')}
              className={`flex flex-col items-center gap-1 ${currentScreen === 'shop' ? 'text-primary' : 'text-slate-400'}`}
            >
              <span className="material-icons-round">shopping_bag</span>
              <span className="text-[10px] font-bold uppercase">Tienda</span>
            </button>
            <div className="relative -mt-10">
              <button 
                onClick={() => setCurrentScreen('stats')}
                className="bg-primary text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg border-4 border-white active:scale-90 transition-transform"
              >
                <span className="material-icons-round text-3xl">analytics</span>
              </button>
            </div>
            <button 
              onClick={() => setCurrentScreen('alerts')}
              className={`flex flex-col items-center gap-1 ${currentScreen === 'alerts' ? 'text-primary' : 'text-slate-400'} relative`}
            >
              <span className="material-icons-round">notifications</span>
              {isOverdue && !isStaff && <span className="absolute top-0 right-1 w-2 h-2 bg-accent rounded-full border border-white"></span>}
              <span className="text-[10px] font-bold uppercase">Alertas</span>
            </button>
            <button 
              onClick={() => setCurrentScreen('profile')}
              className={`flex flex-col items-center gap-1 ${currentScreen === 'profile' ? 'text-primary' : 'text-slate-400'}`}
            >
              <span className="material-icons-round">person</span>
              <span className="text-[10px] font-bold uppercase">Perfil</span>
            </button>
          </nav>
        )}
      </div>
    </div>
  );
};

export default App;

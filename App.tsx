
import React, { useState, useEffect, useCallback } from 'react';
import { Screen, UserRole, User, PaymentRecord, AppNotification, TrainingSchedule } from './types';
import Login from './screens/Login';
import Signup from './screens/Signup';
import Home from './screens/Home';
import Shop from './screens/Shop';
import Announcements from './screens/Announcements';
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
import { getSchedules } from './constants';

interface PushNotificationData {
  id: string;
  title: string;
  message: string;
  type: 'payment' | 'schedule' | 'info';
  icon: string;
}

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [isOverdue, setIsOverdue] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [activePush, setActivePush] = useState<PushNotificationData | null>(null);

  // Monthly Automation: Generate payments for all players and parents (Bolivia Time UTC-4)
  useEffect(() => {
    const runAutomation = () => {
      const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
      const now = new Date();
      // Bolivia is UTC-4. We adjust the UTC time to Bolivia time.
      const boliviaTime = new Date(now.getTime() - (4 * 60 * 60 * 1000));
      const currentMonthYear = `${monthNames[boliviaTime.getMonth()]} ${boliviaTime.getFullYear()}`;
      const lastGen = localStorage.getItem('hope_fc_last_generation_month');

      if (lastGen !== currentMonthYear) {
        const users: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
        const monthlyFee = localStorage.getItem('hope_fc_monthly_fee') || '350';
        
        const updatedUsers = users.map(user => {
          if (user.role === 'PLAYER' || user.role === 'PARENT') {
            // Avoid duplicate generation for the same month if somehow triggered twice
            const hasThisMonth = (user.payments || []).some(p => p.month === currentMonthYear);
            if (hasThisMonth) return user;

            const newPayment: PaymentRecord = {
              id: `auto-${Date.now()}-${user.id}`,
              month: currentMonthYear,
              dueDate: `05 ${currentMonthYear.substring(0, 3)}.`,
              amount: `${monthlyFee} Bs.`,
              status: 'PENDIENTE'
            };
            
            const newNotif: AppNotification = {
              id: `notif-${Date.now()}-${user.id}`,
              title: `Nueva Mensualidad: ${currentMonthYear}`,
              message: `Se ha generado el cargo de ${monthlyFee} Bs. Evita recargos pagando antes del día 5.`,
              time: boliviaTime.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
              type: 'payment',
              status: 'PENDIENTE'
            };

            return {
              ...user,
              payments: [newPayment, ...(user.payments || [])],
              notifications: [newNotif, ...(user.notifications || [])]
            };
          }
          return user;
        });
        
        localStorage.setItem('hope_fc_users_list', JSON.stringify(updatedUsers));
        localStorage.setItem('hope_fc_last_generation_month', currentMonthYear);
        window.dispatchEvent(new Event('storage'));
      }
    };

    runAutomation();
  }, []);

  // Check for overdue payments
  useEffect(() => {
    const checkOverdue = () => {
      const currentUserId = localStorage.getItem('hope_fc_current_user_id');
      if (currentUserId) {
        const users: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
        const currentUser = users.find(u => u.id === currentUserId);
        if (currentUser && currentUser.payments) {
          const hasOverdue = currentUser.payments.some(p => p.status === 'ATRASADO');
          setIsOverdue(hasOverdue);
        } else {
          setIsOverdue(false);
        }
      }
    };

    checkOverdue();
    window.addEventListener('storage', checkOverdue);
    return () => window.removeEventListener('storage', checkOverdue);
  }, [currentScreen]);

  // Scroll detection for navigation bar
  useEffect(() => {
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      // Only handle elements that are scrollable
      if (target.scrollHeight <= target.clientHeight) return;
      
      const currentScrollY = target.scrollTop;
      
      if (currentScrollY > lastScrollY && currentScrollY > 80) {
        setIsVisible(false);
      } else if (currentScrollY < lastScrollY) {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, [lastScrollY]);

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

  // Push Notification Logic
  const triggerPush = useCallback((data: Omit<PushNotificationData, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    setActivePush({ ...data, id });
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      setActivePush(current => current?.id === id ? null : current);
    }, 5000);
  }, []);

  useEffect(() => {
    if (!userRole || currentScreen === 'login' || currentScreen === 'signup') return;

    const checkTriggers = () => {
      const currentUserId = localStorage.getItem('hope_fc_current_user_id');
      if (!currentUserId) return;

      const users: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
      const currentUser = users.find(u => u.id === currentUserId);
      if (!currentUser) return;

      const now = new Date();
      const boliviaTime = new Date(now.getTime() - (4 * 60 * 60 * 1000));
      const day = boliviaTime.getDate();
      const hour = boliviaTime.getHours();

      // 1. Payment Reminder (Days 1-5 of the month)
      if (day >= 1 && day <= 5) {
        const hasPending = (currentUser.payments || []).some(p => p.status === 'PENDIENTE');
        if (hasPending) {
          const lastReminder = localStorage.getItem(`hope_fc_reminder_payment_${boliviaTime.getMonth()}_${day}`);
          if (!lastReminder) {
            triggerPush({
              title: 'Recordatorio de Pago',
              message: 'Tu mensualidad vence pronto. Paga antes del día 5 para evitar recargos.',
              type: 'payment',
              icon: 'payments'
            });
            localStorage.setItem(`hope_fc_reminder_payment_${boliviaTime.getMonth()}_${day}`, 'true');
          }
        }
      }

      // 2. Schedule Reminder (If there's training today)
      const schedules = getSchedules();
      const userCategory = currentUser.category;
      const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const todayName = dayNames[boliviaTime.getDay()];

      const todaySchedules = schedules.filter(s => s.category === userCategory && s.days.includes(todayName));
      
      if (todaySchedules.length > 0) {
        const lastScheduleReminder = localStorage.getItem(`hope_fc_reminder_schedule_${boliviaTime.toDateString()}`);
        if (!lastScheduleReminder && hour >= 8 && hour <= 10) { // Remind in the morning
          triggerPush({
            title: '¡Hoy hay Entrenamiento!',
            message: `Recuerda asistir a tu sesión de hoy: ${todaySchedules[0].time}.`,
            type: 'schedule',
            icon: 'event'
          });
          localStorage.setItem(`hope_fc_reminder_schedule_${boliviaTime.toDateString()}`, 'true');
        }
      }
    };

    // Check every minute
    const interval = setInterval(checkTriggers, 60000);
    checkTriggers(); // Initial check

    const handleManualTrigger = (e: any) => {
      if (e.detail) triggerPush(e.detail);
    };

    window.addEventListener('hope_fc_trigger_push', handleManualTrigger);

    return () => {
      clearInterval(interval);
      window.removeEventListener('hope_fc_trigger_push', handleManualTrigger);
    };
  }, [userRole, currentScreen, triggerPush]);

  // STAFF logic: Admins and Coaches don't pay mensualities and bypass blocks
  const isStaff = userRole === 'ADMIN' || userRole === 'COACH';

  const renderScreen = () => {
    if (!userRole && !['login', 'signup'].includes(currentScreen)) {
      return <Login onLogin={handleLogin} onNavigate={setCurrentScreen} />;
    }

    const restrictedForStaff: Screen[] = ['shop', 'payments', 'qr-payment', 'confirmation', 'stats'];
    if (isStaff && restrictedForStaff.includes(currentScreen)) {
      setCurrentScreen('home');
      return <Home onNavigate={setCurrentScreen} isOverdue={false} isAdmin={userRole === 'ADMIN'} onLogout={handleLogout} />;
    }

    switch (currentScreen) {
      case 'login': return <Login onLogin={handleLogin} onNavigate={setCurrentScreen} />;
      case 'signup': return <Signup onNavigate={setCurrentScreen} onRegisterSuccess={(role) => handleLogin(role)} />;
      case 'home': return <Home onNavigate={setCurrentScreen} isOverdue={isStaff ? false : isOverdue} isAdmin={userRole === 'ADMIN'} onLogout={handleLogout} />;
      case 'shop': return <Shop onNavigate={setCurrentScreen} />;
      case 'announcements': return <Announcements onNavigate={setCurrentScreen} user={JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]').find((u: any) => u.id === localStorage.getItem('hope_fc_current_user_id')) || null} />;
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
        {/* Push Notification Overlay */}
        <AnimatePresence>
          {activePush && (
            <motion.div
              initial={{ y: -100, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -100, opacity: 0, scale: 0.9 }}
              className="fixed top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-[380px] z-[1000] cursor-pointer"
              onClick={() => {
                if (activePush.type === 'payment') setCurrentScreen('payments');
                if (activePush.type === 'schedule') setCurrentScreen('schedule');
                setActivePush(null);
              }}
            >
              <div className="bg-white/90 backdrop-blur-2xl border border-white/40 p-4 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.2)] flex items-center gap-4 ring-1 ring-black/5">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  activePush.type === 'payment' ? 'bg-accent text-white' : 
                  activePush.type === 'schedule' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  <span className="material-icons-round text-2xl">{activePush.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-0.5">
                    <h4 className="text-xs font-black uppercase tracking-widest text-primary truncate">{activePush.title}</h4>
                    <span className="text-[8px] font-bold text-slate-400 uppercase">Ahora</span>
                  </div>
                  <p className="text-[11px] font-bold text-slate-600 leading-tight line-clamp-2">{activePush.message}</p>
                </div>
                <div className="w-1 h-8 bg-slate-200 rounded-full shrink-0"></div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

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
        <AnimatePresence>
          {userRole && !['id-card', 'qr-payment', 'confirmation', 'admin', 'login', 'signup'].includes(currentScreen) && (
            <motion.nav 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: isVisible ? 0 : 100, opacity: isVisible ? 1 : 0 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={`fixed bottom-8 left-1/2 -translate-x-1/2 w-[92%] ${isStaff ? 'max-w-[320px]' : 'max-w-[440px]'} bg-white/70 backdrop-blur-3xl border border-white/50 px-2 py-2 rounded-[3rem] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3)] flex justify-around items-center z-50 ring-1 ring-black/5`}
            >
              <button 
                onClick={() => setCurrentScreen('home')}
                className={`flex-1 flex flex-col items-center gap-1 py-3 relative z-10 transition-all duration-300 active:scale-90 ${currentScreen === 'home' ? 'text-primary' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <div className="relative flex flex-col items-center">
                  {currentScreen === 'home' && (
                    <motion.div 
                      layoutId="nav-active-pill"
                      className="absolute -inset-x-6 -inset-y-2 bg-primary/10 rounded-full -z-10"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <span className="material-icons-round text-2xl">home</span>
                  <span className="text-[8px] font-black uppercase tracking-widest">Inicio</span>
                </div>
              </button>

              {!isStaff && (
                <button 
                  onClick={() => setCurrentScreen('shop')}
                  className={`flex-1 flex flex-col items-center gap-1 py-3 relative z-10 transition-all duration-300 active:scale-90 ${currentScreen === 'shop' ? 'text-primary' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <div className="relative flex flex-col items-center">
                    {currentScreen === 'shop' && (
                      <motion.div 
                        layoutId="nav-active-pill"
                        className="absolute -inset-x-6 -inset-y-2 bg-primary/10 rounded-full -z-10"
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                    <span className="material-icons-round text-2xl">shopping_bag</span>
                    <span className="text-[8px] font-black uppercase tracking-widest">Tienda</span>
                  </div>
                </button>
              )}

              {!isStaff && (
                <div className="relative -mt-16 px-1">
                  <button 
                    onClick={() => setCurrentScreen('stats')}
                    className="bg-primary text-white w-16 h-16 rounded-[2.2rem] flex items-center justify-center shadow-[0_20px_40px_rgba(26,24,81,0.4)] border-[6px] border-white active:scale-90 transition-all duration-500 hover:rotate-12 group"
                  >
                    <span className="material-icons-round text-3xl group-hover:scale-110 transition-transform">analytics</span>
                  </button>
                </div>
              )}

              <button 
                onClick={() => setCurrentScreen('announcements')}
                className={`flex-1 flex flex-col items-center gap-1 py-3 relative z-10 transition-all duration-300 active:scale-90 ${currentScreen === 'announcements' ? 'text-primary' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <div className="relative flex flex-col items-center">
                  {currentScreen === 'announcements' && (
                    <motion.div 
                      layoutId="nav-active-pill"
                      className="absolute -inset-x-6 -inset-y-2 bg-primary/10 rounded-full -z-10"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <span className="material-icons-round text-2xl">campaign</span>
                  <span className="text-[8px] font-black uppercase tracking-widest">Noticias</span>
                </div>
              </button>

              <button 
                onClick={() => setCurrentScreen('profile')}
                className={`flex-1 flex flex-col items-center gap-1 py-3 relative z-10 transition-all duration-300 active:scale-90 ${currentScreen === 'profile' ? 'text-primary' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <div className="relative flex flex-col items-center">
                  {currentScreen === 'profile' && (
                    <motion.div 
                      layoutId="nav-active-pill"
                      className="absolute -inset-x-6 -inset-y-2 bg-primary/10 rounded-full -z-10"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <span className="material-icons-round text-2xl">person</span>
                  <span className="text-[8px] font-black uppercase tracking-widest">Perfil</span>
                </div>
              </button>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default App;

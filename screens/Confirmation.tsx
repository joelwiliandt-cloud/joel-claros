
import React, { useState, useEffect } from 'react';
import { Screen, User, AppNotification } from '../types';
import { getMonthlyFee } from '../constants';

interface ConfirmationProps {
  onNavigate: (screen: Screen) => void;
}

const Confirmation: React.FC<ConfirmationProps> = ({ onNavigate }) => {
  const [monthlyFee, setMonthlyFee] = useState(getMonthlyFee());
  const [order, setOrder] = useState<any>(null);
  const [paidAmount, setPaidAmount] = useState<string>('');
  const [paidMonthsList, setPaidMonthsList] = useState<string[]>([]);

  useEffect(() => {
    const pendingOrder = localStorage.getItem('hope_fc_pending_order');
    if (pendingOrder) {
      const parsedOrder = JSON.parse(pendingOrder);
      setOrder(parsedOrder);
      setPaidAmount(parsedOrder.total + ' Bs.');
    }

    // Process Payment if it's a mensuality
    const pendingPaymentId = localStorage.getItem('hope_fc_pending_payment_id');
    const currentUserId = localStorage.getItem('hope_fc_current_user_id');
    
    if (pendingPaymentId && currentUserId && !pendingOrder) {
      const users: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
      const currentUserIndex = users.findIndex(u => u.id === currentUserId);
      
      if (currentUserIndex !== -1) {
        const currentUser = users[currentUserIndex];
        const updatedPayments = [...(currentUser.payments || [])];
        let paidMonths: string[] = [];
        let total = 0;
        
        if (pendingPaymentId === 'ALL') {
          updatedPayments.forEach((p, idx) => {
            if (p.status !== 'PAGADO') {
              const amountVal = parseInt(p.amount.replace(/[^0-9]/g, '')) || 0;
              total += amountVal;
              updatedPayments[idx] = {
                ...p,
                status: 'PAGADO',
                paymentDate: new Date().toLocaleString('es-BO'),
                method: 'Pago Simple QR',
                transactionId: `QR-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
              };
              paidMonths.push(p.month);
            }
          });
        } else {
          const paymentIndex = updatedPayments.findIndex(p => p.id === pendingPaymentId);
          if (paymentIndex !== -1) {
            const payment = updatedPayments[paymentIndex];
            const amountVal = parseInt(payment.amount.replace(/[^0-9]/g, '')) || 0;
            total += amountVal;
            updatedPayments[paymentIndex] = {
              ...payment,
              status: 'PAGADO',
              paymentDate: new Date().toLocaleString('es-BO'),
              method: 'Pago Simple QR',
              transactionId: `QR-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
            };
            paidMonths.push(payment.month);
          }
        }
        
        if (paidMonths.length > 0) {
          setPaidAmount(total + ' Bs.');
          setPaidMonthsList(paidMonths);
          users[currentUserIndex] = {
            ...currentUser,
            payments: updatedPayments
          };
          
          // Notify Admin
          const adminIndex = users.findIndex(u => u.role === 'ADMIN');
          if (adminIndex !== -1) {
            const admin = users[adminIndex];
            const adminNotif: AppNotification = {
              id: `admin-notif-${Date.now()}`,
              title: 'Nuevo Pago Recibido',
              message: `El usuario ${currentUser.name} ha pagado: ${paidMonths.join(', ')}.`,
              time: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
              type: 'payment',
              status: 'PENDIENTE'
            };
            users[adminIndex] = {
              ...admin,
              notifications: [adminNotif, ...(admin.notifications || [])]
            };
          }

          localStorage.setItem('hope_fc_users_list', JSON.stringify(users));
          localStorage.setItem('hope_fc_user_data', JSON.stringify(users[currentUserIndex]));
          localStorage.removeItem('hope_fc_pending_payment_id');
          window.dispatchEvent(new Event('storage'));
        }
      }
    }

    const handleStorageChange = () => {
      setMonthlyFee(getMonthlyFee());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleGoHome = () => {
    localStorage.removeItem('hope_fc_pending_order');
    onNavigate('home');
  };

  const downloadCurrentReceipt = () => {
    let invoiceContent = '';
    const dateStr = new Date().toLocaleString();
    
    const userDataStr = localStorage.getItem('hope_fc_user_data');
    const userData = userDataStr ? JSON.parse(userDataStr) : null;
    const userName = userData?.name || 'Alumno Hope FC';
    const userCategory = userData?.category || 'Alumno Regular';
    const userRole = userData?.role || 'PLAYER';

    if (order) {
      invoiceContent = `
========================================
       HOPE FC ACADEMY - BOLIVIA
           RECIBO DE VENTA
========================================
ID PEDIDO: ${order.id}
FECHA: ${dateStr}
CLIENTE: ${userName} (${userRole === 'PARENT' ? 'Padre/Tutor' : 'Jugador'})
----------------------------------------
PRODUCTOS:
${order.items.map((item: any) => `- ${item.name}: ${item.price}`).join('\n')}
----------------------------------------
TOTAL: ${order.total} Bs.
METODO: Pago Simple QR
ESTADO: COMPLETADO
----------------------------------------
Gracias por tu compra en la tienda oficial.
"Formando campeones para la vida"
========================================
      `;
    } else {
      invoiceContent = `
========================================
       HOPE FC ACADEMY - BOLIVIA
           RECIBO OFICIAL
========================================
ID RECIBO: #HOPE-${Date.now().toString().slice(-9)}
FECHA PAGO: ${dateStr}
${userRole === 'PARENT' ? 'PADRE/TUTOR' : 'ALUMNO'}: ${userName}
CATEGORIA: ${userCategory}
----------------------------------------
CONCEPTO: Mensualidad
MONTO: ${monthlyFee} Bs.
METODO: Pago Simple QR
ESTADO: PAGADO
----------------------------------------
Gracias por ser parte de nuestra familia.
"Formando campeones para la vida"
========================================
      `;
    }

    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = order ? `Recibo_Venta_HOPEFC_${order.id}.txt` : `Recibo_HOPEFC_${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const displayAmount = paidAmount || (order ? `${order.total} Bs.` : `${monthlyFee} Bs.`);
  const displayConcept = order ? 'Compra en Tienda' : (paidMonthsList.length > 1 ? 'Múltiples Mensualidades' : 'Mensualidad');
  const displayRef = order ? order.id : `#HOPE-${Date.now().toString().slice(-9)}`;

  return (
    <div className="flex-1 bg-background-light min-h-screen flex flex-col">
      <header className="flex items-center p-4 justify-between bg-transparent">
        <button onClick={handleGoHome} className="text-primary p-2">
          <span className="material-icons-round">arrow_back_ios_new</span>
        </button>
        <h2 className="text-primary text-lg font-black flex-1 text-center pr-10 uppercase tracking-tighter">Confirmación</h2>
      </header>

      <main className="flex-1 flex flex-col items-center px-6 pt-10">
        <div className="mb-12 flex justify-center">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center border-2 border-secondary shadow-xl animate-bounce">
            <span className="material-icons-round text-primary text-5xl">sports_soccer</span>
          </div>
        </div>

        <div className="flex flex-col items-center mb-10">
          <div className="w-28 h-28 bg-success rounded-full flex items-center justify-center shadow-2xl shadow-success/30 mb-8 scale-110">
            <span className="material-icons-round text-white text-6xl">check_circle</span>
          </div>
          <h1 className="text-primary text-4xl font-black mb-3 text-center uppercase tracking-tighter">¡Pago Exitoso!</h1>
          <p className="text-slate-500 text-base text-center max-w-[280px] font-medium leading-tight">
            {order ? 'Tu pedido ha sido procesado correctamente.' : (paidMonthsList.length > 0 ? `Se ha registrado el pago de: ${paidMonthsList.join(', ')}.` : 'Tu mensualidad ha sido registrada correctamente.')}
          </p>
        </div>

        <div className="w-full bg-white rounded-[2.5rem] p-8 shadow-2xl mb-10 border border-slate-50">
          <div className="flex flex-col items-center border-b border-gray-100 pb-6 mb-6">
            <span className="text-slate-400 text-[10px] uppercase tracking-[0.3em] font-bold mb-1">Monto Total</span>
            <h2 className="text-primary text-5xl font-black tracking-tighter">{displayAmount}</h2>
          </div>
          <div className="space-y-5">
            {[
              { label: 'Fecha', val: new Date().toLocaleDateString() },
              { label: 'Referencia', val: displayRef },
              { label: 'Concepto', val: displayConcept },
              { label: 'Método', val: 'Pago Simple QR' }
            ].map((row, i) => (
              <div key={i} className="flex justify-between items-center">
                <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">{row.label}</span>
                <span className="text-primary text-sm font-black tracking-tight">{row.val}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full h-24 bg-primary/5 rounded-3xl flex items-center justify-center mb-10 overflow-hidden relative">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-secondary via-transparent to-transparent"></div>
          <div className="flex gap-4 items-center">
            <span className="material-icons-round text-primary/40 text-4xl">receipt_long</span>
            <span className="text-primary/60 text-sm font-black italic tracking-widest uppercase">Formando Campeones</span>
          </div>
        </div>
      </main>

      <footer className="p-6 space-y-3 pb-12">
        <button 
          onClick={downloadCurrentReceipt}
          className="w-full bg-primary hover:bg-primary/90 text-white font-black py-5 rounded-[2rem] shadow-2xl flex items-center justify-center gap-3 transition-transform active:scale-95 uppercase text-sm tracking-widest"
        >
          <span className="material-icons-round">file_download</span>
          Descargar Recibo
        </button>
        <button 
          onClick={handleGoHome}
          className="w-full bg-white text-primary font-black py-5 rounded-[2rem] border-2 border-primary shadow-sm active:bg-gray-50 transition-transform uppercase text-sm tracking-widest"
        >
          Volver al Inicio
        </button>
      </footer>
    </div>
  );
};

export default Confirmation;

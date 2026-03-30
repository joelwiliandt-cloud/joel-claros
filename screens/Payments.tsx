
import React, { useState, useEffect } from 'react';
import { Screen, PaymentRecord, User } from '../types';
import { MOCK_PAYMENTS, getLogo, getMonthlyFee, getWhatsAppNumber } from '../constants';

interface PaymentsProps {
  onNavigate: (screen: Screen) => void;
  isAdmin?: boolean;
}

const Payments: React.FC<PaymentsProps> = ({ onNavigate, isAdmin }) => {
  const LOGO_URL = getLogo();
  const [monthlyFee, setMonthlyFee] = useState(getMonthlyFee());
  const [whatsAppNumber, setWhatsAppNumber] = useState(getWhatsAppNumber());
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);
  const [userPayments, setUserPayments] = useState<PaymentRecord[]>([]);

  useEffect(() => {
    const loadUserPayments = () => {
      const currentUserId = localStorage.getItem('hope_fc_current_user_id');
      if (currentUserId) {
        const users: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
        const currentUser = users.find(u => u.id === currentUserId);
        if (currentUser && currentUser.payments) {
          setUserPayments(currentUser.payments);
        }
      }
    };

    loadUserPayments();
    
    const handleStorageChange = () => {
      setMonthlyFee(getMonthlyFee());
      setWhatsAppNumber(getWhatsAppNumber());
      loadUserPayments();
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const downloadAdminReport = () => {
    const date = new Date().toLocaleDateString();
    let totalRecaudado = 0;
    
    const allUsers: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
    const allPayments: PaymentRecord[] = allUsers.flatMap(u => u.payments || []);

    let reportContent = `
==============================================
       HOPE FC ACADEMY - REPORTE DE PAGOS
              (ADMINISTRATIVO)
==============================================
FECHA DE GENERACIÓN: ${date}
ESTADO: CONSOLIDADO MENSUAL
----------------------------------------------
DETALLE DE TRANSACCIONES (TODOS LOS USUARIOS):
----------------------------------------------
`;

    allPayments.forEach(p => {
      const amountValue = parseInt(p.amount.replace(/[^0-9]/g, '')) || 0;
      if (p.status === 'PAGADO') totalRecaudado += amountValue;
      
      reportContent += `
MES: ${p.month.padEnd(10)} | MONTO: ${p.amount.padEnd(8)} | ESTADO: ${p.status.padEnd(10)}
ID: ${p.transactionId || 'N/A'}
FECHA: ${p.paymentDate || 'Pendiente'}
----------------------------------------------`;
    });

    reportContent += `
----------------------------------------------
RESUMEN FINAL:
TOTAL RECAUDADO (CONFIRMADO): ${totalRecaudado} Bs.
PENDIENTES DE COBRO: ${allPayments.filter(p => p.status !== 'PAGADO').length} mensualidades.
==============================================
    `;

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Reporte_Recaudacion_HOPEFC_${date.replace(/\//g, '-')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadInvoice = (payment: PaymentRecord) => {
    const userDataStr = localStorage.getItem('hope_fc_user_data');
    const userData = userDataStr ? JSON.parse(userDataStr) : null;
    const userName = userData?.name || 'Alumno Hope FC';
    const userCategory = userData?.category || 'Alumno Regular';
    const userRole = userData?.role || 'PLAYER';

    const invoiceContent = `
========================================
       HOPE FC ACADEMY - BOLIVIA
           RECIBO OFICIAL
========================================
ID RECIBO: ${payment.transactionId || 'TEMP-' + Math.floor(Math.random() * 100000)}
FECHA PAGO: ${payment.paymentDate || 'N/A'}
${userRole === 'PARENT' ? 'PADRE/TUTOR' : 'ALUMNO'}: ${userName}
CATEGORIA: ${userCategory}
----------------------------------------
CONCEPTO: Mensualidad ${payment.month}
MONTO: ${payment.amount}
METODO: ${payment.method || 'Efectivo/Otros'}
ESTADO: ${payment.status}
----------------------------------------
Gracias por ser parte de nuestra familia.
"Formando campeones para la vida"
========================================
    `;
    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Recibo_HOPEFC_${payment.month.replace(/\s/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const pendingCount = userPayments.filter(p => p.status !== 'PAGADO').length;
  const totalPending = userPayments
    .filter(p => p.status !== 'PAGADO')
    .reduce((acc, p) => acc + (parseInt(p.amount.replace(/[^0-9]/g, '')) || 0), 0);

  const handlePayNow = (paymentId?: string) => {
    if (paymentId) {
      localStorage.setItem('hope_fc_pending_payment_id', paymentId);
    } else {
      localStorage.setItem('hope_fc_pending_payment_id', 'ALL');
    }
    onNavigate('qr-payment');
  };

  return (
    <div className="flex-1 bg-background-light overflow-y-auto pb-32 text-slate-900">
      <header className="sticky top-0 z-50 bg-background-light/80 ios-blur px-4 py-4 flex flex-col items-center border-b border-slate-200">
        <div className="h-16 w-16 mb-2 flex items-center justify-center overflow-hidden">
          <img alt="HOPE FC Logo" className="w-full h-full object-contain" src={LOGO_URL} />
        </div>
        <h1 className="text-xl font-black text-primary uppercase tracking-tight">Gestión de Pagos</h1>
      </header>

      <main className="p-4">
        {isAdmin && (
          <section className="mb-6 animate-in fade-in slide-in-from-top-4 duration-500">
             <button 
              onClick={downloadAdminReport}
              className="w-full bg-primary text-secondary font-black py-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-primary/20 active:scale-[0.98] transition-all border-b-4 border-primary/50"
             >
               <span className="material-icons-round text-2xl">assessment</span>
               <span className="uppercase tracking-widest text-sm">Descargar Reporte General</span>
             </button>
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest text-center mt-3">
               Función exclusiva de Administrador
             </p>
          </section>
        )}

        <section className="bg-primary rounded-[2.5rem] p-8 mb-8 shadow-2xl shadow-primary/30 text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-700">
            <span className="material-icons-round text-[140px]">account_balance_wallet</span>
          </div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-8">
              <div>
                <p className="text-blue-100/60 text-[10px] font-black uppercase tracking-[0.3em] mb-1">Saldo Pendiente Total</p>
                <div className="flex items-baseline gap-2">
                  <h2 className="text-6xl font-black tracking-tighter">{totalPending}</h2>
                  <span className="text-xl font-bold opacity-60">Bs.</span>
                </div>
              </div>
              <div className="bg-secondary text-primary w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center">
                <span className="material-icons-round text-3xl">receipt</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              <button 
                onClick={() => onNavigate('qr-payment')}
                className="w-full bg-secondary hover:bg-yellow-400 text-primary font-black py-5 rounded-2xl flex items-center justify-center gap-3 active:scale-[0.97] transition-all shadow-xl uppercase text-xs tracking-widest"
              >
                <span className="material-icons-round text-xl">qr_code_2</span>
                Pagar con QR Simple
              </button>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => window.open(`https://wa.me/${whatsAppNumber.replace(/\D/g, '')}?text=Hola,%20quisiera%20informar%20un%20pago%20de%20mensualidad.`, '_blank')}
                  className="bg-white/10 hover:bg-white/20 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2 active:scale-[0.97] transition-all border border-white/10 uppercase text-[10px] tracking-widest"
                >
                  <span className="material-icons-round text-lg">chat</span>
                  WhatsApp
                </button>
                <button 
                  onClick={() => alert("Información de transferencia: Banco Unión - Cta: 123456789 - HOPE FC")}
                  className="bg-white/10 hover:bg-white/20 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2 active:scale-[0.97] transition-all border border-white/10 uppercase text-[10px] tracking-widest"
                >
                  <span className="material-icons-round text-lg">account_balance</span>
                  Transferencia
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-black text-primary flex items-center gap-2 uppercase tracking-tight">
            <span className="material-icons-round text-xl">history</span>
            Historial
          </h3>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">2026</span>
        </div>

        <div className="space-y-4">
          {userPayments.map((payment) => (
            <div 
              key={payment.id} 
              onClick={() => setSelectedPayment(payment)}
              className={`bg-white p-5 rounded-[2rem] border-l-[8px] shadow-sm flex items-center justify-between group relative overflow-hidden cursor-pointer active:scale-[0.98] transition-all border border-slate-100 ${
              payment.status === 'ATRASADO' ? 'border-l-accent' : 
              payment.status === 'PENDIENTE' ? 'border-l-secondary' : 'border-l-success'
            }`}>
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                  payment.status === 'ATRASADO' ? 'bg-accent/10 text-accent' : 
                  payment.status === 'PENDIENTE' ? 'bg-secondary/10 text-secondary' : 'bg-success/10 text-success'
                }`}>
                  <span className="material-icons-round text-3xl">
                    {payment.status === 'ATRASADO' ? 'priority_high' : payment.status === 'PENDIENTE' ? 'hourglass_empty' : 'verified'}
                  </span>
                </div>
                <div>
                  <h4 className="font-black text-primary text-xl leading-none mb-1">{payment.month}</h4>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    {payment.status === 'PAGADO' ? `Confirmado: ${payment.paymentDate?.split(' ')[0]}` : `Vencimiento: ${payment.dueDate}`}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <p className={`font-black text-2xl tracking-tighter leading-none mb-1 ${
                  payment.status === 'ATRASADO' ? 'text-accent' : 
                  payment.status === 'PENDIENTE' ? 'text-amber-600' : 'text-success'
                }`}>{payment.amount}</p>
                <span className={`text-[8px] font-black uppercase tracking-[0.2em] px-2 py-1 rounded-lg ${
                  payment.status === 'ATRASADO' ? 'bg-accent/10 text-accent' : 
                  payment.status === 'PENDIENTE' ? 'bg-secondary/10 text-amber-600' : 'bg-success/10 text-success'
                }`}>
                  {payment.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Detailed History Modal */}
        {selectedPayment && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-500">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    selectedPayment.status === 'ATRASADO' ? 'bg-accent/10 text-accent' : 
                    selectedPayment.status === 'PENDIENTE' ? 'bg-secondary/10 text-secondary' : 'bg-success/10 text-success'
                  }`}>
                    <span className="material-icons-round">receipt_long</span>
                  </div>
                  <h3 className="text-xl font-black text-primary uppercase tracking-tight">Detalle de Pago</h3>
                </div>
                <button 
                  onClick={() => setSelectedPayment(null)} 
                  className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors"
                >
                  <span className="material-icons-round">close</span>
                </button>
              </div>

              <div className="space-y-6">
                <div className="text-center bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Monto Pagado</p>
                  <h4 className="text-4xl font-black text-primary">{selectedPayment.status === 'PAGADO' ? selectedPayment.amount : monthlyFee + ' Bs.'}</h4>
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase mt-3 ${
                    selectedPayment.status === 'ATRASADO' ? 'bg-accent/10 text-accent' : 
                    selectedPayment.status === 'PENDIENTE' ? 'bg-secondary/10 text-amber-600' : 'bg-success/10 text-success'
                  }`}>
                    <span className="size-2 rounded-full bg-current"></span>
                    {selectedPayment.status}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center px-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase">Concepto</span>
                    <span className="text-sm font-bold text-primary">Mensualidad {selectedPayment.month} 2026</span>
                  </div>
                  <div className="flex justify-between items-center px-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase">Fecha Límite</span>
                    <span className="text-sm font-bold text-primary">{selectedPayment.dueDate}</span>
                  </div>
                  
                  {selectedPayment.status === 'PAGADO' && (
                    <>
                      <div className="flex justify-between items-center px-2 border-t border-slate-50 pt-4">
                        <span className="text-[10px] font-black text-slate-400 uppercase">Fecha de Pago</span>
                        <span className="text-sm font-bold text-primary">{selectedPayment.paymentDate}</span>
                      </div>
                      <div className="flex justify-between items-center px-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase">Método</span>
                        <span className="text-sm font-bold text-primary">{selectedPayment.method}</span>
                      </div>
                      <div className="flex justify-between items-center px-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase">Transacción ID</span>
                        <span className="text-sm font-mono font-bold text-primary">{selectedPayment.transactionId}</span>
                      </div>
                    </>
                  )}
                </div>

                {selectedPayment.status === 'PAGADO' ? (
                  <button 
                    onClick={() => downloadInvoice(selectedPayment)}
                    className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all uppercase text-sm"
                  >
                    <span className="material-icons-round">cloud_download</span>
                    Descargar Recibo Oficial
                  </button>
                ) : (
                  <button 
                    onClick={() => { setSelectedPayment(null); handlePayNow(selectedPayment.id); }}
                    className="w-full bg-secondary text-primary font-black py-4 rounded-2xl shadow-xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all uppercase text-sm"
                  >
                    <span className="material-icons-round">payments</span>
                    Pagar Ahora
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-10 mb-20">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-black text-primary uppercase tracking-tight">Equipamiento</h3>
            <button onClick={() => onNavigate('shop')} className="text-primary text-xs font-black uppercase tracking-tighter">Ver todo</button>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center gap-4 shadow-sm">
            <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center overflow-hidden border border-slate-200">
              <img alt="Jersey Preview" className="scale-110 object-contain opacity-80" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCJrIRO5-1LavWjivDUBoZ-eJBnnvyz5bqQBNeYrSeHjCC8CQvLxc12MRLQAJBS0Lc8fRpAOxZvFYZCLb93raSXnON08onEwVdEO4DYvKxz48pwrHveq8nidudCt8I0tPrai-uJldf-ayVVTuO4E5sEf6r-ZRmoLeV-SVsEX-MaHLpIfDKtsOUcZF0wA5C2Nxt1DfjGM9JRmiULRr3QXVx8panWjzyr7VqctXGuEHqGJXq3Tna3XfplIY09kTMsNcdKSekZJ_aeC1M2" />
            </div>
            <div className="flex-1">
              <h4 className="font-black text-sm text-slate-900 uppercase">Kit Entrenamiento</h4>
              <p className="text-[10px] font-bold text-slate-500 uppercase">Camiseta + Short</p>
              <p className="text-primary font-black mt-1 text-lg">250 Bs.</p>
            </div>
            <button 
              onClick={() => onNavigate('shop')}
              className="bg-primary text-secondary p-3 rounded-xl shadow-lg active:scale-95 transition-transform"
            >
              <span className="material-icons-round text-xl">shopping_cart</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Payments;

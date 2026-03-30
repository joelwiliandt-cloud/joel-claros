
import React, { useState, useEffect } from 'react';
import { Screen } from '../types';
import { getPaymentQR, getLogo, getMonthlyFee } from '../constants';

interface QRPaymentProps {
  onNavigate: (screen: Screen) => void;
}

const QRPayment: React.FC<QRPaymentProps> = ({ onNavigate }) => {
  const currentQR = getPaymentQR();
  const currentLogo = getLogo();
  const [amount, setAmount] = useState(getMonthlyFee());
  const [isShopOrder, setIsShopOrder] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [receiptUploaded, setReceiptUploaded] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const checkPendingOrder = () => {
      const pendingOrder = localStorage.getItem('hope_fc_pending_order');
      if (pendingOrder) {
        const order = JSON.parse(pendingOrder);
        setAmount(`${order.total} Bs.`);
        setIsShopOrder(true);
      } else {
        setAmount(getMonthlyFee());
        setIsShopOrder(false);
      }
    };

    checkPendingOrder();

    const handleStorageChange = () => {
      checkPendingOrder();
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleCopyAmount = () => {
    const amountOnly = amount.replace(/[^0-9.]/g, '');
    navigator.clipboard.writeText(amountOnly);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleUploadReceipt = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png,image/webp';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setError('');

      // Validate format
      const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        setError('Formato no válido. Usa JPG, PNG o WEBP.');
        return;
      }

      // Validate size (max 5MB)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        setError('Imagen demasiado grande. Máximo 5MB.');
        return;
      }

      setReceiptUploaded(true);
    };
    input.click();
  };

  return (
    <div className="flex-1 bg-background-light flex flex-col min-h-screen">
      <div className="flex items-center p-4 justify-between sticky top-0 z-50 bg-background-light/80 ios-blur">
        <button onClick={() => onNavigate('payments')} className="text-primary flex size-10 items-center justify-center rounded-full hover:bg-gray-200 transition-colors">
          <span className="material-icons-round">arrow_back_ios_new</span>
        </button>
        <h2 className="text-[#0d121b] text-lg font-black flex-1 text-center pr-10 uppercase tracking-tighter">Pago con QR</h2>
      </div>

      <div className="flex-1 flex flex-col items-center px-6 pb-10">
        <div className="mt-6 mb-4">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-2xl border-4 border-secondary overflow-hidden p-2">
            <img src={currentLogo} alt="Hope FC Logo" className="w-full h-full object-contain" />
          </div>
        </div>

        <div className="text-center mb-8 bg-white p-6 rounded-[2.5rem] shadow-xl border border-slate-100 w-full max-w-xs relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-secondary via-primary to-secondary"></div>
          <p className="text-slate-400 text-[10px] uppercase tracking-[0.3em] font-black mb-2">
            {isShopOrder ? 'Total de Compra' : 'Monto a Transferir'}
          </p>
          <div className="flex items-center justify-center gap-4">
            <div className="flex flex-col items-center">
              <h1 className="text-primary tracking-tighter text-5xl font-black leading-none">{amount}</h1>
              <span className="text-secondary text-xs font-black uppercase tracking-widest mt-1">Bolivianos</span>
            </div>
            <button 
              onClick={handleCopyAmount}
              className={`size-12 rounded-2xl flex items-center justify-center transition-all shadow-lg active:scale-90 ${isCopied ? 'bg-success text-white' : 'bg-primary text-white hover:bg-primary/90'}`}
              title="Copiar monto"
            >
              <span className="material-icons-round text-xl">{isCopied ? 'check' : 'content_copy'}</span>
            </button>
          </div>
          {isCopied && (
            <p className="text-success text-[10px] font-black uppercase tracking-widest mt-3 animate-in fade-in slide-in-from-top-1">¡Copiado al portapapeles!</p>
          )}
        </div>

        <div className="w-full max-w-[300px] bg-white p-6 rounded-[3rem] shadow-2xl relative border-t-8 border-primary group">
          <div className="absolute -top-3 -right-3 w-12 h-12 bg-secondary rounded-tr-[2rem] rounded-bl-[2rem] flex items-center justify-center shadow-lg">
            <span className="material-icons-round text-primary">qr_code_scanner</span>
          </div>
          <div className="aspect-square bg-slate-50 rounded-[2rem] p-6 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden group-hover:border-primary transition-colors">
            <img 
              alt="QR Code Institucional" 
              className="w-full h-full object-contain" 
              src={currentQR} 
            />
          </div>
          <div className="mt-6 flex flex-col items-center">
            <div className="flex items-center gap-3 mb-1">
              <div className="h-1 w-8 bg-primary/20 rounded-full"></div>
              <span className="text-[10px] font-black text-primary tracking-[0.4em] uppercase italic">Hope FC Oficial</span>
              <div className="h-1 w-8 bg-secondary/40 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Instructions Steps */}
        <div className="w-full max-w-sm mt-10 space-y-4">
          <h3 className="text-primary text-xs font-black uppercase tracking-widest ml-2">Pasos para tu pago:</h3>
          <div className="grid grid-cols-1 gap-3">
            {[
              { icon: 'screenshot_region', text: 'Captura o descarga el código QR' },
              { icon: 'account_balance', text: 'Paga desde tu App Bancaria (Simple)' },
              { icon: 'cloud_upload', text: 'Sube tu comprobante aquí abajo' }
            ].map((step, i) => (
              <div key={i} className="flex items-center gap-4 bg-white/60 p-4 rounded-2xl border border-white/40">
                <div className="w-8 h-8 bg-primary text-white rounded-lg flex items-center justify-center text-sm font-black">
                  {i + 1}
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-icons-round text-primary text-lg">{step.icon}</span>
                  <p className="text-[11px] font-bold text-slate-600 uppercase tracking-tight">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="bg-accent/10 border border-accent/20 p-4 rounded-2xl mt-6 flex items-center gap-3 w-full max-w-sm animate-in shake duration-300">
            <span className="material-icons-round text-accent">error_outline</span>
            <p className="text-[10px] font-black text-accent uppercase tracking-tight">{error}</p>
          </div>
        )}

        <div className="bg-accent/5 border border-accent/10 p-4 rounded-2xl mt-8 flex items-start gap-3 max-w-sm">
          <span className="material-icons-round text-accent text-xl">info</span>
          <p className="text-[10px] font-bold text-accent/80 leading-relaxed uppercase tracking-wide">
            Verifica que el destinatario sea <span className="font-black text-accent">HOPE FC ACADEMY</span> antes de confirmar la transferencia.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full max-w-sm mt-8">
          <button className="flex items-center justify-center gap-2 bg-white border border-slate-200 py-4 rounded-2xl shadow-sm active:scale-95 transition-all font-black uppercase text-[10px] tracking-widest text-slate-600">
            <span className="material-icons-round text-primary text-lg">file_download</span>
            Guardar QR
          </button>
          <button 
            onClick={handleUploadReceipt}
            className={`flex items-center justify-center gap-2 border py-4 rounded-2xl shadow-sm active:scale-95 transition-all font-black uppercase text-[10px] tracking-widest ${receiptUploaded ? 'bg-success/10 border-success text-success' : 'bg-white border-slate-200 text-slate-600'}`}
          >
            <span className="material-icons-round text-lg">{receiptUploaded ? 'check_circle' : 'add_photo_alternate'}</span>
            {receiptUploaded ? 'Subido' : 'Subir Recibo'}
          </button>
        </div>
      </div>

      <div className="p-6 bg-white border-t border-slate-100 pb-12 sticky bottom-0">
        <button 
          onClick={() => onNavigate('confirmation')}
          disabled={!receiptUploaded}
          className={`w-full font-black py-5 rounded-[2rem] shadow-2xl flex items-center justify-center gap-3 transition-all uppercase tracking-widest text-sm ${receiptUploaded ? 'bg-primary text-white active:scale-95' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
        >
          <span>Confirmar Pago</span>
          <span className="material-icons-round">arrow_forward</span>
        </button>
        {!receiptUploaded && (
          <p className="text-center text-[9px] font-bold text-slate-400 uppercase mt-3 tracking-widest">
            Sube tu comprobante para continuar
          </p>
        )}
      </div>
    </div>
  );
};

export default QRPayment;

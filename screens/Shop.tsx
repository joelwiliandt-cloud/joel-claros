
import React, { useState, useEffect } from 'react';
import { Screen, Product } from '../types';
import { getProducts, getLogo } from '../constants';

interface ShopProps {
  onNavigate: (screen: Screen) => void;
}

const Shop: React.FC<ShopProps> = ({ onNavigate }) => {
  const LOGO_URL = getLogo();
  const [products, setProducts] = useState<Product[]>(getProducts());
  const [cart, setCart] = useState<Product[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [activeCategory, setActiveCategory] = useState('Todo');
  const categories = ['Todo', 'Uniformes', 'Entrenamiento', 'Accesorios'];

  useEffect(() => {
    const handleStorageChange = () => {
      setProducts(getProducts());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const addToCart = (product: Product) => {
    setCart([...cart, product]);
    // Optional: show a small toast or feedback
  };

  const removeFromCart = (index: number) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => {
      const price = parseInt(item.price.replace(/[^0-9]/g, '')) || 0;
      return total + price;
    }, 0);
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('Tu carrito está vacío. Añade productos antes de comprar.');
      return;
    }
    setIsCheckingOut(true);
  };

  const confirmPurchase = () => {
    const order = {
      id: `ORD-${Date.now()}`,
      userId: localStorage.getItem('hope_fc_current_user_id') || 'guest',
      items: cart,
      total: calculateTotal(),
      timestamp: new Date().toISOString(),
      status: 'pending'
    };
    localStorage.setItem('hope_fc_pending_order', JSON.stringify(order));
    
    setCart([]);
    setIsCheckingOut(false);
    setShowCart(false);
    onNavigate('qr-payment');
  };

  const filteredProducts = activeCategory === 'Todo' 
    ? products 
    : products.filter(p => p.category === activeCategory);

  return (
    <div className="flex-1 bg-background-light overflow-y-auto pb-32">
      <header className="sticky top-0 z-50 bg-background-light/80 ios-blur px-4 py-4 border-b border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <img alt="HOPE FC Logo" className="w-10 h-10 object-contain" src={LOGO_URL} />
            <div>
              <h1 className="text-xl font-black text-primary uppercase leading-none tracking-tighter">HOPE FC</h1>
              <span className="text-[10px] font-bold text-accent uppercase tracking-widest">Tienda Oficial</span>
            </div>
          </div>
          <button 
            onClick={() => setShowCart(true)}
            className="p-2 rounded-full bg-slate-100 relative active:scale-95 transition-transform"
          >
            <span className="material-icons-round text-slate-600">shopping_cart</span>
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-accent text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white animate-in zoom-in">
                {cart.length}
              </span>
            )}
          </button>
        </div>
        <div className="relative">
          <span className="material-icons-round absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
          <input className="w-full pl-10 pr-4 py-3 bg-white border-none rounded-2xl shadow-sm focus:ring-2 focus:ring-primary transition-all text-sm outline-none" placeholder="Buscar productos..." type="text" />
        </div>
      </header>

      <main className="px-4 pt-4">
        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-lg">Categorías</h2>
            <button onClick={() => setActiveCategory('Todo')} className="text-primary text-sm font-semibold">Ver Todo</button>
          </div>
          <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2">
            {categories.map((cat) => (
              <button 
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex-shrink-0 px-6 py-2.5 rounded-full font-semibold text-sm transition-all ${
                  activeCategory === cat ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-white text-slate-600 border border-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        <section className="mb-8">
          <div className="relative w-full h-48 rounded-[2rem] overflow-hidden bg-primary shadow-xl border-b-4 border-success">
            <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/80 to-transparent z-10 p-6 flex flex-col justify-center">
              <span className="text-secondary font-bold text-xs uppercase tracking-widest mb-1">Nueva Temporada</span>
              <h3 className="text-white text-3xl font-black italic uppercase leading-none mb-3">Camiseta Local<br/>Oficial 2026</h3>
              <button 
                onClick={() => {
                  const jersey = products.find(p => p.name.toLowerCase().includes('camiseta'));
                  if (jersey) addToCart(jersey);
                }}
                className="bg-secondary text-primary font-black px-6 py-2.5 rounded-xl text-xs w-fit shadow-lg active:scale-95 transition-transform uppercase"
              >
                Comprar Ahora
              </button>
            </div>
            <img alt="Banner" className="absolute right-0 top-0 h-full w-2/3 object-cover opacity-60" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDj5p2cdkdkgqZCrdEcCZWe5gCbk20EBKEQPtZqD0LU-qdxDjx-zpogNxFSMHkUQyy1hXCP0lX37ArKrXLp0Ld4mz6KP6bO9Ewgui9jnSFgpqkf3T6XJGBm2za-DfFBxsEHK24HTR15Dekv_lGgxb7JnUBM9ogDMl0aRZTtjUuK0W5QO0dNXY4EehhWHurcXI_URK4pLM4rgceNTL_VZZeZGSkvp7j0CUNRdeP-2aeBv8YO8sWOkxF01cB7HnLziczEMtQ6PIOpUlxL" />
          </div>
        </section>

        <section className="grid grid-cols-2 gap-4">
          {filteredProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-3xl overflow-hidden border border-slate-50 shadow-sm transition-all active:shadow-md">
              <div className="aspect-square bg-slate-50 relative p-4 flex items-center justify-center overflow-hidden">
                <img alt={product.name} className="w-full h-full object-contain scale-110" src={product.image} />
                <button className="absolute top-3 right-3 p-2 bg-white/80 rounded-full ios-blur shadow-sm active:scale-90 transition-transform">
                  <span className="material-icons-round text-slate-300 text-lg hover:text-accent transition-colors">favorite</span>
                </button>
              </div>
              <div className="p-4">
                <span className="text-[10px] font-bold text-success uppercase tracking-widest">{product.category}</span>
                <h4 className="font-bold text-sm line-clamp-1 mb-2 text-slate-800">{product.name}</h4>
                <div className="flex items-center justify-between">
                  <span className="font-black text-primary text-base">{product.price}</span>
                  <button 
                    onClick={() => addToCart(product)}
                    className="bg-primary text-white w-9 h-9 rounded-xl flex items-center justify-center active:scale-95 transition-transform shadow-lg shadow-primary/10"
                  >
                    <span className="material-icons-round text-lg">add_shopping_cart</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </section>

        <section className="mt-8 p-6 rounded-3xl bg-secondary/10 border border-secondary/20 flex items-center gap-4 mb-20">
          <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center text-primary shadow-sm">
            <span className="material-icons-round text-2xl">credit_card</span>
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-sm text-primary uppercase">Mensualidades</h4>
            <p className="text-[10px] text-slate-500 font-medium">Paga tu colegiatura de forma segura</p>
          </div>
          <span onClick={() => onNavigate('payments')} className="material-icons-round text-slate-400 cursor-pointer">chevron_right</span>
        </section>
      </main>

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end justify-center animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-t-[3rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-300 max-h-[85vh] flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-black text-primary uppercase tracking-tight">Tu Carrito</h3>
              <button onClick={() => setShowCart(false)} className="p-2 bg-slate-100 rounded-full">
                <span className="material-icons-round">close</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-2">
              {cart.length > 0 ? cart.map((item, idx) => (
                <div key={`${item.id}-${idx}`} className="flex items-center gap-4 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center p-2 border border-slate-100">
                    <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-primary">{item.name}</h4>
                    <p className="text-xs font-black text-secondary uppercase">{item.price}</p>
                  </div>
                  <button 
                    onClick={() => removeFromCart(idx)}
                    className="p-2 text-accent hover:bg-accent/10 rounded-xl transition-colors"
                  >
                    <span className="material-icons-round">delete_outline</span>
                  </button>
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                  <span className="material-icons-round text-6xl mb-2">shopping_basket</span>
                  <p className="font-bold uppercase text-xs">El carrito está vacío</p>
                </div>
              )}
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100">
              <div className="flex justify-between items-center mb-6">
                <span className="text-slate-500 font-bold uppercase text-xs">Total Estimado</span>
                <span className="text-2xl font-black text-primary">{calculateTotal()} Bs.</span>
              </div>
              <button 
                onClick={handleCheckout}
                className="w-full bg-primary text-white font-black py-5 rounded-2xl shadow-xl active:scale-95 transition-transform uppercase tracking-widest text-sm"
              >
                Continuar al Pago
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Confirmation Modal */}
      {isCheckingOut && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-200 text-center">
            <div className="w-20 h-20 bg-secondary/20 text-secondary rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="material-icons-round text-4xl">verified_user</span>
            </div>
            <h3 className="text-2xl font-black text-primary uppercase tracking-tight mb-2">Validar Compra</h3>
            <p className="text-slate-500 text-xs font-bold leading-relaxed mb-8">
              Estás por adquirir {cart.length} productos por un total de <span className="text-primary font-black">{calculateTotal()} Bs.</span> ¿Deseas confirmar tu pedido?
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={confirmPurchase}
                className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-lg uppercase text-xs active:scale-95 transition-transform"
              >
                Confirmar y Pagar
              </button>
              <button 
                onClick={() => setIsCheckingOut(false)}
                className="w-full bg-slate-100 text-slate-500 font-black py-4 rounded-2xl uppercase text-xs active:scale-95 transition-transform"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shop;

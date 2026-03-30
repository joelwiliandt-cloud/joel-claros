
import React, { useState, useRef, useEffect } from 'react';
import { Screen, User, UserRole, Product, Announcement, TrainingSchedule, Achievement, PaymentRecord, AppNotification } from '../types';
import { getLogo, DEFAULT_LOGO, getPaymentQR, DEFAULT_QR, getMonthlyFee, getProducts, getWhatsAppNumber, getContacts, getSchedules, getCategories, getAchievements } from '../constants';
import { compressImage, safeLocalStorageSetItem } from '../utils';

interface AdminProps {
  onNavigate: (screen: Screen) => void;
}

const Admin: React.FC<AdminProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'config' | 'store' | 'announcements' | 'users'>('config');
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({
    branding: true,
    carousel: false,
    achievements: false,
    fee: true,
    contacts: false,
    categories: false,
    schedules: false,
    products: false
  });
  const [logo, setLogo] = useState(getLogo());
  const [paymentQR, setPaymentQR] = useState(getPaymentQR());
  const [monthlyFee, setMonthlyFee] = useState(getMonthlyFee());
  const [whatsAppNumber, setWhatsAppNumber] = useState(getWhatsAppNumber());
  const [contacts, setContacts] = useState(getContacts());
  const [categories, setCategories] = useState<string[]>(getCategories());
  const [schedules, setSchedules] = useState<TrainingSchedule[]>(getSchedules());
  const [products, setProducts] = useState<Product[]>(getProducts());
  const [achievements, setAchievements] = useState<Achievement[]>(getAchievements());
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'active' | 'blocked' | 'ALL'>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<'ALL' | 'PENDIENTE' | 'PAGADO' | 'ATRASADO'>('ALL');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingSchedule, setEditingSchedule] = useState<TrainingSchedule | null>(null);
  const [editingAchievement, setEditingAchievement] = useState<Achievement | null>(null);
  const [carouselImages, setCarouselImages] = useState<string[]>(() => {
    return JSON.parse(localStorage.getItem('hope_fc_carousel_images') || '[]');
  });
  const [editingCategory, setEditingCategory] = useState<{oldName: string, newName: string} | null>(null);
  const [selectedUserForPayments, setSelectedUserForPayments] = useState<User | null>(null);
  const carouselImageInputRef = useRef<HTMLInputElement>(null);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });
  
  const logoInputRef = useRef<HTMLInputElement>(null);
  const qrInputRef = useRef<HTMLInputElement>(null);
  const productImageInputRef = useRef<HTMLInputElement>(null);
  const achievementImageInputRef = useRef<HTMLInputElement>(null);

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    const list = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
    setUsers(list);
    const annList = JSON.parse(localStorage.getItem('hope_fc_announcements') || '[]');
    setAnnouncements(annList);
  }, []);

  const toggleAccordion = (key: string) => {
    setOpenAccordions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleApproveAnnouncement = (id: string) => {
    const newList = announcements.map(a => a.id === id ? { ...a, status: 'approved' as const } : a);
    setAnnouncements(newList);
    localStorage.setItem('hope_fc_announcements', JSON.stringify(newList));
    window.dispatchEvent(new Event('storage'));
  };

  const handleRejectAnnouncement = (id: string) => {
    const newList = announcements.map(a => a.id === id ? { ...a, status: 'rejected' as const } : a);
    setAnnouncements(newList);
    localStorage.setItem('hope_fc_announcements', JSON.stringify(newList));
    window.dispatchEvent(new Event('storage'));
  };

  const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  const now = new Date();
  const boliviaTime = new Date(now.getTime() - (4 * 60 * 60 * 1000));
  const currentMonthYear = `${monthNames[boliviaTime.getMonth()]} ${boliviaTime.getFullYear()}`;

  const handleDeleteAnnouncement = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Eliminar Comunicado',
      message: '¿Estás seguro de que deseas eliminar este comunicado permanentemente?',
      onConfirm: () => {
        const newList = announcements.filter(a => a.id !== id);
        setAnnouncements(newList);
        localStorage.setItem('hope_fc_announcements', JSON.stringify(newList));
        window.dispatchEvent(new Event('storage'));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const saveUsersList = (newList: User[]) => {
    setUsers(newList);
    const success = safeLocalStorageSetItem('hope_fc_users_list', JSON.stringify(newList));
    if (!success) {
      alert("Error: No se pudo guardar la lista de usuarios. El almacenamiento está lleno.");
    }
  };

  const validateImageFile = (file: File): boolean => {
    const MAX_SIZE = 5 * 1024 * 1024; // 5MB
    const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

    if (!ALLOWED_TYPES.includes(file.type)) {
      alert('Error: El archivo debe ser una imagen (JPG, PNG, WEBP o GIF).');
      return false;
    }

    if (file.size > MAX_SIZE) {
      alert('Error: La imagen es demasiado grande. El tamaño máximo permitido es 5MB.');
      return false;
    }

    return true;
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!validateImageFile(file)) return;
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          const compressed = await compressImage(base64, 200, 200, 0.7);
          localStorage.setItem('hope_fc_custom_logo', compressed);
          setLogo(compressed);
          window.dispatchEvent(new Event('storage'));
        } catch (err) {
          console.error('Error compressing logo:', err);
          localStorage.setItem('hope_fc_custom_logo', base64);
          setLogo(base64);
          window.dispatchEvent(new Event('storage'));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleQRUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!validateImageFile(file)) return;
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          const compressed = await compressImage(base64, 400, 400, 0.7);
          localStorage.setItem('hope_fc_payment_qr', compressed);
          setPaymentQR(compressed);
          window.dispatchEvent(new Event('storage'));
        } catch (err) {
          console.error('Error compressing QR:', err);
          localStorage.setItem('hope_fc_payment_qr', base64);
          setPaymentQR(base64);
          window.dispatchEvent(new Event('storage'));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const resetBranding = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Restablecer Branding',
      message: '¿Restablecer logo y QR a los valores por defecto? Se perderán los cambios actuales.',
      onConfirm: () => {
        localStorage.removeItem('hope_fc_custom_logo');
        localStorage.removeItem('hope_fc_payment_qr');
        localStorage.removeItem('hope_fc_monthly_fee');
        localStorage.removeItem('hope_fc_products');
        setLogo(DEFAULT_LOGO);
        setPaymentQR(DEFAULT_QR);
        setMonthlyFee('350');
        setProducts(getProducts());
        window.dispatchEvent(new Event('storage'));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleMonthlyFeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setMonthlyFee(val);
    localStorage.setItem('hope_fc_monthly_fee', val);
    window.dispatchEvent(new Event('storage'));
  };

  const handleWhatsAppChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setWhatsAppNumber(val);
    localStorage.setItem('hope_fc_whatsapp_number', val);
    window.dispatchEvent(new Event('storage'));
  };

  const handleAddContact = () => {
    const newContact = { id: Date.now().toString(), name: 'Nuevo Contacto', phone: '+591 ', type: 'WhatsApp' };
    const newList = [...contacts, newContact];
    setContacts(newList);
    localStorage.setItem('hope_fc_contacts', JSON.stringify(newList));
    window.dispatchEvent(new Event('storage'));
  };

  const handleUpdateContact = (id: string, field: string, value: string) => {
    const newList = contacts.map(c => c.id === id ? { ...c, [field]: value } : c);
    setContacts(newList);
    localStorage.setItem('hope_fc_contacts', JSON.stringify(newList));
    window.dispatchEvent(new Event('storage'));
  };

  const handleDeleteContact = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Eliminar Contacto',
      message: '¿Estás seguro de eliminar este contacto de la lista?',
      onConfirm: () => {
        const newList = contacts.filter(c => c.id !== id);
        setContacts(newList);
        localStorage.setItem('hope_fc_contacts', JSON.stringify(newList));
        window.dispatchEvent(new Event('storage'));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleUpdateSchedule = (updated: TrainingSchedule) => {
    const newList = schedules.map(s => s.id === updated.id ? updated : s);
    setSchedules(newList);
    localStorage.setItem('hope_fc_schedules', JSON.stringify(newList));
    window.dispatchEvent(new Event('storage'));
    setEditingSchedule(null);
  };

  const handleAddSchedule = () => {
    const newSchedule: TrainingSchedule = {
      id: Date.now().toString(),
      category: 'Sub-12',
      days: 'Lunes, Miércoles y Viernes',
      time: '16:00 - 18:00',
      location: 'Cancha Principal',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD2MrXWciElqk5cN1oHYkSeGSLl5sl6zZYWY-pSY4P4-Oh2By8ijrHcScX3ILH7dW3AasIlgMRbWNa_l19lkA2WQQMWB29aFm6INP2VsYXP6RJ3Lt2KrBVZtaqi_kIYBIn9KdkpTw0odtypJYCL7NzilS2yDv_B6ryu7Ny9kBzJvxUBQjnGcQ0PkeB5pyrflOQqqqOoWSF-JkkKDfzYGiQJS2sMjiA-m5HsuDTyZbqzaR5EyqcSnubu_iTt3RsU6gOgeuKcOtEsaCNp'
    };
    const newList = [...schedules, newSchedule];
    setSchedules(newList);
    localStorage.setItem('hope_fc_schedules', JSON.stringify(newList));
    window.dispatchEvent(new Event('storage'));
  };

  const handleDeleteSchedule = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Eliminar Horario',
      message: '¿Estás seguro de eliminar este horario de entrenamiento?',
      onConfirm: () => {
        const newList = schedules.filter(s => s.id !== id);
        setSchedules(newList);
        localStorage.setItem('hope_fc_schedules', JSON.stringify(newList));
        window.dispatchEvent(new Event('storage'));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleAddCategory = () => {
    const name = prompt("Nombre de la nueva categoría (ej: Sub-20):");
    if (name && !categories.includes(name)) {
      const newList = [...categories, name];
      setCategories(newList);
      localStorage.setItem('hope_fc_categories', JSON.stringify(newList));
      window.dispatchEvent(new Event('storage'));
    }
  };

  const handleDeleteCategory = (cat: string) => {
    const usersList: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
    const usersInCategory = usersList.filter(u => u.category === cat);
    const schedulesInCategory = schedules.filter(s => s.category === cat);

    if (usersInCategory.length > 0 || schedulesInCategory.length > 0) {
      alert(`No se puede eliminar la categoría "${cat}" porque tiene ${usersInCategory.length} alumnos y ${schedulesInCategory.length} horarios asignados. Por favor, muévelos a otra categoría primero.`);
      return;
    }

    setConfirmModal({
      isOpen: true,
      title: 'Eliminar Categoría',
      message: `¿Estás seguro de eliminar la categoría "${cat}"? Esta acción no se puede deshacer.`,
      onConfirm: () => {
        const newList = categories.filter(c => c !== cat);
        setCategories(newList);
        localStorage.setItem('hope_fc_categories', JSON.stringify(newList));
        window.dispatchEvent(new Event('storage'));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleEditCategory = (oldName: string) => {
    setEditingCategory({ oldName, newName: oldName });
  };

  const handleSaveCategoryEdit = () => {
    if (editingCategory && editingCategory.newName && editingCategory.newName !== editingCategory.oldName && !categories.includes(editingCategory.newName)) {
      const { oldName, newName } = editingCategory;
      const newList = categories.map(c => c === oldName ? newName : c);
      setCategories(newList);
      localStorage.setItem('hope_fc_categories', JSON.stringify(newList));
      
      // Update schedules that use this category
      const newSchedules = schedules.map(s => s.category === oldName ? { ...s, category: newName } : s);
      setSchedules(newSchedules);
      localStorage.setItem('hope_fc_schedules', JSON.stringify(newSchedules));

      // Update users that use this category
      const usersList: User[] = JSON.parse(localStorage.getItem('hope_fc_users_list') || '[]');
      const newUsersList = usersList.map(u => u.category === oldName ? { ...u, category: newName } : u);
      setUsers(newUsersList);
      localStorage.setItem('hope_fc_users_list', JSON.stringify(newUsersList));

      // Update current user data if affected
      const currentUserId = localStorage.getItem('hope_fc_current_user_id');
      const currentUserData = JSON.parse(localStorage.getItem('hope_fc_user_data') || '{}');
      if (currentUserData && currentUserData.id === currentUserId && currentUserData.category === oldName) {
        const updatedCurrentUserData = { ...currentUserData, category: newName };
        localStorage.setItem('hope_fc_user_data', JSON.stringify(updatedCurrentUserData));
      }

      window.dispatchEvent(new Event('storage'));
      setEditingCategory(null);
    } else {
      setEditingCategory(null);
    }
  };

  const handleUpdateAchievement = (updated: Achievement) => {
    const newList = achievements.map(a => a.id === updated.id ? updated : a);
    setAchievements(newList);
    localStorage.setItem('hope_fc_achievements', JSON.stringify(newList));
    window.dispatchEvent(new Event('storage'));
    setEditingAchievement(null);
  };

  const handleCarouselImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!validateImageFile(file)) return;
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        try {
          const compressed = await compressImage(base64, 1200, 800, 0.7);
          const newList = [...carouselImages, compressed];
          setCarouselImages(newList);
          localStorage.setItem('hope_fc_carousel_images', JSON.stringify(newList));
          window.dispatchEvent(new Event('storage'));
        } catch (error) {
          console.error("Error compressing image:", error);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteCarouselImage = (index: number) => {
    setConfirmModal({
      isOpen: true,
      title: '¿Eliminar Imagen?',
      message: 'Esta imagen ya no aparecerá en el carrusel de inicio.',
      onConfirm: () => {
        const newList = carouselImages.filter((_, i) => i !== index);
        setCarouselImages(newList);
        localStorage.setItem('hope_fc_carousel_images', JSON.stringify(newList));
        window.dispatchEvent(new Event('storage'));
        setConfirmModal({ ...confirmModal, isOpen: false });
      }
    });
  };

  const handleAddAchievement = () => {
    const newAchievement: Achievement = {
      id: Date.now().toString(),
      title: 'Nuevo Logro',
      description: 'Descripción del logro',
      image: 'https://picsum.photos/seed/soccer-new/800/500'
    };
    const newList = [...achievements, newAchievement];
    setAchievements(newList);
    localStorage.setItem('hope_fc_achievements', JSON.stringify(newList));
    window.dispatchEvent(new Event('storage'));
  };

  const handleDeleteAchievement = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Eliminar Logro',
      message: '¿Estás seguro de eliminar este logro del carrusel?',
      onConfirm: () => {
        const newList = achievements.filter(a => a.id !== id);
        setAchievements(newList);
        localStorage.setItem('hope_fc_achievements', JSON.stringify(newList));
        window.dispatchEvent(new Event('storage'));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleAchievementImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingAchievement) {
      if (!validateImageFile(file)) return;
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          const compressed = await compressImage(base64, 800, 500, 0.7);
          setEditingAchievement({ ...editingAchievement, image: compressed });
        } catch (err) {
          console.error('Error compressing achievement image:', err);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingProduct) {
      if (!validateImageFile(file)) return;
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        try {
          const compressed = await compressImage(base64, 400, 400, 0.7);
          setEditingProduct({ ...editingProduct, image: compressed });
        } catch (err) {
          console.error('Error compressing product image:', err);
          setEditingProduct({ ...editingProduct, image: base64 });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddNewProduct = () => {
    const newProduct: Product = {
      id: Date.now().toString(),
      name: '',
      price: '',
      category: 'Uniformes',
      image: ''
    };
    setEditingProduct(newProduct);
  };

  const handleUpdatePaymentStatus = (userId: string, paymentId: string, newStatus: 'PAGADO' | 'PENDIENTE' | 'ATRASADO') => {
    const updatedUsers = users.map(u => {
      if (u.id === userId) {
        const updatedPayments = (u.payments || []).map(p => 
          p.id === paymentId ? { ...p, status: newStatus, paymentDate: newStatus === 'PAGADO' ? new Date().toISOString().split('T')[0] : p.paymentDate } : p
        );
        return { ...u, payments: updatedPayments };
      }
      return u;
    });
    saveUsersList(updatedUsers);
    setSelectedUserForPayments(updatedUsers.find(u => u.id === userId) || null);
    window.dispatchEvent(new Event('storage'));
  };

  const handleAddPaymentRecord = (userId: string) => {
    const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    const now = new Date();
    const currentMonth = monthNames[now.getMonth()] + " " + now.getFullYear();
    
    const newPayment: any = {
      id: Date.now().toString(),
      month: currentMonth,
      dueDate: "05 " + currentMonth.substring(0, 3) + ".",
      amount: monthlyFee,
      status: 'PENDIENTE'
    };

    const updatedUsers = users.map(u => {
      if (u.id === userId) {
        return { ...u, payments: [newPayment, ...(u.payments || [])] };
      }
      return u;
    });
    saveUsersList(updatedUsers);
    setSelectedUserForPayments(updatedUsers.find(u => u.id === userId) || null);
    window.dispatchEvent(new Event('storage'));
  };

  const handleDeletePaymentRecord = (userId: string, paymentId: string) => {
    const updatedUsers = users.map(u => {
      if (u.id === userId) {
        return { ...u, payments: (u.payments || []).filter(p => p.id !== paymentId) };
      }
      return u;
    });
    saveUsersList(updatedUsers);
    setSelectedUserForPayments(updatedUsers.find(u => u.id === userId) || null);
    window.dispatchEvent(new Event('storage'));
  };

  const handleGenerateMonthlyPayments = () => {
    const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    const now = new Date();
    // Bolivia is UTC-4
    const boliviaTime = new Date(now.getTime() - (4 * 60 * 60 * 1000));
    const currentMonthYear = `${monthNames[boliviaTime.getMonth()]} ${boliviaTime.getFullYear()}`;

    setConfirmModal({
      isOpen: true,
      title: 'Generar Mensualidades',
      message: `¿Deseas generar las mensualidades de ${currentMonthYear} para TODOS los jugadores y padres registrados?`,
      onConfirm: () => {
        const updatedUsers = users.map(user => {
          if (user.role === 'PLAYER' || user.role === 'PARENT') {
            // Check if already generated for this month
            const hasThisMonth = (user.payments || []).some(p => p.month === currentMonthYear);
            if (hasThisMonth) return user;

            const newPayment: PaymentRecord = {
              id: `manual-${Date.now()}-${user.id}`,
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
        
        saveUsersList(updatedUsers);
        localStorage.setItem('hope_fc_last_generation_month', currentMonthYear);
        window.dispatchEvent(new Event('storage'));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        alert(`Mensualidades de ${currentMonthYear} generadas con éxito.`);
      }
    });
  };

  const saveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    // Validation: Name and Price must not be empty
    if (!editingProduct.name || editingProduct.name.trim() === '') {
      alert('Por favor, ingresa el nombre del producto.');
      return;
    }

    if (!editingProduct.price || editingProduct.price.trim() === '') {
      alert('Por favor, ingresa el precio del producto.');
      return;
    }
    
    const exists = products.find(p => p.id === editingProduct.id);
    let newList;
    
    if (exists) {
      newList = products.map(p => p.id === editingProduct.id ? editingProduct : p);
    } else {
      newList = [...products, editingProduct];
    }
    
    setProducts(newList);
    const success = safeLocalStorageSetItem('hope_fc_products', JSON.stringify(newList));
    if (!success) {
      alert("Error: No se pudo guardar el producto. El almacenamiento está lleno.");
    }
    setEditingProduct(null);
    window.dispatchEvent(new Event('storage'));
  };

  const handleDeleteProduct = (productId: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Eliminar Producto',
      message: '¿Estás seguro de eliminar este producto de la tienda?',
      onConfirm: () => {
        const newList = products.filter(p => p.id !== productId);
        setProducts(newList);
        localStorage.setItem('hope_fc_products', JSON.stringify(newList));
        window.dispatchEvent(new Event('storage'));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleToggleBlock = (userId: string) => {
    const newList: User[] = users.map(u => u.id === userId ? { ...u, status: u.status === 'active' ? 'blocked' : 'active' } : u);
    saveUsersList(newList);
  };

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    const newList: User[] = users.map(u => {
      if (u.id === userId) {
        return { 
          ...u, 
          role: newRole,
          category: newRole === 'PLAYER' ? (u.category === 'N/A' ? 'Sub-12' : u.category) : 'N/A',
          position: newRole === 'PLAYER' ? (u.position === 'N/A' ? 'Delantero' : u.position) : 'N/A'
        };
      }
      return u;
    });
    saveUsersList(newList);
  };

  const handleCategoryChange = (userId: string, newCategory: string) => {
    const newList: User[] = users.map(u => u.id === userId ? { ...u, category: newCategory } : u);
    saveUsersList(newList);
  };

  const handleDeleteUser = (userId: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Eliminar Usuario',
      message: '¿Estás seguro de eliminar permanentemente a este usuario? Esta acción es irreversible.',
      onConfirm: () => {
        const newList = users.filter(u => u.id !== userId);
        saveUsersList(newList);
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
  };

  const saveEditedUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    const newList = users.map(u => u.id === editingUser.id ? editingUser : u);
    saveUsersList(newList);
    setEditingUser(null);
  };

  const getRoleLabel = (role: UserRole) => {
    switch(role) {
      case 'PLAYER': return { label: 'Jugador', color: 'bg-blue-100 text-blue-700' };
      case 'COACH': return { label: 'Profesor', color: 'bg-green-100 text-green-700' };
      case 'PARENT': return { label: 'Padre', color: 'bg-purple-100 text-purple-700' };
      case 'ADMIN': return { label: 'Admin', color: 'bg-slate-100 text-slate-700' };
      case 'USER': return { label: 'Usuario', color: 'bg-slate-50 text-slate-500' };
      default: return { label: 'N/A', color: 'bg-slate-50 text-slate-400' };
    }
  };

  const filteredUsers = users
    .filter(u => {
      const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase());
      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
      const matchesStatus = statusFilter === 'ALL' || u.status === statusFilter;
      
      let matchesPayment = true;
      if (paymentFilter !== 'ALL') {
        const currentPayment = u.payments?.find(p => p.month === currentMonthYear);
        const status = currentPayment?.status || 'PENDIENTE';
        matchesPayment = status === paymentFilter;
      }
      
      return matchesSearch && matchesRole && matchesStatus && matchesPayment;
    })
    .sort((a, b) => {
      const roleOrder: Record<string, number> = { 'PLAYER': 1, 'PARENT': 2, 'COACH': 3, 'ADMIN': 4, 'USER': 5 };
      const orderA = roleOrder[a.role] || 99;
      const orderB = roleOrder[b.role] || 99;
      return orderA - orderB;
    });

  return (
    <div className="flex-1 bg-background-light overflow-y-auto pb-32">
      <header className="bg-primary text-white px-6 pt-12 pb-4 rounded-b-[2.5rem] shadow-xl sticky top-0 z-50">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => onNavigate('home')} className="p-2 -ml-2">
            <span className="material-icons-round">arrow_back_ios_new</span>
          </button>
          <h1 className="text-xl font-black uppercase tracking-widest italic">Admin Panel</h1>
          <button onClick={resetBranding} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center border border-white/20 active:scale-95 transition-transform">
            <span className="material-icons-round text-sm">restart_alt</span>
          </button>
        </div>
        
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center p-1.5 shadow-lg overflow-hidden shrink-0">
            <img src={logo} alt="Logo" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <p className="text-white/60 text-[10px] font-black uppercase tracking-widest truncate">Gestión de la Academia</p>
            <h2 className="text-lg font-black tracking-tight leading-none mt-0.5 truncate">Panel de Control</h2>
          </div>
        </div>

        <div className="flex bg-white/10 p-1 rounded-2xl border border-white/10 overflow-x-auto no-scrollbar">
          {[
            { id: 'config', label: 'Config', icon: 'settings' },
            { id: 'store', label: 'Tienda', icon: 'shopping_bag' },
            { id: 'announcements', label: 'Avisos', icon: 'campaign', badge: announcements.filter(a => a.status === 'pending').length },
            { id: 'users', label: 'Usuarios', icon: 'people' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all relative whitespace-nowrap ${
                activeTab === tab.id ? 'bg-white text-primary shadow-lg' : 'text-white/60 hover:text-white'
              }`}
            >
              <span className="material-icons-round text-sm">{tab.icon}</span>
              {tab.label}
              {tab.badge ? (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent text-white text-[8px] flex items-center justify-center rounded-full border-2 border-primary">
                  {tab.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </header>

      <main className="p-6 space-y-6">
        {activeTab === 'config' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
               <button 
                 onClick={() => toggleAccordion('branding')}
                 className="w-full p-6 flex items-center justify-between text-left"
               >
                 <h3 className="text-lg font-black text-primary uppercase tracking-tight">Branding Institucional</h3>
                 <span className={`material-icons-round transition-transform duration-300 ${openAccordions.branding ? 'rotate-180' : ''}`}>expand_more</span>
               </button>
               
               {openAccordions.branding && (
                 <div className="px-6 pb-6 animate-in fade-in slide-in-from-top-2">
                   <div className="grid grid-cols-2 gap-3">
                      <button 
                        onClick={() => logoInputRef.current?.click()}
                        className="bg-slate-50 p-4 rounded-3xl border border-slate-100 flex flex-col items-center gap-2 active:scale-95 transition-transform relative overflow-hidden"
                      >
                        <span className="material-icons-round text-secondary">image</span>
                        <span className="text-[10px] font-black uppercase text-slate-500">Cambiar Logo</span>
                        <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
                      </button>
                      <button 
                        onClick={() => qrInputRef.current?.click()}
                        className="bg-slate-50 p-4 rounded-3xl border border-slate-100 flex flex-col items-center gap-2 active:scale-95 transition-transform relative overflow-hidden"
                      >
                        <span className="material-icons-round text-secondary">qr_code_2</span>
                        <span className="text-[10px] font-black uppercase text-slate-500">Cambiar QR</span>
                        <input type="file" ref={qrInputRef} className="hidden" accept="image/*" onChange={handleQRUpload} />
                      </button>
                   </div>
                   <p className="mt-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest text-center italic">
                     * Estos cambios afectarán a todos los usuarios de la App.
                   </p>
                 </div>
               )}
            </section>

             <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
                <button 
                  onClick={() => toggleAccordion('carousel')}
                  className="w-full p-6 flex items-center justify-between text-left"
                >
                  <h3 className="text-lg font-black text-primary uppercase tracking-tight">Carrusel de Inicio</h3>
                  <span className={`material-icons-round transition-transform duration-300 ${openAccordions.carousel ? 'rotate-180' : ''}`}>expand_more</span>
                </button>

                {openAccordions.carousel && (
                  <div className="px-6 pb-6 animate-in fade-in slide-in-from-top-2">
                    <div className="flex justify-end mb-4">
                      <button 
                        onClick={() => carouselImageInputRef.current?.click()}
                        className="flex items-center gap-1 bg-primary text-white px-4 py-2 rounded-2xl text-[10px] font-black uppercase active:scale-95 transition-transform shadow-lg shadow-primary/20"
                      >
                        <span className="material-icons-round text-sm">add_a_photo</span>
                        Subir Imagen
                      </button>
                      <input type="file" ref={carouselImageInputRef} className="hidden" accept="image/*" onChange={handleCarouselImageUpload} />
                    </div>
                    
                    <div className="grid grid-cols-3 gap-3">
                      {carouselImages.map((img, index) => (
                        <div key={index} className="relative aspect-square rounded-2xl overflow-hidden group border border-slate-100">
                          <img src={img} alt={`Carousel ${index}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <button 
                            onClick={() => handleDeleteCarouselImage(index)}
                            className="absolute top-1 right-1 w-6 h-6 bg-accent text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                          >
                            <span className="material-icons-round text-xs">close</span>
                          </button>
                        </div>
                      ))}
                      {carouselImages.length === 0 && (
                        <div className="col-span-3 py-8 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">No hay imágenes personalizadas</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
             </section>

             <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
                <button 
                  onClick={() => toggleAccordion('achievements')}
                  className="w-full p-6 flex items-center justify-between text-left"
                >
                  <h3 className="text-lg font-black text-primary uppercase tracking-tight">Logros</h3>
                  <span className={`material-icons-round transition-transform duration-300 ${openAccordions.achievements ? 'rotate-180' : ''}`}>expand_more</span>
                </button>

                {openAccordions.achievements && (
                  <div className="px-6 pb-6 animate-in fade-in slide-in-from-top-2">
                    <div className="flex justify-end mb-4">
                      <button 
                        onClick={handleAddAchievement}
                        className="flex items-center gap-1 bg-primary text-white px-4 py-2 rounded-2xl text-[10px] font-black uppercase active:scale-95 transition-transform shadow-lg shadow-primary/20"
                      >
                        <span className="material-icons-round text-sm">add</span>
                        Nuevo Logro
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 gap-4">
                      {achievements.map((item) => (
                        <div key={item.id} className="group relative bg-slate-50 rounded-3xl border border-slate-100 overflow-hidden flex items-center p-3 gap-4">
                          <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 bg-slate-200">
                            <img src={item.image} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-black text-primary truncate uppercase">{item.title}</h4>
                            <p className="text-[10px] text-slate-500 font-bold truncate uppercase tracking-widest">{item.description}</p>
                          </div>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => setEditingAchievement(item)}
                              className="w-10 h-10 bg-white text-primary rounded-xl flex items-center justify-center shadow-sm border border-slate-100 active:scale-90 transition-transform"
                            >
                              <span className="material-icons-round text-lg">edit</span>
                            </button>
                            <button 
                              onClick={() => handleDeleteAchievement(item.id)}
                              className="w-10 h-10 bg-white text-accent rounded-xl flex items-center justify-center shadow-sm border border-slate-100 active:scale-90 transition-transform"
                            >
                              <span className="material-icons-round text-lg">delete</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
             </section>
          </div>
        )}

        {activeTab === 'store' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
               <button 
                 onClick={() => toggleAccordion('fee')}
                 className="w-full p-6 flex items-center justify-between text-left"
               >
                 <h3 className="text-lg font-black text-primary uppercase tracking-tight">Mensualidad y WhatsApp</h3>
                 <span className={`material-icons-round transition-transform duration-300 ${openAccordions.fee ? 'rotate-180' : ''}`}>expand_more</span>
               </button>
               
               {openAccordions.fee && (
                 <div className="px-6 pb-6 space-y-4 animate-in fade-in slide-in-from-top-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Precio Mensualidad (Bs.)</label>
                      <div className="relative">
                        <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-primary/30">payments</span>
                        <input 
                          type="number"
                          value={monthlyFee}
                          onChange={handleMonthlyFeeChange}
                          className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 pl-12 pr-4 text-sm font-bold text-primary outline-none focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    </div>

                    <button 
                      onClick={handleGenerateMonthlyPayments}
                      className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-lg shadow-primary/20 uppercase text-xs flex items-center justify-center gap-2 active:scale-95 transition-transform"
                    >
                      <span className="material-icons-round text-sm">auto_awesome</span>
                      Generar Mensualidades del Mes
                    </button>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">WhatsApp Principal (Pagos)</label>
                      <div className="relative">
                        <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-primary/30">chat</span>
                        <input 
                          type="text"
                          value={whatsAppNumber}
                          onChange={handleWhatsAppChange}
                          className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 pl-12 pr-4 text-sm font-bold text-primary outline-none focus:ring-2 focus:ring-primary/20"
                          placeholder="+591 74322107"
                        />
                      </div>
                    </div>
                 </div>
               )}
            </section>

            <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
               <button 
                 onClick={() => toggleAccordion('contacts')}
                 className="w-full p-6 flex items-center justify-between text-left"
               >
                 <h3 className="text-lg font-black text-primary uppercase tracking-tight">Lista de Contactos</h3>
                 <span className={`material-icons-round transition-transform duration-300 ${openAccordions.contacts ? 'rotate-180' : ''}`}>expand_more</span>
               </button>

               {openAccordions.contacts && (
                 <div className="px-6 pb-6 animate-in fade-in slide-in-from-top-2">
                    <div className="flex justify-end mb-4">
                      <button 
                        onClick={handleAddContact}
                        className="flex items-center gap-1 bg-primary/10 text-primary px-3 py-1.5 rounded-xl text-[10px] font-black uppercase active:scale-95 transition-transform"
                      >
                        <span className="material-icons-round text-sm">add</span>
                        Añadir Contacto
                      </button>
                    </div>
                    <div className="space-y-3">
                      {contacts.map((contact: any) => (
                        <div key={contact.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                          <div className="grid grid-cols-2 gap-2">
                            <input 
                              className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
                              value={contact.name}
                              onChange={(e) => handleUpdateContact(contact.id, 'name', e.target.value)}
                              placeholder="Nombre"
                            />
                            <input 
                              className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"
                              value={contact.phone}
                              onChange={(e) => handleUpdateContact(contact.id, 'phone', e.target.value)}
                              placeholder="Teléfono"
                            />
                          </div>
                          <div className="flex justify-between items-center">
                            <select 
                              className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-black uppercase"
                              value={contact.type}
                              onChange={(e) => handleUpdateContact(contact.id, 'type', e.target.value)}
                            >
                              <option value="WhatsApp">WhatsApp</option>
                              <option value="Llamada">Llamada</option>
                            </select>
                            <button 
                              onClick={() => handleDeleteContact(contact.id)}
                              className="p-2 text-accent hover:bg-accent/10 rounded-xl transition-colors"
                            >
                              <span className="material-icons-round text-sm">delete</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                 </div>
               )}
            </section>

            <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
               <button 
                 onClick={() => toggleAccordion('categories')}
                 className="w-full p-6 flex items-center justify-between text-left"
               >
                 <h3 className="text-lg font-black text-primary uppercase tracking-tight">Categorías (Sub)</h3>
                 <span className={`material-icons-round transition-transform duration-300 ${openAccordions.categories ? 'rotate-180' : ''}`}>expand_more</span>
               </button>

               {openAccordions.categories && (
                 <div className="px-6 pb-6 animate-in fade-in slide-in-from-top-2">
                    <div className="flex justify-end mb-4">
                      <button 
                        onClick={handleAddCategory}
                        className="flex items-center gap-1 bg-primary/10 text-primary px-3 py-1.5 rounded-xl text-[10px] font-black uppercase active:scale-95 transition-transform"
                      >
                        <span className="material-icons-round text-sm">add</span>
                        Añadir Categoría
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {categories.map(cat => (
                        <div key={cat} className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl">
                          <span className="text-xs font-bold text-primary">{cat}</span>
                          <div className="flex gap-1">
                            <button 
                              onClick={() => handleEditCategory(cat)}
                              className="text-primary hover:bg-primary/10 p-1 rounded-lg transition-colors"
                            >
                              <span className="material-icons-round text-sm">edit</span>
                            </button>
                            <button 
                              onClick={() => handleDeleteCategory(cat)}
                              className="text-accent hover:bg-accent/10 p-1 rounded-lg transition-colors"
                            >
                              <span className="material-icons-round text-sm">close</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                 </div>
               )}
            </section>

            <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
               <button 
                 onClick={() => toggleAccordion('schedules')}
                 className="w-full p-6 flex items-center justify-between text-left"
               >
                 <h3 className="text-lg font-black text-primary uppercase tracking-tight">Horarios de Entrenamiento</h3>
                 <span className={`material-icons-round transition-transform duration-300 ${openAccordions.schedules ? 'rotate-180' : ''}`}>expand_more</span>
               </button>

               {openAccordions.schedules && (
                 <div className="px-6 pb-6 animate-in fade-in slide-in-from-top-2">
                    <div className="flex justify-end mb-4">
                      <button 
                        onClick={handleAddSchedule}
                        className="flex items-center gap-1 bg-primary/10 text-primary px-3 py-1.5 rounded-xl text-[10px] font-black uppercase active:scale-95 transition-transform"
                      >
                        <span className="material-icons-round text-sm">add</span>
                        Añadir Horario
                      </button>
                    </div>
                    <div className="space-y-3">
                      {schedules.map(schedule => (
                        <div key={schedule.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-black text-primary uppercase leading-none mb-1">{schedule.category}</h4>
                            <p className="text-[10px] font-bold text-slate-500 truncate">{schedule.days} | {schedule.time}</p>
                          </div>
                          <div className="flex gap-1">
                            <button 
                              onClick={() => setEditingSchedule(schedule)}
                              className="p-2 bg-white text-primary rounded-xl shadow-sm active:scale-95 transition-transform"
                            >
                              <span className="material-icons-round text-sm">edit</span>
                            </button>
                            <button 
                              onClick={() => handleDeleteSchedule(schedule.id)}
                              className="p-2 bg-white text-accent rounded-xl shadow-sm active:scale-95 transition-transform"
                            >
                              <span className="material-icons-round text-sm">delete</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                 </div>
               )}
            </section>

            <section className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
               <button 
                 onClick={() => toggleAccordion('products')}
                 className="w-full p-6 flex items-center justify-between text-left"
               >
                 <h3 className="text-lg font-black text-primary uppercase tracking-tight">Editar Productos</h3>
                 <span className={`material-icons-round transition-transform duration-300 ${openAccordions.products ? 'rotate-180' : ''}`}>expand_more</span>
               </button>

               {openAccordions.products && (
                 <div className="px-6 pb-6 animate-in fade-in slide-in-from-top-2">
                    <div className="flex justify-end mb-4">
                      <button 
                        onClick={handleAddNewProduct}
                        className="flex items-center gap-1 bg-primary/10 text-primary px-3 py-1.5 rounded-xl text-[10px] font-black uppercase active:scale-95 transition-transform"
                      >
                        <span className="material-icons-round text-sm">add</span>
                        Añadir Producto
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                      {products.map(product => (
                        <div key={product.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="w-12 h-12 bg-white rounded-xl overflow-hidden border border-slate-200 flex items-center justify-center p-1">
                            <img src={product.image} alt={product.name} className="w-full h-full object-contain" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-bold text-primary truncate">{product.name}</h4>
                            <p className="text-[10px] font-black text-secondary uppercase">{product.price}</p>
                          </div>
                          <div className="flex gap-1">
                            <button 
                              onClick={() => setEditingProduct(product)}
                              className="p-2 bg-white text-primary rounded-xl shadow-sm active:scale-95 transition-transform"
                            >
                              <span className="material-icons-round text-sm">edit</span>
                            </button>
                            <button 
                              onClick={() => handleDeleteProduct(product.id)}
                              className="p-2 bg-white text-accent rounded-xl shadow-sm active:scale-95 transition-transform"
                            >
                              <span className="material-icons-round text-sm">delete</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                 </div>
               )}
            </section>
          </div>
        )}

        {activeTab === 'announcements' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <section className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100">
               <div className="flex justify-between items-center mb-4">
                 <h3 className="text-lg font-black text-primary uppercase tracking-tight">Comunicados Pendientes</h3>
                 <span className="bg-secondary/20 text-amber-600 text-[10px] font-black px-2 py-1 rounded-full">
                   {announcements.filter(a => a.status === 'pending').length}
                 </span>
               </div>
               
               <div className="space-y-4">
                 {announcements.filter(a => a.status === 'pending').length > 0 ? (
                   announcements.filter(a => a.status === 'pending').map(ann => (
                     <div key={ann.id} className="bg-slate-50 p-4 rounded-3xl border border-slate-100">
                       <div className="flex justify-between items-start mb-2">
                         <div>
                           <h4 className="text-xs font-black text-primary uppercase">{ann.title}</h4>
                           <p className="text-[10px] text-slate-400 font-bold">Por: {ann.authorName} ({ann.authorRole})</p>
                         </div>
                         <span className="text-[8px] text-slate-300 font-bold uppercase">{ann.timestamp}</span>
                       </div>
                       <p className="text-xs text-slate-600 mb-4 line-clamp-2">{ann.content}</p>
                       <div className="flex gap-2">
                         <button 
                           onClick={() => handleApproveAnnouncement(ann.id)}
                           className="flex-1 bg-success text-white py-2 rounded-xl text-[10px] font-black uppercase shadow-sm"
                         >
                           Aprobar
                         </button>
                         <button 
                           onClick={() => handleRejectAnnouncement(ann.id)}
                           className="flex-1 bg-accent text-white py-2 rounded-xl text-[10px] font-black uppercase shadow-sm"
                         >
                           Rechazar
                         </button>
                       </div>
                     </div>
                   ))
                 ) : (
                   <p className="text-center py-4 text-slate-400 text-[10px] font-bold uppercase italic">No hay comunicados pendientes</p>
                 )}
               </div>

               {announcements.filter(a => a.status === 'approved').length > 0 && (
                 <div className="mt-8 pt-6 border-t border-slate-50">
                   <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Comunicados Activos</h4>
                   <div className="space-y-3">
                     {announcements.filter(a => a.status === 'approved').map(ann => (
                       <div key={ann.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100">
                         <div className="min-w-0 flex-1">
                           <h5 className="text-[11px] font-bold text-primary truncate">{ann.title}</h5>
                           <p className="text-[9px] text-slate-400 font-medium">Aprobado • {ann.timestamp}</p>
                         </div>
                         <button 
                           onClick={() => handleDeleteAnnouncement(ann.id)}
                           className="p-2 text-accent hover:bg-red-50 rounded-xl transition-colors"
                         >
                           <span className="material-icons-round text-sm">delete</span>
                         </button>
                       </div>
                     ))}
                   </div>
                 </div>
               )}
            </section>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <section className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-black text-primary uppercase tracking-tight">Control de Usuarios</h3>
                <span className="material-icons-round text-secondary">people</span>
              </div>

              <div className="relative">
                <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                <input 
                  type="text"
                  placeholder="Buscar por nombre..."
                  className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-12 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary shadow-sm"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Filtrar por Rol</label>
                  <select 
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-[11px] font-bold text-slate-600 outline-none focus:ring-1 focus:ring-primary/30 appearance-none cursor-pointer shadow-sm"
                  >
                    <option value="ALL">Todos los Roles</option>
                    <option value="PLAYER">Jugadores</option>
                    <option value="COACH">Profesores</option>
                    <option value="PARENT">Padres</option>
                    <option value="ADMIN">Administradores</option>
                    <option value="USER">Usuarios</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Estado Cuenta</label>
                  <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-[11px] font-bold text-slate-600 outline-none focus:ring-1 focus:ring-primary/30 appearance-none cursor-pointer shadow-sm"
                  >
                    <option value="ALL">Todos</option>
                    <option value="active">Activos</option>
                    <option value="blocked">Bloqueados</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Estado Pago</label>
                  <select 
                    value={paymentFilter}
                    onChange={(e) => setPaymentFilter(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-[11px] font-bold text-slate-600 outline-none focus:ring-1 focus:ring-primary/30 appearance-none cursor-pointer shadow-sm"
                  >
                    <option value="ALL">Todos</option>
                    <option value="PAGADO">Pagado</option>
                    <option value="PENDIENTE">Pendiente</option>
                    <option value="ATRASADO">Atrasado</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {filteredUsers.length > 0 ? filteredUsers.map(user => {
                  const roleInfo = getRoleLabel(user.role);
                  const currentPayment = user.payments?.find(p => p.month === currentMonthYear);
                  const paymentStatus = currentPayment?.status || 'PENDIENTE';
                  const isStaff = user.role === 'ADMIN' || user.role === 'COACH';

                  return (
                    <div key={user.id} className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col gap-3 group">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-slate-100 bg-slate-50">
                            <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                          </div>
                          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${user.status === 'active' ? 'bg-success' : 'bg-accent'}`}></div>
                        </div>
                        
                        <div className="flex-1">
                          <h4 className="font-bold text-slate-900 leading-none mb-1">{user.name}</h4>
                          <div className="flex flex-wrap gap-1 items-center">
                            <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${roleInfo.color}`}>
                              {roleInfo.label}
                            </span>
                            {user.role === 'PLAYER' && (
                              <span className="text-[8px] text-slate-400 font-bold uppercase">{user.category}</span>
                            )}
                            {!isStaff && (
                              <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                                paymentStatus === 'PAGADO' ? 'bg-success/10 text-success' : 
                                paymentStatus === 'ATRASADO' ? 'bg-accent/10 text-accent' : 
                                'bg-secondary/20 text-amber-600'
                              }`}>
                                {paymentStatus}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-1">
                          {user.role === 'PLAYER' && (
                            <button onClick={() => setSelectedUserForPayments(user)} className="p-2 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors" title="Gestionar Pagos">
                              <span className="material-icons-round text-lg">payments</span>
                            </button>
                          )}
                          <button onClick={() => handleEditUser(user)} className="p-2 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-100 transition-colors">
                            <span className="material-icons-round text-lg">edit</span>
                          </button>
                          <button onClick={() => handleToggleBlock(user.id)} className={`p-2 rounded-xl transition-colors ${user.status === 'active' ? 'bg-amber-50 text-amber-500' : 'bg-success/10 text-success'}`}>
                            <span className="material-icons-round text-lg">{user.status === 'active' ? 'block' : 'lock_open'}</span>
                          </button>
                          <button onClick={() => handleDeleteUser(user.id)} className="p-2 bg-red-50 text-accent rounded-xl hover:bg-red-100 transition-colors">
                            <span className="material-icons-round text-lg">delete</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 px-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest min-w-[70px]">Cambiar Rol:</span>
                          <select 
                            value={user.role || ''}
                            onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                            className="flex-1 bg-slate-50 border border-slate-100 rounded-xl py-2 px-3 text-[11px] font-bold text-slate-600 outline-none focus:ring-1 focus:ring-primary/30 transition-all appearance-none cursor-pointer"
                          >
                            <option value="PLAYER">Jugador</option>
                            <option value="COACH">Profesor</option>
                            <option value="PARENT">Padre / Tutor</option>
                            <option value="ADMIN">Administrador</option>
                            <option value="USER">Usuario Estándar</option>
                          </select>
                        </div>

                        {user.role === 'PLAYER' && (
                          <div className="flex items-center gap-2 animate-in slide-in-from-top-1">
                            <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest min-w-[70px]">Categoría:</span>
                            <select 
                              value={user.category}
                              onChange={(e) => handleCategoryChange(user.id, e.target.value)}
                              className="flex-1 bg-blue-50/50 border border-blue-100 rounded-xl py-2 px-3 text-[11px] font-bold text-blue-700 outline-none focus:ring-1 focus:ring-blue-300/30 transition-all appearance-none cursor-pointer"
                            >
                              {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }) : (
                  <div className="text-center py-10 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                    <span className="material-icons-round text-slate-300 text-4xl mb-2">person_search</span>
                    <p className="text-slate-400 text-xs font-bold uppercase">No hay resultados</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {editingProduct && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-primary uppercase">
                  {products.find(p => p.id === editingProduct.id) ? 'Editar Producto' : 'Nuevo Producto'}
                </h3>
                <button onClick={() => setEditingProduct(null)} className="p-2 bg-slate-100 rounded-full">
                  <span className="material-icons-round">close</span>
                </button>
              </div>
              
              <form onSubmit={saveProduct} className="space-y-4">
                <div className="flex flex-col items-center gap-3 mb-4">
                  <div 
                    onClick={() => productImageInputRef.current?.click()}
                    className="w-32 h-32 rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden cursor-pointer relative group"
                  >
                    {editingProduct.image ? (
                      <img src={editingProduct.image} alt="Preview" className="w-full h-full object-contain p-2" />
                    ) : (
                      <span className="material-icons-round text-slate-300 text-4xl">add_photo_alternate</span>
                    )}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                       <span className="material-icons-round text-white">photo_camera</span>
                    </div>
                  </div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Imagen del Producto</p>
                  <input type="file" ref={productImageInputRef} className="hidden" accept="image/*" onChange={handleProductImageUpload} />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Nombre</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Precio (Ej: 150 Bs.)</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({...editingProduct, price: e.target.value})}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Categoría</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value})}
                  >
                    <option value="Uniformes">Uniformes</option>
                    <option value="Entrenamiento">Entrenamiento</option>
                    <option value="Accesorios">Accesorios</option>
                  </select>
                </div>

                <button type="submit" className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-xl uppercase mt-4">
                  {products.find(p => p.id === editingProduct.id) ? 'Guardar Cambios' : 'Crear Producto'}
                </button>
              </form>
            </div>
          </div>
        )}

        {editingSchedule && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-primary uppercase">Editar Horario</h3>
                <button onClick={() => setEditingSchedule(null)} className="p-2 bg-slate-100 rounded-full">
                  <span className="material-icons-round">close</span>
                </button>
              </div>
              
              <form onSubmit={(e) => { e.preventDefault(); handleUpdateSchedule(editingSchedule); }} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Categoría</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                    value={editingSchedule.category}
                    onChange={(e) => setEditingSchedule({...editingSchedule, category: e.target.value})}
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Días</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                    value={editingSchedule.days}
                    onChange={(e) => setEditingSchedule({...editingSchedule, days: e.target.value})}
                    placeholder="Ej: Lunes, Miércoles y Viernes"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Horario</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                    value={editingSchedule.time}
                    onChange={(e) => setEditingSchedule({...editingSchedule, time: e.target.value})}
                    placeholder="Ej: 16:00 - 18:00"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Sede / Ubicación</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                    value={editingSchedule.location}
                    onChange={(e) => setEditingSchedule({...editingSchedule, location: e.target.value})}
                    placeholder="Ej: Cancha Principal"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Latitud</label>
                    <input 
                      type="number"
                      step="any"
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                      value={editingSchedule.lat || ''}
                      onChange={(e) => setEditingSchedule({...editingSchedule, lat: parseFloat(e.target.value)})}
                      placeholder="-17.7833"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Longitud</label>
                    <input 
                      type="number"
                      step="any"
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                      value={editingSchedule.lng || ''}
                      onChange={(e) => setEditingSchedule({...editingSchedule, lng: parseFloat(e.target.value)})}
                      placeholder="-63.1821"
                    />
                  </div>
                </div>

                <button type="submit" className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-xl uppercase mt-4">
                  Guardar Cambios
                </button>
              </form>
            </div>
          </div>
        )}

        {editingUser && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-primary uppercase">Editar Usuario</h3>
                <button onClick={() => setEditingUser(null)} className="p-2 bg-slate-100 rounded-full">
                  <span className="material-icons-round">close</span>
                </button>
              </div>
              
              <form onSubmit={saveEditedUser} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Nombre</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                    value={editingUser.name}
                    onChange={(e) => setEditingUser({...editingUser, name: e.target.value})}
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Rol en la Academia</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                    value={editingUser.role || ''}
                    onChange={(e) => setEditingUser({...editingUser, role: e.target.value as UserRole})}
                  >
                    <option value="PLAYER">Jugador</option>
                    <option value="COACH">Profesor</option>
                    <option value="PARENT">Padre / Tutor</option>
                    <option value="ADMIN">Administrador</option>
                    <option value="USER">Usuario Estándar</option>
                  </select>
                </div>

                {editingUser.role === 'PLAYER' && (
                  <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-top-2">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase ml-1">Categoría</label>
                      <select 
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                        value={editingUser.category}
                        onChange={(e) => setEditingUser({...editingUser, category: e.target.value})}
                      >
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase ml-1">Posición</label>
                      <select 
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 text-sm font-bold"
                        value={editingUser.position}
                        onChange={(e) => setEditingUser({...editingUser, position: e.target.value})}
                      >
                        {['Portero', 'Defensa', 'Mediocampista', 'Delantero'].map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                  </div>
                )}
                <button type="submit" className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-xl uppercase mt-4">Guardar Cambios</button>
              </form>
            </div>
          </div>
        )}

        {editingAchievement && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-sm p-6 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-primary uppercase tracking-tight">Editar Logro</h3>
                <button onClick={() => setEditingAchievement(null)} className="p-2 bg-slate-100 rounded-full">
                  <span className="material-icons-round">close</span>
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="flex flex-col items-center gap-4 mb-4">
                  <div className="w-full aspect-[16/10] bg-slate-100 rounded-3xl overflow-hidden relative group">
                    <img src={editingAchievement.image} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <button 
                      onClick={() => achievementImageInputRef.current?.click()}
                      className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <span className="material-icons-round text-3xl">add_a_photo</span>
                      <span className="text-[10px] font-black uppercase tracking-widest mt-2">Cambiar Imagen</span>
                    </button>
                    <input type="file" ref={achievementImageInputRef} className="hidden" accept="image/*" onChange={handleAchievementImageUpload} />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Título del Logro</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold"
                    value={editingAchievement.title}
                    onChange={(e) => setEditingAchievement({...editingAchievement, title: e.target.value})}
                    placeholder="Ej: Campeones 2026"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Descripción Corta</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold"
                    value={editingAchievement.description}
                    onChange={(e) => setEditingAchievement({...editingAchievement, description: e.target.value})}
                    placeholder="Ej: Torneo de Verano"
                  />
                </div>

                <button 
                  onClick={() => handleUpdateAchievement(editingAchievement)}
                  className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-xl uppercase mt-4 active:scale-95 transition-transform"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        )}

        {editingCategory && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-sm p-6 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-xs rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-primary uppercase tracking-tight">Editar Categoría</h3>
                <button onClick={() => setEditingCategory(null)} className="p-2 bg-slate-100 rounded-full">
                  <span className="material-icons-round">close</span>
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nombre de Categoría</label>
                  <input 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-5 text-sm font-bold"
                    value={editingCategory.newName}
                    onChange={(e) => setEditingCategory({...editingCategory, newName: e.target.value})}
                    placeholder="Ej: Sub-15"
                  />
                </div>

                <button 
                  onClick={handleSaveCategoryEdit}
                  className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-xl uppercase mt-4 active:scale-95 transition-transform"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        )}

        {confirmModal.isOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-6 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-xs rounded-[2rem] p-8 shadow-2xl animate-in zoom-in-95 duration-200 text-center">
              <div className="w-16 h-16 bg-accent/10 text-accent rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="material-icons-round text-3xl">warning</span>
              </div>
              <h3 className="text-xl font-black text-primary uppercase tracking-tight mb-2">{confirmModal.title}</h3>
              <p className="text-slate-500 text-xs font-bold leading-relaxed mb-8">{confirmModal.message}</p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={confirmModal.onConfirm}
                  className="w-full bg-accent text-white font-black py-4 rounded-2xl shadow-lg shadow-accent/20 uppercase text-xs active:scale-95 transition-transform"
                >
                  Confirmar Eliminación
                </button>
                <button 
                  onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                  className="w-full bg-slate-100 text-slate-500 font-black py-4 rounded-2xl uppercase text-xs active:scale-95 transition-transform"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {selectedUserForPayments && (
          <div className="fixed inset-0 z-[150] flex items-end justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-black text-primary uppercase leading-none mb-1">Pagos de Jugador</h3>
                  <p className="text-xs font-bold text-slate-400">{selectedUserForPayments.name}</p>
                </div>
                <button onClick={() => setSelectedUserForPayments(null)} className="p-2 bg-slate-100 rounded-full">
                  <span className="material-icons-round">close</span>
                </button>
              </div>

              <div className="space-y-4">
                <button 
                  onClick={() => handleAddPaymentRecord(selectedUserForPayments.id)}
                  className="w-full flex items-center justify-center gap-2 bg-primary/10 text-primary py-3 rounded-2xl text-xs font-black uppercase tracking-widest active:scale-95 transition-transform"
                >
                  <span className="material-icons-round text-sm">add</span>
                  Generar Mensualidad Actual
                </button>

                <div className="space-y-3">
                  {(selectedUserForPayments.payments || []).length > 0 ? (
                    selectedUserForPayments.payments?.map(payment => (
                      <div key={payment.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="text-sm font-black text-primary uppercase">{payment.month}</h4>
                            <p className="text-[10px] font-bold text-slate-400 uppercase">Vence: {payment.dueDate}</p>
                          </div>
                          <div className={`px-2 py-1 rounded-lg text-[9px] font-black ${
                            payment.status === 'PAGADO' ? 'bg-success/10 text-success' : 
                            payment.status === 'ATRASADO' ? 'bg-accent/10 text-accent' : 
                            'bg-amber-100 text-amber-600'
                          }`}>
                            {payment.status}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <div className="flex gap-1">
                            <button 
                              onClick={() => handleUpdatePaymentStatus(selectedUserForPayments.id, payment.id, 'PAGADO')}
                              className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase transition-colors ${payment.status === 'PAGADO' ? 'bg-success text-white' : 'bg-white text-slate-400 border border-slate-100'}`}
                            >
                              Pagado
                            </button>
                            <button 
                              onClick={() => handleUpdatePaymentStatus(selectedUserForPayments.id, payment.id, 'PENDIENTE')}
                              className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase transition-colors ${payment.status === 'PENDIENTE' ? 'bg-amber-500 text-white' : 'bg-white text-slate-400 border border-slate-100'}`}
                            >
                              Pendiente
                            </button>
                            <button 
                              onClick={() => handleUpdatePaymentStatus(selectedUserForPayments.id, payment.id, 'ATRASADO')}
                              className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase transition-colors ${payment.status === 'ATRASADO' ? 'bg-accent text-white' : 'bg-white text-slate-400 border border-slate-100'}`}
                            >
                              Atraso
                            </button>
                          </div>
                          <button 
                            onClick={() => handleDeletePaymentRecord(selectedUserForPayments.id, payment.id)}
                            className="p-2 text-slate-300 hover:text-accent transition-colors"
                          >
                            <span className="material-icons-round text-sm">delete</span>
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                      <p className="text-slate-400 text-[10px] font-bold uppercase">Sin registros de pago</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin;

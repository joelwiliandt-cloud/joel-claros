
import { Product, PaymentRecord, AppNotification, TrainingSchedule, Achievement } from './types';

export const COLORS = {
  primary: "#1A1851",
  secondary: "#FCD116",
  accent: "#E31E24",
  success: "#4DB748",
};

export const DEFAULT_LOGO = "https://generativelanguage.googleapis.com/v1beta/files/file-32un04s3y4p5";

export const DEFAULT_QR = "https://lh3.googleusercontent.com/aida-public/AB6AXuBVG39lwe4JbBq7Yhr0Mb42F2_P8cUELj8genYmc8TMYnHQ322hUWfCs2RiUwQZWEKwTkKW-ZkA2rhIdrBH6hgoPruA1Ss-DlFPWW8YyY36J4PTEBHZZKxFe0hYyeTxyaEMTOLQ4ry7sfDRAw1ZhJhcwNqyXJhWNdAsAgrDYzMFuZ6J9RIVv_T_6Q-xOC1fXF0FvQ3nHHtIx06kFKUGbX_crcUau7pxO_wAqA08JW1CrCd-EUqn5datqUMfof4ZRzLC4m0dwy9eM0Du";

export const getLogo = () => {
  return localStorage.getItem('hope_fc_custom_logo') || DEFAULT_LOGO;
};

export const getPaymentQR = () => {
  return localStorage.getItem('hope_fc_payment_qr') || DEFAULT_QR;
};

export const getMonthlyFee = () => {
  return localStorage.getItem('hope_fc_monthly_fee') || '350';
};

export const getWhatsAppNumber = () => {
  return localStorage.getItem('hope_fc_whatsapp_number') || '+591 74322107';
};

export const getCategories = (): string[] => {
  const saved = localStorage.getItem('hope_fc_categories');
  if (saved) return JSON.parse(saved);
  return ['Sub-8', 'Sub-10', 'Sub-12', 'Sub-15', 'Sub-17'];
};

export const getContacts = () => {
  const saved = localStorage.getItem('hope_fc_contacts');
  if (saved) return JSON.parse(saved);
  return [
    { id: '1', name: 'Administración', phone: '+591 74322107', type: 'WhatsApp' },
    { id: '2', name: 'Soporte Técnico', phone: '+591 70000000', type: 'Llamada' }
  ];
};

export const getSchedules = (): TrainingSchedule[] => {
  const saved = localStorage.getItem('hope_fc_schedules');
  if (saved) return JSON.parse(saved);
  return MOCK_SCHEDULES;
};

export const getAchievements = (): Achievement[] => {
  const saved = localStorage.getItem('hope_fc_achievements');
  if (saved) return JSON.parse(saved);
  return MOCK_ACHIEVEMENTS;
};

export const MOCK_ACHIEVEMENTS: Achievement[] = [
  {
    id: '1',
    title: "Campeones Sub-12",
    description: "Torneo Inter-Academias 2025",
    image: "https://picsum.photos/seed/soccer-trophy/800/500"
  },
  {
    id: '2',
    title: "Goleador del Torneo",
    description: "Nuestros talentos brillando",
    image: "https://picsum.photos/seed/soccer-player/800/500"
  },
  {
    id: '3',
    title: "Clínica de Fútbol",
    description: "Aprendiendo de los mejores",
    image: "https://picsum.photos/seed/soccer-training/800/500"
  }
];

export const MOCK_SCHEDULES: TrainingSchedule[] = [
  { id: '1', category: 'Sub-8', days: 'Martes y Jueves', time: '15:00 - 16:30', location: 'Cancha Auxiliar', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD2MrXWciElqk5cN1oHYkSeGSLl5sl6zZYWY-pSY4P4-Oh2By8ijrHcScX3ILH7dW3AasIlgMRbWNa_l19lkA2WQQMWB29aFm6INP2VsYXP6RJ3Lt2KrBVZtaqi_kIYBIn9KdkpTw0odtypJYCL7NzilS2yDv_B6ryu7Ny9kBzJvxUBQjnGcQ0PkeB5pyrflOQqqqOoWSF-JkkKDfzYGiQJS2sMjiA-m5HsuDTyZbqzaR5EyqcSnubu_iTt3RsU6gOgeuKcOtEsaCNp', lat: -17.7845, lng: -63.1810 },
  { id: '2', category: 'Sub-10', days: 'Martes y Jueves', time: '16:30 - 18:00', location: 'Cancha Auxiliar', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD2MrXWciElqk5cN1oHYkSeGSLl5sl6zZYWY-pSY4P4-Oh2By8ijrHcScX3ILH7dW3AasIlgMRbWNa_l19lkA2WQQMWB29aFm6INP2VsYXP6RJ3Lt2KrBVZtaqi_kIYBIn9KdkpTw0odtypJYCL7NzilS2yDv_B6ryu7Ny9kBzJvxUBQjnGcQ0PkeB5pyrflOQqqqOoWSF-JkkKDfzYGiQJS2sMjiA-m5HsuDTyZbqzaR5EyqcSnubu_iTt3RsU6gOgeuKcOtEsaCNp', lat: -17.7845, lng: -63.1810 },
  { id: '3', category: 'Sub-12', days: 'Lunes, Miércoles y Viernes', time: '16:00 - 18:00', location: 'Cancha Principal', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD2MrXWciElqk5cN1oHYkSeGSLl5sl6zZYWY-pSY4P4-Oh2By8ijrHcScX3ILH7dW3AasIlgMRbWNa_l19lkA2WQQMWB29aFm6INP2VsYXP6RJ3Lt2KrBVZtaqi_kIYBIn9KdkpTw0odtypJYCL7NzilS2yDv_B6ryu7Ny9kBzJvxUBQjnGcQ0PkeB5pyrflOQqqqOoWSF-JkkKDfzYGiQJS2sMjiA-m5HsuDTyZbqzaR5EyqcSnubu_iTt3RsU6gOgeuKcOtEsaCNp', lat: -17.7830, lng: -63.1825 },
  { id: '4', category: 'Sub-15', days: 'Lunes a Viernes', time: '18:00 - 20:00', location: 'Cancha Principal', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD2MrXWciElqk5cN1oHYkSeGSLl5sl6zZYWY-pSY4P4-Oh2By8ijrHcScX3ILH7dW3AasIlgMRbWNa_l19lkA2WQQMWB29aFm6INP2VsYXP6RJ3Lt2KrBVZtaqi_kIYBIn9KdkpTw0odtypJYCL7NzilS2yDv_B6ryu7Ny9kBzJvxUBQjnGcQ0PkeB5pyrflOQqqqOoWSF-JkkKDfzYGiQJS2sMjiA-m5HsuDTyZbqzaR5EyqcSnubu_iTt3RsU6gOgeuKcOtEsaCNp', lat: -17.7830, lng: -63.1825 },
  { id: '5', category: 'Sub-17', days: 'Lunes a Viernes', time: '18:00 - 20:00', location: 'Cancha Principal', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD2MrXWciElqk5cN1oHYkSeGSLl5sl6zZYWY-pSY4P4-Oh2By8ijrHcScX3ILH7dW3AasIlgMRbWNa_l19lkA2WQQMWB29aFm6INP2VsYXP6RJ3Lt2KrBVZtaqi_kIYBIn9KdkpTw0odtypJYCL7NzilS2yDv_B6ryu7Ny9kBzJvxUBQjnGcQ0PkeB5pyrflOQqqqOoWSF-JkkKDfzYGiQJS2sMjiA-m5HsuDTyZbqzaR5EyqcSnubu_iTt3RsU6gOgeuKcOtEsaCNp', lat: -17.7830, lng: -63.1825 }
];

export const getProducts = (): Product[] => {
  const saved = localStorage.getItem('hope_fc_products');
  if (saved) return JSON.parse(saved);
  return MOCK_PRODUCTS;
};

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Camiseta Local 2026',
    price: '150 Bs.',
    category: 'Uniformes',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAOXfQlWvKSUc0uVBJG02Eok6PjPGgnbRzhDHwofoePQhY8uP8hrRDbuHa6NrWQFAF79OWKJKZZNuiqq5ex-tPXaZEI8O2Iijrk8-tD9MZDXbPYRo_CmYXZlybUIZJBKDG4u6JR_mfDd34Px8Mdd-J39ykx5mnI-4DtEUBgCVEeeGtiiMhlNmD-rkzIrClWKr7uGi1arjvC4unAYowUTeFe8ocAuIi8naLEEJ3iqacEgsjWgak_EaKfCXQjuflD1idE7Kcx7p_xdige'
  },
  {
    id: '2',
    name: 'Top Elite Training',
    price: '220 Bs.',
    category: 'Entrenamiento',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAVvr6UennJwFR98FpWjVE4IqHaYNow6QejJKhQQrWD6rErWvLSHlh95G4SWLClNDMGBvqj18Hrv6ZhI7S-SJ6RnESW8tutOmlg-91Wk4chfUa_4XkU_BbNKjLA8nZKrLWLHEp1BkClOgEuPrQxsNjxFvAxKOcmPMn6OPm7XznOascJZqwwScHo8dUiubU-W2af3Rzs2-twUec-zCL375Jw0AFveD1Rz7WqzDr6S8wyxXXEStwyk-VMSb_AdbPf_H3wOKOpunWWGlwy'
  },
  {
    id: '3',
    name: 'Balón HOPE Pro',
    price: '120 Bs.',
    category: 'Accesorios',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDxz49DXo69pd8oxsph_JdJlwikqxd-XTxWufq9b2COBEK5oH7iX_TS8eyXfdahSVg1onN1E0QbGmIsMfn6pbePzv755qIxA9nQU85wxhP9fuWH95toSxk9qau5jGJZ5aODBtVY-YLaCBBXpHUIdK8cZr54UbFUNRFgIYtqneqEX9sG2NmDvJByN1qW-9aZEjrR66ii6QfiGhE-ENRQZEn4urQvpj6Jc7NT74W8xy-OoBQH18AAAHewbBg761FFpGvrf7DnAr3xahG7'
  },
  {
    id: '4',
    name: 'Shorts Alternos Negros',
    price: '90 Bs.',
    category: 'Uniformes',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB9OWNAbXAEPOPuuhLncz4HXPNNLupXuRICxvh1NFKKmM58M9uQhOQX7GCZMXVuiqCgTr2TxZtBIxQobe6p8EUp4B6Q_X4FQI-RQfs_ntWvfKAsczcfSi00TUdpxJ4_mxiLqxL25g7amtfRGEOyehdm8s0wwFvKN51UfbXDwazdOW037qD0cSfW3ew0NfoI8JDNV4l_9sxO1MQ6qGTGjbd2xydgakbzDMEsmf9MctA05gTJKjub1yXRwbtexAwv0bq5eOHGzFupWWRx'
  }
];

export const MOCK_PAYMENTS: PaymentRecord[] = [
  { id: 'p1', month: 'Marzo', dueDate: '05 Mar, 2026', amount: '400 Bs.', status: 'ATRASADO' },
  { id: 'p2', month: 'Abril', dueDate: '05 Abr, 2026', amount: '350 Bs.', status: 'PENDIENTE' },
  { id: 'p3', month: 'Febrero', dueDate: '02 Feb, 2026', paymentDate: '02 Feb, 2026 14:30', amount: '350 Bs.', status: 'PAGADO', method: 'Pago Simple QR', transactionId: 'HFC-QR-992120' },
  { id: 'p4', month: 'Enero', dueDate: '10 Ene, 2026', paymentDate: '08 Ene, 2026 09:15', amount: '350 Bs.', status: 'PAGADO', method: 'WhatsApp / Transferencia', transactionId: 'HFC-TR-441029' }
];

export const MOCK_NOTIFICATIONS: AppNotification[] = [
  { id: '1', title: 'Tu pago de marzo está pendiente', message: 'Completa tu mensualidad antes del día 25 de marzo para evitar recargos.', time: 'Hace 15 min', type: 'payment', status: 'PENDIENTE' },
  { id: '2', title: 'Tu pedido está listo para recoger', message: 'Pasa por la oficina central de HOPE FC con tu comprobante digital.', time: 'Hace 3 horas', type: 'order' },
  { id: '3', title: 'Cambio de horario: Sub-12', message: 'El entrenamiento de hoy 20 de marzo se traslada a las 17:00 en Cancha Principal.', time: 'Hoy, 10:45', type: 'schedule' },
  { id: '4', title: 'Cuota vencida: Febrero', message: 'Tu cuenta registra un atraso. Regulariza tu situación para continuar las clases.', time: 'Lunes, 09:30', type: 'payment', status: 'VENCIDO' }
];


export type Screen = 'login' | 'signup' | 'home' | 'shop' | 'alerts' | 'profile' | 'payments' | 'id-card' | 'schedule' | 'stats' | 'rules' | 'qr-payment' | 'confirmation' | 'admin';

// Added 'USER' to UserRole union to satisfy type checks in App.tsx and Login.tsx
export type UserRole = 'PLAYER' | 'COACH' | 'PARENT' | 'ADMIN' | 'USER' | null;

export interface User {
  id: string;
  name: string;
  category: string;
  position: string;
  password?: string;
  profileImage: string;
  status: 'active' | 'blocked';
  role: UserRole;
}

export interface Product {
  id: string;
  name: string;
  price: string;
  category: string;
  image: string;
}

export interface PaymentRecord {
  id: string;
  month: string;
  dueDate: string;
  paymentDate?: string;
  amount: string;
  status: 'PAGADO' | 'PENDIENTE' | 'ATRASADO';
  method?: string;
  transactionId?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'payment' | 'order' | 'schedule';
  status?: string;
}

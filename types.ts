
export type Screen = 'login' | 'signup' | 'home' | 'shop' | 'announcements' | 'profile' | 'payments' | 'id-card' | 'schedule' | 'stats' | 'rules' | 'qr-payment' | 'confirmation' | 'admin';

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
  payments?: PaymentRecord[];
  notifications?: AppNotification[];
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

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userProfileImage: string;
  text: string;
  timestamp: string;
}

export interface Announcement {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  title: string;
  content: string;
  image?: string;
  timestamp: string;
  status: 'pending' | 'approved' | 'rejected';
  comments: Comment[];
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'payment' | 'order' | 'schedule';
  status?: string;
}

export interface TrainingSchedule {
  id: string;
  category: string;
  days: string;
  time: string;
  location: string;
  image: string;
  lat?: number;
  lng?: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  image: string;
}

export interface ShopOrder {
  id: string;
  userId: string;
  items: Product[];
  total: number;
  timestamp: string;
  status: 'pending' | 'completed';
}

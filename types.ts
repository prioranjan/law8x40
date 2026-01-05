
export type Status = 'pending' | 'approved' | 'rejected';
export type OrderStatus = 'Processing' | 'Completed' | 'Failed' | 'submitted';
export type LoginPlatform = 'Google' | 'Facebook';
export type UserRole = 'admin' | 'user';

export interface User {
  _id: string; 
  username: string;
  email: string;
  mobile: string;
  password_hash: string; // MANDATORY: Hashed storage only
  balance: number;
  isBlocked: boolean;
  role: UserRole;
  created_at: string; // ISO Date String
}

export interface Transaction {
  _id: string;
  user_id: string; 
  amount: number;
  payment_method: string;
  reference_number?: string;
  screenshot_url?: string;
  status: Status;
  created_at: string; 
  type: 'deposit' | 'withdraw' | 'purchase' | 'tournament_entry';
  description: string;
  upiId?: string;
  verify_flag: boolean; 
}

export interface Order {
  _id: string;
  user_id: string; 
  game_id: string; 
  mobile: string; 
  email: string; 
  password: string; // Encrypted for storage
  amount: number;
  status: OrderStatus;
  created_at: string; 
  loginType?: LoginPlatform;
  playerName?: string;
  backupCode?: string;
  productId: string;
  isMasked?: boolean;
  verify_flag: boolean; 
}

export interface Product {
  _id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  category: string;
}

export interface Tournament {
  _id: string;
  name: string;
  banner: string;
  time: string;
  entryFee: number;
  roomId?: string;
  roomPassword?: string;
  joinedUsers: string[];
}

export interface DBStatus {
  connected: boolean;
  provider: 'MongoDB Atlas';
  databaseName: string;
  latency: number;
}

export interface JWTPayload {
  user_id: string;
  role: UserRole;
  username: string;
  exp: number;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  role?: UserRole;
  message?: string;
}

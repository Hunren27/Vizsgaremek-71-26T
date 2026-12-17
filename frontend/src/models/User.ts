export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface Customer extends User {
  role: 'CUSTOMER';
  orderCount: number;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

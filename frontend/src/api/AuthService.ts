import type { LoginInput, RegisterInput, User } from '../models/User';
import type { HttpClient } from './http/HttpClient';

export interface AuthResponse {
  user: User;
}

export class AuthService {
  private readonly http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
  }

  async currentUser(): Promise<User | null> {
    const res = await this.http.get<{ data: { user: User | null } }>('/auth/me');
    return res.data.user;
  }

  logout(): Promise<void> {
    return this.http.post<void>('/auth/logout', {});
  }

  async login(input: LoginInput): Promise<AuthResponse> {
    const res = await this.http.post<{ data: AuthResponse }>('/auth/login', input);
    return res.data;
  }

  async register(input: RegisterInput): Promise<AuthResponse> {
    const res = await this.http.post<{ data: AuthResponse }>('/auth/register', input);
    return res.data;
  }
}

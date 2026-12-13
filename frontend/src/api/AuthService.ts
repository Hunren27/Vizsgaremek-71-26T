import type { LoginInput, RegisterInput, User } from '../models/User';
import type { HttpClient } from './http/HttpClient';

export interface AuthResponse {
  token: string;
  user: User;
}

export class AuthService {
  private readonly http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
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

import type { ApiResponse } from '../models/api';
import type { Customer, RegisterInput } from '../models/User';
import type { HttpClient } from './http/HttpClient';

export class CustomerService {
  constructor(private readonly http: HttpClient) {}

  async list() {
    return (await this.http.get<ApiResponse<Customer[]>>('/admin/users')).data;
  }

  async create(input: RegisterInput) {
    return (await this.http.post<ApiResponse<Customer>>('/admin/users', input)).data;
  }

  remove(id: number) {
    return this.http.delete(`/admin/users/${id}`);
  }
}

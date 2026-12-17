import { API_BASE_URL } from '../config';
import { AuthService } from './AuthService';
import { CartService } from './CartService';
import { HttpClient } from './http/HttpClient';
import { ProductService } from './ProductService';
import { CustomerService } from './CustomerService';

// ONE HttpClient and ONE instance of every service for the whole app
const http = new HttpClient(API_BASE_URL);

export const productService = new ProductService(http);
export const authService = new AuthService(http);
export const cartService = new CartService(http);
export const customerService = new CustomerService(http);

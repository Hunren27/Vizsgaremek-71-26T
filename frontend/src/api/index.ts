import { API_BASE_URL } from '../config';
import { HttpClient } from './http/HttpClient';
import { ProductService } from './ProductService';

// ONE HttpClient and ONE instance of every service for the whole app
const http = new HttpClient(API_BASE_URL);

export const productService = new ProductService(http);

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  stock: number;
  inStock?: boolean;
  createdAt: string;
  updatedAt: string;
  rating?: number;
  reviewsCount?: number;
  sku?: string;
  tags?: string[];
  specs?: Record<string, string>;
  variants?: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedVariant?: string;
}

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  first: boolean;
  empty: boolean;
}

export interface ProductFormData {
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  stock: number;
  sku?: string;
  tags?: string[];
}

export interface ApiLogEntry {
  id: string;
  timestamp: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  status: number;
  durationMs: number;
  responsePreview?: string;
}

export interface OrderRecord {
  id: string;
  orderDate: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  discount: number;
  shipping: number;
  total: number;
  customer: {
    fullName: string;
    email: string;
    address: string;
    city: string;
    zipCode: string;
    country: string;
  };
  paymentMethod: 'credit_card' | 'cod';
  status: 'CONFIRMED' | 'PROCESSING' | 'DISPATCHED';
}

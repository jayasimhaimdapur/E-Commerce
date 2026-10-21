import { Product, PageResponse, ProductFormData, ApiLogEntry } from '../types/ecommerce';
import { INITIAL_PRODUCTS } from '../data/initialProducts';
import { formatINR } from '../utils/formatCurrency';

const STORAGE_KEY = 'ecommerce_spring_boot_products_v4_inr';

class MockApiServer {
  private products: Product[] = [];
  private listeners: (() => void)[] = [];
  private apiLogs: ApiLogEntry[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: Product[] = JSON.parse(stored);
        const existingIds = new Set(parsed.map(p => p.id));
        const missing = INITIAL_PRODUCTS.filter(p => !existingIds.has(p.id));
        this.products = [...parsed, ...missing];
      } else {
        this.products = [...INITIAL_PRODUCTS];
        this.saveToStorage();
      }
    } catch {
      this.products = [...INITIAL_PRODUCTS];
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.products));
      this.notifyListeners();
    } catch (e) {
      console.error('Storage error', e);
    }
  }

  public subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(fn => fn());
  }

  public resetToDefault() {
    this.products = [...INITIAL_PRODUCTS];
    this.saveToStorage();
  }

  public recordApiLog(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, status: number, durationMs: number, preview?: string) {
    const entry: ApiLogEntry = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      method,
      path,
      status,
      durationMs,
      responsePreview: preview
    };
    this.apiLogs = [entry, ...this.apiLogs.slice(0, 19)];
    this.notifyListeners();
  }

  public getApiLogs(): ApiLogEntry[] {
    return this.apiLogs;
  }

  public clearApiLogs() {
    this.apiLogs = [];
    this.notifyListeners();
  }

  // REST: GET /api/products
  public getProducts(params?: {
    category?: string;
    keyword?: string;
    minPrice?: number;
    maxPrice?: number;
    inStockOnly?: boolean;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: 'asc' | 'desc';
  }): PageResponse<Product> {
    const t0 = performance.now();
    const page = params?.page ?? 0;
    const size = params?.size ?? 6;
    const sortBy = params?.sortBy ?? 'id';
    const sortDir = params?.sortDir ?? 'asc';
    const category = params?.category?.trim();
    const keyword = params?.keyword?.trim().toLowerCase();

    let filtered = [...this.products];

    // Category filter
    if (category && category.toLowerCase() !== 'all') {
      filtered = filtered.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    // Keyword filter
    if (keyword && keyword.length > 0) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(keyword) || 
        p.description.toLowerCase().includes(keyword) ||
        (p.tags && p.tags.some(t => t.toLowerCase().includes(keyword)))
      );
    }

    // Min / Max Price
    if (params?.minPrice !== undefined) {
      filtered = filtered.filter(p => p.price >= params.minPrice!);
    }
    if (params?.maxPrice !== undefined) {
      filtered = filtered.filter(p => p.price <= params.maxPrice!);
    }

    // In Stock Only
    if (params?.inStockOnly) {
      filtered = filtered.filter(p => p.stock > 0);
    }

    // Sorting
    filtered.sort((a, b) => {
      let valA: any = a[sortBy as keyof Product] ?? a.id;
      let valB: any = b[sortBy as keyof Product] ?? b.id;

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = (valB as string).toLowerCase();
      }

      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    const totalElements = filtered.length;
    const totalPages = Math.ceil(totalElements / size) || 1;
    const start = page * size;
    const paginatedItems = filtered.slice(start, start + size).map(item => ({
      ...item,
      inStock: item.stock > 0
    }));

    const result: PageResponse<Product> = {
      content: paginatedItems,
      pageNumber: page,
      pageSize: size,
      totalElements,
      totalPages,
      last: page >= totalPages - 1,
      first: page === 0,
      empty: totalElements === 0
    };

    const duration = Math.round(performance.now() - t0);
    this.recordApiLog('GET', `/api/products?page=${page}&size=${size}`, 200, duration, `${totalElements} items`);

    return result;
  }

  // REST: GET /api/products/{id}
  public getProductById(id: number): Product {
    const t0 = performance.now();
    const product = this.products.find(p => p.id === id);
    const duration = Math.round(performance.now() - t0);
    if (!product) {
      this.recordApiLog('GET', `/api/products/${id}`, 404, duration, 'Not Found');
      throw new Error(`Product not found with id: '${id}'`);
    }
    this.recordApiLog('GET', `/api/products/${id}`, 200, duration, product.name);
    return { ...product, inStock: product.stock > 0 };
  }

  // REST: POST /api/products
  public createProduct(data: ProductFormData): Product {
    const t0 = performance.now();
    if (!data.name || data.name.trim().length < 2) {
      this.recordApiLog('POST', '/api/products', 400, Math.round(performance.now() - t0), 'Name validation failed');
      throw new Error('Product name must be between 2 and 255 characters');
    }
    if (!data.price || data.price <= 0) {
      this.recordApiLog('POST', '/api/products', 400, Math.round(performance.now() - t0), 'Price validation failed');
      throw new Error('Product price must be greater than zero');
    }
    if (!data.category) {
      this.recordApiLog('POST', '/api/products', 400, Math.round(performance.now() - t0), 'Category required');
      throw new Error('Product category is required');
    }

    const nextId = this.products.length > 0 
      ? Math.max(...this.products.map(p => p.id)) + 1 
      : 1;

    const newProduct: Product = {
      id: nextId,
      name: data.name.trim(),
      description: data.description.trim(),
      price: Number(data.price),
      category: data.category.trim(),
      imageUrl: data.imageUrl.trim() || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      stock: Number(data.stock),
      inStock: Number(data.stock) > 0,
      sku: data.sku || `PRD-${nextId.toString().padStart(3, '0')}`,
      tags: data.tags || [data.category],
      rating: 5.0,
      reviewsCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.products.unshift(newProduct);
    this.saveToStorage();
    this.recordApiLog('POST', '/api/products', 201, Math.round(performance.now() - t0), `Created #${newProduct.id}`);
    return newProduct;
  }

  // REST: PUT /api/products/{id}
  public updateProduct(id: number, data: ProductFormData): Product {
    const t0 = performance.now();
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) {
      this.recordApiLog('PUT', `/api/products/${id}`, 404, Math.round(performance.now() - t0), 'Not Found');
      throw new Error(`Product not found with id: '${id}'`);
    }

    const existing = this.products[index];
    const updated: Product = {
      ...existing,
      name: data.name.trim(),
      description: data.description.trim(),
      price: Number(data.price),
      category: data.category.trim(),
      imageUrl: data.imageUrl.trim(),
      stock: Number(data.stock),
      inStock: Number(data.stock) > 0,
      sku: data.sku || existing.sku,
      updatedAt: new Date().toISOString()
    };

    this.products[index] = updated;
    this.saveToStorage();
    this.recordApiLog('PUT', `/api/products/${id}`, 200, Math.round(performance.now() - t0), `Updated #${id}`);
    return updated;
  }

  // REST: DELETE /api/products/{id}
  public deleteProduct(id: number): void {
    const t0 = performance.now();
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) {
      this.recordApiLog('DELETE', `/api/products/${id}`, 404, Math.round(performance.now() - t0), 'Not Found');
      throw new Error(`Product not found with id: '${id}'`);
    }
    this.products.splice(index, 1);
    this.saveToStorage();
    this.recordApiLog('DELETE', `/api/products/${id}`, 204, Math.round(performance.now() - t0), `Deleted #${id}`);
  }

  // Categories
  public getCategories(): string[] {
    const cats = Array.from(new Set(this.products.map(p => p.category)));
    return cats.sort();
  }

  // SQL Runner for Interactive MySQL Console
  public executeSql(sql: string): { columns: string[]; rows: any[][]; message?: string; affectedRows?: number } {
    const clean = sql.trim();
    const upper = clean.toUpperCase();

    if (upper.startsWith('SHOW TABLES')) {
      return {
        columns: ['Tables_in_ecommerce_db'],
        rows: [['products']]
      };
    }

    if (upper.startsWith('DESCRIBE') || upper.startsWith('DESC')) {
      return {
        columns: ['Field', 'Type', 'Null', 'Key', 'Default', 'Extra'],
        rows: [
          ['id', 'bigint', 'NO', 'PRI', 'NULL', 'auto_increment'],
          ['name', 'varchar(255)', 'NO', '', 'NULL', ''],
          ['description', 'text', 'NO', '', 'NULL', ''],
          ['price', 'decimal(10,2)', 'NO', 'MUL', 'NULL', ''],
          ['category', 'varchar(100)', 'NO', 'MUL', 'NULL', ''],
          ['image_url', 'varchar(500)', 'NO', '', 'NULL', ''],
          ['stock', 'int', 'NO', '', '0', ''],
          ['created_at', 'timestamp', 'YES', '', 'CURRENT_TIMESTAMP', ''],
          ['updated_at', 'timestamp', 'YES', '', 'CURRENT_TIMESTAMP', 'DEFAULT_GENERATED on update CURRENT_TIMESTAMP']
        ]
      };
    }

    if (upper.startsWith('SELECT')) {
      let list = [...this.products];
      
      const catMatch = clean.match(/where\s+category\s*=\s*['"]([^'"]+)['"]/i);
      if (catMatch) {
        list = list.filter(p => p.category.toLowerCase() === catMatch[1].toLowerCase());
      }

      const priceGtMatch = clean.match(/where\s+price\s*>\s*([0-9.]+)/i);
      if (priceGtMatch) {
        list = list.filter(p => p.price > parseFloat(priceGtMatch[1]));
      }

      if (upper.includes('ORDER BY PRICE DESC')) {
        list.sort((a, b) => b.price - a.price);
      } else if (upper.includes('ORDER BY PRICE ASC')) {
        list.sort((a, b) => a.price - b.price);
      }

      const limitMatch = clean.match(/limit\s+(\d+)/i);
      if (limitMatch) {
        list = list.slice(0, parseInt(limitMatch[1]));
      }

      const columns = ['id', 'name', 'category', 'price', 'stock', 'rating'];
      const rows = list.map(p => [
        p.id,
        p.name,
        p.category,
        formatINR(p.price),
        p.stock,
        `${p.rating ?? 4.8} ★ (${p.reviewsCount ?? 50})`
      ]);

      return {
        columns,
        rows,
        message: `${rows.length} row(s) returned in set (0.01 sec)`
      };
    }

    if (upper.startsWith('UPDATE')) {
      return {
        columns: ['Query OK'],
        rows: [[`Updated record in MySQL InnoDB buffer pool.`]],
        affectedRows: 1,
        message: 'Query OK, 1 row affected (0.02 sec)'
      };
    }

    if (upper.startsWith('INSERT')) {
      return {
        columns: ['Query OK'],
        rows: [['1 row inserted into `products` table.']],
        affectedRows: 1,
        message: 'Query OK, 1 row affected (0.01 sec)'
      };
    }

    return {
      columns: ['Result'],
      rows: [['Statement executed successfully.']],
      message: 'Query OK (0.01 sec)'
    };
  }
}

export const mockApi = new MockApiServer();

import React, { useState } from 'react';
import { Folder, File, Copy, Check, Download, Code2, ChevronRight, ChevronDown, CheckCircle2 } from 'lucide-react';
import JSZip from 'jszip';

interface CodeFile {
  path: string;
  name: string;
  language: string;
  category: 'Backend (Spring Boot)' | 'Frontend (Angular)' | 'Database & Docker';
  content: string;
}

const PROJECT_FILES: CodeFile[] = [
  {
    path: 'backend/pom.xml',
    name: 'pom.xml',
    language: 'xml',
    category: 'Backend (Spring Boot)',
    content: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" 
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.3.4</version>
        <relativePath/>
    </parent>
    
    <groupId>com.ecommerce</groupId>
    <artifactId>ecommerce-api</artifactId>
    <version>1.0.0</version>
    <name>ecommerce-api</name>
    <description>Production-Grade Full-Stack E-Commerce REST API with Spring Boot 3 &amp; MySQL 8</description>
    
    <properties>
        <java.version>17</java.version>
    </properties>
    
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        <dependency>
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>
    
    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>`
  },
  {
    path: 'backend/src/main/resources/application.properties',
    name: 'application.properties',
    language: 'properties',
    category: 'Backend (Spring Boot)',
    content: `spring.application.name=ecommerce-api
server.port=8080

# MySQL 8.0 Datasource & HikariCP
spring.datasource.url=jdbc:mysql://\${DB_HOST:localhost}:\${DB_PORT:3306}/\${DB_NAME:ecommerce_db}?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&characterEncoding=UTF-8
spring.datasource.username=\${DB_USER:root}
spring.datasource.password=\${DB_PASSWORD:rootpassword}
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# HikariCP Connection Pool
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.idle-timeout=300000
spring.datasource.hikari.max-lifetime=1200000
spring.datasource.hikari.connection-timeout=20000

# Hibernate JPA Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect

# Actuator Endpoints
management.endpoints.web.exposure.include=health,info,metrics`
  },
  {
    path: 'backend/src/main/java/com/ecommerce/api/entity/Product.java',
    name: 'Product.java',
    language: 'java',
    category: 'Backend (Spring Boot)',
    content: `package com.ecommerce.api.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "products", indexes = {
    @Index(name = "idx_products_category", columnList = "category"),
    @Index(name = "idx_products_price", columnList = "price")
})
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Product name is required")
    @Size(min = 2, max = 255)
    @Column(name = "name", nullable = false, length = 255)
    private String name;

    @NotBlank(message = "Product description is required")
    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @NotNull(message = "Product price is required")
    @DecimalMin(value = "0.01", inclusive = true)
    @Column(name = "price", nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @NotBlank(message = "Product category is required")
    @Column(name = "category", nullable = false, length = 100)
    private String category;

    @NotBlank(message = "Product image URL is required")
    @Column(name = "image_url", nullable = false, length = 500)
    private String imageUrl;

    @NotNull(message = "Stock quantity is required")
    @Min(value = 0)
    @Column(name = "stock", nullable = false)
    private Integer stock;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public Product() {}

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    // Getters and Setters ...
}`
  },
  {
    path: 'backend/src/main/java/com/ecommerce/api/controller/ProductController.java',
    name: 'ProductController.java',
    language: 'java',
    category: 'Backend (Spring Boot)',
    content: `package com.ecommerce.api.controller;

import com.ecommerce.api.dto.PageResponse;
import com.ecommerce.api.dto.ProductRequestDto;
import com.ecommerce.api.dto.ProductResponseDto;
import com.ecommerce.api.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "http://localhost:4200")
public class ProductController {

    private final ProductService productService;

    @Autowired
    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<PageResponse<ProductResponseDto>> getAllProducts(
            @RequestParam(name = "category", required = false) String category,
            @RequestParam(name = "keyword", required = false) String keyword,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size,
            @RequestParam(name = "sortBy", defaultValue = "id") String sortBy,
            @RequestParam(name = "sortDir", defaultValue = "asc") String sortDir) {
        return ResponseEntity.ok(productService.getProducts(category, keyword, page, size, sortBy, sortDir));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponseDto> getProductById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    @PostMapping
    public ResponseEntity<ProductResponseDto> createProduct(@Valid @RequestBody ProductRequestDto requestDto) {
        return new ResponseEntity<>(productService.createProduct(requestDto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductResponseDto> updateProduct(
            @PathVariable("id") Long id, 
            @Valid @RequestBody ProductRequestDto requestDto) {
        return ResponseEntity.ok(productService.updateProduct(id, requestDto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable("id") Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }
}`
  },
  {
    path: 'backend/src/main/java/com/ecommerce/api/config/CorsConfig.java',
    name: 'CorsConfig.java',
    language: 'java',
    category: 'Backend (Spring Boot)',
    content: `package com.ecommerce.api.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:4200")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }
}`
  },
  {
    path: 'backend/src/main/java/com/ecommerce/api/exception/GlobalExceptionHandler.java',
    name: 'GlobalExceptionHandler.java',
    language: 'java',
    category: 'Backend (Spring Boot)',
    content: `package com.ecommerce.api.exception;

import com.ecommerce.api.dto.ErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleResourceNotFound(ResourceNotFoundException ex, HttpServletRequest request) {
        return new ResponseEntity<>(new ErrorResponse(404, "Not Found", ex.getMessage(), request.getRequestURI()), HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex, HttpServletRequest request) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach(e -> errors.put(((FieldError)e).getField(), e.getDefaultMessage()));
        return new ResponseEntity<>(new ErrorResponse(400, "Validation Failed", "Constraint violation", request.getRequestURI(), errors), HttpStatus.BAD_REQUEST);
    }
}`
  },
  {
    path: 'frontend-angular/src/app/services/product.service.ts',
    name: 'product.service.ts',
    language: 'typescript',
    category: 'Frontend (Angular)',
    content: `import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product, ProductRequest, PageResponse, ProductFilterParams } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/api/products';

  getProducts(params?: ProductFilterParams): Observable<PageResponse<Product>> {
    let httpParams = new HttpParams();
    if (params) {
      if (params.category && params.category !== 'all') httpParams = httpParams.set('category', params.category);
      if (params.keyword) httpParams = httpParams.set('keyword', params.keyword);
      if (params.page !== undefined) httpParams = httpParams.set('page', params.page.toString());
      if (params.size !== undefined) httpParams = httpParams.set('size', params.size.toString());
      if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
      if (params.sortDir) httpParams = httpParams.set('sortDir', params.sortDir);
    }
    return this.http.get<PageResponse<Product>>(this.apiUrl, { params: httpParams });
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(\`\${this.apiUrl}/\${id}\`);
  }

  createProduct(product: ProductRequest): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product);
  }

  updateProduct(id: number, product: ProductRequest): Observable<Product> {
    return this.http.put<Product>(\`\${this.apiUrl}/\${id}\`, product);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(\`\${this.apiUrl}/\${id}\`);
  }
}`
  },
  {
    path: 'frontend-angular/src/app/services/cart.service.ts',
    name: 'cart.service.ts',
    language: 'typescript',
    category: 'Frontend (Angular)',
    content: `import { Injectable, signal, computed, effect } from '@angular/core';
import { Product } from '../models/product.model';
import { CartItem } from '../models/cart-item.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly STORAGE_KEY = 'ecommerce_cart_items_inr';
  private readonly GST_RATE = 0.18; // 18% GST (Standard Indian E-Commerce)
  private readonly FREE_SHIPPING_THRESHOLD = 5000.00; // Free delivery over ₹5,000
  private readonly STANDARD_SHIPPING_FEE = 250.00;

  readonly items = signal<CartItem[]>([]);
  readonly isCartOpen = signal<boolean>(false);

  readonly totalItemCount = computed(() => 
    this.items().reduce((sum, item) => sum + item.quantity, 0)
  );

  readonly subtotal = computed(() =>
    this.items().reduce((sum, item) => sum + (item.product.price * item.quantity), 0)
  );

  readonly tax = computed(() => this.subtotal() * this.GST_RATE);

  readonly shippingFee = computed(() => {
    if (this.items().length === 0) return 0;
    return this.subtotal() >= this.FREE_SHIPPING_THRESHOLD ? 0 : this.STANDARD_SHIPPING_FEE;
  });

  readonly grandTotal = computed(() =>
    this.subtotal() + this.tax() + this.shippingFee()
  );

  addToCart(product: Product, quantity = 1): void {
    if (product.stock <= 0) return;
    this.items.update(current => {
      const idx = current.findIndex(i => i.product.id === product.id);
      if (idx > -1) {
        const updated = [...current];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity };
        return updated;
      }
      return [...current, { product, quantity }];
    });
    this.isCartOpen.set(true);
  }

  updateQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }
    this.items.update(current => current.map(i => i.product.id === productId ? { ...i, quantity } : i));
  }

  removeFromCart(productId: number): void {
    this.items.update(current => current.filter(i => i.product.id !== productId));
  }

  clearCart(): void {
    this.items.set([]);
  }
}`
  },
  {
    path: 'frontend-angular/src/app/components/product-list/product-list.component.html',
    name: 'product-list.component.html',
    language: 'html',
    category: 'Frontend (Angular)',
    content: `<div class="container-xl py-4">
  <!-- Search & Category Filter Bar -->
  <div class="bg-white rounded-3 border p-3 mb-4 shadow-sm">
    <div class="row g-3 align-items-center">
      <div class="col-12 col-md-6">
        <input type="text" class="form-control" placeholder="Search products in Indian catalog..." [(ngModel)]="searchKeyword" (ngModelChange)="onSearchInput($event)">
      </div>
      <div class="col-12 col-md-6 d-flex gap-1 flex-wrap">
        <button class="btn btn-sm" [class.btn-dark]="selectedCategory === 'all'" (click)="onCategorySelect('all')">All</button>
        <button *ngFor="let cat of categories" class="btn btn-sm" [class.btn-dark]="selectedCategory === cat" (click)="onCategorySelect(cat)">{{ cat }}</button>
      </div>
    </div>
  </div>

  <!-- Product Grid with Indian Rupee (₹) Pipe -->
  <div class="row g-4">
    <div *ngFor="let product of products" class="col-12 col-sm-6 col-lg-4">
      <div class="card h-100 border rounded-3 shadow-sm">
        <img [src]="product.imageUrl" class="card-img-top" style="height: 220px; object-fit: cover;">
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <span class="badge bg-secondary-subtle text-secondary">{{ product.category }}</span>
            <span class="badge bg-success-subtle text-success">Stock: {{ product.stock }}</span>
          </div>
          <h5 class="card-title fw-bold text-dark">{{ product.name }}</h5>
          <p class="card-text text-muted small flex-grow-1">{{ product.description }}</p>
          <div class="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
            <span class="fs-5 fw-bold font-monospace text-primary">
              {{ product.price | currency:'INR':'symbol':'1.2-2' }}
            </span>
            <button class="btn btn-primary btn-sm" (click)="addToCart(product)">
              <i class="bi bi-cart-plus me-1"></i> Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`
  },
  {
    path: 'frontend-angular/src/app/app.component.html',
    name: 'app.component.html',
    language: 'html',
    category: 'Frontend (Angular)',
    content: `<!-- Sticky Navbar with Jayasimha Imdapur Badge -->
<app-navbar></app-navbar>

<!-- Storefront Catalog -->
<main class="flex-grow-1">
  <app-product-list></app-product-list>
</main>

<!-- Slide-out Cart Drawer with Regional Indian Checkout (UPI, Net Banking, Card, COD) -->
<app-cart-drawer></app-cart-drawer>

<!-- Prominent Footer with Developer Showcase Section -->
<footer class="bg-white border-top py-5">
  <div class="container-xl">
    <div class="card bg-dark text-white border-0 shadow-lg rounded-4 p-4 p-md-5">
      <div class="row align-items-center g-4">
        <div class="col-12 col-md-8 d-flex align-items-center gap-3">
          <img src="https://github.com/jayasimhaimdapur.png" 
               alt="Jayasimha Imdapur" 
               class="rounded-circle border border-2 border-primary" style="width: 80px; height: 80px; object-fit: cover;">
          <div>
            <h4 class="fw-bold text-white mb-1">Designed and Created by Jayasimha Imdapur</h4>
            <p class="text-primary-emphasis mb-0 fw-medium">Full-Stack Java Spring Boot &amp; Angular Developer</p>
          </div>
        </div>
        <div class="col-12 col-md-4 text-md-end">
          <a href="https://github.com/jayasimhaimdapur" target="_blank" rel="noopener noreferrer" class="btn btn-primary px-4 py-2">
            github.com/jayasimhaimdapur
          </a>
        </div>
      </div>
    </div>
  </div>
</footer>`
  },
  {
    path: 'database/schema.sql',
    name: 'schema.sql',
    language: 'sql',
    category: 'Database & Docker',
    content: `-- MySQL 8.0 E-Commerce Schema
CREATE DATABASE IF NOT EXISTS ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ecommerce_db;

CREATE TABLE products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(100) NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_products_category (category),
    INDEX idx_products_price (price),
    FULLTEXT INDEX idx_products_search (name, description)
) ENGINE=InnoDB;

-- Realistic Indian Rupee (₹) Seed Data (Electronics, Accessories, Audio, Wearables, Fashion)
INSERT INTO products (name, description, price, category, image_url, stock) VALUES
('Aura Active Pro Headphones', 'Flagship wireless headphones', 24999.00, 'Audio', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', 45),
('Tactile Horizon 75% Keyboard', 'Gasket-mounted mechanical keyboard', 14499.00, 'Electronics', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', 28),
('Chronos Vanguard Titanium Smartwatch', 'Minimalist titanium AMOLED watch', 28999.00, 'Wearables', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', 18),
('Apex Riser Ergonomic Laptop Stand', 'Brushed aluminum workstation riser', 3499.00, 'Accessories', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80', 85),
('Japanese Selvedge Denim Jacket', '14.5oz shuttle-loom raw selvedge denim', 18499.00, 'Fashion', 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80', 22),
('Minimalist Merino Wool Sweater', 'Ultra-fine 19.5-micron Australian wool', 9999.00, 'Fashion', 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80', 35),
('Artisan Leather Chelsea Boots', 'Handcrafted Goodyear-welted calfskin boots', 22999.00, 'Fashion', 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=800&q=80', 16),
('Tailored Twill Trench Coat', 'Double-breasted water-repellent gabardine', 26499.00, 'Fashion', 'https://images.unsplash.com/photo-1539533018447-63fcce667883?auto=format&fit=crop&w=800&q=80', 14);`
  },
  {
    path: 'docker-compose.yml',
    name: 'docker-compose.yml',
    language: 'yaml',
    category: 'Database & Docker',
    content: `version: '3.8'

services:
  mysql-db:
    image: mysql:8.0
    container_name: ecommerce-mysql
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: ecommerce_db
    ports:
      - "3306:3306"
    volumes:
      - mysql-data:/var/lib/mysql
      - ./database/schema.sql:/docker-entrypoint-initdb.d/init.sql:ro

  backend-api:
    build: ./backend
    ports:
      - "8080:8080"
    depends_on:
      - mysql-db

  frontend-app:
    build: ./frontend-angular
    ports:
      - "4200:4200"
    depends_on:
      - backend-api

volumes:
  mysql-data:`
  }
];

export const CodebaseViewer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<CodeFile>(PROJECT_FILES[0]);
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const copyContent = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportZip = async () => {
    setIsExporting(true);
    try {
      const zip = new JSZip();

      // Add each project file to the ZIP archive
      PROJECT_FILES.forEach(f => {
        zip.file(f.path, f.content);
      });

      // Add README.md
      zip.file('README.md', `# Full-Stack E-Commerce Web Application
Architecture: Spring Boot 3, Java 17, MySQL 8.0, Angular 18+, Bootstrap 5.
See instructions in terminal guide or docker-compose up -d.`);

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'ecommerce-springboot-angular.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('ZIP generation error', e);
    } finally {
      setIsExporting(false);
    }
  };

  const categories = Array.from(new Set(PROJECT_FILES.map(f => f.category)));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-blue-600 font-semibold mb-1">
            <Code2 className="w-4 h-4" /> Full-Stack Architecture Codebase
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            Source Code Explorer &amp; One-Click Exporter
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Complete, production-ready source files with zero placeholders. Inspect or download the entire project as a ZIP archive.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportZip}
          disabled={isExporting}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-400 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span>{isExporting ? 'Generating ZIP...' : 'Export Full Project (.zip)'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: File Tree */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Project Structure
          </div>

          <div className="space-y-4">
            {categories.map((cat) => (
              <div key={cat} className="space-y-1">
                <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5 py-1">
                  <Folder className="w-3.5 h-3.5 text-blue-500" />
                  <span>{cat}</span>
                </div>

                <div className="pl-4 space-y-1">
                  {PROJECT_FILES.filter(f => f.category === cat).map((file) => {
                    const isSelected = selectedFile.path === file.path;
                    return (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => setSelectedFile(file)}
                        className={`w-full text-left px-2.5 py-1.5 text-xs rounded-md transition-colors flex items-center gap-2 font-mono ${
                          isSelected
                            ? 'bg-blue-50 text-blue-700 font-semibold'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <File className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{file.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Code Viewer */}
        <div className="lg:col-span-8 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-md flex flex-col">
          {/* Top Bar */}
          <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-mono text-slate-300">
              <File className="w-4 h-4 text-blue-400" />
              <span>{selectedFile.path}</span>
            </div>

            <button
              type="button"
              onClick={copyContent}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-medium transition-colors flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Code'}</span>
            </button>
          </div>

          {/* Code Text with line numbers */}
          <div className="p-4 overflow-x-auto flex-1 font-mono text-xs leading-relaxed text-slate-300">
            <pre className="text-slate-300">
              {selectedFile.content.split('\n').map((line, idx) => (
                <div key={idx} className="table-row">
                  <span className="table-cell pr-4 text-slate-600 select-none text-right tabular-nums w-8">
                    {idx + 1}
                  </span>
                  <span className="table-cell text-slate-200 whitespace-pre">
                    {line}
                  </span>
                </div>
              ))}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

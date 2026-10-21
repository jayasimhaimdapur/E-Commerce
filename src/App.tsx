import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Storefront } from './components/Storefront';
import { ApiExplorer } from './components/ApiExplorer';
import { DatabaseExplorer } from './components/DatabaseExplorer';
import { ArchitectureDiagram } from './components/ArchitectureDiagram';
import { CodebaseViewer } from './components/CodebaseViewer';
import { DeploymentGuide } from './components/DeploymentGuide';
import { CartDrawer } from './components/CartDrawer';
import { ProductAdminModal } from './components/ProductAdminModal';
import { Product, CartItem } from './types/ecommerce';
import JSZip from 'jszip';

const CART_STORAGE_KEY = 'ecommerce_app_cart_items_v2';

export default function App() {
  const [activeTab, setActiveTab] = useState<'storefront' | 'api' | 'database' | 'architecture' | 'codebase' | 'guide'>('storefront');
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (e) {
      console.warn('Cart persist error', e);
    }
  }, [cartItems]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product: Product, variant?: string) => {
    if (product.stock <= 0) return;
    setCartItems(prev => {
      const idx = prev.findIndex(item => item.product.id === product.id && item.selectedVariant === variant);
      if (idx > -1) {
        const item = prev[idx];
        const newQty = Math.min(item.quantity + 1, product.stock);
        const updated = [...prev];
        updated[idx] = { ...item, quantity: newQty };
        return updated;
      }
      return [...prev, { product, quantity: 1, selectedVariant: variant }];
    });
  };

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCartItems(prev => 
      prev.map(item => item.product.id === productId ? { ...item, quantity } : item)
    );
  };

  const handleRemoveItem = (productId: number) => {
    setCartItems(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setIsAdminModalOpen(true);
  };

  const handleOpenEditModal = (product: Product) => {
    setEditingProduct(product);
    setIsAdminModalOpen(true);
  };

  const handleExportZip = async () => {
    setIsExporting(true);
    try {
      const zip = new JSZip();

      // Backend pom.xml
      zip.file('backend/pom.xml', `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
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
    <description>Production-Grade Full-Stack E-Commerce REST API</description>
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
    </dependencies>
    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>`);

      // Backend application.properties
      zip.file('backend/src/main/resources/application.properties', `spring.application.name=ecommerce-api
server.port=8080
spring.datasource.url=jdbc:mysql://\${DB_HOST:localhost}:\${DB_PORT:3306}/\${DB_NAME:ecommerce_db}?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&characterEncoding=UTF-8
spring.datasource.username=\${DB_USER:root}
spring.datasource.password=\${DB_PASSWORD:rootpassword}
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect`);

      // Database schema
      zip.file('database/schema.sql', `-- MySQL 8.0 E-Commerce Schema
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
) ENGINE=InnoDB;`);

      // docker-compose.yml
      zip.file('docker-compose.yml', `version: '3.8'
services:
  mysql-db:
    image: mysql:8.0
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: ecommerce_db
    ports:
      - "3306:3306"
    volumes:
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
      - backend-api`);

      // README.md
      zip.file('README.md', `# Full-Stack E-Commerce Web Application
Architecture: Spring Boot 3, Java 17, MySQL 8.0, Angular 18+, Bootstrap 5.
See instructions in terminal guide or run: docker compose up -d`);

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
      console.error('ZIP error', e);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* Top Bar Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAdminModal={handleOpenCreateModal}
        onExportZip={handleExportZip}
        isExporting={isExporting}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'storefront' && (
          <Storefront
            onAddToCart={handleAddToCart}
            onEditProduct={handleOpenEditModal}
            onOpenCreateModal={handleOpenCreateModal}
          />
        )}

        {activeTab === 'api' && <ApiExplorer />}

        {activeTab === 'database' && <DatabaseExplorer />}

        {activeTab === 'architecture' && <ArchitectureDiagram />}

        {activeTab === 'codebase' && <CodebaseViewer />}

        {activeTab === 'guide' && <DeploymentGuide />}
      </main>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Admin Create/Edit Modal */}
      <ProductAdminModal
        isOpen={isAdminModalOpen}
        onClose={() => {
          setIsAdminModalOpen(false);
          setEditingProduct(null);
        }}
        productToEdit={editingProduct}
      />

      {/* Footer with Developer Showcase Section */}
      <footer className="bg-white border-t border-slate-200 mt-16 pt-10 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          {/* Prominent Developer Showcase Card */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-6 sm:p-8 border border-slate-700 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
              <a
                href="https://github.com/jayasimhaimdapur"
                target="_blank"
                rel="noopener noreferrer"
                className="relative group shrink-0"
                title="Open Jayasimha Imdapur on GitHub"
              >
                <img
                  src="https://github.com/jayasimhaimdapur.png"
                  alt="Jayasimha Imdapur"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-blue-400 shadow-lg ring-4 ring-blue-500/20 group-hover:ring-blue-400/50 group-hover:scale-105 transition-all"
                  onError={(e) => {
                    // Fallback to stylized initials avatar if image doesn't load
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </a>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-[11px] font-semibold mb-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  Lead Architect &amp; Engineer
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  Designed and Created by Jayasimha Imdapur
                </h3>
                <p className="text-sm text-slate-300 mt-0.5 font-medium">
                  Full-Stack Java Spring Boot &amp; Angular Developer
                </p>
                <p className="text-xs text-slate-400 mt-1.5 max-w-lg">
                  Architecting resilient microservices, high-performance Spring Data JPA persistence with MySQL 8, and modern reactive Angular signals.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <a
                href="https://github.com/jayasimhaimdapur"
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl shadow-md transition-all flex items-center gap-2 group hover:shadow-blue-500/25 hover:shadow-lg"
              >
                <svg className="w-4 h-4 fill-current group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
                <span>github.com/jayasimhaimdapur</span>
              </a>
            </div>
          </div>

          {/* Navigation Links and Copyright */}
          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800">APEX COMMERCE</span>
              <span>·</span>
              <span>Indian Rupee (₹) Multi-Tier Enterprise Architecture</span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setActiveTab('architecture')}
                className="hover:text-blue-600 transition-colors"
              >
                System Topology
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('api')}
                className="hover:text-blue-600 transition-colors"
              >
                Spring Boot REST Endpoints
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('database')}
                className="hover:text-blue-600 transition-colors"
              >
                MySQL Schema (DDL)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('guide')}
                className="hover:text-blue-600 transition-colors"
              >
                Terminal Launch Steps
              </button>
              <button
                type="button"
                onClick={handleExportZip}
                className="text-blue-600 font-semibold hover:underline"
              >
                Download Complete Project (.zip)
              </button>
            </div>
          </div>

        </div>
      </footer>
    </div>
  );
}

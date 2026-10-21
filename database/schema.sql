-- ============================================================================
-- MySQL 8.0 E-Commerce Database Schema & Realistic Indian Rupee (₹) Seed Data
-- Database: ecommerce_db
-- ============================================================================

CREATE DATABASE IF NOT EXISTS ecommerce_db 
    CHARACTER SET utf8mb4 
    COLLATE utf8mb4_unicode_ci;

USE ecommerce_db;

-- Drop table if exists for fresh bootstrap
DROP TABLE IF EXISTS products;

-- Products Table Definition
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
    
    -- Performance Indexes
    INDEX idx_products_category (category),
    INDEX idx_products_price (price),
    FULLTEXT INDEX idx_products_search (name, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Seed Data: Diverse Products with Realistic Indian Rupee (₹) Prices & High-Res Assets
-- Includes: Audio, Electronics, Wearables, Accessories, and Fashion
-- ============================================================================

INSERT INTO products (name, description, price, category, image_url, stock) VALUES
(
    'Aura Active Pro Noise-Cancelling Headphones',
    'Flagship circumaural headphones engineered with bespoke 40mm beryllium drivers, active hybrid ambient noise suppression, spatial audio positioning, and up to 38 hours of high-fidelity wireless playtime.',
    24999.00,
    'Audio',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    45
),
(
    'Tactile Horizon 75% Custom Mechanical Keyboard',
    'Gasket-mounted mechanical keyboard encased in CNC anodized aluminum, featuring hot-swappable lubed pre-travel switches, south-facing RGB, and dye-sub PBT profile keycaps.',
    14499.00,
    'Electronics',
    'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    28
),
(
    'Chronos Vanguard Titanium Smartwatch',
    'Minimalist aerospace-grade titanium chassis paired with vegetable-tanned Italian saddle leather strap. Featuring sapphire crystal AMOLED display, ECG telemetry, and dual-band GPS tracking.',
    28999.00,
    'Wearables',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    18
),
(
    'Apex Riser Ergonomic Aluminum Laptop Stand',
    'Precision-milled aerospace aluminum laptop riser featuring ventilated open-airflow ergonomics, dual-hinge articulation, non-slip silicone dampers, and collapsible travel profile.',
    3499.00,
    'Accessories',
    'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
    85
),
(
    'Japanese Selvedge Raw Denim Trucker Jacket',
    '14.5oz shuttle-loom Japanese selvedge denim jacket with custom brass shank buttons, clean chain-stitched seams, and pure indigo dye that develops a personalized natural fade.',
    18499.00,
    'Fashion',
    'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
    22
),
(
    'Minimalist Merino Wool Ribbed Knit Sweater',
    'Spun from ultra-fine 19.5-micron Australian extrafine Merino wool. Features natural thermoregulation, ribbed collar and cuffs, and an architectural tailored drape.',
    9999.00,
    'Fashion',
    'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80',
    35
),
(
    'Artisan Goodyear-Welted Leather Chelsea Boots',
    'Handcrafted with supple full-grain Italian calfskin, cork bed midsole that molds to your stride, Goodyear welt construction, and durable Dainite studded rubber outsoles.',
    22999.00,
    'Fashion',
    'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=800&q=80',
    16
),
(
    'Tailored Water-Repellent Twill Trench Coat',
    'Refined double-breasted silhouette crafted from tight-weave water-resistant cotton-gabardine twill. Features tortoise-shell horn buttons, removable storm shield, and belted waist.',
    26499.00,
    'Fashion',
    'https://images.unsplash.com/photo-1539533018447-63fcce667883?auto=format&fit=crop&w=800&q=80',
    14
);

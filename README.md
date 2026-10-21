# Full-Stack E-Commerce Web Application
### Angular 18+ (Bootstrap 5) • Spring Boot 3 (Java 17) • MySQL 8.0 • Maven

A production-grade, modular Full-Stack E-Commerce platform engineered with a decoupled client-server architecture:
- **Backend:** Java 17+, Spring Boot 3.3.4, Spring Data JPA, Hibernate 6, Bean Validation (`jakarta.validation`), MySQL Connector/J.
- **Frontend:** Angular 18+ Standalone Components, Bootstrap 5.3, Bootstrap Icons, RxJS Observables, Angular Signals.
- **Database:** MySQL 8.0 with InnoDB engine, full-text indexes, and HikariCP connection pooling.

---

## 1. Architecture & REST API Endpoints

The Spring Boot backend exposes RESTful endpoints under `/api/products` with CORS configured for `http://localhost:4200`:

| Method | Endpoint | Description | Status Code |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/products` | Retrieve paginated products with category and keyword filter | `200 OK` |
| **GET** | `/api/products/{id}` | Retrieve single product by ID | `200 OK` / `404 Not Found` |
| **POST** | `/api/products` | Admin create product with `@Valid` constraints | `201 Created` / `400 Bad Request` |
| **PUT** | `/api/products/{id}` | Admin update product | `200 OK` / `400 Bad Request` / `404 Not Found` |
| **DELETE** | `/api/products/{id}` | Admin delete product | `204 No Content` / `404 Not Found` |
| **GET** | `/api/products/categories` | Retrieve list of distinct categories | `200 OK` |

### Query Parameters for `GET /api/products`:
- `category` (optional): Filter by category name (e.g., `Audio`, `Electronics`, `Home`, `Wearables`, `Accessories`).
- `keyword` (optional): Full-text search matching name or description.
- `page` (optional, default `0`): Zero-based page index.
- `size` (optional, default `10`): Number of records per page.
- `sortBy` (optional, default `id`): Sort field (`id`, `price`, `name`).
- `sortDir` (optional, default `asc`): Sort direction (`asc` or `desc`).

---

## 2. Quickstart: Step-by-Step Terminal Instructions

### Option A: One-Command Startup (Docker Compose)
If you have Docker and Docker Compose installed:
```bash
# 1. Clone the repository and navigate to the root directory
cd ecommerce-app

# 2. Launch MySQL 8, Spring Boot 3 API, and Angular 18 in detached mode
docker compose up -d

# 3. Access the applications:
# Frontend Storefront: http://localhost:4200
# Backend REST API:    http://localhost:8080/api/products
# Actuator Health:     http://localhost:8080/actuator/health
```

---

### Option B: Local Development Setup (Manual)

#### Step 1: Set up MySQL 8.0 Database
Start your local MySQL service and execute the schema initialization script:
```bash
# Log in to your MySQL terminal
mysql -u root -p

# Inside MySQL prompt:
CREATE DATABASE ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;

# Import the DDL schema and seed data:
mysql -u root -p ecommerce_db < database/schema.sql
```

#### Step 2: Configure & Launch Spring Boot Backend
Navigate to the `backend` directory and verify `application.properties`:
```bash
cd backend

# Verify or override your MySQL credentials:
# export DB_HOST=localhost
# export DB_PORT=3306
# export DB_NAME=ecommerce_db
# export DB_USER=root
# export DB_PASSWORD=your_password

# Build and run the Spring Boot service via Maven:
./mvnw clean spring-boot:run
# Or if using system Maven:
mvn clean spring-boot:run

# The REST API will be running on: http://localhost:8080
# Verify via curl:
curl -i http://localhost:8080/api/products
```

#### Step 3: Install Dependencies & Launch Angular Frontend
Open a new terminal tab, navigate to `frontend-angular`, and run the Angular CLI:
```bash
cd frontend-angular

# Install NPM dependencies (Angular 18, Bootstrap 5, RxJS)
npm install

# Start the Angular development server
npm start
# or: ng serve --port 4200 --open

# Open your browser at: http://localhost:4200
```

---

## 3. Database Schema (MySQL 8.0)

```sql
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## 4. Frontend Architecture (Angular 18+ Standalone)

- **Standalone Components:** `NavbarComponent`, `ProductListComponent`, `CartDrawerComponent`, `AdminModalComponent`.
- **Cart State with Angular Signals:** `CartService` provides `signal<CartItem[]>` with computed properties for `subtotal`, `tax` (8%), `shippingFee`, and `grandTotal`.
- **Modern RxJS Pipelines:** `ProductService` communicates with Spring Boot via `HttpClient` and handles debounced real-time searches (`debounceTime(300)`).
- **Bootstrap 5 Aesthetic:** Responsive grid, offcanvas cart drawer, responsive typography, and WCAG AA accessible contrast.

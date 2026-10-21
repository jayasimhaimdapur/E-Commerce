import React, { useState } from 'react';
import { Layers, ArrowRight, Server, Database, Monitor, Shield, Cpu, Zap, Activity } from 'lucide-react';

interface TierDetail {
  id: string;
  title: string;
  badge: string;
  summary: string;
  tech: string[];
  configSnippet: string;
  metrics: { label: string; value: string }[];
}

const TIERS: TierDetail[] = [
  {
    id: 'angular',
    title: 'Angular 18+ Frontend Client',
    badge: 'Presentation Tier',
    summary: 'Modern standalone architecture without NgModules. Leverages fine-grained Angular Signals for instant shopping cart computations and RxJS pipelines for debounced search streams.',
    tech: ['Angular 18.2 Standalone', 'Angular Signals', 'RxJS 7.8', 'Bootstrap 5.3', 'TypeScript 5.5'],
    configSnippet: `// Angular 18 Reactive Signal State Management
@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>([]);
  readonly totalItemCount = computed(() => this.items().reduce((s, i) => s + i.quantity, 0));
  readonly subtotal = computed(() => this.items().reduce((s, i) => s + (i.product.price * i.quantity), 0));
  readonly tax = computed(() => this.subtotal() * 0.08);
}`,
    metrics: [
      { label: 'Bundle Size (Brotli)', value: '142 kB' },
      { label: 'Signal Update Latency', value: '< 1 ms' },
      { label: 'Target Viewport', value: '1440px / Responsive' }
    ]
  },
  {
    id: 'cors',
    title: 'Network & CORS Security Gateway',
    badge: 'API Contract',
    summary: 'Spring Security & WebMvcConfigurer pre-flight CORS configuration permitting secure cross-origin requests from Angular frontend with credential exchange.',
    tech: ['HTTP/1.1 REST', 'RFC-6454 CORS', 'JSON RFC-8259', 'Bearer / Cookie Auth Ready'],
    configSnippet: `// CorsConfig.java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:4200")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowCredentials(true)
                .maxAge(3600);
    }
}`,
    metrics: [
      { label: 'Permitted Origin', value: 'http://localhost:4200' },
      { label: 'Pre-flight Cache', value: '3,600 sec' },
      { label: 'Serialization', value: 'Jackson 2.17' }
    ]
  },
  {
    id: 'springboot',
    title: 'Spring Boot 3.3 Application Server',
    badge: 'Business & Service Tier',
    summary: 'High-throughput enterprise service running on Java 17 LTS and Embedded Tomcat 10. Employs Spring Data JPA repositories with transaction management and Bean Validation.',
    tech: ['Java 17 LTS', 'Spring Boot 3.3.4', 'Hibernate 6.5', 'Jakarta Validation 3.0', 'Spring Actuator'],
    configSnippet: `// ProductController.java
@RestController
@RequestMapping("/api/products")
public class ProductController {
    @GetMapping
    public ResponseEntity<PageResponse<ProductResponseDto>> getAllProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(productService.getProducts(category, keyword, page, size));
    }
}`,
    metrics: [
      { label: 'JVM Heap Target', value: '512 MB - 2 GB' },
      { label: 'Tomcat Threads', value: '200 concurrent' },
      { label: 'Average Latency', value: '14 - 32 ms' }
    ]
  },
  {
    id: 'hikaricp',
    title: 'HikariCP High-Speed Connection Pool',
    badge: 'Connection Layer',
    summary: 'Zero-overhead byte-code generated JDBC connection pool optimized for low latency and high concurrency.',
    tech: ['HikariCP 5.1', 'JDBC 4.3', 'KeepAlive Timer', 'Healthcheck Probes'],
    configSnippet: `# HikariCP Tuning
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.idle-timeout=300000
spring.datasource.hikari.connection-timeout=20000`,
    metrics: [
      { label: 'Min Idle Connections', value: '5 connections' },
      { label: 'Max Active Pool', value: '20 connections' },
      { label: 'Borrow Latency', value: '< 250 µs' }
    ]
  },
  {
    id: 'mysql',
    title: 'MySQL 8.0 Relational Database',
    badge: 'Data Tier',
    summary: 'InnoDB ACID storage engine with clustered primary key indexing, secondary B-tree indexes for fast category filtering, and full-text inverted indexes for search.',
    tech: ['MySQL 8.0.36', 'InnoDB Engine', 'B-Tree Indexes', 'Fulltext Search', 'utf8mb4_unicode_ci'],
    configSnippet: `-- MySQL 8.0 Table Schema
CREATE TABLE products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(100) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    INDEX idx_products_category (category),
    FULLTEXT INDEX idx_products_search (name, description)
) ENGINE=InnoDB;`,
    metrics: [
      { label: 'Storage Engine', value: 'InnoDB' },
      { label: 'Default Isolation', value: 'REPEATABLE READ' },
      { label: 'Collation', value: 'utf8mb4_unicode_ci' }
    ]
  }
];

export const ArchitectureDiagram: React.FC = () => {
  const [selectedTier, setSelectedTier] = useState<TierDetail>(TIERS[0]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-blue-600 font-semibold mb-1">
          <Layers className="w-4 h-4" /> Full-Stack System Topology
        </div>
        <h2 className="text-2xl font-bold text-slate-900">
          Decoupled Enterprise Architecture
        </h2>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          Visual interactive representation of request routing, state hydration, transactional boundaries, and database persistence layers.
        </p>
      </div>

      {/* Visual Pipeline Strip */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-8">
        {TIERS.map((tier) => {
          const isSelected = selectedTier.id === tier.id;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => setSelectedTier(tier)}
              className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-400/30'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  {tier.badge}
                </span>
                <h3 className="font-bold text-xs mt-2 mb-1 line-clamp-1">
                  {tier.title}
                </h3>
                <p className={`text-[11px] line-clamp-2 ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                  {tier.summary}
                </p>
              </div>

              <div className="mt-3 pt-3 border-t border-current/10 flex items-center justify-between text-[11px] font-medium">
                <span>View Specs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Tier Deep-Dive */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Tier Details */}
        <div className="lg:col-span-5 space-y-4">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider font-mono">
              {selectedTier.badge} Specification
            </span>
            <h3 className="text-xl font-bold text-slate-900 mt-1 mb-2">
              {selectedTier.title}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {selectedTier.summary}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-700 block mb-2">
              Key Technologies &amp; Standards:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {selectedTier.tech.map((t, idx) => (
                <span key={idx} className="text-xs bg-slate-100 text-slate-800 px-2.5 py-1 rounded-md font-mono">
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <span className="text-xs font-semibold text-slate-700 block mb-2">
              Performance Targets:
            </span>
            <div className="grid grid-cols-3 gap-2">
              {selectedTier.metrics.map((m, idx) => (
                <div key={idx} className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-center">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">{m.label}</div>
                  <div className="text-xs font-bold text-slate-800 font-mono mt-0.5">{m.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Configuration Code Preview */}
        <div className="lg:col-span-7 bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono pb-2 border-b border-slate-800 mb-3">
            <span>Implementation Snapshot</span>
            <span className="text-emerald-400">Production Ready</span>
          </div>
          <pre className="text-xs font-mono text-emerald-300 overflow-x-auto p-1 leading-relaxed flex-1">
            {selectedTier.configSnippet}
          </pre>
        </div>

      </div>
    </div>
  );
};

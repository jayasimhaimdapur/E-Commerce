import React, { useState } from 'react';
import { Terminal, Copy, Check, CheckCircle2, Play, AlertCircle, ArrowUpRight } from 'lucide-react';

interface Step {
  stepNumber: string;
  title: string;
  subtitle: string;
  commands: string;
  notes?: string;
  verification?: string;
}

const STEPS: Step[] = [
  {
    stepNumber: '01',
    title: 'MySQL 8.0 Database Initialization',
    subtitle: 'Create the database and seed initial product records',
    commands: `# Log in to MySQL 8.0 terminal
mysql -u root -p

# Inside MySQL prompt:
CREATE DATABASE ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;

# Import schema and seed records from database/schema.sql
mysql -u root -p ecommerce_db < database/schema.sql`,
    notes: 'Ensures utf8mb4 collation with indexes on (category), (price), and fulltext on (name, description).',
    verification: 'Run `SELECT COUNT(*) FROM products;` in MySQL to confirm 6 seed rows.'
  },
  {
    stepNumber: '02',
    title: 'Spring Boot 3 Backend Service (Java 17)',
    subtitle: 'Build and launch the Spring Boot REST API using Maven',
    commands: `# Navigate to backend directory
cd backend

# Configure database credentials if different from root:rootpassword
# export DB_HOST=localhost
# export DB_PORT=3306
# export DB_USER=root
# export DB_PASSWORD=rootpassword

# Run the Spring Boot application using Maven wrapper
./mvnw clean spring-boot:run

# Or with system Maven:
mvn clean spring-boot:run`,
    notes: 'Spring Boot runs on port 8080 with HikariCP connection pool, Hibernate 6 ORM, and CORS enabled for http://localhost:4200.',
    verification: 'Execute `curl -i http://localhost:8080/api/products` or check actuator `http://localhost:8080/actuator/health`.'
  },
  {
    stepNumber: '03',
    title: 'Angular 18+ Frontend (Bootstrap 5)',
    subtitle: 'Install dependencies and start the Angular CLI development server',
    commands: `# Navigate to the Angular directory
cd frontend-angular

# Install NPM dependencies (Angular 18, Bootstrap 5, RxJS)
npm install

# Start the Angular development server on port 4200
npm start
# or: ng serve --port 4200 --open`,
    notes: 'Runs standalone component architecture with Angular Signals and Bootstrap 5 styling.',
    verification: 'Open your web browser at http://localhost:4200.'
  },
  {
    stepNumber: '04',
    title: 'Alternative: One-Command Docker Compose Launch',
    subtitle: 'Spin up MySQL, Spring Boot, and Angular containers together',
    commands: `# From project root directory:
docker compose up -d

# Verify all containers are running healthy:
docker compose ps`,
    notes: 'Automatically provisions MySQL 8, waits for healthy ping, compiles Spring Boot 3, and runs Angular on port 4200.',
    verification: 'Visit http://localhost:4200 for Angular Storefront, http://localhost:8080/api/products for Spring Boot REST API.'
  }
];

export const DeploymentGuide: React.FC = () => {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const copyToClipboard = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-blue-600 font-semibold mb-1">
          <Terminal className="w-4 h-4" /> Terminal-Ready Execution Guide
        </div>
        <h2 className="text-2xl font-bold text-slate-900">
          Setup &amp; Deployment Instructions
        </h2>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          Follow these numbered terminal steps to launch MySQL 8, Spring Boot 3, and the Angular 18 frontend on your local development machine or server.
        </p>
      </div>

      {/* Steps List */}
      <div className="space-y-6">
        {STEPS.map((step, idx) => (
          <div
            key={idx}
            className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm relative overflow-hidden"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 font-bold font-mono text-sm flex items-center justify-center border border-blue-200 shrink-0">
                  {step.stepNumber}
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-500">{step.subtitle}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => copyToClipboard(step.commands, idx)}
                className="self-start sm:self-auto px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
              >
                {copiedIdx === idx ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedIdx === idx ? 'Copied' : 'Copy Commands'}</span>
              </button>
            </div>

            {/* Terminal snippet box */}
            <pre className="p-4 bg-slate-950 text-emerald-400 font-mono text-xs rounded-lg overflow-x-auto my-3 leading-relaxed border border-slate-800">
              {step.commands}
            </pre>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
              {step.notes && (
                <div className="text-slate-600 flex items-start gap-1.5">
                  <span className="font-semibold text-slate-800 shrink-0">Note:</span>
                  <span>{step.notes}</span>
                </div>
              )}
              {step.verification && (
                <div className="text-slate-600 flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800">Verify: </span>
                    <span className="font-mono text-slate-700">{step.verification}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

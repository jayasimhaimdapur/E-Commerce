import React, { useState } from 'react';
import { Database, Play, Copy, Check, Table, Key, FileCode, CheckCircle2 } from 'lucide-react';
import { mockApi } from '../services/mockApiServer';

const SQL_PRESETS = [
  { label: 'All Products', sql: 'SELECT * FROM products LIMIT 10;' },
  { label: 'Fashion Category', sql: "SELECT * FROM products WHERE category = 'Fashion';" },
  { label: 'Filter Price > ₹10,000', sql: 'SELECT * FROM products WHERE price > 10000 ORDER BY price DESC;' },
  { label: 'Audio Category', sql: "SELECT * FROM products WHERE category = 'Audio';" },
  { label: 'Describe Schema', sql: 'DESCRIBE products;' },
  { label: 'Show Tables', sql: 'SHOW TABLES;' }
];

const MYSQL_SCHEMA_COLUMNS = [
  { name: 'id', type: 'BIGINT', nullable: 'NO', key: 'PRI', defaultVal: 'AUTO_INCREMENT', extra: 'Primary Key' },
  { name: 'name', type: 'VARCHAR(255)', nullable: 'NO', key: '', defaultVal: 'NULL', extra: 'Product Title' },
  { name: 'description', type: 'TEXT', nullable: 'NO', key: '', defaultVal: 'NULL', extra: 'Long Form Details' },
  { name: 'price', type: 'DECIMAL(10,2)', nullable: 'NO', key: 'MUL', defaultVal: 'NULL', extra: 'Indexed B-Tree' },
  { name: 'category', type: 'VARCHAR(100)', nullable: 'NO', key: 'MUL', defaultVal: 'NULL', extra: 'Indexed B-Tree' },
  { name: 'image_url', type: 'VARCHAR(500)', nullable: 'NO', key: '', defaultVal: 'NULL', extra: 'CDN Asset URL' },
  { name: 'stock', type: 'INT', nullable: 'NO', key: '', defaultVal: '0', extra: 'Inventory Count' },
  { name: 'created_at', type: 'TIMESTAMP', nullable: 'YES', key: '', defaultVal: 'CURRENT_TIMESTAMP', extra: 'Audit Created' },
  { name: 'updated_at', type: 'TIMESTAMP', nullable: 'YES', key: '', defaultVal: 'CURRENT_TIMESTAMP', extra: 'ON UPDATE' }
];

export const DatabaseExplorer: React.FC = () => {
  const [sqlQuery, setSqlQuery] = useState<string>(SQL_PRESETS[0].sql);
  const [queryResult, setQueryResult] = useState<{ columns: string[]; rows: any[][]; message?: string } | null>(() => {
    return mockApi.executeSql(SQL_PRESETS[0].sql);
  });
  const [activeTab, setActiveTab] = useState<'console' | 'schema' | 'ddl'>('console');
  const [copiedDdl, setCopiedDdl] = useState(false);

  const handleRunQuery = () => {
    const result = mockApi.executeSql(sqlQuery);
    setQueryResult(result);
  };

  const fullDdl = `-- MySQL 8.0 E-Commerce Schema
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`;

  const copyDdl = () => {
    navigator.clipboard.writeText(fullDdl);
    setCopiedDdl(true);
    setTimeout(() => setCopiedDdl(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-blue-600 font-semibold mb-1">
            <Database className="w-4 h-4" /> MySQL 8.0 Database Engine
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            Database Schema &amp; Live SQL Console
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Database: <span className="font-mono text-slate-800 font-semibold">ecommerce_db</span> · Table: <span className="font-mono text-slate-800 font-semibold">products</span> · Engine: <span className="font-mono text-slate-800 font-semibold">InnoDB</span>
          </p>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('console')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'console' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            SQL Console
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('schema')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'schema' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Schema Table
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ddl')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'ddl' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Raw DDL
          </button>
        </div>
      </div>

      {activeTab === 'console' && (
        <div className="space-y-6">
          {/* Query Editor Box */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                SQL Query Editor
              </span>

              {/* Preset buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-400 mr-1">Presets:</span>
                {SQL_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSqlQuery(preset.sql);
                      const res = mockApi.executeSql(preset.sql);
                      setQueryResult(res);
                    }}
                    className="px-2.5 py-1 text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              value={sqlQuery}
              onChange={(e) => setSqlQuery(e.target.value)}
              className="w-full font-mono text-xs bg-slate-950 text-blue-300 p-3 rounded-lg border border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
            />

            <div className="flex items-center justify-between pt-1">
              <div className="text-[11px] text-slate-400 font-mono">
                Supports SELECT, WHERE, ORDER BY, LIMIT, DESCRIBE, and SHOW TABLES.
              </div>

              <button
                type="button"
                onClick={handleRunQuery}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Execute Query</span>
              </button>
            </div>
          </div>

          {/* Results Table */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Table className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Query Results
                </span>
              </div>
              {queryResult?.message && (
                <span className="text-xs text-emerald-600 font-mono font-medium">
                  {queryResult.message}
                </span>
              )}
            </div>

            {queryResult && queryResult.columns.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-y border-slate-200 text-slate-700">
                      {queryResult.columns.map((col, idx) => (
                        <th key={idx} className="py-2.5 px-3 font-semibold whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {queryResult.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50/80 transition-colors">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="py-2 px-3 text-slate-800 whitespace-nowrap">
                            {String(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400 text-xs">
                No results returned. Execute a query above.
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'schema' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Table Structure: `products`
              </h3>
              <p className="text-xs text-slate-500">
                9 columns, InnoDB collation utf8mb4_unicode_ci with B-tree and Full-text indexes.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono border-collapse">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200 text-slate-700">
                  <th className="py-2.5 px-3 font-semibold">Column Name</th>
                  <th className="py-2.5 px-3 font-semibold">Data Type</th>
                  <th className="py-2.5 px-3 font-semibold">Nullable</th>
                  <th className="py-2.5 px-3 font-semibold">Key</th>
                  <th className="py-2.5 px-3 font-semibold">Default</th>
                  <th className="py-2.5 px-3 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MYSQL_SCHEMA_COLUMNS.map((col, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-3 font-bold text-slate-900 flex items-center gap-1.5">
                      {col.key === 'PRI' && <Key className="w-3.5 h-3.5 text-amber-500" />}
                      <span>{col.name}</span>
                    </td>
                    <td className="py-2.5 px-3 text-blue-600 font-semibold">{col.type}</td>
                    <td className="py-2.5 px-3 text-slate-600">{col.nullable}</td>
                    <td className="py-2.5 px-3">
                      {col.key ? (
                        <span className="bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded text-[10px] font-bold">
                          {col.key}
                        </span>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">{col.defaultVal}</td>
                    <td className="py-2.5 px-3 text-slate-600 font-sans">{col.extra}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Indexes List */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Database Indexes
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                <div className="font-mono font-bold text-slate-800 mb-1">PRIMARY KEY (id)</div>
                <div className="text-slate-500 text-[11px]">B-Tree clustered index on auto-increment id</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                <div className="font-mono font-bold text-slate-800 mb-1">idx_products_category</div>
                <div className="text-slate-500 text-[11px]">Secondary B-Tree index for instant category filtering</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                <div className="font-mono font-bold text-slate-800 mb-1">idx_products_search</div>
                <div className="text-slate-500 text-[11px]">Fulltext index covering (name, description) for keyword search</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ddl' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <FileCode className="w-4 h-4 text-blue-600" /> DDL Schema Script (/database/schema.sql)
            </span>
            <button
              type="button"
              onClick={copyDdl}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
            >
              {copiedDdl ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedDdl ? 'Copied' : 'Copy SQL'}</span>
            </button>
          </div>

          <pre className="p-4 bg-slate-950 text-slate-300 font-mono text-xs rounded-lg overflow-x-auto leading-relaxed">
            {fullDdl}
          </pre>
        </div>
      )}
    </div>
  );
};

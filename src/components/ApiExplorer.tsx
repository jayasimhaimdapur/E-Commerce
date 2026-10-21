import React, { useState, useEffect } from 'react';
import { Play, Copy, Check, Terminal, Server, ArrowRight, RefreshCw, Clock, History, FileText, Code2 } from 'lucide-react';
import { mockApi } from '../services/mockApiServer';
import { ApiLogEntry } from '../types/ecommerce';

interface EndpointDef {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  description: string;
  defaultParams?: Record<string, string>;
  defaultBody?: string;
  hasIdParam?: boolean;
}

const ENDPOINTS: EndpointDef[] = [
  {
    method: 'GET',
    path: '/api/products',
    description: 'Retrieve paginated products with category filter, search keyword, and sorting',
    defaultParams: { category: 'all', keyword: '', page: '0', size: '6', sortBy: 'id', sortDir: 'asc' }
  },
  {
    method: 'GET',
    path: '/api/products/{id}',
    description: 'Retrieve a single product by primary key identifier',
    hasIdParam: true,
    defaultParams: { id: '7' }
  },
  {
    method: 'POST',
    path: '/api/products',
    description: 'Admin endpoint: Create product with Bean Validation (@Valid)',
    defaultBody: JSON.stringify({
      name: "Ultra Precision Ergonomic Wireless Mouse",
      description: "Dual wireless 2.4GHz and Bluetooth optical productivity mouse with 4000 DPI sensor.",
      price: 3499.00,
      category: "Electronics",
      imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80",
      stock: 40
    }, null, 2)
  },
  {
    method: 'PUT',
    path: '/api/products/{id}',
    description: 'Admin endpoint: Update existing product entity',
    hasIdParam: true,
    defaultParams: { id: '7' },
    defaultBody: JSON.stringify({
      name: "Japanese Selvedge Raw Denim Trucker Jacket (2026 Edition)",
      description: "14.5oz shuttle-loom Japanese selvedge denim jacket with custom brass hardware.",
      price: 19999.00,
      category: "Fashion",
      imageUrl: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80",
      stock: 30
    }, null, 2)
  },
  {
    method: 'DELETE',
    path: '/api/products/{id}',
    description: 'Admin endpoint: Delete product by id (Returns HTTP 204 No Content)',
    hasIdParam: true,
    defaultParams: { id: '10' }
  },
  {
    method: 'GET',
    path: '/api/products/categories',
    description: 'Retrieve all distinct product categories'
  }
];

export const ApiExplorer: React.FC = () => {
  const [selectedEndpoint, setSelectedEndpoint] = useState<EndpointDef>(ENDPOINTS[0]);
  const [params, setParams] = useState<Record<string, string>>(ENDPOINTS[0].defaultParams || {});
  const [requestBody, setRequestBody] = useState<string>(ENDPOINTS[0].defaultBody || '');
  
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseStatusText, setResponseStatusText] = useState<string>('');
  const [responseHeaders, setResponseHeaders] = useState<Record<string, string>>({});
  const [responseBody, setResponseBody] = useState<any>(null);
  const [executionTimeMs, setExecutionTimeMs] = useState<number>(0);
  
  // Snippet language tab
  const [snippetTab, setSnippetTab] = useState<'curl' | 'angular' | 'fetch' | 'openapi'>('curl');
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  // Live request history
  const [apiLogs, setApiLogs] = useState<ApiLogEntry[]>(() => mockApi.getApiLogs());

  useEffect(() => {
    const unsub = mockApi.subscribe(() => {
      setApiLogs(mockApi.getApiLogs());
    });
    return unsub;
  }, []);

  const selectEndpoint = (ep: EndpointDef) => {
    setSelectedEndpoint(ep);
    setParams(ep.defaultParams || {});
    setRequestBody(ep.defaultBody || '');
    setResponseStatus(null);
    setResponseBody(null);
  };

  const handleExecute = () => {
    const startTime = performance.now();

    try {
      if (selectedEndpoint.method === 'GET' && selectedEndpoint.path === '/api/products') {
        const result = mockApi.getProducts({
          category: params.category,
          keyword: params.keyword,
          page: parseInt(params.page || '0', 10),
          size: parseInt(params.size || '6', 10),
          sortBy: params.sortBy,
          sortDir: (params.sortDir as 'asc' | 'desc') || 'asc'
        });
        setResponseStatus(200);
        setResponseStatusText('200 OK');
        setResponseBody(result);
      } else if (selectedEndpoint.method === 'GET' && selectedEndpoint.path === '/api/products/{id}') {
        const id = parseInt(params.id || '1', 10);
        try {
          const result = mockApi.getProductById(id);
          setResponseStatus(200);
          setResponseStatusText('200 OK');
          setResponseBody(result);
        } catch (e: any) {
          setResponseStatus(404);
          setResponseStatusText('404 Not Found');
          setResponseBody({
            timestamp: new Date().toISOString(),
            status: 404,
            error: "Not Found",
            message: e.message || `Product not found with id: '${id}'`,
            path: `/api/products/${id}`
          });
        }
      } else if (selectedEndpoint.method === 'POST') {
        try {
          const parsed = JSON.parse(requestBody);
          const result = mockApi.createProduct(parsed);
          setResponseStatus(201);
          setResponseStatusText('201 Created');
          setResponseBody(result);
        } catch (e: any) {
          setResponseStatus(400);
          setResponseStatusText('400 Bad Request');
          setResponseBody({
            timestamp: new Date().toISOString(),
            status: 400,
            error: "Validation Failed",
            message: e.message || "Invalid payload format",
            path: "/api/products"
          });
        }
      } else if (selectedEndpoint.method === 'PUT') {
        const id = parseInt(params.id || '1', 10);
        try {
          const parsed = JSON.parse(requestBody);
          const result = mockApi.updateProduct(id, parsed);
          setResponseStatus(200);
          setResponseStatusText('200 OK');
          setResponseBody(result);
        } catch (e: any) {
          const isNotFound = e.message && e.message.includes('not found');
          setResponseStatus(isNotFound ? 404 : 400);
          setResponseStatusText(isNotFound ? '404 Not Found' : '400 Bad Request');
          setResponseBody({
            timestamp: new Date().toISOString(),
            status: isNotFound ? 404 : 400,
            error: isNotFound ? "Not Found" : "Bad Request",
            message: e.message,
            path: `/api/products/${id}`
          });
        }
      } else if (selectedEndpoint.method === 'DELETE') {
        const id = parseInt(params.id || '1', 10);
        try {
          mockApi.deleteProduct(id);
          setResponseStatus(204);
          setResponseStatusText('204 No Content');
          setResponseBody({ message: "Product successfully deleted from MySQL database." });
        } catch (e: any) {
          setResponseStatus(404);
          setResponseStatusText('404 Not Found');
          setResponseBody({
            timestamp: new Date().toISOString(),
            status: 404,
            error: "Not Found",
            message: e.message,
            path: `/api/products/${id}`
          });
        }
      } else if (selectedEndpoint.path === '/api/products/categories') {
        const cats = mockApi.getCategories();
        setResponseStatus(200);
        setResponseStatusText('200 OK');
        setResponseBody(cats);
      }

      setResponseHeaders({
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': 'http://localhost:4200',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'X-Content-Type-Options': 'nosniff',
        'Connection': 'keep-alive',
        'Date': new Date().toUTCString()
      });
    } finally {
      const endTime = performance.now();
      setExecutionTimeMs(Math.round(endTime - startTime) + 12);
    }
  };

  const getTargetUrl = () => {
    let url = `http://localhost:8080${selectedEndpoint.path}`;
    if (selectedEndpoint.hasIdParam) {
      url = url.replace('{id}', params.id || '1');
    } else if (selectedEndpoint.method === 'GET' && Object.keys(params).length > 0) {
      const qs = new URLSearchParams(params).toString();
      if (qs) url += `?${qs}`;
    }
    return url;
  };

  const generateSnippet = () => {
    const url = getTargetUrl();

    if (snippetTab === 'curl') {
      if (selectedEndpoint.method === 'GET' || selectedEndpoint.method === 'DELETE') {
        return `curl -i -X ${selectedEndpoint.method} "${url}" \\\n  -H "Origin: http://localhost:4200"`;
      }
      return `curl -i -X ${selectedEndpoint.method} "${url}" \\\n  -H "Content-Type: application/json" \\\n  -H "Origin: http://localhost:4200" \\\n  -d '${requestBody.replace(/\n/g, ' ')}'`;
    }

    if (snippetTab === 'angular') {
      return `// Angular 18 HttpClient Service Call
import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

const http = inject(HttpClient);
${selectedEndpoint.method === 'GET' ? `http.get<ProductResponse>('${url}').subscribe(res => console.log(res));` :
  selectedEndpoint.method === 'POST' ? `http.post<ProductResponse>('${url}', ${requestBody.trim()}).subscribe(res => console.log(res));` :
  selectedEndpoint.method === 'PUT' ? `http.put<ProductResponse>('${url}', ${requestBody.trim()}).subscribe(res => console.log(res));` :
  `http.delete('${url}').subscribe(() => console.log('Deleted'));`}`;
    }

    if (snippetTab === 'fetch') {
      return `// JavaScript Fetch API
fetch('${url}', {
  method: '${selectedEndpoint.method}',
  headers: {
    'Content-Type': 'application/json',
    'Origin': 'http://localhost:4200'
  }${selectedEndpoint.method !== 'GET' && selectedEndpoint.method !== 'DELETE' ? `,\n  body: JSON.stringify(${requestBody.trim()})` : ''}
})
.then(res => res.json())
.then(data => console.log(data));`;
    }

    // OpenAPI Spec
    return `openapi: 3.0.3
info:
  title: Spring Boot E-Commerce API
  version: 1.0.0
paths:
  ${selectedEndpoint.path}:
    ${selectedEndpoint.method.toLowerCase()}:
      summary: ${selectedEndpoint.description}
      responses:
        '200':
          description: Successful execution
        '400':
          description: Bean validation error
        '404':
          description: Resource not found`;
  };

  const copySnippet = () => {
    navigator.clipboard.writeText(generateSnippet());
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-blue-600 font-semibold mb-1">
            <Server className="w-4 h-4" /> Spring Boot 3.3 REST API Console
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            Interactive Product REST Endpoints
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Standard RESTful contract equipped with CORS (<span className="font-mono text-slate-700">http://localhost:4200</span>), Bean Validation, and Global Exception Handler.
          </p>
        </div>

        <button
          type="button"
          onClick={() => mockApi.resetToDefault()}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Endpoints & Live Log */}
        <div className="lg:col-span-4 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1">
            Available Endpoints
          </div>
          
          <div className="space-y-2">
            {ENDPOINTS.map((ep, idx) => {
              const isSelected = selectedEndpoint.path === ep.path && selectedEndpoint.method === ep.method;
              const badgeColor = {
                GET: 'bg-emerald-100 text-emerald-800 border-emerald-200',
                POST: 'bg-blue-100 text-blue-800 border-blue-200',
                PUT: 'bg-amber-100 text-amber-800 border-amber-200',
                DELETE: 'bg-rose-100 text-rose-800 border-rose-200'
              }[ep.method];

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectEndpoint(ep)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex flex-col gap-1.5 ${
                    isSelected
                      ? 'bg-blue-50/70 border-blue-500 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded border font-mono ${badgeColor}`}>
                      {{ GET: 'GET', POST: 'POST', PUT: 'PUT', DELETE: 'DELETE' }[ep.method]}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">HTTP/1.1</span>
                  </div>
                  <div className="font-mono text-xs font-semibold text-slate-900 truncate">
                    {ep.path}
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1">
                    {ep.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Real-Time Live Activity Log */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
                <History className="w-3.5 h-3.5 text-blue-600" />
                <span>Live Request Log</span>
              </div>
              {apiLogs.length > 0 && (
                <button
                  type="button"
                  onClick={() => mockApi.clearApiLogs()}
                  className="text-[11px] text-slate-400 hover:text-slate-600"
                >
                  Clear
                </button>
              )}
            </div>

            {apiLogs.length === 0 ? (
              <div className="text-[11px] text-slate-400 py-3 text-center">
                Send a request to see live logs.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-56 overflow-y-auto no-scrollbar font-mono text-[11px]">
                {apiLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-1.5 rounded hover:bg-slate-50 border border-transparent hover:border-slate-100">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                        log.status >= 200 && log.status < 300 ? 'bg-emerald-100 text-emerald-800' :
                        log.status === 404 ? 'bg-amber-100 text-amber-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {log.status}
                      </span>
                      <span className="font-semibold text-slate-800">{log.method}</span>
                      <span className="text-slate-500 truncate">{log.path}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0 ml-2">{log.durationMs}ms</span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Interactive Runner & Inspector */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Request Config Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold px-2.5 py-1 rounded font-mono border ${
                  selectedEndpoint.method === 'GET' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
                  selectedEndpoint.method === 'POST' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                  selectedEndpoint.method === 'PUT' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                  'bg-rose-100 text-rose-800 border-rose-200'
                }`}>
                  {selectedEndpoint.method}
                </span>
                <span className="font-mono text-sm font-semibold text-slate-900">
                  {selectedEndpoint.path}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExecute}
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Send Request</span>
                </button>
              </div>
            </div>

            {/* Path and Query Parameters */}
            {selectedEndpoint.defaultParams && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Query &amp; Path Parameters
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  {Object.entries(params).map(([key, val]) => (
                    <div key={key}>
                      <span className="text-[11px] font-mono text-slate-500 block mb-0.5">{key}:</span>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => setParams({ ...params, [key]: e.target.value })}
                        className="w-full text-xs font-mono bg-white border border-slate-300 rounded px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Request Body Editor */}
            {(selectedEndpoint.method === 'POST' || selectedEndpoint.method === 'PUT') && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Request Payload (application/json)
                </label>
                <textarea
                  rows={8}
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  className="w-full font-mono text-xs bg-slate-900 text-emerald-400 p-3 rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
                />
              </div>
            )}

            {/* Multi-Tab Code Snippets */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs">
                  <button
                    type="button"
                    onClick={() => setSnippetTab('curl')}
                    className={`px-2.5 py-1 rounded font-medium ${snippetTab === 'curl' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
                  >
                    cURL
                  </button>
                  <button
                    type="button"
                    onClick={() => setSnippetTab('angular')}
                    className={`px-2.5 py-1 rounded font-medium ${snippetTab === 'angular' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
                  >
                    Angular RxJS
                  </button>
                  <button
                    type="button"
                    onClick={() => setSnippetTab('fetch')}
                    className={`px-2.5 py-1 rounded font-medium ${snippetTab === 'fetch' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
                  >
                    Fetch API
                  </button>
                  <button
                    type="button"
                    onClick={() => setSnippetTab('openapi')}
                    className={`px-2.5 py-1 rounded font-medium ${snippetTab === 'openapi' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
                  >
                    OpenAPI 3.0
                  </button>
                </div>

                <button
                  type="button"
                  onClick={copySnippet}
                  className="px-2.5 py-1 text-xs text-slate-600 bg-slate-100 hover:bg-slate-200 rounded flex items-center gap-1"
                >
                  {copiedSnippet ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSnippet ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <pre className="p-3 bg-slate-950 text-slate-300 font-mono text-[11px] rounded-lg overflow-x-auto leading-relaxed border border-slate-800 max-h-48">
                {generateSnippet()}
              </pre>
            </div>
          </div>

          {/* Response Inspector Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  HTTP Response
                </span>
                {responseStatus && (
                  <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded border ${
                    responseStatus >= 200 && responseStatus < 300 ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                    responseStatus >= 400 && responseStatus < 500 ? 'bg-amber-100 text-amber-800 border-amber-300' :
                    'bg-rose-100 text-rose-800 border-rose-300'
                  }`}>
                    {responseStatusText}
                  </span>
                )}
              </div>

              {responseStatus && (
                <div className="text-xs text-slate-500 font-mono tabular-nums">
                  Latency: <span className="font-semibold text-slate-800">{executionTimeMs}ms</span>
                </div>
              )}
            </div>

            {responseStatus ? (
              <div className="space-y-4">
                {/* Headers */}
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Response Headers
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200 text-xs font-mono space-y-1">
                    {Object.entries(responseHeaders).map(([k, v]) => (
                      <div key={k} className="text-slate-600">
                        <span className="text-slate-900 font-semibold">{k}:</span> {v}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Body */}
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Response Body JSON
                  </div>
                  <pre className="p-4 bg-slate-950 text-emerald-400 rounded-lg font-mono text-xs overflow-x-auto max-h-96 leading-relaxed">
                    {JSON.stringify(responseBody, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 text-xs">
                Click <span className="font-semibold text-blue-600">Send Request</span> to execute this REST endpoint and inspect live HTTP headers and response payload.
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

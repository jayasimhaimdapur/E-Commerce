import React, { useState, useEffect } from 'react';
import { 
  Search, X, Plus, Edit2, Trash2, Check, ArrowRight, Layers, Eye, 
  Star, Filter, Grid, List, Sparkles, Tag, ShieldCheck, CheckCircle2 
} from 'lucide-react';
import { Product } from '../types/ecommerce';
import { mockApi } from '../services/mockApiServer';
import { formatINR } from '../utils/formatCurrency';

interface StorefrontProps {
  onAddToCart: (product: Product, variant?: string) => void;
  onEditProduct: (product: Product) => void;
  onOpenCreateModal: () => void;
}

export const Storefront: React.FC<StorefrontProps> = ({
  onAddToCart,
  onEditProduct,
  onOpenCreateModal
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('id');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState<number>(0);
  const [pageSize] = useState<number>(6);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalElements, setTotalElements] = useState<number>(0);
  
  // Advanced filters (Indian Rupee bounds)
  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(35000);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Preview & Variant State
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<string>('');

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState<number | null>(null);

  const refreshProducts = () => {
    const res = mockApi.getProducts({
      category: selectedCategory,
      keyword: searchKeyword,
      maxPrice: maxPriceFilter,
      inStockOnly,
      page,
      size: pageSize,
      sortBy,
      sortDir
    });
    setProducts(res.content);
    setTotalPages(res.totalPages);
    setTotalElements(res.totalElements);
    setCategories(mockApi.getCategories());
  };

  useEffect(() => {
    refreshProducts();
    const unsubscribe = mockApi.subscribe(() => {
      refreshProducts();
    });
    return unsubscribe;
  }, [selectedCategory, searchKeyword, maxPriceFilter, inStockOnly, sortBy, sortDir, page]);

  useEffect(() => {
    if (previewProduct && previewProduct.variants && previewProduct.variants.length > 0) {
      setSelectedVariant(previewProduct.variants[0]);
    } else {
      setSelectedVariant('');
    }
  }, [previewProduct]);

  const handleAddToCart = (product: Product, variant?: string) => {
    if (product.stock <= 0) return;
    const finalVariant = variant || (product.variants ? product.variants[0] : undefined);
    onAddToCart(product, finalVariant);
    setRecentlyAddedId(product.id);
    setToastMessage(`Added "${product.name}"${finalVariant ? ` (${finalVariant})` : ''} to cart`);
    
    setTimeout(() => {
      setRecentlyAddedId(null);
    }, 1200);

    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleDeleteProduct = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (window.confirm(`Delete Product #${id}? This executes Spring Boot DELETE /api/products/${id}`)) {
      mockApi.deleteProduct(id);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-800 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-medium">{toastMessage}</span>
          <button 
            type="button" 
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white ml-2 text-xs"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Hero Showcase Banner */}
      <section className="mb-8 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-800 text-white overflow-hidden p-6 sm:p-10 relative shadow-lg">
        <div className="max-w-3xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-400/20 text-xs font-semibold text-blue-400 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Full-Stack Spring Boot 3 + Angular 18 Architecture</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-3 text-balance">
            Curated Commerce with Reactive Signals.
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mb-6 leading-relaxed">
            Decoupled architecture featuring Spring Data JPA with MySQL 8 InnoDB persistence, live REST API testbench, and Angular Standalone state management.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Admin: Create Product</span>
            </button>
            <div className="text-xs text-slate-400 font-mono bg-slate-950/60 px-3 py-2 rounded-lg border border-slate-800">
              GET /api/products · {totalElements} items in catalog
            </div>
          </div>
        </div>
      </section>

      {/* Filter and Control Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-8 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => {
                setSearchKeyword(e.target.value);
                setPage(0);
              }}
              placeholder="Search by keyword, material, or tag..."
              className="w-full pl-9 pr-9 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-slate-900 placeholder-slate-400"
            />
            {searchKeyword && (
              <button
                type="button"
                onClick={() => {
                  setSearchKeyword('');
                  setPage(0);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setPage(0);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setPage(0);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  selectedCategory.toLowerCase() === cat.toLowerCase()
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Right Side: View Mode & Sorting */}
          <div className="flex items-center gap-3 shrink-0">
            {/* View Mode Toggle */}
            <div className="flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md text-xs transition-colors ${
                  viewMode === 'grid' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Grid View"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md text-xs transition-colors ${
                  viewMode === 'list' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* Sort Dropdown */}
            <select
              value={`${sortBy}_${sortDir}`}
              onChange={(e) => {
                const [sb, sd] = e.target.value.split('_');
                setSortBy(sb);
                setSortDir(sd as 'asc' | 'desc');
                setPage(0);
              }}
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            >
              <option value="id_asc">Default (Featured)</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name (A-Z)</option>
              <option value="stock_desc">Highest Stock</option>
            </select>
          </div>

        </div>

        {/* Secondary Filter Sub-Bar: Price slider & Stock filter */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-6">
            {/* Max Price Slider */}
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-medium">Max Price:</span>
              <input
                type="range"
                min="3000"
                max="35000"
                step="1000"
                value={maxPriceFilter}
                onChange={(e) => {
                  setMaxPriceFilter(Number(e.target.value));
                  setPage(0);
                }}
                className="w-28 accent-blue-600 cursor-pointer"
              />
              <span className="font-mono font-semibold text-slate-800">{formatINR(maxPriceFilter)}</span>
            </div>

            {/* In Stock Only Checkbox */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  setPage(0);
                }}
                className="rounded text-blue-600 focus:ring-blue-500"
              />
              <span className="text-slate-700 font-medium">In Stock Only</span>
            </label>
          </div>

          <div className="text-[11px] font-mono text-slate-400">
            Showing <strong className="text-slate-700">{products.length}</strong> of <strong className="text-slate-700">{totalElements}</strong> items
          </div>
        </div>
      </div>

      {/* Empty State */}
      {products.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center my-6">
          <Layers className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800 mb-1">No products match your criteria</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
            Try adjusting your price slider, unchecking in-stock filter, or selecting a different category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSearchKeyword('');
              setMaxPriceFilter(400);
              setInStockOnly(false);
              setPage(0);
            }}
            className="px-4 py-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View (3 Columns) */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {products.map((product) => {
            const isAdded = recentlyAddedId === product.id;
            const inStock = product.stock > 0;

            return (
              <div
                key={product.id}
                className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex flex-col cursor-pointer"
                onClick={() => setPreviewProduct(product)}
              >
                {/* Product Image Container */}
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />

                  {/* Top Category Badge */}
                  <div className="absolute top-3 left-3">
                    <span className="text-[11px] font-semibold text-slate-800 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-md shadow-xs">
                      {product.category}
                    </span>
                  </div>

                  {/* Stock status indicator */}
                  <div className="absolute top-3 right-3">
                    {inStock ? (
                      <span className="text-[11px] font-medium text-emerald-800 bg-emerald-50/95 backdrop-blur-sm border border-emerald-200/80 px-2 py-0.5 rounded-md">
                        In Stock ({product.stock})
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-rose-800 bg-rose-50/95 backdrop-blur-sm border border-rose-200/80 px-2 py-0.5 rounded-md">
                        Out of Stock
                      </span>
                    )}
                  </div>

                  {/* Hover Quick View Trigger */}
                  <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-xs bg-slate-900/80 text-white px-2 py-1 rounded-md flex items-center gap-1 backdrop-blur-sm">
                      <Eye className="w-3 h-3" /> Quick View
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex flex-col flex-grow">
                  
                  {/* Rating & Review Count */}
                  <div className="flex items-center gap-1.5 mb-1.5 text-xs">
                    <div className="flex items-center text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span className="font-bold ml-1 text-slate-800">{product.rating ?? 4.8}</span>
                    </div>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500 text-[11px]">{product.reviewsCount ?? 45} reviews</span>
                    {product.sku && (
                      <span className="text-slate-400 text-[11px] font-mono ml-auto">{product.sku}</span>
                    )}
                  </div>

                  <h3 className="font-semibold text-slate-900 text-base mb-1.5 line-clamp-1 group-hover:text-blue-600 transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4 flex-grow">
                    {product.description}
                  </p>

                  {/* Tags */}
                  {product.tags && product.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {product.tags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="text-[10px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Bottom Strip: Price & Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto">
                    <div>
                      <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Price</div>
                      <div className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                        {formatINR(product.price)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => onEditProduct(product)}
                        className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Edit via PUT /api/products/{id}"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleDeleteProduct(e, product.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete via DELETE /api/products/{id}"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        disabled={!inStock}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all whitespace-nowrap shadow-xs ${
                          !inStock
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : isAdded
                            ? 'bg-emerald-600 text-white'
                            : 'bg-blue-600 hover:bg-blue-500 text-white'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View (Row format) */
        <div className="space-y-4 mb-8">
          {products.map((product) => {
            const isAdded = recentlyAddedId === product.id;
            const inStock = product.stock > 0;

            return (
              <div
                key={product.id}
                className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row items-center p-4 gap-4 cursor-pointer"
                onClick={() => setPreviewProduct(product)}
              >
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full sm:w-36 h-36 rounded-lg object-cover bg-slate-100 shrink-0"
                  referrerPolicy="no-referrer"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {product.category}
                    </span>
                    <span className="text-xs text-amber-500 flex items-center">
                      <Star className="w-3 h-3 fill-current mr-0.5" /> {product.rating ?? 4.8}
                    </span>
                    <span className="text-slate-400 text-xs">·</span>
                    <span className="text-xs text-slate-500">{product.stock} in stock</span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-base mb-1 group-hover:text-blue-600 transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-2">
                    {product.description}
                  </p>

                  {product.variants && (
                    <div className="text-[11px] text-slate-500">
                      Variants: <span className="text-slate-700 font-medium">{product.variants.join(', ')}</span>
                    </div>
                  )}
                </div>

                <div className="text-right shrink-0 flex flex-col sm:items-end justify-between self-stretch" onClick={(e) => e.stopPropagation()}>
                  <div className="text-xl font-bold font-mono text-slate-900 tabular-nums">
                    {formatINR(product.price)}
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => onEditProduct(product)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteProduct(e, product.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={!inStock}
                      onClick={() => handleAddToCart(product)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-200 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 py-4">
          <button
            type="button"
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700"
          >
            Previous
          </button>
          
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPage(i)}
                className={`w-8 h-8 text-xs font-medium rounded-md transition-colors ${
                  page === i
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
            className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700"
          >
            Next
          </button>
        </div>
      )}

      {/* Enhanced Quick View Product Modal */}
      {previewProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={() => setPreviewProduct(null)}
              className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="relative aspect-square md:aspect-auto bg-slate-100">
                <img
                  src={previewProduct.imageUrl}
                  alt={previewProduct.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="p-6 flex flex-col">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs uppercase font-bold text-blue-600">
                    {previewProduct.category}
                  </span>
                  <div className="flex items-center text-amber-500 text-xs">
                    <Star className="w-3.5 h-3.5 fill-current mr-1" />
                    <span className="font-bold text-slate-800">{previewProduct.rating ?? 4.9}</span>
                    <span className="text-slate-400 ml-1">({previewProduct.reviewsCount ?? 50})</span>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  {previewProduct.name}
                </h3>
                <div className="text-2xl font-bold font-mono text-slate-900 mb-4 tabular-nums">
                  {formatINR(previewProduct.price)}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {previewProduct.description}
                </p>

                {/* Selectable Variants */}
                {previewProduct.variants && previewProduct.variants.length > 0 && (
                  <div className="mb-4">
                    <span className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Select Option / Size:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {previewProduct.variants.map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setSelectedVariant(v)}
                          className={`px-3 py-1 text-xs rounded-lg border font-medium transition-all ${
                            selectedVariant === v
                              ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Technical Specifications */}
                {previewProduct.specs && (
                  <div className="mb-4 bg-slate-50 rounded-xl p-3 border border-slate-100">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Product Specifications
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      {Object.entries(previewProduct.specs).map(([k, v]) => (
                        <div key={k}>
                          <span className="text-slate-500">{k}:</span>{' '}
                          <span className="font-semibold text-slate-800">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Guarantee & Shipping */}
                <div className="flex items-center gap-3 text-xs text-slate-500 mb-4">
                  <div className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>2-Year Warranty</span>
                  </div>
                  <div>·</div>
                  <div>Fast 2-Day Shipping</div>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100 mt-auto">
                  <button
                    type="button"
                    onClick={() => {
                      handleAddToCart(previewProduct, selectedVariant);
                      setPreviewProduct(null);
                    }}
                    disabled={previewProduct.stock <= 0}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-200 text-white font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    <span>
                      {previewProduct.stock > 0 
                        ? `Add to Cart ${selectedVariant ? `(${selectedVariant})` : ''}` 
                        : 'Currently Out of Stock'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

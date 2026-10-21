import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { Product, PageResponse } from '../../models/product.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit {
  private productService = inject(ProductService);
  cartService = inject(CartService);

  products: Product[] = [];
  categories: string[] = [];
  
  // State
  selectedCategory = 'all';
  searchKeyword = '';
  private searchSubject = new Subject<string>();

  currentPage = 0;
  pageSize = 6;
  totalPages = 0;
  totalElements = 0;
  sortBy = 'id';
  sortDir: 'asc' | 'desc' = 'asc';

  isLoading = false;
  errorMessage = '';

  // Added notification banner state
  recentlyAddedId: number | null = null;

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();

    // Debounced search observable
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(term => {
      this.searchKeyword = term;
      this.currentPage = 0;
      this.loadProducts();
    });
  }

  onSearchInput(value: string): void {
    this.searchSubject.next(value);
  }

  onCategorySelect(category: string): void {
    this.selectedCategory = category;
    this.currentPage = 0;
    this.loadProducts();
  }

  onSortChange(sortOption: string): void {
    if (sortOption === 'price_asc') {
      this.sortBy = 'price';
      this.sortDir = 'asc';
    } else if (sortOption === 'price_desc') {
      this.sortBy = 'price';
      this.sortDir = 'desc';
    } else if (sortOption === 'name') {
      this.sortBy = 'name';
      this.sortDir = 'asc';
    } else {
      this.sortBy = 'id';
      this.sortDir = 'asc';
    }
    this.loadProducts();
  }

  loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: (cats) => {
        this.categories = cats;
      },
      error: () => {
        // Fallback default categories
        this.categories = ['Audio', 'Electronics', 'Fashion', 'Home', 'Wearables', 'Accessories'];
      }
    });
  }

  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getProducts({
      category: this.selectedCategory,
      keyword: this.searchKeyword,
      page: this.currentPage,
      size: this.pageSize,
      sortBy: this.sortBy,
      sortDir: this.sortDir
    }).subscribe({
      next: (response: PageResponse<Product>) => {
        this.products = response.content;
        this.totalPages = response.totalPages;
        this.totalElements = response.totalElements;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = 'Unable to connect to Spring Boot backend at http://localhost:8080. Ensure the API service is running.';
      }
    });
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.loadProducts();
      window.scrollTo({ top: 300, behavior: 'smooth' });
    }
  }

  addToCart(product: Product): void {
    if (product.stock <= 0) return;
    this.cartService.addToCart(product);
    this.recentlyAddedId = product.id;
    setTimeout(() => {
      if (this.recentlyAddedId === product.id) {
        this.recentlyAddedId = null;
      }
    }, 1500);
  }
}

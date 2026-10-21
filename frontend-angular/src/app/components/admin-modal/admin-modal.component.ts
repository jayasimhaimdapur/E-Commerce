import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-admin-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div *ngIf="isOpen" class="modal-backdrop fade show"></div>
    <div *ngIf="isOpen" class="modal fade show d-block" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content shadow-lg border-0">
          <div class="modal-header bg-light">
            <h5 class="modal-title fw-bold">
              <i class="bi bi-box-arrow-in-up-right me-1 text-primary"></i>
              {{ editProduct ? 'Edit Product #' + editProduct.id : 'Create New Product' }}
            </h5>
            <button type="button" class="btn-close" (click)="onClose()"></button>
          </div>
          <form [formGroup]="productForm" (ngSubmit)="onSubmit()">
            <div class="modal-body p-4">
              <div class="row g-3">
                <div class="col-md-8">
                  <label class="form-label small fw-semibold">Product Name *</label>
                  <input type="text" class="form-control" formControlName="name" placeholder="e.g. Studio Pro Wireless Headphones">
                </div>
                <div class="col-md-4">
                  <label class="form-label small fw-semibold">Category *</label>
                  <select class="form-select" formControlName="category">
                    <option value="">Select Category</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Audio">Audio</option>
                    <option value="Wearables">Wearables</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home">Home</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Price (₹ INR) *</label>
                  <input type="number" step="1" class="form-control" formControlName="price" placeholder="12499.00">
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-semibold">Stock Quantity *</label>
                  <input type="number" class="form-control" formControlName="stock" placeholder="50">
                </div>
                <div class="col-12">
                  <label class="form-label small fw-semibold">Image URL *</label>
                  <input type="url" class="form-control" formControlName="imageUrl" placeholder="https://images.unsplash.com/...">
                </div>
                <div class="col-12">
                  <label class="form-label small fw-semibold">Description *</label>
                  <textarea class="form-control" rows="3" formControlName="description" placeholder="Detailed product specifications..."></textarea>
                </div>
              </div>
            </div>
            <div class="modal-footer bg-light">
              <button type="button" class="btn btn-outline-secondary" (click)="onClose()">Cancel</button>
              <button type="submit" class="btn btn-primary px-4" [disabled]="productForm.invalid || isSaving">
                <span *ngIf="isSaving" class="spinner-border spinner-border-sm me-1"></span>
                {{ isSaving ? 'Saving...' : (editProduct ? 'Update Product' : 'Create Product') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class AdminModalComponent {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);

  @Input() isOpen = false;
  @Input() set editItem(item: Product | null) {
    this.editProduct = item;
    if (item) {
      this.productForm.patchValue({
        name: item.name,
        category: item.category,
        price: item.price,
        stock: item.stock,
        imageUrl: item.imageUrl,
        description: item.description
      });
    } else {
      this.productForm.reset({
        name: '',
        category: 'Electronics',
        price: 12499.00,
        stock: 25,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
        description: ''
      });
    }
  }

  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<Product>();

  editProduct: Product | null = null;
  isSaving = false;

  productForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    category: ['Electronics', Validators.required],
    price: [12499.00, [Validators.required, Validators.min(1)]],
    stock: [25, [Validators.required, Validators.min(0)]],
    imageUrl: ['', [Validators.required]],
    description: ['', [Validators.required, Validators.minLength(10)]]
  });

  onSubmit(): void {
    if (this.productForm.invalid) return;

    this.isSaving = true;
    const formVal = this.productForm.value;

    if (this.editProduct) {
      this.productService.updateProduct(this.editProduct.id, formVal).subscribe({
        next: (res) => {
          this.isSaving = false;
          this.saved.emit(res);
          this.onClose();
        },
        error: () => {
          this.isSaving = false;
        }
      });
    } else {
      this.productService.createProduct(formVal).subscribe({
        next: (res) => {
          this.isSaving = false;
          this.saved.emit(res);
          this.onClose();
        },
        error: () => {
          this.isSaving = false;
        }
      });
    }
  }

  onClose(): void {
    this.close.emit();
  }
}

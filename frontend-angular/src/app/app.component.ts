import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar/navbar.component';
import { ProductListComponent } from './components/product-list/product-list.component';
import { CartDrawerComponent } from './components/cart-drawer/cart-drawer.component';
import { AdminModalComponent } from './components/admin-modal/admin-modal.component';
import { CartService } from './services/cart.service';
import { Product } from './models/product.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    ProductListComponent,
    CartDrawerComponent,
    AdminModalComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'ecommerce-frontend-angular';
  cartService = inject(CartService);

  isAdminModalOpen = false;
  selectedCategory = 'all';
  categories = ['Electronics', 'Accessories', 'Audio', 'Wearables', 'Fashion'];

  onCategorySelect(category: string): void {
    this.selectedCategory = category;
  }

  openAdminModal(): void {
    this.isAdminModalOpen = true;
  }

  closeAdminModal(): void {
    this.isAdminModalOpen = false;
  }

  onProductSaved(newProduct: Product): void {
    this.isAdminModalOpen = false;
  }
}

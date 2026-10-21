import { Component, inject, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent {
  cartService = inject(CartService);

  @Input() categories: string[] = [];
  @Input() activeCategory: string = 'all';
  @Output() categorySelect = new EventEmitter<string>();
  @Output() openAdminModal = new EventEmitter<void>();

  onSelectCategory(cat: string): void {
    this.categorySelect.emit(cat);
  }

  toggleCart(): void {
    this.cartService.toggleCart();
  }
}

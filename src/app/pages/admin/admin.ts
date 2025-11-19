import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin.html', 
})
export class AdminComponent implements OnInit {
  private supabase = inject(SupabaseService);
  private router = inject(Router);

  isAdmin = this.supabase.isAdmin;
  products = signal<any[]>([]);
  orders = signal<any[]>([]);
  editingProduct = signal<any>(null);
  loadingProducts = signal(false);
  loadingOrders = signal(false);
  savingProduct = signal(false);
  totalProducts = signal(0);
  totalOrders = signal(0);
  totalSales = signal(0);

  formData = {
    name: '',
    description: '',
    price: 0,
    image_url: '',
    category: 'helmets',
    stock: 0
  };

  async ngOnInit() {
    try {
      const session = await this.supabase.getSession();

      if (!session?.user) {
        this.router.navigate(['/login']);
        return;
      }

      if (!this.isAdmin()) {
        this.router.navigate(['/']);
        return;
      }

      await this.loadProducts();
      await this.loadOrders();
    } catch (error) {
      console.error('Error loading admin data:', error);
      this.router.navigate(['/login']);
    }
  }

  async loadProducts() {
    this.loadingProducts.set(true);
    try {
      const data = await this.supabase.getProducts();
      this.products.set(data || []);
      this.totalProducts.set(data?.length || 0);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      this.loadingProducts.set(false);
    }
  }

  async loadOrders() {
    this.loadingOrders.set(true);
    try {
      const stats = await this.supabase.getOrderStats();
      const orders = stats || [];

      this.orders.set(orders);
      this.totalOrders.set(orders.length);
      this.totalSales.set(orders.reduce((sum: number, order: any) => sum + order.total_amount, 0));
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      this.loadingOrders.set(false);
    }
  }

  editProduct(product: any) {
    this.editingProduct.set(product);
    this.formData = {
      name: product.name,
      description: product.description,
      price: product.price,
      image_url: product.image_url,
      category: product.category,
      stock: product.stock
    };
  }

  cancelEdit() {
    this.editingProduct.set(null);
    this.resetForm();
  }

  async saveProduct() {
    this.savingProduct.set(true);
    try {
      if (this.editingProduct()) {
        await this.supabase.updateProduct(this.editingProduct().id, this.formData);
      } else {
        await this.supabase.createProduct(this.formData);
      }

      this.resetForm();
      this.editingProduct.set(null);
      await this.loadProducts();
    } catch (error) {
      console.error('Error saving product:', error);
    } finally {
      this.savingProduct.set(false);
    }
  }

  async deleteProduct(id: string) {
    if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) return;

    try {
      await this.supabase.deleteProduct(id);
      await this.loadProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  }

  resetForm() {
    this.formData = {
      name: '',
      description: '',
      price: 0,
      image_url: '',
      category: 'helmets',
      stock: 0
    };
  }

  async logout() {
    try {
      await this.supabase.signOut();
      this.router.navigate(['/']);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  }

  getStatusText(status: string): string {
    const statusMap: Record<string, string> = {
      pending: 'Pendiente',
      processing: 'Procesando',
      completed: 'Completado',
      cancelled: 'Cancelado'
    };
    return statusMap[status] || status;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'completed':
        return 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400';
      case 'processing':
        return 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400';
      case 'cancelled':
        return 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400';
      default:
        return 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400';
    }
  }
}

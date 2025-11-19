import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile.html',
})
export class ProfileComponent implements OnInit {
  private supabase = inject(SupabaseService);
  private router = inject(Router);

  currentUser = signal<any>(null);
  userProfile = signal<any>(null);
  orders = signal<any[]>([]);
  loading = signal(true);

  async ngOnInit() {
    try {
      const session = await this.supabase.getSession();

      if (!session?.user) {
        this.router.navigate(['/login']);
        return;
      }

      this.currentUser.set(session.user);

      const profile = await this.supabase.getUserProfile(session.user.id);
      this.userProfile.set(profile);

      const userOrders = await this.supabase.getUserOrders(session.user.id);
      this.orders.set(userOrders || []);
    } catch (error) {
      console.error('Error loading profile:', error);
      this.router.navigate(['/login']);
    } finally {
      this.loading.set(false);
    }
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
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400';
      case 'processing':
        return 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400';
      case 'completed':
        return 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400';
      case 'cancelled':
        return 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400';
      default:
        return 'bg-gray-100 dark:bg-gray-900/20 text-gray-600 dark:text-gray-400';
    }
  }
}

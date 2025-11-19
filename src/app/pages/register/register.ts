import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
})
export class RegisterComponent {
  private supabase = inject(SupabaseService);
  private router = inject(Router);

  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  loading = signal(false);
  error = signal('');

  async register() {
    if (!this.name || !this.email || !this.password || !this.confirmPassword) {
      this.error.set('Por favor completa todos los campos');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error.set('Las contraseñas no coinciden');
      return;
    }

    if (this.password.length < 6) {
      this.error.set('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    try {
      await this.supabase.signUp(this.email, this.password, this.name);
      this.router.navigate(['/login']);
    } catch (err: any) {
      this.error.set(err.message || 'Error al crear la cuenta');
    } finally {
      this.loading.set(false);
    }
  }
}

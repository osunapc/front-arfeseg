import { Injectable, signal } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private supabase: SupabaseClient;
  isAdmin = signal(false);

  constructor() {
    this.supabase = createClient(
      'https://cfdeubzdqizikxxzwsqj.supabase.co',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNmZGV1YnpkcWl6aWt4eHp3c3FqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1MDQ5OTMsImV4cCI6MjA3OTA4MDk5M30.lbg-TFZxvtMxeqR-tLiGf6RtG1IKlNyiMMIWS8SH2aQ'
    );
  }

  async signUp(email: string, password: string, name: string) {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password
    });

    if (error) throw error;

    if (data.user) {
      await this.supabase.from('users').insert({
        id: data.user.id,
        email,
        name,
        created_at: new Date()
      });
    }

    return data;
  }

  async signIn(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    await this.checkIfAdmin(data.user?.id);
    return data;
  }

  async signOut() {
    const { error } = await this.supabase.auth.signOut();
    this.isAdmin.set(false);
    if (error) throw error;
  }

  async getSession() {
    const { data, error } = await this.supabase.auth.getSession();
    if (error) throw error;

    if (data.session?.user) {
      await this.checkIfAdmin(data.session.user.id);
    }

    return data.session;
  }

  private async checkIfAdmin(userId?: string) {
    if (!userId) {
      this.isAdmin.set(false);
      return;
    }

    try {
      const { data } = await this.supabase
        .from('admin_users')
        .select('is_admin')
        .eq('id', userId)
        .maybeSingle();

      this.isAdmin.set(data?.is_admin || false);
    } catch {
      this.isAdmin.set(false);
    }
  }

  async getProducts() {
    const { data, error } = await this.supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async getProductsByCategory(category: string) {
    const { data, error } = await this.supabase
      .from('products')
      .select('*')
      .eq('category', category)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async getProduct(id: string) {
    const { data, error } = await this.supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async createProduct(product: any) {
    const { data, error } = await this.supabase
      .from('products')
      .insert(product)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateProduct(id: string, product: any) {
    const { data, error } = await this.supabase
      .from('products')
      .update(product)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteProduct(id: string) {
    const { error } = await this.supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  async createOrder(orderData: any, userId?: string) {
    const { data: order, error: orderError } = await this.supabase
      .from('orders')
      .insert({
        customer_name: orderData.customer_name,
        customer_email: orderData.customer_email,
        customer_phone: orderData.customer_phone,
        customer_address: orderData.customer_address,
        total_amount: orderData.total_amount,
        status: 'pending',
        user_id: userId
      })
      .select()
      .single();

    if (orderError) throw orderError;

    const orderItems = orderData.items.map((item: any) => ({
      order_id: order.id,
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: item.unit_price
    }));

    const { error: itemsError } = await this.supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) throw itemsError;

    return order;
  }

  async getUserOrders(userId: string) {
    const { data, error } = await this.supabase
      .from('orders')
      .select(`
        *,
        order_items(
          id,
          quantity,
          unit_price,
          products:product_id(name, image_url)
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async getCurrentUser() {
    const { data: { user }, error } = await this.supabase.auth.getUser();
    if (error) throw error;
    return user;
  }

  async getUserProfile(userId: string) {
    const { data, error } = await this.supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async updateUserProfile(userId: string, profile: any) {
    const { data, error } = await this.supabase
      .from('users')
      .update(profile)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getOrderStats() {
    const { data, error } = await this.supabase
      .from('orders')
      .select('id, total_amount, status, created_at');

    if (error) throw error;
    return data;
  }
}

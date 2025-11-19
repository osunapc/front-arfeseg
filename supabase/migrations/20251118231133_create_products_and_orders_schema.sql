/*
  # Arfeseg E-commerce Database Schema

  ## New Tables
  
  1. **products**
     - `id` (uuid, primary key) - Unique product identifier
     - `name` (text) - Product name
     - `description` (text) - Product description
     - `price` (decimal) - Product price
     - `image_url` (text) - Product image URL
     - `category` (text) - Product category (helmets, gloves, boots, vests, glasses, masks)
     - `stock` (integer) - Available stock
     - `created_at` (timestamptz) - Creation timestamp
  
  2. **orders**
     - `id` (uuid, primary key) - Unique order identifier
     - `customer_name` (text) - Customer full name
     - `customer_email` (text) - Customer email
     - `customer_phone` (text) - Customer phone
     - `customer_address` (text) - Delivery address
     - `total_amount` (decimal) - Order total
     - `status` (text) - Order status (pending, processing, completed, cancelled)
     - `created_at` (timestamptz) - Order creation timestamp
  
  3. **order_items**
     - `id` (uuid, primary key) - Unique order item identifier
     - `order_id` (uuid, foreign key) - Reference to orders table
     - `product_id` (uuid, foreign key) - Reference to products table
     - `quantity` (integer) - Quantity ordered
     - `unit_price` (decimal) - Price per unit at time of order
     - `created_at` (timestamptz) - Creation timestamp
  
  ## Security
  
  - Enable RLS on all tables
  - Products table: Public read access, no write access (managed by admin)
  - Orders and order_items: Public insert for checkout, no read/update/delete for privacy
  
  ## Sample Data
  
  - Insert sample industrial safety products
*/

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  price decimal(10, 2) NOT NULL,
  image_url text NOT NULL,
  category text NOT NULL,
  stock integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  customer_address text NOT NULL,
  total_amount decimal(10, 2) NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id),
  quantity integer NOT NULL,
  unit_price decimal(10, 2) NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view products"
  ON products FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can create orders"
  ON orders FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can create order items"
  ON order_items FOR INSERT
  TO public
  WITH CHECK (true);

INSERT INTO products (name, description, price, image_url, category, stock) VALUES
  ('Casco de Seguridad Industrial', 'Casco resistente a impactos, ajustable y ventilado. Cumple con normas ANSI Z89.1', 45.99, 'https://images.pexels.com/photos/8961183/pexels-photo-8961183.jpeg?auto=compress&cs=tinysrgb&w=800', 'helmets', 50),
  ('Guantes de Trabajo Reforzados', 'Guantes con refuerzo en palma y dedos, resistentes a cortes y abrasión', 25.50, 'https://images.pexels.com/photos/8761744/pexels-photo-8761744.jpeg?auto=compress&cs=tinysrgb&w=800', 'gloves', 100),
  ('Botas de Seguridad Puntera de Acero', 'Botas con puntera de acero, suela antideslizante y resistentes al agua', 89.99, 'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&w=800', 'boots', 40),
  ('Chaleco Reflectivo Alta Visibilidad', 'Chaleco con cintas reflectivas 3M, ideal para trabajos nocturnos', 15.99, 'https://images.pexels.com/photos/8761579/pexels-photo-8761579.jpeg?auto=compress&cs=tinysrgb&w=800', 'vests', 80),
  ('Gafas de Seguridad Transparentes', 'Gafas con protección UV, anti-empañantes y resistentes a rayones', 12.99, 'https://images.pexels.com/photos/4226881/pexels-photo-4226881.jpeg?auto=compress&cs=tinysrgb&w=800', 'glasses', 120),
  ('Mascarilla Respirador N95', 'Respirador desechable con filtro de partículas, certificado NIOSH', 8.50, 'https://images.pexels.com/photos/4167542/pexels-photo-4167542.jpeg?auto=compress&cs=tinysrgb&w=800', 'masks', 200),
  ('Casco con Protección Auditiva', 'Casco industrial con orejeras integradas, ideal para ambientes ruidosos', 65.00, 'https://images.pexels.com/photos/8961228/pexels-photo-8961228.jpeg?auto=compress&cs=tinysrgb&w=800', 'helmets', 30),
  ('Guantes Dieléctricos Clase 0', 'Guantes aislantes para trabajos eléctricos hasta 1000V', 42.00, 'https://images.pexels.com/photos/5922194/pexels-photo-5922194.jpeg?auto=compress&cs=tinysrgb&w=800', 'gloves', 60),
  ('Arnés de Seguridad Completo', 'Arnés de cuerpo completo con anillos en D, para trabajos en altura', 120.00, 'https://images.pexels.com/photos/8961264/pexels-photo-8961264.jpeg?auto=compress&cs=tinysrgb&w=800', 'vests', 25),
  ('Tapones Auditivos Espuma', 'Tapones desechables, reducción de ruido 32dB, caja con 100 pares', 18.99, 'https://images.pexels.com/photos/7653088/pexels-photo-7653088.jpeg?auto=compress&cs=tinysrgb&w=800', 'masks', 150)
ON CONFLICT (id) DO NOTHING;
# Arquitectura de Arfeseg - Guía Técnica

## ¿Por qué NO hay app.config?

### Contexto Histórico
`app.config.ts` fue introducido en **Angular 14** como la forma moderna de configurar aplicaciones Angular. Sin embargo, existe una alternativa más simple que usamos aquí.

### Nuestra Implementación: Providers en bootstrapApplication

En lugar de usar `app.config.ts`, configuramos los proveedores directamente en `main.ts`:

```typescript
bootstrapApplication(App, {
  providers: [
    provideRouter(routes)
  ]
});
```

### ¿Por qué esta decisión?

1. **Simplicidad**: Con solo routing, no necesitamos un archivo separado
2. **Escalabilidad Futura**: Si el proyecto crece, es fácil migrar a `app.config.ts`
3. **Menos Archivos**: Mantenemos la estructura limpia y enfocada
4. **Sintaxis Moderna**: Angular 20 soporta ambos enfoques

### Cuando SÍ usarías app.config.ts

Si necesitaras agregar:
- Interceptores HTTP
- Guards de rutas
- Pipes personalizados globales
- Proveedores de servicios complejos
- Configuración de error handlers

Entonces crearías:

```typescript
// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    // Aquí irían más proveedores
  ]
};

// main.ts
import { appConfig } from './app/app.config';
bootstrapApplication(App, appConfig);
```

---

## Arquitectura General

### Estructura de Carpetas

```
src/
├── app/
│   ├── components/        # Componentes reutilizables
│   ├── pages/            # Páginas/vistas principales
│   ├── services/         # Lógica de negocio
│   ├── app.routes.ts     # Definición de rutas
│   └── app.config.ts     # (No presente, ver explicación arriba)
├── global_styles.css     # Estilos globales
├── main.ts              # Punto de entrada
└── index.html           # HTML raíz
```

### Componentes Principales

#### 1. **Services** (`src/app/services/`)

**supabase.service.ts**
- Gestiona toda la comunicación con Supabase
- Métodos de autenticación (signUp, signIn, signOut)
- Operaciones CRUD de productos
- Gestión de pedidos y perfiles

**theme.service.ts**
- Maneja el modo oscuro/claro usando signals
- Persiste preferencias en localStorage
- Sin dependencias externas

**cart.service.ts**
- Estado del carrito usando signals de Angular 20
- Métodos: addToCart, removeFromCart, updateQuantity
- Persiste en localStorage

#### 2. **Components** (`src/app/components/`)

**header.component.ts**
- Navegación global
- Links condicionales (admin, perfil)
- Carrito y tema

**footer.component.ts**
- Enlaces y contacto
- Información de la empresa

#### 3. **Pages** (`src/app/pages/`)

**home.component.ts** - Página de inicio con hero y características
**products.component.ts** - Catálogo con filtrado por categoría
**cart.component.ts** - Visualización y gestión del carrito
**checkout.component.ts** - Proceso de compra y creación de pedidos
**profile.component.ts** - Perfil del usuario y su historial de pedidos
**login.component.ts** - Autenticación con Supabase
**register.component.ts** - Registro de nuevos usuarios
**admin.component.ts** - Panel CRUD solo para administradores
**about.component.ts** - Información de la empresa
**contact.component.ts** - Formulario de contacto

---

## Autenticación y Autorización

### Flujo de Autenticación

1. Usuario se registra en `/registro`
2. Se crea en `auth.users` de Supabase
3. Se registra en tabla `users` con perfil
4. Al iniciar sesión, se verifica rol de administrador

### Tabla admin_users

```sql
CREATE TABLE admin_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id),
  email text NOT NULL,
  is_admin boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);
```

### Políticas RLS

**Solo lectura para admins:**
```sql
CREATE POLICY "Only admins can view admin users"
  ON admin_users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid() AND is_admin = true
    )
  );
```

**CRUD de productos para admins:**
- SELECT: Público
- INSERT/UPDATE/DELETE: Solo admins

---

## Panel de Administración

### Funcionalidades

1. **Estadísticas**
   - Total de productos
   - Total de pedidos
   - Ventas totales

2. **CRUD de Productos**
   - Crear nuevo producto
   - Editar producto existente
   - Eliminar producto
   - Tabla con lista de todos

3. **Monitoreo de Pedidos**
   - Vista de últimos pedidos
   - Estados: pending, processing, completed, cancelled

4. **Seguridad**
   - Acceso solo con sesión activa
   - Verificación de rol admin
   - Redirección si no es admin

### Estado del Producto

```typescript
editingProduct = signal<any>(null);  // Producto siendo editado
products = signal<any[]>([]);        // Lista de productos
savingProduct = signal(false);       // Estado de guardado
```

---

## Gestión de Estado: Signals de Angular 20

### Por qué Signals en lugar de RxJS?

**Signals** (Angular 20+):
- ✅ Sintaxis más simple y legible
- ✅ Mejor rendimiento (granular reactivity)
- ✅ Sin Zone.js requerido
- ✅ Ideal para aplicaciones modernas

**RxJS**:
- Aún disponible, pero más complejo
- Mejor para flujos complejos y transformaciones

### Ejemplos en el Proyecto

```typescript
// Theme Service
isDarkMode = signal<boolean>(false);

// Cart Service
totalItems = computed(() => {
  return this.cartItems().reduce((sum, item) => sum + item.quantity, 0);
});

// Admin Component
products = signal<any[]>([]);
editingProduct = signal<any>(null);
```

---

## Integración con Supabase

### URL Base
```
https://cfdeubzdqizikxxzwsqj.supabase.co
```

### Tablas

1. **users** - Perfiles de usuarios (RLS: lectura/edición propia)
2. **products** - Catálogo (RLS: lectura pública, CRUD admin)
3. **orders** - Pedidos (RLS: lectura usuario propietario)
4. **order_items** - Detalles de pedidos
5. **admin_users** - Administradores (RLS: solo admins)

### Seguridad RLS

Todas las tablas tienen Row Level Security habilitado:
- **Tabla users**: Usuarios ven solo su perfil
- **Tabla products**: Todos ven productos, solo admins editan
- **Tabla orders**: Usuarios ven sus pedidos
- **Tabla admin_users**: Solo admins ven

---

## Flujo de Compra

### 1. Cliente Anónimo
```
Navega → Agrupa al carrito → Checkout → Pago
(No se requiere registro)
```

### 2. Cliente Registrado
```
Login → Navega → Compra → Pedido guardado en DB con user_id
→ Puede ver historial en perfil
```

### 3. Administrador
```
Login → Accede a /admin → Gestiona productos y vendtas
```

---

## Tecnologías Utilizadas

| Tecnología | Versión | Uso |
|-----------|---------|-----|
| Angular | 20 | Framework principal |
| TypeScript | 5.8 | Lenguaje de programación |
| Tailwind CSS | 4.1 | Estilos |
| Supabase | 2.83 | Backend y autenticación |
| RxJS | 7.8 | Observables (cuando sea necesario) |

---

## Deployment

### Build
```bash
npm run build
```

El proyecto está listo para ser desplegado en:
- Vercel
- Netlify
- Firebase Hosting
- AWS Amplify

---

## Próximas Mejoras Sugeridas

1. **Pagos Integrados**: Stripe o PayPal
2. **Email Notifications**: SendGrid para confirmaciones
3. **Búsqueda Avanzada**: Elasticsearch para productos
4. **Reviews y Calificaciones**: Sistema de comentarios
5. **Wishlist**: Favoritos para usuarios
6. **Analytics**: Seguimiento de conversiones

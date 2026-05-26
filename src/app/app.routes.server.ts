import { RenderMode, ServerRoute } from "@angular/ssr";

export const serverRoutes: ServerRoute[] = [
  {
    path: "productos/:id",
    renderMode: RenderMode.Server
  },
  {
    path: "carrito",
    renderMode: RenderMode.Server
  },
  {
    path: "checkout",
    renderMode: RenderMode.Server
  },
  {
    path: "login",
    renderMode: RenderMode.Server
  },
  {
    path: "registro",
    renderMode: RenderMode.Server
  },
  {
    path: "perfil",
    renderMode: RenderMode.Server
  },
  {
    path: "forgot-password",
    renderMode: RenderMode.Server
  },
  {
    path: "reset-password",
    renderMode: RenderMode.Server
  },
  {
    path: "admin/**",
    renderMode: RenderMode.Server
  },
  {
    path: "**",
    renderMode: RenderMode.Prerender
  }
];

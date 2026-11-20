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
    path: "",
    renderMode: RenderMode.Prerender
  },
  {
    path: "productos",
    renderMode: RenderMode.Prerender
  },
  {
    path: "sobre-nosotros",
    renderMode: RenderMode.Prerender
  },
  {
    path: "about",
    renderMode: RenderMode.Prerender
  },
  {
    path: "contacto",
    renderMode: RenderMode.Prerender
  },
  {
    path: "factores-de-riesgo",
    renderMode: RenderMode.Prerender
  },
  {
    path: "lentes-de-seguridad",
    renderMode: RenderMode.Prerender
  },
  {
    path: "politica-de-privacidad",
    renderMode: RenderMode.Prerender
  },
  {
    path: "politica-de-reembolso",
    renderMode: RenderMode.Prerender
  },
  {
    path: "politicas-de-envio",
    renderMode: RenderMode.Prerender
  },
  {
    path: "sistema-gestion-seguridad",
    renderMode: RenderMode.Prerender
  },
  {
    path: "terminos-y-condiciones",
    renderMode: RenderMode.Prerender
  },
  {
    path: "**",
    renderMode: RenderMode.Server,
    status: 404
  }
];

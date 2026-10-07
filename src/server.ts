import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from "@angular/ssr/node";
import express from "express";
import { join } from "node:path";
import { request } from "node:https";

const browserDistFolder = join(import.meta.dirname, "../browser");

// El service worker usa ngsw.json para detectar versiones nuevas: cachearlo rompe
// las actualizaciones de la app instalada. Los .html prerenderizados por ruta
// tampoco llevan hash, asi que tampoco pueden cachearse un ano.
const NEVER_CACHE = /[\\/]ngsw\.json$|[\\/]ngsw-worker\.js$|manifest\.webmanifest$|\.html$/;

const app = express();
const angularApp = new AngularNodeAppEngine();

const sitemapUrl =
  "https://back.arfeseg.com/api/v1/products/sitemap-products.xml";

app.get("/sitemap-products.xml", (req, res) => {
  const proxyReq = request(
    sitemapUrl,
    { method: req.method, timeout: 5000 },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode!, {
        "Content-Type": "application/xml",
      });
      proxyRes.pipe(res);
    },
  );

  proxyReq.on("error", () => {
    res.status(502).send("<!-- upstream unavailable -->");
  });

  proxyReq.on("timeout", () => {
    proxyReq.destroy();
    res.status(504).send("<!-- upstream timeout -->");
  });

  req.pipe(proxyReq);
});

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use(
  express.static(browserDistFolder, {
    maxAge: "1y",
    index: false,
    redirect: false,
    setHeaders: (res, filePath) => {
      if (NEVER_CACHE.test(filePath)) {
        res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      }
    },
  }),
);

app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

app.use((_req, res) => {
  res.status(404).sendFile(join(browserDistFolder, "index.html"));
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("SSR error:", err);
  res.status(500).sendFile(join(browserDistFolder, "index.html"));
});

if (isMainModule(import.meta.url) || process.env["pm_id"]) {
  const port = process.env["PORT"] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);

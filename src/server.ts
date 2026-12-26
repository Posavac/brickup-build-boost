import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { siteUrl } from "./lib/site";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"}, try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!body.includes('"unhandled":true') || !body.includes('"message":"HTTPError"')) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

/**
 * Ista stranica na www. i na http:// za Google su duplikati, pa oboje trajno
 * vodi na glavnu adresu. Preskače sve ostale domene (admin., workers.dev,
 * localhost) i zahtjeve koji nisu GET ili HEAD, da se ne izgubi poslani obrazac.
 */
function redirectToMainAddress(request: Request, url: URL): Response | undefined {
  if (request.method !== "GET" && request.method !== "HEAD") return undefined;
  const mainHost = new URL(siteUrl).hostname;
  if (url.hostname !== mainHost && url.hostname !== `www.${mainHost}`) return undefined;
  // Ako je posjetitelj došao preko https, a zahtjev je unutar Cloudflarea stigao
  // kao http, preusmjeravanje bi se vrtjelo u krug.
  const visitorUsedHttps = request.headers.get("cf-visitor")?.includes('"https"') ?? false;
  const insecure = url.protocol === "http:" && !visitorUsedHttps;
  if (url.hostname === mainHost && !insecure) return undefined;
  return Response.redirect(`https://${mainHost}${url.pathname}${url.search}`, 301);
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const url = new URL(request.url);
    const redirect = redirectToMainAddress(request, url);
    if (redirect) return redirect;
    // admin.<domena> otvara admin panel: korijen poddomene vodi na /admin.
    if (url.hostname.startsWith("admin.") && url.pathname === "/") {
      return Response.redirect(new URL("/admin", url).toString(), 302);
    }
    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};

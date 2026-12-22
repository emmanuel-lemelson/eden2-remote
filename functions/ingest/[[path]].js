const API_HOST = "us.i.posthog.com";
const ASSET_HOST = "us-assets.i.posthog.com";

function isAssetPath(pathname) {
  return pathname.startsWith("/static/") || pathname.startsWith("/array/");
}

export async function onRequest(context) {
  const { request } = context;
  const incomingUrl = new URL(request.url);
  const targetPathname =
    incomingUrl.pathname.replace(/^\/ingest(?=\/|$)/, "") || "/";
  const useAssetHost = isAssetPath(targetPathname);
  const targetHost = useAssetHost ? ASSET_HOST : API_HOST;

  const targetUrl = new URL(incomingUrl.toString());
  targetUrl.protocol = "https:";
  targetUrl.hostname = targetHost;
  targetUrl.port = "";
  targetUrl.pathname = targetPathname;
  targetUrl.search = incomingUrl.search;

  const headers = new Headers(request.headers);
  headers.set("host", targetHost);
  headers.delete("cookie");

  const clientIp = request.headers.get("cf-connecting-ip");
  if (clientIp) {
    headers.set("x-forwarded-for", clientIp);
  }

  const init = {
    method: request.method,
    headers,
    redirect: "manual",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
  }

  const upstream = await fetch(targetUrl.toString(), init);

  const responseHeaders = new Headers(upstream.headers);
  responseHeaders.delete("set-cookie");

  if (useAssetHost && !responseHeaders.has("cache-control")) {
    responseHeaders.set("cache-control", "public, max-age=86400");
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}

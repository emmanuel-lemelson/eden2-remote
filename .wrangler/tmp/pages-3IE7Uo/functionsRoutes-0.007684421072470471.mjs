import { onRequest as __ingest___path___js_onRequest } from "/Users/emmanuel/Developer/eden2/functions/ingest/[[path]].js"

export const routes = [
    {
      routePath: "/ingest/:path*",
      mountPath: "/ingest",
      method: "",
      middlewares: [],
      modules: [__ingest___path___js_onRequest],
    },
  ]
import { createServer } from "node:http";
import { parseArgs } from "node:util";
import next from "next";
import { assetRequest, hasAssetDestination, isMissing, readPostAsset } from "./post-assets.mjs";

const { values } = parseArgs({
  options: {
    hostname: { type: "string", short: "H", default: "0.0.0.0" },
    port: { type: "string", short: "p", default: process.env.PORT ?? "3000" },
  },
});
const hostname = values.hostname;
const port = Number(values.port);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid development port.");

const app = next({ dev: true, hostname, port, turbopack: true });
await app.prepare();
const handleNext = app.getRequestHandler();

function servePostAsset(asset, request, response) {
  const { postId, file, type } = asset;
  let bytes;
  try {
    bytes = readPostAsset(postId, file);
  } catch (error) {
    if (isMissing(error)) return false;
    throw error;
  }
  if (!bytes) {
    response.writeHead(404).end();
    return true;
  }
  if (hasAssetDestination("public", postId, file)) {
    response.writeHead(409).end("Post image conflicts with a public resource.");
    return true;
  }
  response.writeHead(200, {
    "Content-Type": type,
    "Content-Length": bytes.length,
    "Cache-Control": "no-cache",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(request.method === "HEAD" ? undefined : bytes);
  return true;
}

function unsafeAssetPath(pathname) {
  if (!pathname.startsWith("/assets/")) return false;
  try {
    const decoded = decodeURIComponent(pathname);
    return /%(?:2f|5c|00)/i.test(pathname) || /[\\\0]/.test(decoded)
      || decoded.split("/").some((segment) => segment === "." || segment === "..");
  } catch {
    return true;
  }
}

createServer((request, response) => {
  const pathname = request.url?.split("?", 1)[0] ?? "";
  if (unsafeAssetPath(pathname)) {
    response.writeHead(404).end();
    return;
  }
  if (request.method === "GET" || request.method === "HEAD") {
    const asset = assetRequest(pathname);
    try {
      if (asset && servePostAsset(asset, request, response)) return;
    } catch (error) {
      console.error("Could not read post image.", error);
      response.writeHead(500).end();
      return;
    }
  }
  void handleNext(request, response).catch((error) => {
    console.error(error);
    if (!response.headersSent) response.statusCode = 500;
    response.end();
  });
}).listen(port, hostname, () => {
  console.log(`> Ready on http://${hostname}:${port}`);
});

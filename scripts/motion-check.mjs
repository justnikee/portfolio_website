// Local production-build check. The diagnostic page is never served by Next itself.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import next from "next";

const hostname = "127.0.0.1";
const port = 3058;
const app = next({ dev: false, hostname, port });
await app.prepare();
const handle = app.getRequestHandler();
const page = await readFile(new URL("./motion-check.html", import.meta.url));
createServer((request, response) => {
  if (request.url === "/motion-check") {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    response.end(page);
  } else {
    handle(request, response);
  }
}).listen(port, hostname, () => console.log(`http://${hostname}:${port}/motion-check`));

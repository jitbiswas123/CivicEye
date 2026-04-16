const http = require("http");
const app = require("./server");
const { connectToDb } = require("./lib/db");

const PORT = Number(process.env.PORT || 4000);

async function main() {
  await connectToDb();
  const server = http.createServer(app);
  server.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`[api] listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("[api] failed to start", err);
  process.exit(1);
});


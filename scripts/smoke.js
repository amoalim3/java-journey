const http = require("http");

process.env.PORT = "3100";

const { start } = require("../server");

function request(pathname) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port: 3100,
        path: pathname,
        method: "GET"
      },
      (res) => {
        res.resume();
        res.on("end", () => resolve(res.statusCode));
      }
    );
    req.on("error", reject);
    req.end();
  });
}

async function run() {
  const server = await start();
  try {
    const health = await request("/health");
    const home = await request("/index.html");
    const privacy = await request("/privacy.html");

    if (health !== 200 || home !== 200 || privacy !== 200) {
      throw new Error(`Smoke test failed: /health=${health}, /index.html=${home}, /privacy.html=${privacy}`);
    }

    console.log("Smoke test passed.");
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }
}

run().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});

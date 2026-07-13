const fs = require("fs");
const path = require("path");

(async () => {
  try {
    const sitemap = fs.readFileSync(
      path.join(process.cwd(), "public", "sitemap.xml"),
      "utf8"
    );

    const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
      (m) => m[1]
    );

    console.log(`Found ${urls.length} URLs`);

    const KEY = "6b7f4f2e9d7c4b8aa1c5e3f6d8a9b2c1";

    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        host: "devloom.xyz",
        key: KEY,
        keyLocation: `https://devloom.xyz/${KEY}.txt`,
        urlList: urls,
      }),
    });

    console.log("Status:", res.status);
    console.log("Status Text:", res.statusText);

    const body = await res.text();
    console.log("Response:", body || "(empty)");
  } catch (err) {
    console.error(err);
  }
})();
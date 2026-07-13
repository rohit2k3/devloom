const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    host: "devloom.xyz",
    key: "6b7f4f2e9d7c4b8aa1c5e3f6d8a9b2c1",
    keyLocation:
      "https://devloom.xyz/6b7f4f2e9d7c4b8aa1c5e3f6d8a9b2c1.txt",
    urlList: ["https://devloom.xyz/"],
  }),
});

console.log("Status:", response.status);
console.log("Status Text:", response.statusText);
console.log("Body:", await response.text());
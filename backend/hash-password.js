import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];

if (!password) {
  console.error("Usage: node hash-password.js <password>");
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64).toString("hex");

console.log("");
console.log("Paste these into users.js:");
console.log("");
console.log(`  salt: "${salt}",`);
console.log(`  hash: "${hash}",`);
console.log("");

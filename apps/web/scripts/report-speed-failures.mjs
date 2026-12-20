// Shows each missed Lighthouse limit on the pull request page, so nobody has to open the log.
// GitHub turns lines that start with "::error" or "::warning" into messages there.
import { existsSync, readFileSync } from "node:fs";

const file = new URL("../.lighthouseci/assertion-results.json", import.meta.url);
const results = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];

for (const { passed, level, url, auditId, auditProperty, actual, operator, expected } of results) {
  if (passed) continue;
  const name = [auditId, auditProperty].flat().filter(Boolean).join(" ");
  const kind = level === "error" ? "error" : "warning";
  console.log(
    `::${kind} title=Lighthouse::${new URL(url).pathname}: ${name} is ${actual}, expected ${operator}${expected}`,
  );
}

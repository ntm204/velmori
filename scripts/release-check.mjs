// Copyright (c) 2026 tuaninhit. All rights reserved.
import { readFile, access } from "node:fs/promises";
const root = new URL("../", import.meta.url);
const read = async (path) =>
  JSON.parse(await readFile(new URL(path, root), "utf8"));
const manifest = await read("package.json");
const readiness = await read("release-readiness.json");
const blockers = [];
if (!manifest.repository?.url) blockers.push("Missing actual repository URL");
if (!manifest.bugs?.url) blockers.push("Missing actual bug-report URL");
if (!manifest.icon) blockers.push("Missing original PNG Marketplace icon");
else
  try {
    await access(new URL(manifest.icon, root));
  } catch {
    blockers.push("Marketplace icon file does not exist");
  }
for (const [key, description] of Object.entries({
  publisherVerified: "Publisher ownership has not been verified",
  distributionLicenseChosen:
    "Public distribution/use license has not been chosen",
  manualQaPassed: "Manual release QA has not been recorded",
  screenshotsReady: "Actual release screenshots have not been prepared",
}))
  if (readiness[key] !== true) blockers.push(description);
if (blockers.length) {
  console.error(
    "Not ready for public release:\n" +
      blockers.map((item) => `- ${item}`).join("\n"),
  );
  process.exitCode = 1;
} else
  console.log(
    "Release metadata checklist passed; this does not publish the extension.",
  );

import { cp, mkdir, copyFile, access } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const webDir = resolve(root, "www");
await mkdir(webDir, { recursive: true });

const required = ["index.html", "app.js", "styles.css", "cyber-command.html", "video-studio.html", "manifest.json", "sw.js"];
for (const file of required) {
  const source = resolve(root, file);
  await access(source);
  await copyFile(source, resolve(webDir, file));
}
await cp(resolve(root, "icons"), resolve(webDir, "icons"), { recursive: true, force: true });
console.log("Prepared NEXUS AI, NEXUS CYBER and shared assets for the Android app.");

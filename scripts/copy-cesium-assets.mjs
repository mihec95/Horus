import fs from "node:fs";
import path from "node:path";

const source = path.resolve("node_modules/cesium/Build/Cesium");
const destination = path.resolve("public/cesium");

if (!fs.existsSync(source)) {
  process.exit(0);
}

fs.mkdirSync(destination, { recursive: true });
fs.cpSync(source, destination, { recursive: true });

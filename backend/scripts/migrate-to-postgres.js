#!/usr/bin/env node

/**
 * Auto-migration script: Updates all imports from config/mysql.js to config/postgres.js
 * Usage: node scripts/migrate-to-postgres.js
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BACKEND_DIR = path.join(__dirname, "../backend");
const OLD_IMPORT = 'import db from "../config/mysql.js"';
const NEW_IMPORT = 'import db from "../config/postgres.js"';

let filesUpdated = 0;
let filesSkipped = 0;

function updateImports(dir) {
  const files = fs.readdirSync(dir, { withFileTypes: true });

  for (const file of files) {
    const fullPath = path.join(dir, file.name);

    // Skip node_modules, .git, and generated directories
    if (
      file.name === "node_modules" ||
      file.name === ".git" ||
      file.name === "prisma" ||
      file.name === "generated"
    ) {
      continue;
    }

    if (file.isDirectory()) {
      updateImports(fullPath);
    } else if (file.isFile() && file.name.endsWith(".js")) {
      try {
        let content = fs.readFileSync(fullPath, "utf8");

        if (content.includes(OLD_IMPORT)) {
          const updatedContent = content.replace(OLD_IMPORT, NEW_IMPORT);
          fs.writeFileSync(fullPath, updatedContent, "utf8");
          console.log(`✅ Updated: ${path.relative(BACKEND_DIR, fullPath)}`);
          filesUpdated++;
        } else {
          filesSkipped++;
        }
      } catch (error) {
        console.error(`❌ Error processing ${fullPath}:`, error.message);
      }
    }
  }
}

console.log("🔄 Starting PostgreSQL migration...\n");
console.log(`📁 Target directory: ${BACKEND_DIR}\n`);

updateImports(BACKEND_DIR);

console.log("\n✨ Migration Complete!");
console.log(`   Files updated: ${filesUpdated}`);
console.log(`   Files skipped: ${filesSkipped}`);

if (filesUpdated > 0) {
  console.log(
    "\n📌 Next steps:\n   1. npm install && npm uninstall mysql2\n   2. Create .env file with DATABASE_URL\n   3. npm run dev",
  );
}

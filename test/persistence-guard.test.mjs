import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const sourceDirectory = fileURLToPath(new URL("../src/", import.meta.url));
const forbiddenPatterns = [
  [
    "browser storage",
    /\b(?:localStorage|sessionStorage|indexedDB|openDatabase|CacheStorage)\b|\bnavigator\s*\.\s*storage\b/i,
  ],
  ["cookies", /\b(?:cookie|cookies|cookieStore)\b|\b(?:setCookie|getCookie|removeCookie)\s*\(/i],
  [
    "persistent storage APIs and packages",
    /\b(?:electron-store|electron-json-storage|electron-settings|AsyncStorage|localforage|Dexie|keytar|sqlite3?|better-sqlite3|leveldb|lowdb|NSUserDefaults|UserDefaults|SharedPreferences|Keychain|Preferences)\b/i,
  ],
  [
    "filesystem writes",
    /(?:from\s*|require\s*\(|import\s*\()\s*["'](?:node:)?fs(?:\/promises)?["']|\b(?:writeFile|appendFile|createWriteStream|writeFileSync|appendFileSync)\s*\(/i,
  ],
  [
    "persistent IPC stores",
    /\bipc(?:Main|Renderer)\b[\s\S]{0,240}\b(?:store|storage|persist(?:ence)?)\b/i,
  ],
];

function findForbiddenPersistence(source) {
  return forbiddenPatterns
    .filter(([, pattern]) => pattern.test(source))
    .map(([name]) => name);
}

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) return sourceFiles(path);
      return entry.isFile() ? [path] : [];
    }),
  );
  return nested.flat();
}

test("persistence guard detects a planted forbidden snippet", () => {
  const plantedSnippet = [
    'localStorage.setItem("key", "value");',
    'ipcMain.handle("settings-store:write", handler);',
    'UserDefaults.standard.set(value, forKey: "device");',
    'import("node:fs/promises").then(({ writeFile }) => writeFile(path, data));',
    'navigator.storage.persist();',
  ].join("\n");
  assert.deepEqual(findForbiddenPersistence(plantedSnippet), [
    "browser storage",
    "persistent storage APIs and packages",
    "filesystem writes",
    "persistent IPC stores",
  ]);
});

test("production src contains no forbidden persistence APIs", async () => {
  const files = await sourceFiles(sourceDirectory);
  const violations = [];

  for (const file of files) {
    const source = await readFile(file, "utf8");
    for (const rule of findForbiddenPersistence(source)) {
      violations.push(`${file}: ${rule}`);
    }
  }

  assert.deepEqual(violations, [], `Forbidden persistence APIs found:\n${violations.join("\n")}`);
});

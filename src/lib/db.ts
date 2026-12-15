/*
 * Local document store. Persists to ./data/db.json so the app works on
 * localhost with no external services. All access goes through these
 * functions, so swapping in Postgres/SQLite later only touches this file.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { DB } from "./types";

export const DATA_DIR = path.join(process.cwd(), "data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const DB_FILE = path.join(DATA_DIR, "db.json");

const EMPTY: DB = {
  plans: [],
  campaigns: [],
  submissions: [],
  assets: [],
  settings: { businessName: "", category: "", defaultMarkets: [], contactName: "", contactEmail: "" },
};

function ensure() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify(EMPTY, null, 2));
}

export function read(): DB {
  ensure();
  const db = JSON.parse(fs.readFileSync(DB_FILE, "utf8")) as DB;
  return { ...EMPTY, ...db, settings: { ...EMPTY.settings, ...db.settings } };
}

export function write(db: DB) {
  ensure();
  const tmp = DB_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

export function mutate<T>(fn: (db: DB) => T): T {
  const db = read();
  const out = fn(db);
  write(db);
  return out;
}

export const newId = (prefix: string) => `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
export const now = () => new Date().toISOString();

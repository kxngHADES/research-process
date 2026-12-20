import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface D1Meta {
  changes?: number;
  last_row_id?: number;
}

export interface D1Result<T = Record<string, unknown>> {
  results?: T[];
  success: boolean;
  meta?: D1Meta;
}

export interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<D1Result>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}

export interface Database {
  prepare(query: string): D1Statement;
  batch<T = unknown>(statements: D1Statement[]): Promise<D1Result<T>[]>;
}

export async function getDatabase(): Promise<Database> {
  const { env } = await getCloudflareContext({ async: true });
  const db = (env as unknown as { DB?: Database }).DB;
  if (!db) {
    throw new Error("D1 binding DB is not configured. Apply migrations and check wrangler.jsonc.");
  }
  return db;
}

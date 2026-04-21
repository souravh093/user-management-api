import { Pool, PoolConfig } from "pg";

const poolConfig: PoolConfig = {
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

export const pool = new Pool(poolConfig);

export const testConnection = async (): Promise<boolean> => {
  let client;
  try {
    client = await pool.connect();

    await client.query("SELECT 1");

    console.log("✅ Database connection successful");
    return true;
  } catch (error) {
    console.error("❌ Database connection failed:", error);
    return false;
  } finally {
    client?.release();
  }
};

export const query = async <T>(
  text: string,
  params?: (string | number | boolean)[],
) => {
  const start = Date.now();

  const result = await pool.query(text, params);
  const duration = Date.now() - start;

  console.log("📊 Query executed", {
    text: text.substring(0, 50),
    duration: `${duration}ms`,
    rows: result.rowCount,
  });

  return result.rows as T[];
};

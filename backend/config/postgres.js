import dotenv from "dotenv";
import pkg from "pg";

dotenv.config();

const { Pool } = pkg;

console.log(
  "DB_PASSWORD in postgres config:",
  process.env.DB_PASSWORD ? "Exists" : "Missing",
);

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "internshipdb",
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

/**
 * PostgreSQL Query Wrapper
 * Wraps pool.query to:
 * 1. Convert MySQL ? placeholders to PostgreSQL $1, $2, etc
 * 2. Convert MySQL SQL syntax to PostgreSQL
 * 3. Return results in format [rows] to match mysql2 interface
 * 4. Convert MySQL error codes to PostgreSQL equivalents
 */
class PostgreSQLPoolWrapper {
  /**
   * Execute a query with automatic MySQL to PostgreSQL conversion
   * Usage: await db.query(sql, params) - returns [rows]
   */
  async query(sql, params = []) {
    try {
      const convertedSql = this.convertSQL(sql, params.length);
      const result = await pool.query(convertedSql, params);

      // Return result in format [rows] to match mysql2 promise interface
      return [result.rows];
    } catch (error) {
      throw this.convertError(error);
    }
  }

  /**
   * Convert MySQL SQL syntax to PostgreSQL
   */
  convertSQL(sql, paramCount) {
    let converted = sql;

    // Remove backticks (MySQL identifier quoting) - replace with double quotes
    converted = converted.replace(/`/g, '"');

    // Convert SHOW TABLES LIKE ? to PostgreSQL info schema query
    if (converted.includes("SHOW TABLES LIKE")) {
      converted = `SELECT tablename as Table_name FROM pg_tables WHERE schemaname='public' AND tablename ILIKE $1`;
    }

    // Convert SHOW COLUMNS FROM table_name (with or without backticks)
    if (converted.includes("SHOW COLUMNS FROM")) {
      const tableMatch = converted.match(/FROM\s+["`]?(\w+)["`]?(?:\s|;|$)/i);
      if (tableMatch) {
        const tableName = tableMatch[1];
        converted = `SELECT column_name as Field, data_type as Type, is_nullable as Null, column_default as Default FROM information_schema.columns WHERE table_schema='public' AND table_name='${tableName}' ORDER BY ordinal_position`;
      }
    }

    // Replace ? with $1, $2, etc for PostgreSQL parameter binding
    let paramIndex = 1;
    converted = converted.replace(/\?/g, () => `$${paramIndex++}`);

    return converted;
  }

  /**
   * Convert PostgreSQL error codes to MySQL equivalents for backward compatibility
   */
  convertError(error) {
    const pgError = new Error(error.message);
    pgError.code = error.code;
    pgError.sqlMessage = error.message;
    pgError.errno = error.code;

    // Map PostgreSQL error codes to MySQL equivalents
    const errorMap = {
      23505: { code: "ER_DUP_ENTRY", errno: 1062 }, // Unique constraint violation
      "42P01": { code: "ER_NO_SUCH_TABLE", errno: 1146 }, // Table does not exist
      42701: { code: "ER_DUP_FIELDNAME", errno: 1060 }, // Column already exists
      "42P09": { code: "ER_DUP_KEYNAME", errno: 1061 }, // Duplicate key name
      "08006": { code: "PROTOCOL_CONNECTION_LOST", errno: 2006 }, // Server closed connection
      "08003": { code: "PROTOCOL_CONNECTION_LOST", errno: 2006 }, // Connection does not exist
      ECONNREFUSED: { code: "ER_ACCESS_DENIED_ERROR", errno: 1045 }, // Connection refused
    };

    const mapping = errorMap[error.code];
    if (mapping) {
      pgError.code = mapping.code;
      pgError.errno = mapping.errno;
    }

    return pgError;
  }

  /**
   * Get a client from the pool for transaction handling
   * Returns object with query() method and release() method
   */
  async getConnection() {
    const client = await pool.connect();

    return {
      query: async (sql, params = []) => {
        try {
          const convertedSql = this.convertSQL(sql, params.length);
          const result = await client.query(convertedSql, params);
          return [result.rows];
        } catch (error) {
          throw this.convertError(error);
        }
      },
      release: () => client.release(),
    };
  }
}

// Create wrapper instance and bind methods
const poolWrapper = new PostgreSQLPoolWrapper();
const dbExport = {
  query: poolWrapper.query.bind(poolWrapper),
  getConnection: poolWrapper.getConnection.bind(poolWrapper),
  pool: pool, // Expose raw pool if needed
};

// Test connection once at startup
pool
  .connect()
  .then((client) => {
    console.log("✅ PostgreSQL pool connected!");
    client.release();
  })
  .catch((err) => {
    console.error("❌ PostgreSQL pool connection error:", err.message);
  });

export default dbExport;

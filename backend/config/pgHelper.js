/**
 * PostgreSQL Query Helper
 * Provides a wrapper around PostgreSQL pool to handle queries with parameter binding
 * Similar to mysql2 promise interface
 */

import pool from "./postgres.js";

class PostgreSQLHelper {
  /**
   * Execute a query with parameters
   * Returns result in format: [rows, ]
   */
  async query(sql, params = []) {
    try {
      // Convert MySQL parameter placeholders (?) to PostgreSQL ($1, $2, etc.)
      let convertedSql = this.convertMySQLtoPostgres(sql, params);

      const result = await pool.query(convertedSql, params);

      // Return in format [rows] to match mysql2 promise interface
      return [result.rows];
    } catch (error) {
      throw this.convertMySQLError(error);
    }
  }

  /**
   * Convert MySQL SQL to PostgreSQL syntax
   */
  convertMySQLtoPostgres(sql, params = []) {
    let converted = sql;

    // Remove backticks (MySQL identifier quoting)
    converted = converted.replace(/`/g, '"');

    // Convert SHOW TABLES LIKE ? to information_schema query
    if (converted.includes("SHOW TABLES LIKE")) {
      converted = `SELECT table_name as Table_name FROM information_schema.tables WHERE table_schema='public' AND table_name ILIKE $1`;
    }

    // Convert SHOW COLUMNS FROM to information_schema
    if (converted.includes("SHOW COLUMNS FROM")) {
      const tableMatch = converted.match(/FROM\s+["'"]?(\w+)["'"]?/i);
      if (tableMatch) {
        const tableName = tableMatch[1];
        converted = `SELECT column_name as Field, data_type as Type, is_nullable as Null, column_default as Default FROM information_schema.columns WHERE table_schema='public' AND table_name='${tableName}'`;
      }
    }

    // Handle COLLATE utf8mb4_unicode_ci (MySQL specific)
    converted = converted.replace(/COLLATE\s+utf8mb4_unicode_ci/gi, "");

    // Convert AUTO_INCREMENT to SERIAL or BIGSERIAL
    converted = converted.replace(/AUTO_INCREMENT/gi, "");

    // Replace ? with $1, $2, etc. for PostgreSQL parameter binding
    let paramIndex = 1;
    converted = converted.replace(/\?/g, () => `$${paramIndex++}`);

    return converted;
  }

  /**
   * Convert MySQL error codes to PostgreSQL equivalent
   */
  convertMySQLError(error) {
    const pgError = new Error(error.message);
    pgError.code = error.code;
    pgError.sqlMessage = error.message;

    // Map PostgreSQL error codes to MySQL equivalents for compatibility
    if (error.code === "23505") {
      // Unique constraint violation
      pgError.code = "ER_DUP_ENTRY";
      pgError.errno = 1062;
    } else if (error.code === "42P01") {
      // Table does not exist
      pgError.code = "ER_NO_SUCH_TABLE";
      pgError.sqlMessage = `Table '${error.table}' doesn't exist`;
    } else if (error.code === "42701") {
      // Column already exists
      pgError.code = "ER_DUP_FIELDNAME";
    } else if (error.code === "08006") {
      // Connection failure
      pgError.code = "PROTOCOL_CONNECTION_LOST";
    }

    return pgError;
  }

  /**
   * Get connection from pool (for manual transaction handling)
   */
  async getConnection() {
    const client = await pool.connect();
    return {
      query: (sql, params) => this.queryWithClient(client, sql, params),
      release: () => client.release(),
      client: client,
    };
  }

  /**
   * Execute query with specific client
   */
  async queryWithClient(client, sql, params = []) {
    try {
      let convertedSql = this.convertMySQLtoPostgres(sql, params);
      const result = await client.query(convertedSql, params);
      return [result.rows];
    } catch (error) {
      throw this.convertMySQLError(error);
    }
  }
}

const dbHelper = new PostgreSQLHelper();
export default dbHelper;

// Also export as named export for compatibility
export { dbHelper };

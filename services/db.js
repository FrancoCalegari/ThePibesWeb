/**
 * ThePibes — Database Service (Spider API SQL wrapper)
 */
const fetch = require('node-fetch');
const config = require('../config');

class DatabaseService {
  constructor() {
    this.base = config.API_BASE;
    this.key = config.API_KEY;
    this.db = config.DB_NAME;
  }

  async query(sql, params = []) {
    // Simple param replacement for safety
    let finalSql = sql;
    params.forEach((p, i) => {
      const escaped = typeof p === 'string'
        ? `'${p.replace(/'/g, "''")}'`
        : (p === null ? 'NULL' : String(p));
      finalSql = finalSql.replace('?', escaped);
    });

    const res = await fetch(`${this.base}/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-KEY': this.key },
      body: JSON.stringify({ database: this.db, query: finalSql })
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`DB Error (${res.status}): ${text}`);
    }
    const data = await res.json();
    if (!data.success && data.error) throw new Error(data.error);
    return data.success ? data.result : data;
  }

  // Convenience helpers
  async select(table, where = '', params = [], extra = '') {
    const sql = `SELECT * FROM ${table}${where ? ' WHERE ' + where : ''} ${extra}`;
    return this.query(sql, params);
  }

  async selectOne(table, where, params = []) {
    const rows = await this.select(table, where, params, 'LIMIT 1');
    const data = Array.isArray(rows) ? rows : (rows.data || rows.results || rows);
    return Array.isArray(data) && data.length > 0 ? data[0] : null;
  }

  async insert(table, data) {
    const keys = Object.keys(data);
    const vals = Object.values(data);
    const placeholders = vals.map(() => '?').join(', ');
    const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`;
    return this.query(sql, vals);
  }

  async update(table, data, where, params = []) {
    const sets = Object.keys(data).map(k => `${k} = ?`).join(', ');
    const vals = [...Object.values(data), ...params];
    const sql = `UPDATE ${table} SET ${sets} WHERE ${where}`;
    return this.query(sql, vals);
  }

  async delete(table, where, params = []) {
    const sql = `DELETE FROM ${table} WHERE ${where}`;
    return this.query(sql, params);
  }
}

module.exports = new DatabaseService();

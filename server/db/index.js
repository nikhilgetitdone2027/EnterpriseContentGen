import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DB_PATH || path.join(__dirname, 'sqlite.db');

let dbInstance;

const createTables = () => {
    const draftsTable = `
      CREATE TABLE IF NOT EXISTS drafts (
        id TEXT PRIMARY KEY,
        enterprise_id TEXT NOT NULL,
        topic TEXT NOT NULL,
        platform TEXT NOT NULL,
        tone TEXT,
        audience TEXT,
        content TEXT NOT NULL,
        status TEXT NOT NULL,
        feedback TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;
    dbInstance.run(draftsTable);
    
    // Additional tables for feedback embeddings could be added here
};

export const initialize = () => {
  if (!dbInstance) {
    dbInstance = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error connecting to SQLite DB:', err.message);
      } else {
        console.log('Connected to SQLite DB.');
        createTables();
      }
    });
  }
};

export const getDb = () => dbInstance;

export default { initialize, getDb };

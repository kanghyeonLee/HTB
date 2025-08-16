const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const crypto = require('crypto');

const dbPath = path.join(__dirname, 'app.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err);
  } else {
    console.log('Connected to SQLite database');
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password TEXT,
        role TEXT,
        inviteCode TEXT,
        verified INTEGER DEFAULT 0
      )
    `);
    db.run(`
      CREATE TABLE IF NOT EXISTS incidentReports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        details TEXT,
        evidenceUrl TEXT,
        submittedAt TEXT,
        status TEXT DEFAULT 'PENDING'
      )
    `);
    db.run(`
      CREATE TABLE IF NOT EXISTS uploads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT,
        size INTEGER,
        uploadDate TEXT,
        uploadedBy INTEGER
      )
    `);
    db.get(`SELECT * FROM users WHERE email = ?`, ['admin@blackouts.htb'], (err, row) => { // 어드민 계정이 있는지 확인하고 없으면 새로 생성하는 과정, get은 일치하는 첫번째 행 하나만 가져옴 
      if (!row) {
        const insert = 'INSERT INTO users (email, password, role, inviteCode, verified) VALUES (?, ?, ?, ?, ?)';
        const adminPassword = crypto.randomBytes(32).toString('hex');
        db.run(insert, ['admin@blackouts.htb', adminPassword, 'admin', 'ADMININV123', 1]);
      }
    });
  }
});

module.exports = db;

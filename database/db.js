const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'vulnerable.db');
let db;

function init() {
  db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Error opening database:', err);
    } else {
      console.log('✅ Database connected');
      createTables();
    }
  });
}

function createTables() {
  // Users table for SQL injection testing
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      email TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      balance REAL DEFAULT 1000.0
    )
  `, (err) => {
    if (err) {
      console.error('Error creating users table:', err);
    } else {
      insertSampleData();
    }
  });

  // Comments table for stored XSS testing
  db.run(`
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Products table for SQL injection testing
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      category TEXT
    )
  `);
}

function insertSampleData() {
  // Check if users exist
  db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
    if (err || row.count > 0) return;

    // Insert sample users
    const users = [
      ['admin', 'admin123', 'admin@vulnerable.local', 'admin', 5000.0],
      ['john', 'password', 'john@vulnerable.local', 'user', 1000.0],
      ['alice', 'alice123', 'alice@vulnerable.local', 'user', 2500.0],
      ['bob', 'bob456', 'bob@vulnerable.local', 'user', 750.0],
      ['eve', 'eve789', 'eve@vulnerable.local', 'user', 1200.0]
    ];

    const stmt = db.prepare('INSERT INTO users (username, password, email, role, balance) VALUES (?, ?, ?, ?, ?)');
    users.forEach(user => {
      stmt.run(user);
    });
    stmt.finalize();
    console.log('✅ Sample users inserted');
  });

  // Insert sample products
  db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
    if (err || row.count > 0) return;

    const products = [
      ['Laptop', 'High-performance laptop', 999.99, 'Electronics'],
      ['Phone', 'Smartphone with great camera', 699.99, 'Electronics'],
      ['Book', 'Programming guide', 49.99, 'Books'],
      ['Mouse', 'Wireless mouse', 29.99, 'Accessories'],
      ['Keyboard', 'Mechanical keyboard', 149.99, 'Accessories']
    ];

    const stmt = db.prepare('INSERT INTO products (name, description, price, category) VALUES (?, ?, ?, ?)');
    products.forEach(product => {
      stmt.run(product);
    });
    stmt.finalize();
    console.log('✅ Sample products inserted');
  });
}

function getDb() {
  return db;
}

module.exports = {
  init,
  getDb
};

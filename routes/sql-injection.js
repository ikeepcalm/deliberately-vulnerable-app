const express = require('express');
const router = express.Router();
const { getDb } = require('../database/db');

// ⚠️ SQL INJECTION - Login endpoint ⚠️
router.get('/login', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>SQL Injection - Login</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 500px; margin: 50px auto; padding: 20px; }
        .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
        input, button { width: 100%; padding: 10px; margin: 10px 0; }
        button { background: #007bff; color: white; border: none; cursor: pointer; }
        .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="warning">⚠️ VULNERABLE TO SQL INJECTION</div>
      <h2>Login</h2>
      <form method="POST" action="/sql/login">
        <input type="text" name="username" placeholder="Username" required>
        <input type="password" name="password" placeholder="Password" required>
        <button type="submit">Login</button>
      </form>
      <div class="hint">
        <strong>Hint for testing:</strong><br>
        Try username: <code>admin' OR '1'='1</code><br>
        Try username: <code>admin'--</code><br>
        Sample credentials: admin/admin123, john/password
      </div>
      <p><a href="/">← Back to home</a></p>
    </body>
    </html>
  `);
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const db = getDb();

  // ⚠️ VULNERABILITY: Direct string concatenation - SQL Injection! ⚠️
  const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;

  console.log('🔴 VULNERABLE QUERY:', query);

  db.get(query, (err, row) => {
    if (err) {
      res.send(`
        <h2>Error</h2>
        <p>Database error: ${err.message}</p>
        <pre>${query}</pre>
        <p><a href="/sql/login">Try again</a></p>
      `);
    } else if (row) {
      res.send(`
        <div style="max-width: 600px; margin: 50px auto; padding: 20px;">
          <h2 style="color: green;">✅ Login Successful!</h2>
          <p><strong>User ID:</strong> ${row.id}</p>
          <p><strong>Username:</strong> ${row.username}</p>
          <p><strong>Email:</strong> ${row.email}</p>
          <p><strong>Role:</strong> ${row.role}</p>
          <p><strong>Balance:</strong> $${row.balance}</p>
          <hr>
          <p><strong>Query executed:</strong></p>
          <pre style="background: #f0f0f0; padding: 10px;">${query}</pre>
          <p><a href="/sql/login">Back to login</a> | <a href="/">Home</a></p>
        </div>
      `);
    } else {
      res.send(`
        <div style="max-width: 600px; margin: 50px auto; padding: 20px;">
          <h2 style="color: red;">❌ Login Failed</h2>
          <p>Invalid credentials</p>
          <p><strong>Query executed:</strong></p>
          <pre style="background: #f0f0f0; padding: 10px;">${query}</pre>
          <p><a href="/sql/login">Try again</a></p>
        </div>
      `);
    }
  });
});

// ⚠️ SQL INJECTION - Search endpoint ⚠️
router.get('/search', (req, res) => {
  const searchTerm = req.query.q || '';
  const db = getDb();

  if (!searchTerm) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>SQL Injection - Search</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
          .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
          input, button { padding: 10px; margin: 10px 5px; }
          button { background: #007bff; color: white; border: none; cursor: pointer; }
          .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="warning">⚠️ VULNERABLE TO SQL INJECTION</div>
        <h2>Product Search</h2>
        <form method="GET" action="/sql/search">
          <input type="text" name="q" placeholder="Search products..." style="width: 400px;">
          <button type="submit">Search</button>
        </form>
        <div class="hint">
          <strong>Hint for testing:</strong><br>
          Try: <code>Laptop' OR '1'='1</code><br>
          Try: <code>' UNION SELECT id, username, password, email FROM users--</code><br>
          Try: <code>' UNION SELECT id, username, email, role FROM users--</code>
        </div>
        <p><a href="/">← Back to home</a></p>
      </body>
      </html>
    `);
  }

  // ⚠️ VULNERABILITY: Direct string concatenation - SQL Injection! ⚠️
  const query = `SELECT * FROM products WHERE name LIKE '%${searchTerm}%' OR description LIKE '%${searchTerm}%'`;

  console.log('🔴 VULNERABLE QUERY:', query);

  db.all(query, (err, rows) => {
    if (err) {
      res.send(`
        <div style="max-width: 800px; margin: 50px auto; padding: 20px;">
          <h2>Error</h2>
          <p>Database error: ${err.message}</p>
          <pre style="background: #f0f0f0; padding: 10px;">${query}</pre>
          <p><a href="/sql/search">Try again</a></p>
        </div>
      `);
    } else {
      let html = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Search Results</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            th { background: #007bff; color: white; }
            .query { background: #f0f0f0; padding: 10px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <h2>Search Results for: "${searchTerm}"</h2>
          <p>Found ${rows.length} result(s)</p>
          <div class="query">
            <strong>Query executed:</strong><br>
            <code>${query}</code>
          </div>
      `;

      if (rows.length > 0) {
        html += '<table><thead><tr>';
        Object.keys(rows[0]).forEach(key => {
          html += `<th>${key}</th>`;
        });
        html += '</tr></thead><tbody>';

        rows.forEach(row => {
          html += '<tr>';
          Object.values(row).forEach(value => {
            html += `<td>${value}</td>`;
          });
          html += '</tr>';
        });
        html += '</tbody></table>';
      } else {
        html += '<p>No results found.</p>';
      }

      html += '<p><a href="/sql/search">New search</a> | <a href="/">Home</a></p></body></html>';
      res.send(html);
    }
  });
});

// ⚠️ SQL INJECTION - User lookup endpoint ⚠️
router.get('/user', (req, res) => {
  const userId = req.query.id;
  const db = getDb();

  if (!userId) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>SQL Injection - User Lookup</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
          .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
          .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="warning">⚠️ VULNERABLE TO SQL INJECTION</div>
        <h2>User Lookup</h2>
        <p>Try user IDs: 1, 2, 3, 4, 5</p>
        <form method="GET" action="/sql/user">
          <input type="text" name="id" placeholder="User ID">
          <button type="submit">Lookup</button>
        </form>
        <div class="hint">
          <strong>Hint for testing:</strong><br>
          Try: <code>1 OR 1=1</code><br>
          Try: <code>1 UNION SELECT id, username, password, email, role, balance FROM users</code><br>
          Try: <code>999 UNION SELECT 1, sqlite_version(), 'test', 'test', 'test', 0</code>
        </div>
        <p><a href="/">← Back to home</a></p>
      </body>
      </html>
    `);
  }

  // ⚠️ VULNERABILITY: Direct string concatenation - SQL Injection! ⚠️
  const query = `SELECT * FROM users WHERE id = ${userId}`;

  console.log('🔴 VULNERABLE QUERY:', query);

  db.all(query, (err, rows) => {
    if (err) {
      res.send(`
        <div style="max-width: 600px; margin: 50px auto; padding: 20px;">
          <h2>Error</h2>
          <p>Database error: ${err.message}</p>
          <pre style="background: #f0f0f0; padding: 10px;">${query}</pre>
          <p><a href="/sql/user">Try again</a></p>
        </div>
      `);
    } else {
      let html = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>User Information</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            th { background: #007bff; color: white; }
            .query { background: #f0f0f0; padding: 10px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <h2>User Information</h2>
          <div class="query">
            <strong>Query executed:</strong><br>
            <code>${query}</code>
          </div>
      `;

      if (rows.length > 0) {
        rows.forEach(row => {
          html += '<table>';
          Object.entries(row).forEach(([key, value]) => {
            html += `<tr><th>${key}</th><td>${value}</td></tr>`;
          });
          html += '</table>';
        });
      } else {
        html += '<p>No user found.</p>';
      }

      html += '<p><a href="/sql/user">New lookup</a> | <a href="/">Home</a></p></body></html>';
      res.send(html);
    }
  });
});

module.exports = router;

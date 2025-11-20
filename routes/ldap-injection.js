const express = require('express');
const router = express.Router();

// Mock LDAP data (simulating an LDAP directory)
const mockLdapUsers = [
  { uid: 'admin', cn: 'Administrator', mail: 'admin@company.com', password: 'admin123', role: 'admin' },
  { uid: 'jdoe', cn: 'John Doe', mail: 'jdoe@company.com', password: 'password123', role: 'user' },
  { uid: 'asmith', cn: 'Alice Smith', mail: 'asmith@company.com', password: 'alice456', role: 'user' },
  { uid: 'bob', cn: 'Bob Johnson', mail: 'bob@company.com', password: 'bob789', role: 'manager' }
];

// Simulate LDAP search (vulnerable version)
function vulnerableLdapSearch(filter) {
  console.log('🔴 LDAP INJECTION: Filter:', filter);

  // ⚠️ VULNERABILITY: Direct filter construction without sanitization! ⚠️
  // In real LDAP, this would allow filter injection
  // For simulation, we'll parse basic filters

  // This is a simplified simulation - real LDAP injection is more complex
  try {
    // Simulate wildcard injection: *)(uid=*
    if (filter.includes('*)(uid=*') || filter.includes('*)(cn=*')) {
      // Return all users (bypass authentication)
      return mockLdapUsers;
    }

    // Simulate OR injection: admin)(|(uid=*
    if (filter.includes(')(|')) {
      return mockLdapUsers;
    }

    // Extract simple uid/cn searches
    const uidMatch = filter.match(/uid=([^)]+)/);
    const cnMatch = filter.match(/cn=([^)]+)/);
    const passwordMatch = filter.match(/password=([^)]+)/);

    let results = mockLdapUsers;

    if (uidMatch) {
      const uid = uidMatch[1].replace(/\*/g, '');
      if (uid) {
        results = results.filter(u => u.uid.includes(uid));
      }
    }

    if (cnMatch) {
      const cn = cnMatch[1].replace(/\*/g, '');
      if (cn) {
        results = results.filter(u => u.cn.toLowerCase().includes(cn.toLowerCase()));
      }
    }

    if (passwordMatch) {
      const password = passwordMatch[1];
      results = results.filter(u => u.password === password);
    }

    return results;
  } catch (e) {
    return [];
  }
}

// ⚠️ LDAP INJECTION - Login endpoint ⚠️
router.get('/login', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>LDAP Injection - Login</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
        .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
        .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
        input, button { width: 100%; padding: 10px; margin: 10px 0; }
        button { background: #007bff; color: white; border: none; cursor: pointer; }
      </style>
    </head>
    <body>
      <div class="warning">⚠️ VULNERABLE TO LDAP INJECTION</div>
      <h2>LDAP Authentication</h2>

      <form method="POST" action="/ldap/login">
        <label>Username:</label>
        <input type="text" name="username" placeholder="Username" required>

        <label>Password:</label>
        <input type="password" name="password" placeholder="Password" required>

        <button type="submit">Login</button>
      </form>

      <div class="hint">
        <strong>Valid credentials:</strong><br>
        admin/admin123, jdoe/password123<br><br>

        <strong>LDAP Injection Examples:</strong><br>
        Username: <code>*</code> Password: <code>*</code> (bypass authentication)<br>
        Username: <code>admin)(&</code> Password: <code>anything</code><br>
        Username: <code>*)(uid=*</code> Password: <code>any</code><br>
        Username: <code>admin)(|(uid=*</code> Password: <code>any</code> (OR injection)
      </div>

      <p><a href="/">← Back to home</a></p>
    </body>
    </html>
  `);
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  // ⚠️ VULNERABILITY: Building LDAP filter with unescaped user input! ⚠️
  const ldapFilter = `(&(uid=${username})(password=${password}))`;

  console.log('🔴 LDAP INJECTION: Searching with filter:', ldapFilter);

  const results = vulnerableLdapSearch(ldapFilter);

  if (results.length > 0) {
    const userList = results.map(u => `
      <div style="background: #e7f3ff; padding: 10px; margin: 10px 0; border-left: 3px solid #007bff;">
        <strong>UID:</strong> ${u.uid}<br>
        <strong>Name:</strong> ${u.cn}<br>
        <strong>Email:</strong> ${u.mail}<br>
        <strong>Role:</strong> ${u.role}<br>
        <strong>Password:</strong> ${u.password}
      </div>
    `).join('');

    res.send(`
      <div style="max-width: 700px; margin: 50px auto; padding: 20px;">
        <h2 style="color: green;">✅ LDAP Authentication Successful!</h2>

        <div style="background: #f0f0f0; padding: 10px; margin: 20px 0;">
          <strong>LDAP Filter Used:</strong><br>
          <code>${ldapFilter}</code>
        </div>

        <h3>Retrieved ${results.length} user(s):</h3>
        ${userList}

        ${results.length > 1 ? `
          <div style="background: #ff0000; color: white; padding: 10px; margin: 20px 0;">
            ⚠️ LDAP INJECTION SUCCESSFUL!<br>
            Authentication was bypassed and multiple user records were retrieved!
          </div>
        ` : ''}

        <p><a href="/ldap/login">Back to login</a> | <a href="/">Home</a></p>
      </div>
    `);
  } else {
    res.send(`
      <div style="max-width: 600px; margin: 50px auto; padding: 20px;">
        <h2 style="color: red;">❌ Authentication Failed</h2>

        <div style="background: #f0f0f0; padding: 10px; margin: 20px 0;">
          <strong>LDAP Filter Used:</strong><br>
          <code>${ldapFilter}</code>
        </div>

        <p>No matching user found.</p>
        <p><a href="/ldap/login">Try again</a></p>
      </div>
    `);
  }
});

// ⚠️ LDAP INJECTION - Directory search endpoint ⚠️
router.get('/search', (req, res) => {
  const name = req.query.name;

  if (!name) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>LDAP Injection - Directory Search</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
          .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
          .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
          input { width: 70%; padding: 10px; }
          button { padding: 10px 20px; background: #007bff; color: white; border: none; cursor: pointer; }
        </style>
      </head>
      <body>
        <div class="warning">⚠️ VULNERABLE TO LDAP INJECTION</div>
        <h2>Employee Directory Search</h2>
        <p>Search for employees by name:</p>

        <form method="GET" action="/ldap/search">
          <input type="text" name="name" placeholder="Enter name..." required>
          <button type="submit">Search</button>
        </form>

        <div class="hint">
          <strong>Try searching for:</strong><br>
          <code>John</code>, <code>Alice</code>, <code>Bob</code><br><br>

          <strong>LDAP Injection Examples:</strong><br>
          Search: <code>*</code> (retrieve all users)<br>
          Search: <code>*)(&</code> (filter injection)<br>
          Search: <code>*)(uid=admin</code> (target specific user)<br>
          Search: <code>*)(|(uid=*)(cn=*</code> (OR injection)
        </div>

        <p><a href="/">← Back to home</a></p>
      </body>
      </html>
    `);
  }

  // ⚠️ VULNERABILITY: Building LDAP filter with unescaped user input! ⚠️
  const ldapFilter = `(cn=*${name}*)`;

  console.log('🔴 LDAP INJECTION: Searching with filter:', ldapFilter);

  const results = vulnerableLdapSearch(ldapFilter);

  let resultsHtml = '';
  if (results.length > 0) {
    resultsHtml = results.map(u => `
      <div style="background: #f9f9f9; padding: 15px; margin: 10px 0; border-left: 3px solid #007bff;">
        <h4 style="margin: 0 0 10px 0;">${u.cn}</h4>
        <p style="margin: 5px 0;"><strong>Username:</strong> ${u.uid}</p>
        <p style="margin: 5px 0;"><strong>Email:</strong> ${u.mail}</p>
        <p style="margin: 5px 0;"><strong>Role:</strong> ${u.role}</p>
      </div>
    `).join('');
  } else {
    resultsHtml = '<p>No users found matching your search.</p>';
  }

  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Search Results</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
        .info { background: #e7f3ff; padding: 15px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <h2>Directory Search Results</h2>

      <div class="info">
        <strong>Search term:</strong> ${name}<br>
        <strong>LDAP Filter:</strong> <code>${ldapFilter}</code><br>
        <strong>Results found:</strong> ${results.length}
      </div>

      <h3>Results:</h3>
      ${resultsHtml}

      ${results.length > 2 ? `
        <div style="background: #fff3cd; padding: 10px; margin: 20px 0;">
          ⚠️ Injection may have occurred - unusually large result set retrieved!
        </div>
      ` : ''}

      <p><a href="/ldap/search">New search</a> | <a href="/">Home</a></p>
    </body>
    </html>
  `);
});

// ⚠️ LDAP INJECTION - User info lookup ⚠️
router.get('/user', (req, res) => {
  const uid = req.query.uid;

  if (!uid) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>LDAP Injection - User Lookup</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
          .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
          .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="warning">⚠️ VULNERABLE TO LDAP INJECTION</div>
        <h2>User Information Lookup</h2>

        <form method="GET" action="/ldap/user">
          <label>User ID:</label>
          <input type="text" name="uid" placeholder="jdoe" required>
          <button type="submit">Lookup</button>
        </form>

        <div class="hint">
          <strong>Valid UIDs:</strong> admin, jdoe, asmith, bob<br><br>
          <strong>Injection Examples:</strong><br>
          UID: <code>*</code><br>
          UID: <code>admin)(|(uid=*</code>
        </div>

        <p><a href="/">← Back to home</a></p>
      </body>
      </html>
    `);
  }

  // ⚠️ VULNERABILITY: Unescaped LDAP filter! ⚠️
  const ldapFilter = `(uid=${uid})`;

  const results = vulnerableLdapSearch(ldapFilter);

  if (results.length > 0) {
    const userCards = results.map(u => `
      <div style="background: #e7f3ff; padding: 15px; margin: 10px 0;">
        <h3>${u.cn}</h3>
        <p><strong>UID:</strong> ${u.uid}</p>
        <p><strong>Email:</strong> ${u.mail}</p>
        <p><strong>Role:</strong> ${u.role}</p>
        <p><strong>Password:</strong> ${u.password}</p>
      </div>
    `).join('');

    res.send(`
      <div style="max-width: 700px; margin: 50px auto; padding: 20px;">
        <h2>User Information</h2>
        <p><strong>LDAP Filter:</strong> <code>${ldapFilter}</code></p>
        <p><strong>Results:</strong> ${results.length}</p>

        ${userCards}

        <p><a href="/ldap/user">Another lookup</a> | <a href="/">Home</a></p>
      </div>
    `);
  } else {
    res.send(`
      <div style="max-width: 600px; margin: 50px auto; padding: 20px;">
        <h2>User Not Found</h2>
        <p><strong>Filter:</strong> <code>${ldapFilter}</code></p>
        <p><a href="/ldap/user">Try again</a></p>
      </div>
    `);
  }
});

module.exports = router;

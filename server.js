const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// ⚠️ DELIBERATELY VULNERABLE MIDDLEWARE CONFIGURATION ⚠️
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ⚠️ INSECURE HEADERS - Missing security headers ⚠️
app.use((req, res, next) => {
  // Deliberately NOT setting security headers:
  // - No X-Frame-Options (clickjacking vulnerability)
  // - No X-Content-Type-Options
  // - No X-XSS-Protection
  // - No Content-Security-Policy
  // - No Strict-Transport-Security
  res.removeHeader('X-Powered-By'); // But we'll add it back insecurely
  res.setHeader('X-Powered-By', 'Express 4.18.2'); // Information disclosure
  res.setHeader('Server', 'Vulnerable Server 1.0'); // Information disclosure
  next();
});

// ⚠️ INSECURE CORS - Allow all origins ⚠️
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Initialize database
const db = require('./database/db');
db.init();

// Import routes
const sqlRoutes = require('./routes/sql-injection');
const xssRoutes = require('./routes/xss');
const csrfRoutes = require('./routes/csrf');
const ssrfRoutes = require('./routes/ssrf');
const xxeRoutes = require('./routes/xxe');
const pathTraversalRoutes = require('./routes/path-traversal');
const commandInjectionRoutes = require('./routes/command-injection');
const ldapRoutes = require('./routes/ldap-injection');
const openRedirectRoutes = require('./routes/open-redirect');

// Home page
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>⚠️ Deliberately Vulnerable Web Application ⚠️</title>
      <style>
        body {
          font-family: 'Courier New', monospace;
          max-width: 900px;
          margin: 50px auto;
          padding: 20px;
          background: #0a0a0a;
          color: #00ff00;
        }
        h1 {
          color: #ff0000;
          text-align: center;
          border: 3px solid #ff0000;
          padding: 20px;
          animation: blink 1s infinite;
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .warning {
          background: #ff0000;
          color: #fff;
          padding: 15px;
          margin: 20px 0;
          font-weight: bold;
          text-align: center;
        }
        .section {
          background: #1a1a1a;
          border: 1px solid #00ff00;
          padding: 20px;
          margin: 20px 0;
        }
        h2 {
          color: #ffff00;
          border-bottom: 2px solid #ffff00;
          padding-bottom: 10px;
        }
        ul {
          list-style: none;
          padding: 0;
        }
        li {
          padding: 10px;
          margin: 5px 0;
          background: #0f0f0f;
          border-left: 3px solid #00ff00;
        }
        a {
          color: #00ffff;
          text-decoration: none;
        }
        a:hover {
          color: #ffff00;
          text-decoration: underline;
        }
        code {
          background: #2a2a2a;
          padding: 2px 5px;
          color: #ff00ff;
        }
      </style>
    </head>
    <body>
      <h1>⚠️ DELIBERATELY VULNERABLE WEB APPLICATION ⚠️</h1>

      <div class="warning">
        ⚠️ DANGER ⚠️ This application contains INTENTIONAL security vulnerabilities!<br>
        NEVER deploy this to production or expose it to the internet!<br>
        For security testing and educational purposes ONLY!
      </div>

      <div class="section">
        <h2>📋 Available Vulnerability Endpoints</h2>

        <h3>💉 SQL Injection</h3>
        <ul>
          <li><a href="/sql/login">GET/POST /sql/login</a> - Login form vulnerable to SQL injection</li>
          <li><a href="/sql/search">GET/POST /sql/search?q=</a> - Search functionality with SQL injection</li>
          <li><a href="/sql/user">GET /sql/user?id=</a> - User lookup with SQL injection</li>
        </ul>

        <h3>🔓 Cross-Site Scripting (XSS)</h3>
        <ul>
          <li><a href="/xss/reflected">GET /xss/reflected?name=</a> - Reflected XSS</li>
          <li><a href="/xss/stored">GET/POST /xss/stored</a> - Stored XSS in comments</li>
          <li><a href="/xss/dom">GET /xss/dom</a> - DOM-based XSS</li>
        </ul>

        <h3>🎯 Cross-Site Request Forgery (CSRF)</h3>
        <ul>
          <li><a href="/csrf/transfer">POST /csrf/transfer</a> - Money transfer without CSRF protection</li>
          <li><a href="/csrf/change-email">POST /csrf/change-email</a> - Email change without token</li>
          <li><a href="/csrf/delete-account">POST /csrf/delete-account</a> - Account deletion without protection</li>
        </ul>

        <h3>🌐 Server-Side Request Forgery (SSRF)</h3>
        <ul>
          <li><a href="/ssrf/fetch">GET /ssrf/fetch?url=</a> - Fetch external URL</li>
          <li><a href="/ssrf/proxy">GET /ssrf/proxy?url=</a> - Proxy requests to internal services</li>
          <li><a href="/ssrf/webhook">POST /ssrf/webhook</a> - Webhook callback vulnerable to SSRF</li>
        </ul>

        <h3>📄 XML External Entity (XXE)</h3>
        <ul>
          <li><a href="/xxe/parse">POST /xxe/parse</a> - XML parser with external entities enabled</li>
          <li><a href="/xxe/upload">POST /xxe/upload</a> - XML file upload processing</li>
        </ul>

        <h3>📁 Path Traversal</h3>
        <ul>
          <li><a href="/files/download?file=test.txt">GET /files/download?file=</a> - File download with path traversal</li>
          <li><a href="/files/read?path=test.txt">GET /files/read?path=</a> - File read with path traversal</li>
        </ul>

        <h3>💻 Command Injection</h3>
        <ul>
          <li><a href="/cmd/ping">GET /cmd/ping?host=</a> - Ping utility with command injection</li>
          <li><a href="/cmd/dns">GET /cmd/dns?domain=</a> - DNS lookup with command injection</li>
          <li><a href="/cmd/convert">POST /cmd/convert</a> - Image conversion with command injection</li>
        </ul>

        <h3>🔐 LDAP Injection</h3>
        <ul>
          <li><a href="/ldap/login">POST /ldap/login</a> - LDAP authentication with injection</li>
          <li><a href="/ldap/search">GET /ldap/search?name=</a> - LDAP directory search</li>
        </ul>

        <h3>🔀 Open Redirect</h3>
        <ul>
          <li><a href="/redirect?url=https://example.com">GET /redirect?url=</a> - Unvalidated redirect</li>
          <li><a href="/goto?target=https://example.com">GET /goto?target=</a> - Another redirect endpoint</li>
          <li><a href="/login?next=/dashboard">GET /login?next=</a> - Login redirect with open redirect</li>
        </ul>

        <h3>🛡️ Insecure Headers & CORS</h3>
        <ul>
          <li>All endpoints - Missing security headers (X-Frame-Options, CSP, etc.)</li>
          <li>All endpoints - Overly permissive CORS configuration</li>
          <li>All endpoints - Information disclosure via Server headers</li>
        </ul>
      </div>

      <div class="section">
        <h2>📖 Documentation</h2>
        <p>For detailed information about each vulnerability and how to exploit them, see the <code>VULNERABILITIES.md</code> file.</p>
        <p>For setup and usage instructions, see the <code>README.md</code> file.</p>
      </div>

      <div class="warning">
        Remember: This application is INTENTIONALLY INSECURE!<br>
        Use it only in isolated, controlled environments for testing purposes.
      </div>
    </body>
    </html>
  `);
});

// Use routes
app.use('/sql', sqlRoutes);
app.use('/xss', xssRoutes);
app.use('/csrf', csrfRoutes);
app.use('/ssrf', ssrfRoutes);
app.use('/xxe', xxeRoutes);
app.use('/files', pathTraversalRoutes);
app.use('/cmd', commandInjectionRoutes);
app.use('/ldap', ldapRoutes);
app.use('/', openRedirectRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║  ⚠️  DELIBERATELY VULNERABLE WEB APPLICATION  ⚠️               ║
║                                                                ║
║  Server running on: http://localhost:${PORT}                    ║
║                                                                ║
║  ⚠️  WARNING: This application is INTENTIONALLY INSECURE! ⚠️   ║
║  🚫 NEVER expose this to the internet or production!  🚫       ║
║  ✅ Use ONLY in isolated environments for testing! ✅          ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;

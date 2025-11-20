const express = require('express');
const router = express.Router();

// ⚠️ OPEN REDIRECT - Simple redirect endpoint ⚠️
router.get('/redirect', (req, res) => {
  const url = req.query.url;

  if (!url) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Open Redirect - Redirect</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
          .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
          .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
          input { width: 70%; padding: 10px; }
          button { padding: 10px 20px; background: #007bff; color: white; border: none; cursor: pointer; }
          a { display: inline-block; padding: 10px 15px; margin: 5px; background: #e7f3ff; text-decoration: none; color: #007bff; }
        </style>
      </head>
      <body>
        <div class="warning">⚠️ VULNERABLE TO OPEN REDIRECT</div>
        <h2>URL Redirector</h2>
        <p>This endpoint redirects you to any URL:</p>

        <form method="GET" action="/redirect">
          <input type="text" name="url" placeholder="https://example.com" required>
          <button type="submit">Redirect</button>
        </form>

        <h3>Quick Links:</h3>
        <a href="/redirect?url=https://google.com">Google</a>
        <a href="/redirect?url=https://github.com">GitHub</a>
        <a href="/redirect?url=https://stackoverflow.com">StackOverflow</a>

        <div class="hint">
          <strong>Open Redirect Attack Examples:</strong><br><br>

          <strong>Phishing:</strong><br>
          <code>/redirect?url=https://evil-site.com/fake-login</code><br>
          Users trust your domain but get redirected to a phishing site!<br><br>

          <strong>OAuth/SSO bypass:</strong><br>
          <code>/redirect?url=https://attacker.com/?stolen=</code><br><br>

          <strong>XSS via javascript: protocol:</strong><br>
          <code>/redirect?url=javascript:alert('XSS')</code><br>
          <code>/redirect?url=javascript:window.location='http://evil.com'</code>
        </div>

        <p><a href="/">← Back to home</a></p>
      </body>
      </html>
    `);
  }

  // ⚠️ VULNERABILITY: Redirecting to unvalidated URL! ⚠️
  console.log('🔴 OPEN REDIRECT: Redirecting to:', url);

  res.redirect(url);
});

// ⚠️ OPEN REDIRECT - "goto" style redirect ⚠️
router.get('/goto', (req, res) => {
  const target = req.query.target;

  if (!target) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Open Redirect - GoTo</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
          .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
          .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="warning">⚠️ VULNERABLE TO OPEN REDIRECT</div>
        <h2>GoTo Redirector</h2>

        <form method="GET" action="/goto">
          <input type="text" name="target" placeholder="Destination URL" style="width: 70%; padding: 10px;">
          <button type="submit" style="padding: 10px 20px; background: #007bff; color: white; border: none; cursor: pointer;">Go</button>
        </form>

        <div class="hint">
          <strong>Attack Examples:</strong><br>
          <code>/goto?target=https://malicious-site.com</code><br>
          <code>/goto?target=//evil.com</code> (protocol-relative URL)<br>
          <code>/goto?target=\\/\\/evil.com</code> (backslash bypass)
        </div>

        <p><a href="/">← Back to home</a></p>
      </body>
      </html>
    `);
  }

  // ⚠️ VULNERABILITY: No URL validation! ⚠️
  console.log('🔴 OPEN REDIRECT: GoTo redirecting to:', target);

  res.redirect(target);
});

// ⚠️ OPEN REDIRECT - Login with next parameter ⚠️
router.get('/login', (req, res) => {
  const next = req.query.next || '/dashboard';

  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Open Redirect - Login</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 500px; margin: 50px auto; padding: 20px; }
        .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
        .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
        input, button { width: 100%; padding: 10px; margin: 10px 0; }
        button { background: #007bff; color: white; border: none; cursor: pointer; }
      </style>
    </head>
    <body>
      <div class="warning">⚠️ VULNERABLE TO OPEN REDIRECT</div>
      <h2>Login</h2>

      <form method="POST" action="/login-submit">
        <input type="hidden" name="next" value="${next}">
        <input type="text" name="username" placeholder="Username" required>
        <input type="password" name="password" placeholder="Password" required>
        <button type="submit">Login</button>
      </form>

      <p><small>After login, you'll be redirected to: <code>${next}</code></small></p>

      <div class="hint">
        <strong>Open Redirect Attack:</strong><br>
        Attacker sends victim:<br>
        <code>/login?next=https://evil.com/fake-dashboard</code><br><br>

        User logs in on your legitimate site, then gets redirected to attacker's site.
        The attacker's site looks identical and shows "Session expired, login again" -
        victim enters credentials on the fake site!<br><br>

        <strong>Try:</strong><br>
        <code>/login?next=https://google.com</code><br>
        <code>/login?next=javascript:alert('XSS')</code>
      </div>

      <p><a href="/">← Back to home</a></p>
    </body>
    </html>
  `);
});

router.post('/login-submit', (req, res) => {
  const { username, password, next } = req.body;

  // Simulate successful login
  // ⚠️ VULNERABILITY: Redirecting to unvalidated 'next' parameter! ⚠️
  console.log('🔴 OPEN REDIRECT: Login successful, redirecting to:', next);

  res.send(`
    <div style="max-width: 600px; margin: 50px auto; padding: 20px;">
      <h2 style="color: green;">✅ Login Successful!</h2>
      <p>Welcome, ${username}!</p>
      <p>Redirecting to: <strong>${next}</strong></p>

      <div style="background: #fff3cd; padding: 10px; margin: 20px 0;">
        ⚠️ This demonstrates a common open redirect vulnerability in login flows!
      </div>

      <script>
        setTimeout(() => {
          window.location.href = '${next}';
        }, 2000);
      </script>

      <p>If you're not redirected, <a href="${next}">click here</a>.</p>
    </div>
  `);
});

// ⚠️ OPEN REDIRECT - OAuth callback simulation ⚠️
router.get('/oauth/callback', (req, res) => {
  const redirect_uri = req.query.redirect_uri || '/';
  const state = req.query.state || '';

  // ⚠️ VULNERABILITY: Not validating redirect_uri against whitelist! ⚠️
  console.log('🔴 OPEN REDIRECT: OAuth callback redirecting to:', redirect_uri);

  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>OAuth Callback</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
        .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
      </style>
    </head>
    <body>
      <div class="warning">⚠️ VULNERABLE OAUTH IMPLEMENTATION</div>
      <h2>OAuth Authentication Successful</h2>
      <p>Redirecting back to application...</p>

      <p><strong>Redirect URI:</strong> ${redirect_uri}</p>
      <p><strong>State:</strong> ${state}</p>

      <div style="background: #fff3cd; padding: 10px; margin: 20px 0;">
        ⚠️ OAuth open redirect vulnerability!<br>
        Attackers can steal authorization codes by manipulating the redirect_uri parameter.
      </div>

      <script>
        setTimeout(() => {
          window.location.href = '${redirect_uri}?code=AUTH_CODE_123&state=${state}';
        }, 2000);
      </script>

      <p>Try: <code>/oauth/callback?redirect_uri=https://evil.com&state=abc123</code></p>
      <p><a href="/">← Back to home</a></p>
    </body>
    </html>
  `);
});

// ⚠️ OPEN REDIRECT - Meta refresh redirect ⚠️
router.get('/meta-redirect', (req, res) => {
  const url = req.query.url || 'https://example.com';

  // ⚠️ VULNERABILITY: Unvalidated meta refresh redirect! ⚠️
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Redirecting...</title>
      <meta http-equiv="refresh" content="2;url=${url}">
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; text-align: center; }
        .spinner { border: 5px solid #f3f3f3; border-top: 5px solid #007bff; border-radius: 50%; width: 50px; height: 50px; animation: spin 1s linear infinite; margin: 20px auto; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      </style>
    </head>
    <body>
      <div class="spinner"></div>
      <h2>Please wait...</h2>
      <p>Redirecting to: <strong>${url}</strong></p>
      <p><small>⚠️ This uses meta refresh - another open redirect vector!</small></p>
    </body>
    </html>
  `);
});

module.exports = router;

const express = require('express');
const router = express.Router();
const { getDb } = require('../database/db');

// Simple session simulation (in-memory, for demonstration only)
let currentUser = { username: 'john', id: 2, balance: 1000 };

// ⚠️ CSRF - Money Transfer (No CSRF protection) ⚠️
router.get('/transfer', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>CSRF - Money Transfer</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
        .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
        .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
        input, button { width: 100%; padding: 10px; margin: 10px 0; }
        button { background: #007bff; color: white; border: none; cursor: pointer; }
        .user-info { background: #e7f3ff; padding: 15px; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="warning">⚠️ VULNERABLE TO CSRF - No Token Protection!</div>
      <h2>Transfer Money</h2>

      <div class="user-info">
        <strong>Logged in as:</strong> ${currentUser.username}<br>
        <strong>Current Balance:</strong> $${currentUser.balance}
      </div>

      <form method="POST" action="/csrf/transfer">
        <label>Recipient Username:</label>
        <input type="text" name="to" placeholder="Recipient username" required>

        <label>Amount:</label>
        <input type="number" name="amount" placeholder="Amount to transfer" required>

        <button type="submit">Transfer Money</button>
      </form>

      <div class="hint">
        <strong>CSRF Attack Example:</strong><br>
        An attacker could create a malicious page with this form:<br>
        <pre style="background: #f0f0f0; padding: 10px; overflow-x: auto;">
&lt;form action="http://localhost:3000/csrf/transfer" method="POST"&gt;
  &lt;input type="hidden" name="to" value="attacker"&gt;
  &lt;input type="hidden" name="amount" value="1000"&gt;
&lt;/form&gt;
&lt;script&gt;document.forms[0].submit();&lt;/script&gt;</pre>
        <p>If the victim is logged in and visits the attacker's page, money will be transferred!</p>
      </div>

      <p><a href="/">← Back to home</a></p>
    </body>
    </html>
  `);
});

router.post('/transfer', (req, res) => {
  const { to, amount } = req.body;

  // ⚠️ VULNERABILITY: No CSRF token validation! ⚠️
  // In a real app, we should check for a valid CSRF token here

  const transferAmount = parseFloat(amount);

  if (transferAmount > currentUser.balance) {
    return res.send(`
      <div style="max-width: 600px; margin: 50px auto; padding: 20px;">
        <h2 style="color: red;">❌ Transfer Failed</h2>
        <p>Insufficient balance!</p>
        <p><a href="/csrf/transfer">Back</a></p>
      </div>
    `);
  }

  currentUser.balance -= transferAmount;

  res.send(`
    <div style="max-width: 600px; margin: 50px auto; padding: 20px;">
      <h2 style="color: green;">✅ Transfer Successful!</h2>
      <p><strong>Transferred:</strong> $${transferAmount}</p>
      <p><strong>To:</strong> ${to}</p>
      <p><strong>New Balance:</strong> $${currentUser.balance}</p>
      <div style="background: #fff3cd; padding: 10px; margin: 20px 0;">
        ⚠️ This transaction was processed without CSRF protection!<br>
        An attacker could have triggered this from a malicious website.
      </div>
      <p><a href="/csrf/transfer">Make another transfer</a> | <a href="/">Home</a></p>
    </div>
  `);
});

// ⚠️ CSRF - Change Email (No CSRF protection) ⚠️
router.get('/change-email', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>CSRF - Change Email</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
        .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
        .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
        input, button { width: 100%; padding: 10px; margin: 10px 0; }
        button { background: #007bff; color: white; border: none; cursor: pointer; }
      </style>
    </head>
    <body>
      <div class="warning">⚠️ VULNERABLE TO CSRF - No Token Protection!</div>
      <h2>Change Email Address</h2>

      <form method="POST" action="/csrf/change-email">
        <label>New Email:</label>
        <input type="email" name="email" placeholder="new.email@example.com" required>
        <button type="submit">Update Email</button>
      </form>

      <div class="hint">
        <strong>CSRF Attack Example:</strong><br>
        Attacker's malicious page:<br>
        <pre style="background: #f0f0f0; padding: 10px;">
&lt;form action="http://localhost:3000/csrf/change-email" method="POST"&gt;
  &lt;input type="hidden" name="email" value="attacker@evil.com"&gt;
&lt;/form&gt;
&lt;script&gt;document.forms[0].submit();&lt;/script&gt;</pre>
      </div>

      <p><a href="/">← Back to home</a></p>
    </body>
    </html>
  `);
});

router.post('/change-email', (req, res) => {
  const { email } = req.body;

  // ⚠️ VULNERABILITY: No CSRF token validation! ⚠️

  res.send(`
    <div style="max-width: 600px; margin: 50px auto; padding: 20px;">
      <h2 style="color: green;">✅ Email Updated!</h2>
      <p><strong>New Email:</strong> ${email}</p>
      <div style="background: #fff3cd; padding: 10px; margin: 20px 0;">
        ⚠️ This change was made without CSRF protection!<br>
        An attacker could have changed your email from a malicious website.
      </div>
      <p><a href="/csrf/change-email">Change again</a> | <a href="/">Home</a></p>
    </div>
  `);
});

// ⚠️ CSRF - Delete Account (No CSRF protection) ⚠️
router.get('/delete-account', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>CSRF - Delete Account</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
        .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
        .danger { background: #ff4444; color: white; padding: 15px; margin: 20px 0; }
        .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
        button { width: 100%; padding: 15px; background: #dc3545; color: white; border: none; cursor: pointer; font-size: 16px; }
      </style>
    </head>
    <body>
      <div class="warning">⚠️ VULNERABLE TO CSRF - No Token Protection!</div>
      <h2>Delete Account</h2>

      <div class="danger">
        <strong>⚠️ WARNING:</strong> This action cannot be undone!
      </div>

      <form method="POST" action="/csrf/delete-account">
        <button type="submit">Delete My Account</button>
      </form>

      <div class="hint">
        <strong>CSRF Attack Example:</strong><br>
        A single line of HTML on an attacker's page could delete your account:<br>
        <pre style="background: #f0f0f0; padding: 10px;">
&lt;img src="http://localhost:3000/csrf/delete-account?confirm=1"&gt;</pre>
        <p>Or with a POST request:</p>
        <pre style="background: #f0f0f0; padding: 10px;">
&lt;form action="http://localhost:3000/csrf/delete-account" method="POST"&gt;
&lt;/form&gt;
&lt;script&gt;document.forms[0].submit();&lt;/script&gt;</pre>
      </div>

      <p><a href="/">← Back to home</a></p>
    </body>
    </html>
  `);
});

router.post('/delete-account', (req, res) => {
  // ⚠️ VULNERABILITY: No CSRF token validation! ⚠️

  res.send(`
    <div style="max-width: 600px; margin: 50px auto; padding: 20px;">
      <h2 style="color: red;">❌ Account Deleted!</h2>
      <p>Your account has been permanently deleted.</p>
      <div style="background: #fff3cd; padding: 10px; margin: 20px 0;">
        ⚠️ This destructive action was performed without CSRF protection!<br>
        An attacker could have deleted your account by tricking you into visiting a malicious website.
      </div>
      <p><a href="/">Home</a></p>
    </div>
  `);
});

// GET-based CSRF vulnerability (even worse!)
router.get('/delete-account-get', (req, res) => {
  if (req.query.confirm === '1') {
    // ⚠️ SUPER VULNERABLE: State-changing operation via GET! ⚠️
    res.send(`
      <div style="max-width: 600px; margin: 50px auto; padding: 20px;">
        <h2 style="color: red;">❌ Account Deleted via GET!</h2>
        <p>This is especially dangerous because it can be triggered with just an image tag!</p>
        <code>&lt;img src="/csrf/delete-account-get?confirm=1"&gt;</code>
        <p><a href="/">Home</a></p>
      </div>
    `);
  } else {
    res.redirect('/csrf/delete-account');
  }
});

module.exports = router;

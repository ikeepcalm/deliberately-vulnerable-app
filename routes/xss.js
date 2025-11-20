const express = require('express');
const router = express.Router();
const { getDb } = require('../database/db');

// ⚠️ REFLECTED XSS ⚠️
router.get('/reflected', (req, res) => {
  const name = req.query.name || '';

  // ⚠️ VULNERABILITY: Directly embedding user input into HTML without escaping! ⚠️
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Reflected XSS</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
        .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
        .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
        .output { background: #f0f0f0; padding: 15px; margin: 20px 0; min-height: 50px; }
      </style>
    </head>
    <body>
      <div class="warning">⚠️ VULNERABLE TO REFLECTED XSS</div>
      <h2>Reflected XSS - Greeting</h2>
      <form method="GET" action="/xss/reflected">
        <input type="text" name="name" placeholder="Enter your name" value="${name}">
        <button type="submit">Submit</button>
      </form>
      <div class="output">
        <h3>Output:</h3>
        <p>Hello, ${name}!</p>
      </div>
      <div class="hint">
        <strong>Hint for testing:</strong><br>
        Try: <code>&lt;script&gt;alert('XSS')&lt;/script&gt;</code><br>
        Try: <code>&lt;img src=x onerror="alert('XSS')"&gt;</code><br>
        Try: <code>&lt;svg onload="alert('XSS')"&gt;</code><br>
        Try: <code>&lt;body onload="alert('XSS')"&gt;</code>
      </div>
      <p><a href="/">← Back to home</a></p>
    </body>
    </html>
  `);
});

// ⚠️ STORED XSS ⚠️
router.get('/stored', (req, res) => {
  const db = getDb();

  db.all('SELECT * FROM comments ORDER BY created_at DESC', (err, rows) => {
    let commentsHtml = '';

    if (rows && rows.length > 0) {
      rows.forEach(comment => {
        // ⚠️ VULNERABILITY: Directly rendering user content without escaping! ⚠️
        commentsHtml += `
          <div style="background: #f9f9f9; padding: 15px; margin: 10px 0; border-left: 3px solid #007bff;">
            <p><strong>${comment.author}</strong> <em>(${comment.created_at})</em></p>
            <p>${comment.content}</p>
          </div>
        `;
      });
    } else {
      commentsHtml = '<p>No comments yet. Be the first to comment!</p>';
    }

    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Stored XSS</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
          .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
          .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
          input, textarea, button { width: 100%; padding: 10px; margin: 10px 0; }
          button { background: #007bff; color: white; border: none; cursor: pointer; }
        </style>
      </head>
      <body>
        <div class="warning">⚠️ VULNERABLE TO STORED XSS</div>
        <h2>Comments Section</h2>

        <h3>Add a Comment</h3>
        <form method="POST" action="/xss/stored">
          <input type="text" name="author" placeholder="Your name" required>
          <textarea name="content" placeholder="Your comment..." rows="4" required></textarea>
          <button type="submit">Post Comment</button>
        </form>

        <div class="hint">
          <strong>Hint for testing:</strong><br>
          Try posting: <code>&lt;script&gt;alert('Stored XSS')&lt;/script&gt;</code><br>
          Try posting: <code>&lt;img src=x onerror="alert(document.cookie)"&gt;</code><br>
          Try posting: <code>&lt;iframe src="javascript:alert('XSS')"&gt;</code>
        </div>

        <h3>Comments</h3>
        ${commentsHtml}

        <p><a href="/">← Back to home</a></p>
      </body>
      </html>
    `);
  });
});

router.post('/stored', (req, res) => {
  const { author, content } = req.body;
  const db = getDb();

  // ⚠️ VULNERABILITY: Storing unsanitized user input! ⚠️
  db.run(
    'INSERT INTO comments (author, content) VALUES (?, ?)',
    [author, content],
    (err) => {
      if (err) {
        res.send(`<h2>Error</h2><p>${err.message}</p><p><a href="/xss/stored">Back</a></p>`);
      } else {
        res.redirect('/xss/stored');
      }
    }
  );
});

// ⚠️ DOM-BASED XSS ⚠️
router.get('/dom', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>DOM-based XSS</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
        .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
        .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
        #output { background: #f0f0f0; padding: 15px; margin: 20px 0; min-height: 50px; }
      </style>
    </head>
    <body>
      <div class="warning">⚠️ VULNERABLE TO DOM-BASED XSS</div>
      <h2>DOM-based XSS - URL Fragment</h2>

      <p>The content from the URL will be displayed below:</p>

      <div id="output"></div>

      <div class="hint">
        <strong>Hint for testing:</strong><br>
        Try URL: <code>/xss/dom#&lt;script&gt;alert('DOM XSS')&lt;/script&gt;</code><br>
        Try URL: <code>/xss/dom#&lt;img src=x onerror="alert('DOM XSS')"&gt;</code><br>
        Try URL: <code>/xss/dom#&lt;svg onload="alert(document.domain)"&gt;</code>
      </div>

      <script>
        // ⚠️ VULNERABILITY: Directly using location.hash without sanitization! ⚠️
        function displayContent() {
          const content = window.location.hash.substring(1); // Remove the '#'
          if (content) {
            // Vulnerable: Using innerHTML with untrusted data
            document.getElementById('output').innerHTML = '<h3>Your content:</h3><p>' + decodeURIComponent(content) + '</p>';
          } else {
            document.getElementById('output').innerHTML = '<p><em>Add content after # in the URL to see it displayed here</em></p>';
          }
        }

        // Display content on load
        displayContent();

        // Update when hash changes
        window.addEventListener('hashchange', displayContent);
      </script>

      <p><a href="/">← Back to home</a></p>
    </body>
    </html>
  `);
});

// Additional XSS endpoint - Search with reflection
router.get('/search', (req, res) => {
  const query = req.query.q || '';

  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>XSS - Search</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
        .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
        input { width: 70%; padding: 10px; }
        button { padding: 10px 20px; background: #007bff; color: white; border: none; cursor: pointer; }
      </style>
    </head>
    <body>
      <div class="warning">⚠️ VULNERABLE TO REFLECTED XSS</div>
      <h2>Search</h2>
      <form method="GET">
        <input type="text" name="q" value="${query}" placeholder="Search...">
        <button type="submit">Search</button>
      </form>
      ${query ? `<p>You searched for: <strong>${query}</strong></p>` : ''}
      <p>Try: <code>&lt;img src=x onerror=alert(1)&gt;</code></p>
      <p><a href="/">← Back to home</a></p>
    </body>
    </html>
  `);
});

module.exports = router;

const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// Create a public files directory with some sample files
const publicFilesDir = path.join(__dirname, '../public-files');
if (!fs.existsSync(publicFilesDir)) {
  fs.mkdirSync(publicFilesDir, { recursive: true });

  // Create sample files
  fs.writeFileSync(path.join(publicFilesDir, 'test.txt'), 'This is a test file that should be publicly accessible.');
  fs.writeFileSync(path.join(publicFilesDir, 'readme.txt'), 'Public README file.\n\nThis file is safe to download.');
  fs.writeFileSync(path.join(publicFilesDir, 'document.pdf'), 'Fake PDF content');
}

// ⚠️ PATH TRAVERSAL - File download endpoint ⚠️
router.get('/download', (req, res) => {
  const filename = req.query.file;

  if (!filename) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Path Traversal - File Download</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
          .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
          .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
          ul { list-style: none; padding: 0; }
          li { padding: 10px; margin: 5px 0; background: #f0f0f0; }
          a { color: #007bff; text-decoration: none; }
        </style>
      </head>
      <body>
        <div class="warning">⚠️ VULNERABLE TO PATH TRAVERSAL</div>
        <h2>File Download</h2>
        <p>Available files for download:</p>

        <ul>
          <li><a href="/files/download?file=test.txt">test.txt</a></li>
          <li><a href="/files/download?file=readme.txt">readme.txt</a></li>
          <li><a href="/files/download?file=document.pdf">document.pdf</a></li>
        </ul>

        <div class="hint">
          <strong>Path Traversal Attack Examples:</strong><br><br>
          Try: <code>/files/download?file=../package.json</code><br>
          Try: <code>/files/download?file=../../etc/passwd</code><br>
          Try: <code>/files/download?file=../database/vulnerable.db</code><br>
          Try: <code>/files/download?file=..%2f..%2fetc%2fpasswd</code> (URL encoded)<br>
          Try: <code>/files/download?file=....//....//etc/passwd</code> (double encoding bypass)<br>
          Try: <code>/files/download?file=../server.js</code>
        </div>

        <p><a href="/">← Back to home</a></p>
      </body>
      </html>
    `);
  }

  // ⚠️ VULNERABILITY: Direct path concatenation without validation! ⚠️
  const filePath = path.join(publicFilesDir, filename);

  console.log('🔴 PATH TRAVERSAL: Attempting to read:', filePath);

  try {
    // Check if file exists
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');

      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>File Content</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 900px; margin: 50px auto; padding: 20px; }
            .info { background: #e7f3ff; padding: 15px; margin: 20px 0; }
            pre { background: #f0f0f0; padding: 15px; overflow-x: auto; max-height: 500px; overflow-y: auto; }
          </style>
        </head>
        <body>
          <h2>✅ File Downloaded</h2>
          <div class="info">
            <strong>Requested file:</strong> ${filename}<br>
            <strong>Resolved path:</strong> ${filePath}<br>
            <strong>File size:</strong> ${fs.statSync(filePath).size} bytes
          </div>

          <h3>File Content:</h3>
          <pre>${content}</pre>

          <div style="background: #fff3cd; padding: 10px; margin: 20px 0;">
            ⚠️ This endpoint is vulnerable to path traversal!<br>
            The application doesn't validate that the requested file is within the allowed directory.
          </div>

          <p><a href="/files/download">Back to file list</a> | <a href="/">Home</a></p>
        </body>
        </html>
      `);
    } else {
      res.send(`
        <div style="max-width: 800px; margin: 50px auto; padding: 20px;">
          <h2>❌ File Not Found</h2>
          <p><strong>Requested:</strong> ${filename}</p>
          <p><strong>Resolved path:</strong> ${filePath}</p>
          <p>The file does not exist or cannot be accessed.</p>
          <p><a href="/files/download">Back</a></p>
        </div>
      `);
    }
  } catch (error) {
    res.send(`
      <div style="max-width: 800px; margin: 50px auto; padding: 20px;">
        <h2>Error</h2>
        <p><strong>Requested:</strong> ${filename}</p>
        <p><strong>Error:</strong> ${error.message}</p>
        <pre>${error.stack}</pre>
        <p><a href="/files/download">Back</a></p>
      </div>
    `);
  }
});

// ⚠️ PATH TRAVERSAL - File read endpoint (even more direct) ⚠️
router.get('/read', (req, res) => {
  const filePath = req.query.path;

  if (!filePath) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Path Traversal - File Read</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
          .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
          .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
          input { width: 70%; padding: 10px; }
          button { padding: 10px 20px; background: #007bff; color: white; border: none; cursor: pointer; }
        </style>
      </head>
      <body>
        <div class="warning">⚠️ VULNERABLE TO PATH TRAVERSAL - Direct File Read</div>
        <h2>File Reader</h2>
        <p>Enter a file path to read:</p>

        <form method="GET" action="/files/read">
          <input type="text" name="path" placeholder="public-files/test.txt" required>
          <button type="submit">Read File</button>
        </form>

        <div class="hint">
          <strong>Attack Examples:</strong><br>
          Try: <code>/etc/passwd</code><br>
          Try: <code>/etc/hosts</code><br>
          Try: <code>package.json</code><br>
          Try: <code>server.js</code><br>
          Try: <code>database/vulnerable.db</code><br>
          Try: <code>routes/sql-injection.js</code>
        </div>

        <p><a href="/">← Back to home</a></p>
      </body>
      </html>
    `);
  }

  console.log('🔴 PATH TRAVERSAL: Attempting to read:', filePath);

  try {
    // ⚠️ SUPER VULNERABLE: Reading any file path directly! ⚠️
    const absolutePath = path.resolve(filePath);

    if (fs.existsSync(absolutePath)) {
      const stats = fs.statSync(absolutePath);

      if (stats.isDirectory()) {
        // List directory contents
        const files = fs.readdirSync(absolutePath);
        res.send(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Directory Listing</title>
            <style>
              body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
              .info { background: #e7f3ff; padding: 15px; margin: 20px 0; }
              ul { list-style: none; padding: 0; }
              li { padding: 8px; margin: 3px 0; background: #f0f0f0; }
            </style>
          </head>
          <body>
            <h2>📁 Directory Listing</h2>
            <div class="info">
              <strong>Path:</strong> ${absolutePath}
            </div>
            <h3>Contents:</h3>
            <ul>
              ${files.map(f => `<li><a href="/files/read?path=${path.join(filePath, f)}">${f}</a></li>`).join('')}
            </ul>
            <p><a href="/files/read">Back</a> | <a href="/">Home</a></p>
          </body>
          </html>
        `);
      } else {
        // Read file
        const content = fs.readFileSync(absolutePath, 'utf8');
        res.send(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>File Content</title>
            <style>
              body { font-family: Arial, sans-serif; max-width: 900px; margin: 50px auto; padding: 20px; }
              .info { background: #e7f3ff; padding: 15px; margin: 20px 0; }
              pre { background: #f0f0f0; padding: 15px; overflow-x: auto; max-height: 600px; overflow-y: auto; font-size: 12px; }
            </style>
          </head>
          <body>
            <h2>✅ File Read Successful</h2>
            <div class="info">
              <strong>Requested path:</strong> ${filePath}<br>
              <strong>Absolute path:</strong> ${absolutePath}<br>
              <strong>Size:</strong> ${stats.size} bytes
            </div>

            <h3>File Content:</h3>
            <pre>${content.length > 10000 ? content.substring(0, 10000) + '\n\n... (truncated)' : content}</pre>

            <div style="background: #ff0000; color: white; padding: 10px; margin: 20px 0;">
              ⚠️ CRITICAL VULNERABILITY: This endpoint allows reading ANY file on the system!
            </div>

            <p><a href="/files/read">Read another file</a> | <a href="/">Home</a></p>
          </body>
          </html>
        `);
      }
    } else {
      res.send(`
        <div style="max-width: 800px; margin: 50px auto; padding: 20px;">
          <h2>❌ File Not Found</h2>
          <p><strong>Path:</strong> ${filePath}</p>
          <p><strong>Absolute:</strong> ${absolutePath}</p>
          <p><a href="/files/read">Try again</a></p>
        </div>
      `);
    }
  } catch (error) {
    res.send(`
      <div style="max-width: 800px; margin: 50px auto; padding: 20px;">
        <h2>Error Reading File</h2>
        <p><strong>Path:</strong> ${filePath}</p>
        <p><strong>Error:</strong> ${error.message}</p>
        <pre>${error.stack}</pre>
        <p><a href="/files/read">Try again</a></p>
      </div>
    `);
  }
});

// ⚠️ PATH TRAVERSAL - Image/avatar upload path ⚠️
router.get('/avatar', (req, res) => {
  const avatar = req.query.img || 'default.png';

  // ⚠️ VULNERABILITY: No path validation! ⚠️
  const avatarPath = path.join(__dirname, '../public-files', avatar);

  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Path Traversal - Avatar Display</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
        .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
        .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="warning">⚠️ VULNERABLE TO PATH TRAVERSAL</div>
      <h2>User Avatar</h2>
      <p><strong>Avatar path:</strong> ${avatar}</p>
      <p><strong>Resolved to:</strong> ${avatarPath}</p>

      <div class="hint">
        <strong>Attack Examples:</strong><br>
        Try: <code>/files/avatar?img=../package.json</code><br>
        Try: <code>/files/avatar?img=../../etc/passwd</code><br>
        Try: <code>/files/avatar?img=../database/vulnerable.db</code>
      </div>

      <p><a href="/">← Back to home</a></p>
    </body>
    </html>
  `);
});

module.exports = router;

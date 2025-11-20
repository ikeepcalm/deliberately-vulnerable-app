const express = require('express');
const router = express.Router();
const axios = require('axios');

// ⚠️ SSRF - Fetch URL endpoint ⚠️
router.get('/fetch', async (req, res) => {
  const url = req.query.url;

  if (!url) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>SSRF - Fetch URL</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
          .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
          .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
          input { width: 70%; padding: 10px; }
          button { padding: 10px 20px; background: #007bff; color: white; border: none; cursor: pointer; }
        </style>
      </head>
      <body>
        <div class="warning">⚠️ VULNERABLE TO SSRF (Server-Side Request Forgery)</div>
        <h2>URL Fetcher</h2>
        <p>Enter a URL to fetch its content:</p>

        <form method="GET" action="/ssrf/fetch">
          <input type="text" name="url" placeholder="https://example.com" required>
          <button type="submit">Fetch</button>
        </form>

        <div class="hint">
          <strong>SSRF Attack Examples:</strong><br>
          Try: <code>http://localhost:3000/</code> - Access local server<br>
          Try: <code>http://127.0.0.1:3000/</code> - Another localhost access<br>
          Try: <code>http://169.254.169.254/latest/meta-data/</code> - AWS metadata (if on AWS)<br>
          Try: <code>file:///etc/passwd</code> - Local file access (may not work in all environments)<br>
          Try: <code>http://internal-service:8080/</code> - Access internal services<br>
          Try: <code>http://0.0.0.0:3000/</code> - Bypass localhost filters
        </div>

        <p><a href="/">← Back to home</a></p>
      </body>
      </html>
    `);
  }

  try {
    console.log('🔴 SSRF: Fetching URL:', url);

    // ⚠️ VULNERABILITY: No URL validation - allows access to internal resources! ⚠️
    const response = await axios.get(url, {
      timeout: 5000,
      maxRedirects: 5,
      validateStatus: () => true // Accept any status code
    });

    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>SSRF - Fetch Result</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 1000px; margin: 50px auto; padding: 20px; }
          .info { background: #e7f3ff; padding: 15px; margin: 20px 0; }
          pre { background: #f0f0f0; padding: 15px; overflow-x: auto; max-height: 500px; overflow-y: auto; }
        </style>
      </head>
      <body>
        <h2>Fetch Result</h2>
        <div class="info">
          <strong>URL:</strong> ${url}<br>
          <strong>Status:</strong> ${response.status} ${response.statusText}<br>
          <strong>Content-Type:</strong> ${response.headers['content-type'] || 'N/A'}
        </div>

        <h3>Headers:</h3>
        <pre>${JSON.stringify(response.headers, null, 2)}</pre>

        <h3>Response Body:</h3>
        <pre>${typeof response.data === 'object' ? JSON.stringify(response.data, null, 2) : response.data.toString().substring(0, 5000)}</pre>

        <p><a href="/ssrf/fetch">Try another URL</a> | <a href="/">Home</a></p>
      </body>
      </html>
    `);
  } catch (error) {
    res.send(`
      <div style="max-width: 800px; margin: 50px auto; padding: 20px;">
        <h2>Error</h2>
        <p><strong>URL:</strong> ${url}</p>
        <p><strong>Error:</strong> ${error.message}</p>
        <pre>${error.stack}</pre>
        <p><a href="/ssrf/fetch">Try again</a></p>
      </div>
    `);
  }
});

// ⚠️ SSRF - Proxy endpoint ⚠️
router.get('/proxy', async (req, res) => {
  const url = req.query.url;

  if (!url) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>SSRF - Proxy</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
          .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
          .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
          input { width: 70%; padding: 10px; }
          button { padding: 10px 20px; background: #007bff; color: white; border: none; cursor: pointer; }
        </style>
      </head>
      <body>
        <div class="warning">⚠️ VULNERABLE TO SSRF - Open Proxy</div>
        <h2>Web Proxy</h2>
        <p>This endpoint acts as a proxy - enter any URL to fetch through this server:</p>

        <form method="GET" action="/ssrf/proxy">
          <input type="text" name="url" placeholder="http://internal-service/api/data" required>
          <button type="submit">Proxy Request</button>
        </form>

        <div class="hint">
          <strong>Attack Examples:</strong><br>
          Scan internal network: <code>http://192.168.1.1/</code><br>
          Access cloud metadata: <code>http://169.254.169.254/</code><br>
          Read local files: <code>file:///etc/hosts</code>
        </div>

        <p><a href="/">← Back to home</a></p>
      </body>
      </html>
    `);
  }

  try {
    console.log('🔴 SSRF Proxy: Fetching URL:', url);

    // ⚠️ VULNERABILITY: Acting as an open proxy without restrictions! ⚠️
    const response = await axios.get(url, {
      timeout: 5000,
      validateStatus: () => true
    });

    // Pass through the response
    res.status(response.status);
    res.set(response.headers);
    res.send(response.data);
  } catch (error) {
    res.status(500).send(`Proxy Error: ${error.message}`);
  }
});

// ⚠️ SSRF - Webhook callback ⚠️
router.get('/webhook', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>SSRF - Webhook</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
        .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
        .hint { background: #fff3cd; padding: 10px; margin: 10px 0; font-size: 12px; }
        input, textarea, button { width: 100%; padding: 10px; margin: 10px 0; }
        button { background: #007bff; color: white; border: none; cursor: pointer; }
      </style>
    </head>
    <body>
      <div class="warning">⚠️ VULNERABLE TO SSRF - Webhook Callback</div>
      <h2>Webhook Configuration</h2>
      <p>Register a webhook URL to receive notifications:</p>

      <form method="POST" action="/ssrf/webhook">
        <label>Webhook URL:</label>
        <input type="text" name="webhook_url" placeholder="http://your-server.com/webhook" required>

        <label>Event Data (JSON):</label>
        <textarea name="data" rows="4" placeholder='{"event": "test"}'>{}</textarea>

        <button type="submit">Test Webhook</button>
      </form>

      <div class="hint">
        <strong>SSRF Attack Examples:</strong><br>
        Try: <code>http://localhost:3000/csrf/delete-account?confirm=1</code><br>
        Try: <code>http://127.0.0.1:22</code> - Port scanning<br>
        Try: <code>http://169.254.169.254/latest/meta-data/iam/security-credentials/</code>
      </div>

      <p><a href="/">← Back to home</a></p>
    </body>
    </html>
  `);
});

router.post('/webhook', async (req, res) => {
  const { webhook_url, data } = req.body;

  try {
    console.log('🔴 SSRF Webhook: Sending to:', webhook_url);

    // ⚠️ VULNERABILITY: No validation of webhook URL! ⚠️
    const response = await axios.post(webhook_url, data, {
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json'
      },
      validateStatus: () => true
    });

    res.send(`
      <div style="max-width: 600px; margin: 50px auto; padding: 20px;">
        <h2 style="color: green;">✅ Webhook Sent!</h2>
        <p><strong>URL:</strong> ${webhook_url}</p>
        <p><strong>Status:</strong> ${response.status}</p>
        <p><strong>Response:</strong></p>
        <pre style="background: #f0f0f0; padding: 10px;">${JSON.stringify(response.data, null, 2)}</pre>
        <p><a href="/ssrf/webhook">Send another</a> | <a href="/">Home</a></p>
      </div>
    `);
  } catch (error) {
    res.send(`
      <div style="max-width: 600px; margin: 50px auto; padding: 20px;">
        <h2 style="color: orange;">⚠️ Webhook Error</h2>
        <p><strong>URL:</strong> ${webhook_url}</p>
        <p><strong>Error:</strong> ${error.message}</p>
        <p>This still reveals information about internal network!</p>
        <p><a href="/ssrf/webhook">Try again</a></p>
      </div>
    `);
  }
});

// ⚠️ SSRF - Image proxy (common real-world scenario) ⚠️
router.get('/image-proxy', async (req, res) => {
  const imageUrl = req.query.url;

  if (!imageUrl) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>SSRF - Image Proxy</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
          .warning { background: #ff0000; color: white; padding: 10px; margin-bottom: 20px; }
          input { width: 70%; padding: 10px; }
          button { padding: 10px 20px; background: #007bff; color: white; border: none; cursor: pointer; }
        </style>
      </head>
      <body>
        <div class="warning">⚠️ VULNERABLE TO SSRF - Image Proxy</div>
        <h2>Image Proxy</h2>
        <p>Load an image through our proxy (for caching, resizing, etc.):</p>

        <form method="GET" action="/ssrf/image-proxy">
          <input type="text" name="url" placeholder="https://example.com/image.jpg" required>
          <button type="submit">Load Image</button>
        </form>

        <p><strong>Attack:</strong> Use this to probe internal services!</p>
        <p><a href="/">← Back to home</a></p>
      </body>
      </html>
    `);
  }

  try {
    // ⚠️ VULNERABILITY: No URL validation! ⚠️
    const response = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
      timeout: 5000
    });

    res.set('Content-Type', response.headers['content-type'] || 'image/jpeg');
    res.send(response.data);
  } catch (error) {
    res.status(500).send(`Error loading image: ${error.message}`);
  }
});

module.exports = router;

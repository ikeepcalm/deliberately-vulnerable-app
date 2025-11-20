# ⚠️ Deliberately Vulnerable Web Application ⚠️

![Security](https://img.shields.io/badge/security-INTENTIONALLY_VULNERABLE-red)
![Status](https://img.shields.io/badge/status-DO_NOT_DEPLOY-red)
![License](https://img.shields.io/badge/license-MIT-blue)

## 🚨 WARNING 🚨

**THIS APPLICATION CONTAINS INTENTIONAL SECURITY VULNERABILITIES!**

- ❌ **NEVER** deploy this application to production
- ❌ **NEVER** expose this to the internet
- ❌ **NEVER** use any code from this project in real applications
- ✅ **ONLY** use in isolated, local development environments
- ✅ **ONLY** for security testing and educational purposes

## 📖 About

This is a deliberately vulnerable web application designed to test security vulnerability scanners and learn about common web security issues. It implements the following vulnerability types:

- 💉 **SQL Injection**
- 🔓 **Cross-Site Scripting (XSS)** - Reflected, Stored, DOM-based
- 🎯 **Cross-Site Request Forgery (CSRF)**
- 🌐 **Server-Side Request Forgery (SSRF)**
- 📄 **XML External Entity (XXE) Injection**
- 📁 **Path Traversal**
- 💻 **Command Injection**
- 🔐 **LDAP Injection**
- 🛡️ **Insecure Headers**
- 🔀 **CORS Misconfiguration**
- 🔀 **Open Redirect**

## 🎯 Purpose

This application is designed for:

1. **Testing security scanners** - Validate that your vulnerability scanner can detect these issues
2. **Security training** - Learn how vulnerabilities work in a safe environment
3. **Tool development** - Develop and test security tools against known vulnerable endpoints
4. **Education** - Understand the impact and exploitation of common web vulnerabilities

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- npm

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd deliberately-vulnerable-app

# Install dependencies
npm install

# Start the server
npm start
```

The application will be available at `http://localhost:3000`

### Development Mode

For auto-restart on file changes:

```bash
npm install -g nodemon
npm run dev
```

## 📚 Vulnerability Categories

### 1. SQL Injection

**Endpoints:**
- `GET/POST /sql/login` - Login form with SQL injection
- `GET /sql/search?q=` - Product search with SQL injection
- `GET /sql/user?id=` - User lookup with SQL injection

**Example Payloads:**
```sql
' OR '1'='1
admin'--
' UNION SELECT username, password FROM users--
```

### 2. Cross-Site Scripting (XSS)

**Endpoints:**
- `GET /xss/reflected?name=` - Reflected XSS
- `GET/POST /xss/stored` - Stored XSS in comments
- `GET /xss/dom` - DOM-based XSS

**Example Payloads:**
```html
<script>alert('XSS')</script>
<img src=x onerror="alert('XSS')">
<svg onload="alert(document.cookie)">
```

### 3. Cross-Site Request Forgery (CSRF)

**Endpoints:**
- `POST /csrf/transfer` - Money transfer without CSRF token
- `POST /csrf/change-email` - Email change without protection
- `POST /csrf/delete-account` - Account deletion without token

**Attack Vector:**
Attacker creates malicious page with hidden forms that auto-submit to these endpoints.

### 4. Server-Side Request Forgery (SSRF)

**Endpoints:**
- `GET /ssrf/fetch?url=` - Fetch any URL server-side
- `GET /ssrf/proxy?url=` - Acts as open proxy
- `POST /ssrf/webhook` - Webhook callback with SSRF

**Example Payloads:**
```
http://localhost:3000/
http://169.254.169.254/latest/meta-data/
http://internal-service:8080/
```

### 5. XML External Entity (XXE)

**Endpoints:**
- `POST /xxe/parse` - XML parser with external entities
- `POST /xxe/upload` - XML file upload
- `POST /xxe/svg` - SVG file processing

**Example Payload:**
```xml
<?xml version="1.0"?>
<!DOCTYPE foo [
  <!ENTITY xxe SYSTEM "file:///etc/passwd">
]>
<data>&xxe;</data>
```

### 6. Path Traversal

**Endpoints:**
- `GET /files/download?file=` - File download with path traversal
- `GET /files/read?path=` - Direct file read
- `GET /files/avatar?img=` - Avatar display with path traversal

**Example Payloads:**
```
../package.json
../../etc/passwd
../database/vulnerable.db
```

### 7. Command Injection

**Endpoints:**
- `GET /cmd/ping?host=` - Ping utility with command injection
- `GET /cmd/dns?domain=` - DNS lookup with injection
- `POST /cmd/convert` - Image conversion with injection
- `GET /cmd/sysinfo?cmd=` - Direct command execution

**Example Payloads:**
```bash
127.0.0.1; ls -la
127.0.0.1 && cat /etc/passwd
$(whoami)
`id`
```

### 8. LDAP Injection

**Endpoints:**
- `POST /ldap/login` - LDAP authentication bypass
- `GET /ldap/search?name=` - LDAP directory search
- `GET /ldap/user?uid=` - LDAP user lookup

**Example Payloads:**
```
*
*)(uid=*
admin)(|(uid=*
```

### 9. Open Redirect

**Endpoints:**
- `GET /redirect?url=` - Unvalidated redirect
- `GET /goto?target=` - GoTo-style redirect
- `GET /login?next=` - Login redirect with open redirect
- `GET /oauth/callback?redirect_uri=` - OAuth callback redirect

**Example Payloads:**
```
https://evil.com
//evil.com
javascript:alert('XSS')
```

### 10. Insecure Headers & CORS

**All endpoints** have the following security issues:
- Missing `X-Frame-Options` (clickjacking vulnerability)
- Missing `X-Content-Type-Options`
- Missing `Content-Security-Policy`
- Missing `Strict-Transport-Security`
- Information disclosure via `Server` and `X-Powered-By` headers
- Overly permissive CORS (allows all origins with credentials)

## 🧪 Testing Your Scanner

To test if your vulnerability scanner works correctly:

1. **Start the application**: `npm start`
2. **Run your scanner** against `http://localhost:3000`
3. **Check detection**: Your scanner should detect all vulnerability types listed above
4. **Verify endpoints**: Ensure your scanner tested all vulnerable endpoints
5. **Review false positives**: This app has only real vulnerabilities, no false positives should be reported

### Expected Findings

A comprehensive scanner should detect:
- 3+ SQL Injection endpoints
- 3+ XSS vulnerabilities (reflected, stored, DOM)
- 3+ CSRF vulnerabilities
- 3+ SSRF endpoints
- 3+ XXE endpoints
- 3+ Path Traversal vulnerabilities
- 4+ Command Injection endpoints
- 3+ LDAP Injection endpoints
- 4+ Open Redirect endpoints
- 5+ Missing security headers
- 1 CORS misconfiguration

## 📁 Project Structure

```
deliberately-vulnerable-app/
├── server.js                 # Main application server
├── package.json             # Dependencies
├── database/
│   └── db.js               # SQLite database setup
├── routes/
│   ├── sql-injection.js    # SQL injection endpoints
│   ├── xss.js              # XSS endpoints
│   ├── csrf.js             # CSRF endpoints
│   ├── ssrf.js             # SSRF endpoints
│   ├── xxe.js              # XXE endpoints
│   ├── path-traversal.js   # Path traversal endpoints
│   ├── command-injection.js # Command injection endpoints
│   ├── ldap-injection.js   # LDAP injection endpoints
│   └── open-redirect.js    # Open redirect endpoints
├── public-files/           # Files for path traversal testing
├── README.md               # This file
└── VULNERABILITIES.md      # Detailed vulnerability documentation
```

## 🛡️ Security Best Practices (What NOT to do)

This application demonstrates what **NOT** to do in real applications:

1. ❌ Never trust user input
2. ❌ Never concatenate SQL queries with user input
3. ❌ Never render user input directly in HTML without escaping
4. ❌ Always validate and sanitize all inputs
5. ❌ Always use parameterized queries for database access
6. ❌ Always implement CSRF protection
7. ❌ Always validate URLs before redirecting
8. ❌ Always set security headers
9. ❌ Never execute system commands with user input
10. ❌ Always implement proper authentication and authorization

## 🔧 Configuration

The application uses the following default configuration:

- **Port**: 3000 (configurable via `PORT` environment variable)
- **Database**: SQLite (stored in `database/vulnerable.db`)
- **Session**: In-memory (simulated, not persistent)

## 🤝 Contributing

This is a security testing tool. If you want to add more vulnerabilities or improve existing ones:

1. Ensure vulnerabilities are clearly documented
2. Add appropriate warnings
3. Include example exploits
4. Update the README and VULNERABILITIES.md

## 📜 License

MIT License - Use at your own risk

## ⚖️ Legal Disclaimer

This software is provided for **educational and testing purposes only**. The authors and contributors are not responsible for any misuse or damage caused by this application.

By using this software, you agree to:
- Only use it in authorized, isolated testing environments
- Never deploy it to production or expose it to the internet
- Take full responsibility for its use
- Understand the security risks involved

## 📞 Support

This is an educational/testing tool. For questions or issues:
- Review the documentation
- Check the vulnerability examples
- Understand that all vulnerabilities are intentional

## 🎓 Learning Resources

To learn more about these vulnerabilities:
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [PortSwigger Web Security Academy](https://portswigger.net/web-security)

---

**Remember: This application is INTENTIONALLY INSECURE. Use responsibly!**

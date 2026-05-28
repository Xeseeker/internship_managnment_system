# Frontend Deployment Configuration

## Environment Setup for Vite React App

Your frontend is a **Vite + React** application that needs proper environment configuration for different deployment scenarios.

## File Structure

```
Frontend/
├── .env.example          ← Environment template (commit this)
├── .env                  ← Local dev (don't commit)
├── .env.production       ← Production values (don't commit)
├── vite.config.ts        ← Vite build configuration
├── package.json          ← Dependencies and build scripts
└── src/
    ├── main.jsx          ← Entry point
    └── components/       ← React components
```

## Environment Variables

### Local Development (.env)

```env
VITE_API_URL=http://localhost:3001
VITE_APP_NAME=Internship Management System
```

### Production (.env.production)

```env
VITE_API_URL=https://your-backend-domain.com
VITE_APP_NAME=Internship Management System
```

### Accessing Variables in Code

```javascript
// In any React component
const apiUrl = import.meta.env.VITE_API_URL;
const appName = import.meta.env.VITE_APP_NAME;

// Or create API client
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001";
```

## Build Process

### Local Build

```bash
cd Frontend

# Install dependencies
npm install

# Development server
npm run dev
# Opens at http://localhost:5173

# Build for production
npm run build
# Creates dist/ folder

# Preview production build
npm run preview
# Opens preview at http://localhost:4173
```

### Build Output

- **Location**: `Frontend/dist/`
- **Size**: ~2-3 MB (optimized)
- **Formats**: HTML, CSS, JS (minified)

## Deployment Scenarios

### Scenario 1: Vercel (Recommended)

**Build Settings in Vercel Dashboard:**

- Framework: **React**
- Root Directory: **Frontend**
- Build Command: `npm run build`
- Output Directory: `dist`
- Node.js Version: **18.x or later**

**Environment Variables in Vercel:**

- `VITE_API_URL` = `https://your-backend.railway.app`

### Scenario 2: Netlify

**Deploy Settings (netlify.toml):**

```toml
[build]
command = "npm run build"
publish = "dist"
functions = "netlify/functions"

[build.environment]
NODE_VERSION = "18"

[[redirects]]
from = "/api/*"
to = "https://your-backend.com/api/:splat"
status = 200

[[redirects]]
from = "/*"
to = "/index.html"
status = 200
```

### Scenario 3: Docker

**Build Docker Image:**

```bash
docker build -f Dockerfile.prod -t my-frontend:latest .
```

**Dockerfile.prod:**

```dockerfile
# Already created in repository
# Builds frontend and serves with nginx
```

### Scenario 4: GitHub Pages

```bash
# Update vite.config.ts
# Set base: '/your-repo-name/'

# Build
npm run build

# Deploy to gh-pages branch
```

### Scenario 5: Self-hosted (nginx)

```bash
# Build
npm run build

# Deploy dist/ folder to web server
sudo cp -r dist/* /var/www/html/

# Configure nginx to serve SPA correctly
```

Nginx config:

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/html;
    index index.html;

    location ~* \.(js|css|png|jpg|jpeg|gif|svg|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## Performance Optimization

Already configured (check these):

1. **Code Splitting**: Automatic with Vite
2. **CSS Minification**: Enabled in production
3. **Tree Shaking**: Removes unused code
4. **Image Optimization**: handled by webpack
5. **Source Maps**: Only in development

### Additional Optimization

```javascript
// vite.config.ts - if needed
export default defineConfig({
  build: {
    minify: "terser",
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.log in production
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "axios"],
        },
      },
    },
  },
});
```

## Troubleshooting Frontend Deployment

### API Calls Return 404

```javascript
// Problem: Wrong API URL
// Solution: Check VITE_API_URL environment variable

// Debug:
console.log("API URL:", import.meta.env.VITE_API_URL);

// Or hardcode for testing:
const API_URL = "https://your-actual-backend.com";
```

### CORS Errors

**Issue**: Backend and frontend on different domains

**Solution**: Backend must enable CORS

```javascript
// In backend (already done)
app.use(
  cors({
    origin: "https://your-frontend-domain.vercel.app",
    credentials: true,
  }),
);
```

### Build Fails

```bash
# Clear cache
rm -rf node_modules dist
npm install

# Rebuild
npm run build

# Check for errors
npm run lint
```

### Blank White Page

```javascript
// Check:
1. index.html exists in dist/
2. API is accessible from frontend
3. No console JS errors
4. Check network tab for failed requests
```

## Building for Different Environments

### Create multiple env files

**Frontend/.env.staging**

```env
VITE_API_URL=https://staging-backend.railway.app
VITE_DEBUG_MODE=true
```

**Build for staging:**

```bash
npm run build -- --mode staging
```

## GitHub Actions CI/CD

```yaml
# .github/workflows/deploy-frontend.yml
name: Deploy Frontend

on:
  push:
    branches: [main]
    paths:
      - "Frontend/**"

jobs:
  deploy:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: Frontend

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: "18"
          cache: "npm"

      - name: Install dependencies
        run: npm install

      - name: Build
        run: npm run build
        env:
          VITE_API_URL: ${{ secrets.API_URL }}

      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          working-directory: Frontend
```

## Production Checklist

- [ ] All environment variables are set correctly
- [ ] Build command works locally: `npm run build`
- [ ] Build output in `dist/` folder is complete
- [ ] No console errors in production
- [ ] API calls work with production URL
- [ ] Images load correctly
- [ ] Responsive design works on mobile
- [ ] No sensitive data in code
- [ ] Performance is acceptable (~3MB uncompressed)
- [ ] SEO meta tags are correct
- [ ] 404 fallback to index.html is set
- [ ] Caching headers are correct
- [ ] CORS works with backend
- [ ] SSL/HTTPS is enabled
- [ ] Custom domain is configured

## Quick Deployment Commands

```bash
# Vercel
npm install -g vercel
vercel --prod

# Netlify
npm install -g netlify-cli
netlify deploy --prod --dir=dist

# Docker
docker build -f Dockerfile.prod -t my-app:latest .
docker run -p 80:80 my-app:latest

# Manual (copy to server)
npm run build
scp -r dist/* user@server:/var/www/html/
```

## File Sizes

Typical production build:

```
dist/
├── index.html           (~2 KB)
├── assets/
│   ├── main.xxxxx.js    (~500-800 KB)
│   ├── vendor.xxxxx.js  (~300-500 KB)
│   └── styles.xxxxx.css (~50-100 KB)
└── public/              (images, fonts, etc.)
```

**Total**: ~2-3 MB (before gzip)

## Browser Support

Vite with React supports:

- Chrome: Latest 2 versions
- Firefox: Latest 2 versions
- Safari: Latest 2 versions
- Edge: Latest 2 versions

For older browser support, adjust `browserslist` in package.json.

---

**Ready to deploy the frontend?** Check [DEPLOYMENT_INDEX.md](../DEPLOYMENT_INDEX.md) for next steps.

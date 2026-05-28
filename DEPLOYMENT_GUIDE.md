# Complete Project Deployment Guide

This guide covers deploying the entire Internship Management System stack:

- **Backend**: Node.js + Express API with PostgreSQL
- **Frontend**: React + Vite web application
- **Mobile App**: React Native (Expo)
- **Database**: PostgreSQL

## 📋 Deployment Options

Choose one of these approaches based on your needs:

### **Option 1: Heroku (Easiest - Recommended for Quick Testing)**

- Good for: Prototyping, small projects
- Cost: ~$7/month (backend) + ~$7/month (database)

### **Option 2: Railway.app (Modern & Easy)**

- Good for: Quick deployment, easy management
- Cost: ~$5/month starting

### **Option 3: AWS (Scalable)**

- Good for: Production, high traffic
- Cost: Pay-as-you-go (~$20-50/month)

### **Option 4: DigitalOcean (Cost-Effective)**

- Good for: Production, stable traffic
- Cost: $5-20/month

### **Option 5: Docker + Own Server**

- Good for: Full control, on-premises
- Cost: Depends on your server

---

## 🚀 QUICK START: Deploy to Railway.app (Recommended)

### Prerequisites

- GitHub account
- Railway.app account (free)
- PostgreSQL database

### Step 1: Prepare Code for Deployment

```bash
# 1. Update backend/.env.example with all required variables
# 2. Ensure all imports use postgres.js (already done)
# 3. Test locally with npm run dev
```

### Step 2: Create Production .env File

In `backend/.env`, set production values:

```env
# Database
DB_HOST=your-railway-postgres-host
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your-password
DB_NAME=internshipdb
DATABASE_URL=postgresql://postgres:password@host:5432/internshipdb?schema=public

# Security
JWT_SECRET=generate-a-strong-random-string

# Cloudinary (optional, for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Server
PORT=3001
NODE_ENV=production
```

### Step 3: Deploy Backend to Railway

1. **Push code to GitHub:**

   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

2. **Create Railway project:**
   - Go to https://railway.app/
   - Click "New Project"
   - Select "Deploy from GitHub"
   - Choose your repository

3. **Add PostgreSQL:**
   - In Railway project, click "Add Service"
   - Select "PostgreSQL"
   - Copy connection string to railway environment

4. **Configure environment variables in Railway:**
   - Add all `.env` variables in Railway dashboard
   - Set `NODE_ENV=production`

5. **Deploy:**
   - Railway auto-deploys on push to GitHub
   - Visit provided URL to test backend

### Step 4: Deploy Frontend to Vercel

1. **Build frontend:**

   ```bash
   cd Frontend
   npm run build
   ```

2. **Deploy to Vercel:**
   - Go to https://vercel.com/
   - Import GitHub repository
   - Set build command: `npm run build`
   - Set output directory: `dist`
   - Click Deploy

3. **Update API endpoint:**
   - In `Frontend/src/` find API config file
   - Update to use deployed backend URL

### Step 5: Deploy Mobile App

Mobile apps can be deployed to:

- **Apple App Store** (requires developer account, $99/year)
- **Google Play Store** (requires developer account, $25 one-time)
- **Expo Go** (instant, no app store needed)

For quick testing:

```bash
cd Mobile-App
npm install
npm start
# Scan QR code with Expo Go app
```

For production App Store:

```bash
# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

---

## 📦 Step-by-Step Full Deployment

### A. DATABASE SETUP

#### Option 1: Database.com (Free tier)

```
1. Visit https://www.database.com/
2. Create free PostgreSQL database
3. Copy connection string
4. Add to .env files
```

#### Option 2: AWS RDS

```
1. Go to AWS Console > RDS
2. Create new PostgreSQL instance
3. Configure security groups
4. Get connection endpoint
5. Update .env with credentials
```

#### Option 3: DigitalOcean Managed Database

```
1. Create DigitalOcean account
2. Create new PostgreSQL database cluster
3. Download CA certificate
4. Get connection details
5. Update .env
```

### B. BACKEND DEPLOYMENT

#### Option 1: Heroku

```bash
# 1. Install Heroku CLI
npm install -g heroku

# 2. Login to Heroku
heroku login

# 3. Create Heroku app
heroku create your-app-name

# 4. Add PostgreSQL add-on
heroku addons:create heroku-postgresql:hobby-dev

# 5. Set environment variables
heroku config:set JWT_SECRET=your_secret
heroku config:set CLOUDINARY_CLOUD_NAME=your_name
heroku config:set CLOUDINARY_API_KEY=your_key
heroku config:set CLOUDINARY_API_SECRET=your_secret

# 6. Deploy
git push heroku main

# 7. Run migrations
heroku run npx prisma migrate deploy

# 8. Check logs
heroku logs --tail
```

#### Option 2: Railway.app

```bash
# 1. Go to railway.app
# 2. Create new project from GitHub
# 3. Add PostgreSQL service
# 4. Configure environment variables
# 5. Auto-deploys on git push
```

#### Option 3: DigitalOcean App Platform

```bash
# 1. Connect GitHub account
# 2. Select repository
# 3. Create app.yaml:
```

Create `app.yaml`:

```yaml
name: internship-backend
services:
  - name: backend
    github:
      repo: your-username/your-repo
      branch: main
    build_command: npm install
    run_command: npm start
    http_port: 3001
    envs:
      - key: DATABASE_URL
        scope: RUN_AND_BUILD_TIME
        value: ${db.DATABASE_URL}
      - key: JWT_SECRET
        scope: RUN_AND_BUILD_TIME
        value: ${JWT_SECRET}

databases:
  - name: db
    engine: PG
    version: "16"
```

```bash
# 4. Deploy with doctl CLI
doctl apps create --spec app.yaml
```

#### Option 4: Docker (Your Own Server)

```bash
# 1. Create Dockerfile
# 2. Build image: docker build -t backend .
# 3. Push to Docker Hub or private registry
# 4. Deploy to your server
docker run -d \
  -e DATABASE_URL=postgresql://... \
  -e JWT_SECRET=... \
  -p 3001:3001 \
  your-username/backend:latest
```

### C. FRONTEND DEPLOYMENT

#### Option 1: Vercel (Recommended)

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Deploy from Frontend directory
cd Frontend
vercel

# 3. Set environment variables in Vercel dashboard
# VITE_API_URL=https://your-backend.herokuapp.com
```

#### Option 2: Netlify

```bash
# 1. Install Netlify CLI
npm install -g netlify-cli

# 2. Deploy
cd Frontend
netlify deploy --prod --dir=dist

# 3. Set in netlify.toml:
[build]
command = "npm run build"
publish = "dist"

[[redirects]]
from = "/api/*"
to = "https://your-backend.com/api/:splat"
status = 200
```

#### Option 3: GitHub Pages

```bash
# 1. Update vite.config.js:
export default {
  base: '/repository-name/',
  ...
}

# 2. Build
npm run build

# 3. Push dist/ to gh-pages branch
# 4. Enable GitHub Pages in repository settings
```

#### Option 4: S3 + CloudFront (AWS)

```bash
# 1. Build frontend
npm run build

# 2. Upload dist/ to S3 bucket
aws s3 sync dist/ s3://your-bucket-name/

# 3. Create CloudFront distribution
# Points to S3 bucket
```

### D. MOBILE APP DEPLOYMENT

#### Expo (Easiest - Test Immediately)

```bash
# Already deployed to Expo Go
# Just open Expo Go app and scan QR code
cd Mobile-App
npm start
```

#### Apple App Store

```bash
# 1. Register as Apple Developer ($99/year)
# 2. Create provisioning profiles
# 3. Install Xcode command line tools
# 4. Run EAS build for iOS

npm install -g eas-cli
eas build --platform ios
# Follow prompts to sign

# 5. Submit to App Store Connect
# Use Xcode or Transporter app
```

#### Google Play Store

```bash
# 1. Create Google Play Developer account ($25 one-time)
# 2. Run EAS build for Android

eas build --platform android
# Follow prompts

# 3. Upload to Google Play Console
# Add app details, screenshots, description
# Submit for review (~24 hours)
```

---

## 🔐 Security Checklist

Before deploying to production:

- [ ] Change all default passwords
- [ ] Generate strong JWT_SECRET (32+ characters)
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS properly:
  ```javascript
  cors({
    origin: ["https://yourdomain.com", "https://app.yourdomain.com"],
    credentials: true,
  });
  ```
- [ ] Add rate limiting
- [ ] Enable helmet.js for security headers
- [ ] Remove debug logging
- [ ] Set secure cookie flags
- [ ] Enable database backups
- [ ] Use environment variables for all secrets
- [ ] Enable firewall rules
- [ ] Set up monitoring and alerts

---

## 🔄 Continuous Deployment (CI/CD)

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Deploy Backend
        run: |
          curl -X POST ${{ secrets.RAILWAY_WEBHOOK }} \
            -d '{"ref":"main"}'

      - name: Deploy Frontend
        run: |
          curl -X POST ${{ secrets.VERCEL_WEBHOOK }}

  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: "18"
      - run: npm ci
      - run: npm test
```

---

## 📊 Recommended Architecture

```
┌─────────────────────────────────────┐
│     Client Applications             │
├──────────┬──────────────┬───────────┤
│          │              │           │
│ Frontend │  Mobile App  │ Admin     │
│(Vercel) │  (Expo/Store)│(Vercel)   │
└──────────┴──────────────┴───────────┘
           │
           │ API Calls
           ▼
┌─────────────────────────────────────┐
│   Backend API (3001)                │
│   (Railway/Heroku/DO)               │
│   - Express.js                      │
│   - Prisma ORM                      │
│   - JWT Auth                        │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│  PostgreSQL Database                │
│  (Railroad.app/AWS RDS/DO)          │
└─────────────────────────────────────┘
             │
             ▼ (if using image uploads)
┌─────────────────────────────────────┐
│  Cloudinary CDN                     │
│  (for image storage)                │
└─────────────────────────────────────┘
```

---

## 📈 Monitoring & Maintenance

### Set Up Monitoring

```bash
# Backend logs
heroku logs --tail
# or
railway logs

# Frontend errors
# Enable Sentry in vercel.json:
{
  "env": {
    "SENTRY_AUTH_TOKEN": "@sentry_auth_token"
  }
}

# Database backups
# Create daily backups in your database service
```

### Regular Maintenance

- [ ] Update dependencies: `npm update`
- [ ] Check for vulnerabilities: `npm audit`
- [ ] Monitor database size
- [ ] Review logs weekly
- [ ] Test disaster recovery monthly

---

## 💰 Estimated Monthly Costs

| Service   | Tier               | Cost                            |
| --------- | ------------------ | ------------------------------- |
| Backend   | Railway Hobby      | $5                              |
| Database  | Railway PostgreSQL | $5                              |
| Frontend  | Vercel Hobby       | Free                            |
| Mobile    | Expo               | Free (+ $99/year for App Store) |
| **Total** |                    | **~$10/month**                  |

---

## 🎯 DEPLOYMENT SUMMARY TABLE

| Component | Local                           | Staging             | Production           |
| --------- | ------------------------------- | ------------------- | -------------------- |
| Backend   | `npm run dev` on localhost:3001 | Railway/Heroku      | Railway/Heroku       |
| Database  | PostgreSQL locally              | Managed PostgreSQL  | Managed PostgreSQL   |
| Frontend  | `npm run dev` on localhost:5173 | Vercel Preview      | Vercel Production    |
| Mobile    | `expo start` → Expo Go          | TestFlight/Internal | App Store/Play Store |

---

## 🆘 Troubleshooting Deployment

### Backend Won't Start

```bash
# Check logs
heroku logs --tail

# Verify environment variables
heroku config

# Check database connection
heroku run npx prisma studio
```

### Frontend Not Finding API

```bash
# Check API endpoint in env variables
# Verify CORS settings in backend

# Add to backend:
app.use(cors({
  origin: process.env.FRONTEND_URL || '*'
}))
```

### Database Connection Failed

```bash
# Test connection string
psql $DATABASE_URL

# Check firewall rules
# Verify credentials in .env
# Run migrations: npx prisma migrate deploy
```

---

## 📚 Next Steps

1. **Choose your deployment platform** (Railway recommended)
2. **Set up PostgreSQL database**
3. **Deploy backend** and test API
4. **Deploy frontend** and update API endpoint
5. **Deploy mobile app** (TestFlight → App Store)
6. **Set up monitoring and backups**
7. **Configure domain and SSL**
8. **Test end-to-end in production**

---

## 🔗 Useful Resources

- **Railway**: https://railway.app/docs
- **Vercel**: https://vercel.com/docs
- **Heroku**: https://devcenter.heroku.com/
- **DigitalOcean**: https://www.digitalocean.com/docs/
- **Prisma Deploy**: https://www.prisma.io/docs/orm/prisma-cli/commands/reference#migrate-deploy
- **Docker**: https://docs.docker.com/

---

**Questions?** Refer to individual service documentation or check your application logs.

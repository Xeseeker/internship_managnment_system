# 🚀 Quick Deployment: Railway.app (10 minutes)

## Prerequisites

- GitHub account with your code pushed
- Railway account (free signup at https://railway.app/)

## Step 1: Prepare Your Code (2 minutes)

```bash
# Ensure code is committed and pushed to GitHub
git status
git add .
git commit -m "Ready for deployment"
git push origin main
```

## Step 2: Create Production Environment Variables

Create `backend/.env.production` (don't commit this):

```env
# Node environment
NODE_ENV=production

# Port (Railway will set this)
PORT=3001

# Database (Railway provides this)
DATABASE_URL=postgresql://postgres:password@host:5432/internshipdb?schema=public

# Security - GENERATE A NEW STRING
JWT_SECRET=your-very-long-random-secret-string-32-characters-minimum-do-not-share

# Cloudinary (if using image uploads)
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (if using nodemailer)
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

# Frontend URL (for CORS)
FRONTEND_URL=https://your-frontend-domain.vercel.app
```

## Step 3: Deploy Backend (5 minutes)

### Option A: Using Railway Web Dashboard (Easiest)

1. Go to https://railway.app/
2. Click **"New Project"**
3. Select **"Deploy from GitHub"**
4. Authorize Railway to access GitHub
5. Select your repository
6. Railway auto-detects Node.js project
7. Click **"Deploy"**

That's it! Your backend is live! 🎉

### Option B: Using Railway CLI

```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login
railway login

# 3. Create new project
cd backend
railway init

# 4. Add environment variables
railway variables set DATABASE_URL "postgresql://..."
railway variables set JWT_SECRET "your_secret"
railway variables set NODE_ENV "production"

# 5. Deploy
railway up

# 6. Get your URL
railway open
```

## Step 4: Set Up Database (3 minutes)

In Railway Dashboard:

1. Click **"Add Service"**
2. Select **"PostgreSQL"**
3. Railway creates database automatically
4. Copy `DATABASE_URL` from PostgreSQL service settings
5. Add to your backend environment variables
6. Database is automatically linked! ✅

## Step 5: Run Database Migrations

```bash
# Option 1: Via Railway CLI
railway run npx prisma migrate deploy

# Option 2: Via Railway Dashboard
# - Click "Terminal"
# - Run: npx prisma migrate deploy

# Or use prisma studio to verify
railway run npx prisma studio
```

## Step 6: Deploy Frontend (3 minutes)

### Go to Vercel

1. Visit https://vercel.com/
2. Click **"New Project"**
3. Select your GitHub repository
4. Framework: **React**
5. Root Directory: **Frontend**
6. Build Command: **npm run build**
7. Output Directory: **dist**
8. Set Environment Variable:
   - `VITE_API_URL=https://your-railway-backend.up.railway.app`
9. Click **"Deploy"**

Frontend is now live! 🎉

## Step 7: Update Frontend to Use Deployed API

In `Frontend/src/` find where API calls are made:

```javascript
// Before
const API_URL = "http://localhost:3001";

// After (create a config file)
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

// Or use your deployed backend URL
const API_URL = "https://your-backend-railway.up.railway.app";
```

## Step 8: Test Everything

```
1. Open your Vercel frontend URL
2. Make a test API call
3. Check for CORS errors in console
4. If CORS error, update backend .env:
   FRONTEND_URL=https://your-frontend.vercel.app
5. Restart backend deployment
```

## ✅ You're Done!

Your app is now live! Here are your URLs:

```
Backend:  https://your-app-backend.up.railway.app
Frontend: https://your-app.vercel.app
Database: Hosted on Railway PostgreSQL
```

## 📱 Next: Deploy Mobile App

```bash
# For testing immediately
cd Mobile-App
npm install
npm start
# Scan QR with Expo Go app

# For App Store/Play Store
eas build --platform ios
eas build --platform android
```

## 🐛 Troubleshooting

### Backend Shows Error

```bash
# View logs in Railway dashboard
# Or via CLI:
railway logs

# Check environment variables are set
railway variables
```

### Frontend Can't Connect to API

```
1. Check CORS: Does frontend URL match BACKEND_URL?
2. Check API endpoint in frontend .env files
3. Check backend is running: curl https://your-backend.up.railway.app/
```

### Database Connection Failed

```bash
# Verify DATABASE_URL is set
railway variables

# Test connection
railway run npx prisma studio

# Run migrations if needed
railway run npx prisma migrate deploy
```

### Port Issues

- Railway auto-assigns PORT env variable
- Don't hardcode port, use: `process.env.PORT || 3001`

## 💾 Automatic Deployments

Every time you push to GitHub:

```bash
git push origin main
```

Railway automatically redeploys! ✨

## 📊 Costs

- **Backend**: $5/month (Hobby tier)
- **Database**: $5/month
- **Frontend**: Free (Vercel Hobby)
- **Total**: ~$10/month

## 🔄 Rollback (if needed)

In Railway Dashboard:

1. Go to Deployments
2. Select previous deployment
3. Click "Rollback"

## 🎯 What's Next

1. **Configure custom domain** (both services support this)
2. **Set up email sending** (add SendGrid or similar)
3. **Enable CDN** for images (Cloudinary already configured)
4. **Set up monitoring** (Railway has built-in logs)
5. **Database backups** (Railway handles automatically)

---

**Questions?** Check the full [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)

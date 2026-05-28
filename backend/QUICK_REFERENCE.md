# PostgreSQL Migration Quick Reference

## 🎯 Quick Start (5 minutes)

```bash
# 1. Install PostgreSQL driver
cd backend
npm install pg

# 2. Create .env file
cat > .env << 'EOF'
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=internshipdb
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/internshipdb?schema=public
JWT_SECRET=your_jwt_secret_here
PORT=3001
NODE_ENV=development
EOF

# 3. Sync database schema
npx prisma db push

# 4. Start application
npm run dev
```

## 🔧 Common Commands

### Database Setup

```bash
# Push Prisma schema to PostgreSQL
npx prisma db push

# Create a migration
npx prisma migrate dev --name migration_name

# View database in browser UI
npx prisma studio

# Reset database (deletes all data)
npx prisma migrate reset
```

### Development

```bash
# Start dev server
npm run dev

# Check for TypeScript errors
npx tsc --noEmit

# Test database connection
node -e "import db from './config/postgres.js'; console.log('Ready')"
```

### Production Deployment

```bash
# Install dependencies
npm install

# Apply migrations
npx prisma migrate deploy

# Start server
npm start
```

## 📊 Environment Variables

**Development (.env):**

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=local_password
DB_NAME=internshipdb
DATABASE_URL=postgresql://postgres:local_password@localhost:5432/internshipdb?schema=public
NODE_ENV=development
```

**Production (Set in hosting environment):**

```env
DATABASE_URL=postgresql://username:password@prod-host:5432/internshipdb?schema=public
NODE_ENV=production
JWT_SECRET=your_strong_secret
```

## ❌ Removed Files

- `config/mysql.js` - Old MySQL config (can be deleted)
- `mysql2` from package.json - Old MySQL driver dependency

## ✅ New Files

- `config/postgres.js` - PostgreSQL connection pool
- `.env.example` - Environment template
- `POSTGRES_MIGRATION_GUIDE.md` - Full documentation
- `MIGRATION_CHECKLIST.md` - This checklist

## 🐛 Debugging

### Connection not working?

```bash
# Test PostgreSQL connection
psql -h localhost -U postgres -d internshipdb

# Check environment
echo "Database URL: $DATABASE_URL"
echo "Host: $DB_HOST"
```

### Queries failing?

```bash
# Enable Prisma debug logging
export DEBUG="prisma:*"
npm run dev

# Check postgres.js conversion logic for custom SQL issues
```

### Schema out of sync?

```bash
# See what needs to be changed
npx prisma migrate status

# Create new migration
npx prisma migrate dev
```

## 📈 Performance Tips

1. **Connection Pooling**: Already configured (max 10 connections)
2. **Prepared Statements**: Automatically used via parameterized queries
3. **Indexes**: Defined in Prisma schema with `@@index`
4. **Migrations**: Use `npx prisma migrate` for tracked changes

## 🔐 Security Notes

1. **Never commit .env** - Always use .env.example as template
2. **Use strong passwords** - Especially in production
3. **Use environment variables** - For all sensitive data
4. **Update regularly** - Keep dependencies current with `npm update`

## 📱 Frontend & Mobile App

No changes needed to:

- `Frontend/` - React app (already using backend API)
- `Mobile-App/` - React Native app (already using backend API)

Just ensure they point to the correct API endpoint.

## 🆘 Getting Help

Check in order:

1. `POSTGRES_MIGRATION_GUIDE.md` - Comprehensive guide
2. `backend/config/postgres.js` - Source of truth for SQL conversion
3. `backend/.env.example` - Configuration reference
4. PostgreSQL docs: https://www.postgresql.org/docs/

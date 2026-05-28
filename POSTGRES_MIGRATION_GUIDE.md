# PostgreSQL Migration Guide

## Overview

This guide walks through migrating from MySQL to PostgreSQL using Prisma.

## What Changed

### 1. Database Driver

- **Before**: `mysql2` package
- **After**: `pg` package

### 2. Configuration Files

- **Old**: `config/mysql.js`
- **New**: `config/postgres.js`

### 3. Import Statements

All files importing from `'../config/mysql.js'` need to be updated.

## Migration Steps

### Step 1: Install PostgreSQL Driver

```bash
npm install pg
npm uninstall mysql2  # Remove old MySQL driver
```

### Step 2: Set up Environment Variables

Create a `.env` file in the `backend` directory with:

```env
# PostgreSQL Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password_here
DB_NAME=internshipdb

# Prisma Database URL for PostgreSQL
DATABASE_URL=postgresql://postgres:your_password_here@localhost:5432/internshipdb?schema=public

# JWT Secret
JWT_SECRET=your_jwt_secret_here

# Other configurations
PORT=3001
NODE_ENV=development
```

### Step 3: Update All Import Statements

Find all files with:

```javascript
import db from "../config/mysql.js";
```

Replace with:

```javascript
import db from "../config/postgres.js";
```

**Files to update:**

- `controller/adminDashboardController.js`
- `controller/companyController.js`
- `controller/companyMentorController.js`
- `controller/evaluatorController.js`
- `controller/facultyController.js`
- `controller/mentorController.js`
- `controller/notificationController.js`
- `controller/studentController.js`
- `controller/UILcontroller.js`
- `middleware/auth.js`
- `middleware/changePassword.js`
- `middleware/login.js`
- `middleware/register.js`
- `middleware/Maintenance.js`
- `utils/academicYear.js`
- `utils/companyMentorFeedbackReminder.js`
- `utils/companyMentorSchema.js`
- `utils/companyRatingSchema.js`
- `utils/internshipEvaluationSchema.js`
- `utils/mentorAssignmentHistorySchema.js`

### Step 4: Run Prisma Migrations (if needed)

If you have schema changes, generate migrations:

```bash
npx prisma migrate dev --name init
```

Or push schema directly to PostgreSQL:

```bash
npx prisma db push
```

### Step 5: Update Database Connection

When running the application:

```bash
npm run dev
```

Or for production:

```bash
npm start
```

The application will automatically connect to PostgreSQL using the `.env` configuration.

## Automatic SQL Conversion

The new `postgres.js` configuration automatically handles:

1. **Parameter Binding**: Converts `?` to `$1`, `$2`, etc.
2. **Identifiers**: Converts backticks (`` ` ``) to double quotes (`"`)
3. **MySQL Functions**:
   - `SHOW TABLES LIKE ?` → PostgreSQL information schema query
   - `SHOW COLUMNS FROM table` → PostgreSQL information schema query
4. **Error Handling**: Converts PostgreSQL error codes to MySQL equivalents for code compatibility

## Important Notes

⚠️ **The database wrapper is backward compatible!**

- Existing error handling code checking for `ER_DUP_ENTRY`, `ER_NO_SUCH_TABLE`, etc. will still work
- Raw queries using MySQL syntax will be automatically converted

## Verifying the Migration

1. **Check environment variables**:

   ```bash
   echo $DATABASE_URL  # Should show PostgreSQL connection string
   ```

2. **Test connection**:

   ```bash
   npm run dev
   # You should see: ✅ PostgreSQL pool connected!
   ```

3. **Test Prisma**:
   ```bash
   npx prisma studio
   ```

## Postgres Installation (if needed)

### Windows:

- Download from https://www.postgresql.org/download/windows/
- During installation, remember the password you set for the `postgres` user

### macOS:

```bash
brew install postgresql@16
brew services start postgresql@16
```

### Linux (Ubuntu):

```bash
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start
```

### Docker (Recommended for development):

```bash
docker run --name internship-postgres \
  -e POSTGRES_PASSWORD=your_password \
  -e POSTGRES_DB=internshipdb \
  -p 5432:5432 \
  -d postgres:16
```

## Troubleshooting

### Connection Refused

- Ensure PostgreSQL is running on your machine
- Check DB_HOST, DB_PORT, DB_USER, DB_PASSWORD in .env
- Verify the database `internshipdb` exists

### Error: "ER_NO_SUCH_TABLE"

- Run `npx prisma db push` to ensure schema is synchronized
- Check that migrations have been applied

### Query Errors

- The automatic SQL conversion handles most cases
- If you see PostgreSQL-specific errors, the SQL conversion may need adjustment
- Report the error in the conversion logic for further fixing

## Production Deployment

For production:

1. **Use Environment Variables** - Set all DB credentials in your hosting environment
2. **Connection Pooling** - The configuration uses a pool with max 10 connections (adjustable)
3. **Prisma** - Use `npx prisma migrate deploy` in production
4. **Database URL Format**:
   ```
   postgresql://[user]:[password]@[host]:[port]/[database]?schema=public
   ```

## Files Configuration

- **Prisma Config**: `backend/prisma/schema.prisma` - Already configured for PostgreSQL
- **DB Config**: `backend/config/postgres.js` - New PostgreSQL connection pool
- **Environment**: `backend/.env` - Your local configuration (not committed to git)
- **Environment Template**: `backend/.env.example` - Template for team members

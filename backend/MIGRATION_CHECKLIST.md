# PostgreSQL Migration Checklist

## ✅ Completed Migrations

### Configuration Files Created

- ✅ `backend/config/postgres.js` - PostgreSQL connection pool with SQL conversion
- ✅ `backend/.env.example` - Environment variables template
- ✅ `backend/prisma/schema.prisma` - Updated with DATABASE_URL

### Package Dependencies

- ✅ Updated `package.json` - Replaced `mysql2` with `pg`

### Database Imports Updated

- ✅ `backend/utils/academicYear.js`
- ✅ `backend/middleware/auth.js`
- ✅ `backend/controller/adminDashboardController.js`
- ✅ `backend/middleware/changePassword.js`
- ✅ `backend/controller/companyController.js`
- ✅ `backend/middleware/login.js`
- ✅ `backend/controller/companyMentorController.js`
- ✅ `backend/utils/companyMentorFeedbackReminder.js`
- ✅ `backend/middleware/Maintenance.js`
- ✅ `backend/controller/evaluatorController.js`
- ✅ `backend/utils/companyMentorSchema.js`
- ✅ `backend/middleware/register.js`
- ✅ `backend/utils/companyRatingSchema.js`
- ✅ `backend/controller/facultyController.js`
- ✅ `backend/controller/mentorController.js`
- ✅ `backend/controller/notificationController.js`
- ✅ `backend/controller/studentController.js`
- ✅ `backend/utils/internshipEvaluationSchema.js`
- ✅ `backend/controller/UILcontroller.js`
- ✅ `backend/utils/mentorAssignmentHistorySchema.js`

### Documentation Created

- ✅ `POSTGRES_MIGRATION_GUIDE.md` - Comprehensive migration guide
- ✅ `backend/scripts/migrate-to-postgres.js` - Auto-migration script

## 🚀 Next Steps to Complete

### Step 1: Install PostgreSQL (if not already installed)

**Windows:**

- Download: https://www.postgresql.org/download/windows/
- Remember the password during installation

**macOS:**

```bash
brew install postgresql@16
brew services start postgresql@16
```

**Linux (Ubuntu):**

```bash
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start
```

**Docker (Recommended):**

```bash
docker run --name internship-postgres \
  -e POSTGRES_PASSWORD=your_secure_password \
  -e POSTGRES_DB=internshipdb \
  -p 5432:5432 \
  -d postgres:16
```

### Step 2: Update Dependencies

```bash
cd backend
npm install  # Install pg package
npm uninstall mysql2  # Remove MySQL driver
```

### Step 3: Create .env File

Copy `.env.example` to `.env` and update with your PostgreSQL credentials:

```bash
cp .env.example .env
```

Then edit `.env` with your values:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=internshipdb
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/internshipdb?schema=public
JWT_SECRET=your_jwt_secret_here
```

### Step 4: Sync Database Schema

```bash
cd backend
npx prisma db push  # Push existing schema to PostgreSQL
# OR
npx prisma migrate dev --name init  # Create initial migration
```

### Step 5: Start the Application

```bash
npm run dev  # Development
# OR
npm start   # Production
```

You should see:

```
✅ PostgreSQL pool connected!
```

### Step 6: Verify Everything Works

1. Check the console shows PostgreSQL connection
2. Test an API endpoint to ensure queries work
3. Run `npx prisma studio` to browse the database

## 📝 Notes on Automatic Conversions

The new `postgres.js` automatically handles:

| MySQL                     | PostgreSQL        | Auto-Converted |
| ------------------------- | ----------------- | -------------- |
| Parameter: `?`            | `$1, $2, ...`     | ✅ Yes         |
| Identifiers: `` ` ``      | `"`               | ✅ Yes         |
| `SHOW TABLES LIKE ?`      | Info schema query | ✅ Yes         |
| `SHOW COLUMNS FROM table` | Info schema query | ✅ Yes         |
| Error: `ER_DUP_ENTRY`     | `23505`           | ✅ Mapped      |
| Error: `ER_NO_SUCH_TABLE` | `42P01`           | ✅ Mapped      |

**All existing error handling code will continue to work!**

## ⚠️ Troubleshooting

### Connection Issues

```bash
# Test command line connection
psql -h localhost -U postgres -d internshipdb

# Check env variables
echo $DATABASE_URL
```

### Schema Issues

```bash
# View current Prisma schema
npx prisma introspect

# Reset database (⚠️ Deletes all data)
npx prisma migrate reset
```

### Query Errors

- Most MySQL queries are auto-converted
- Check postgres.js for conversion logic
- Report specific SQL errors for further fixes

## 🔄 Migration Timeline

- **Phase 1 (Complete)**: Infrastructure setup
  - ✅ PostgreSQL config created
  - ✅ npm dependencies updated
  - ✅ All imports migrated
  - ✅ Environment template created

- **Phase 2 (Next)**: Local testing
  - Install PostgreSQL locally
  - Set up .env file
  - Test with `npm run dev`

- **Phase 3 (Optional)**: Production deployment
  - Deploy PostgreSQL database
  - Update production .env
  - Deploy updated application code

## 📚 Resources

- PostgreSQL Docs: https://www.postgresql.org/docs/
- Prisma Docs: https://www.prisma.io/docs/
- Node.js pg driver: https://node-postgres.com/
- Node.js pg query builder: https://node-postgres.com/features/queries

## ❓ Questions?

Refer to:

1. `POSTGRES_MIGRATION_GUIDE.md` - Detailed guide
2. `backend/config/postgres.js` - SQL conversion logic
3. `backend/.env.example` - Environment setup

---

**Last Updated**: 2024
**Status**: Ready for local testing

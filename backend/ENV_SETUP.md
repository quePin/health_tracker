# Environment Variables Setup Guide

## 📋 What You Need in Your .env File

Create a `.env` file in the `backend/` directory with the following variables:

```env
# ============================================
# DATABASE CONFIGURATION
# ============================================
DB_HOST=localhost                    # Your PostgreSQL server hostname
DB_PORT=5432                         # PostgreSQL port (default: 5432)
DB_USERNAME=postgres                 # Your PostgreSQL username
DB_PASSWORD=your_postgres_password   # Your PostgreSQL password
DB_DATABASE=healthtrack               # Database name (create it first)

# ============================================
# JWT AUTHENTICATION
# ============================================
JWT_SECRET=your-secret-key-change-in-production-minimum-32-characters
# Generate a secure secret: openssl rand -base64 32
JWT_EXPIRES_IN=7d                    # Token expiration (7d, 24h, 1h, etc.)

# ============================================
# SERVER CONFIGURATION
# ============================================
PORT=3001                            # Backend API port
NODE_ENV=development                 # Environment: development, production

# ============================================
# CORS CONFIGURATION
# ============================================
FRONTEND_URL=http://localhost:3000   # Your Next.js frontend URL
```

## 🔧 Setup Steps

### 1. Create the .env File

```bash
cd backend
cp .env.example .env
```

### 2. Edit .env File

Open `.env` and update with your actual values:

```bash
# For Linux/Mac
nano .env

# For Windows
notepad .env
```

### 3. Database Setup

#### Create PostgreSQL Database:
```bash
# Using psql command
psql -U postgres
CREATE DATABASE healthtrack;
\q

# Or using createdb command
createdb -U postgres healthtrack
```

#### Verify Connection:
Test your database connection with the credentials in your `.env`:
```bash
psql -h localhost -U postgres -d healthtrack
```

### 4. Generate JWT Secret

**Important**: Generate a strong, random secret for production:

```bash
# Linux/Mac
openssl rand -base64 32

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Copy the output and use it as your `JWT_SECRET` value.

### 5. Verify Configuration

Check that your `.env` file has all required variables:

```bash
# Linux/Mac
cat .env | grep -E "^[A-Z_]+" | cut -d '=' -f 1

# Expected output:
# DB_HOST
# DB_PORT
# DB_USERNAME
# DB_PASSWORD
# DB_DATABASE
# JWT_SECRET
# JWT_EXPIRES_IN
# PORT
# NODE_ENV
# FRONTEND_URL
```

## ✅ Verification Checklist

- [ ] `.env` file created in `backend/` directory
- [ ] Database credentials are correct
- [ ] PostgreSQL database `healthtrack` exists
- [ ] `JWT_SECRET` is set (minimum 32 characters for production)
- [ ] `FRONTEND_URL` matches your Next.js app URL
- [ ] `PORT` doesn't conflict with other services

## 🚨 Common Issues

### Issue: Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution**: 
- Ensure PostgreSQL is running: `sudo service postgresql status`
- Check credentials in `.env`
- Verify database exists: `psql -l`

### Issue: Authentication Error
```
Error: Invalid JWT secret
```
**Solution**: 
- Ensure `JWT_SECRET` is set in `.env`
- Secret should be at least 32 characters
- Restart the server after changing `.env`

### Issue: CORS Error
```
Access to fetch blocked by CORS policy
```
**Solution**: 
- Verify `FRONTEND_URL` in `.env` matches your frontend URL exactly
- Include protocol: `http://` or `https://`
- Restart server after changing `.env`

## 🔒 Security Notes

1. **Never commit `.env` to Git** - It's already in `.gitignore`
2. **Use strong secrets in production** - Generate with `openssl rand -base64 32`
3. **Rotate secrets regularly** - Change `JWT_SECRET` periodically
4. **Use different values for development and production**

## 📝 Environment-Specific Values

### Development:
```env
NODE_ENV=development
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
```

### Production:
```env
NODE_ENV=production
JWT_EXPIRES_IN=24h
FRONTEND_URL=https://yourdomain.com
JWT_SECRET=<strong-random-secret-32-chars-minimum>
```

## 🎯 Quick Start

1. Copy `.env.example` to `.env`
2. Fill in your PostgreSQL credentials
3. Generate and set `JWT_SECRET`
4. Create the database: `createdb healthtrack`
5. Start the server: `npm run start:dev`

Your backend should now connect successfully! 🚀


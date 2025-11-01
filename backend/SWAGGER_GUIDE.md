# Swagger API Documentation Guide

## 🎯 Overview

This backend includes comprehensive Swagger/OpenAPI documentation for all endpoints. Swagger UI provides an interactive interface to test and explore all API endpoints.

## 📚 Accessing Swagger UI

### Step 1: Start the Backend Server
```bash
cd backend
npm run start:dev
```

### Step 2: Open Swagger UI
Navigate to:
```
http://localhost:3001/api
```

You'll see a beautifully organized API documentation with all endpoints grouped by tags.

## 🔐 Authentication in Swagger

### Method 1: Using the Authorize Button

1. **Login First**: 
   - Find `POST /auth/login` in the Authentication section
   - Click "Try it out"
   - Enter credentials:
     ```json
     {
       "email": "admin@healthtrack.app",
       "password": "admin123",
       "role": "Admin"
     }
     ```
   - Click "Execute"
   - **Copy the `access_token` from the response**

2. **Authorize**:
   - Click the green **"Authorize"** button at the top of Swagger UI
   - In the "JWT-auth" field, paste your `access_token`
   - Click "Authorize"
   - Click "Close"

Now all protected endpoints will automatically include your token!

### Method 2: Manual Token Entry

If you already have a token:
1. Click "Authorize"
2. Paste token in "JWT-auth" field
3. Click "Authorize"

## 📖 Using Swagger UI

### Exploring Endpoints

1. **Browse by Tags**: Endpoints are organized into:
   - Authentication
   - Users
   - Programs
   - Patients
   - Medications
   - Dispensations
   - Sessions
   - Attendance
   - Activity Logs
   - Dashboard
   - Reports

2. **Expand Endpoint**: Click on any endpoint to see:
   - Description
   - Parameters (path, query, body)
   - Request body schema
   - Response examples
   - Status codes

### Testing Endpoints

1. **Click "Try it out"** on any endpoint
2. **Fill in parameters**:
   - Path parameters (e.g., `:id`)
   - Query parameters (e.g., `?search=test`)
   - Request body (for POST/PATCH requests)
3. **Click "Execute"**
4. **View Response**:
   - Response code (200, 404, etc.)
   - Response body
   - Response headers

### Example: Creating a Program

1. Navigate to **Programs** section
2. Click on `POST /programs`
3. Click "Try it out"
4. Fill in the request body:
   ```json
   {
     "name": "Mental Health Support",
     "type": "Mental Health",
     "description": "Weekly group sessions",
     "sessionFreq": "weekly"
   }
   ```
5. Click "Execute"
6. View the response with the created program

## 🎨 Swagger Features

### Interactive Testing
- Test endpoints directly from the browser
- No need for Postman or cURL
- See responses immediately

### Schema Validation
- Request bodies are validated
- See required vs optional fields
- Get validation error messages

### Response Examples
- See example responses for success and error cases
- Understand response structure
- Check status codes

### Authentication Flow
- Easy token management
- Auto-injection in requests
- Test protected endpoints easily

## 📋 Endpoint Documentation

All endpoints include:
- ✅ **Operation Summary**: Brief description
- ✅ **Detailed Description**: What the endpoint does
- ✅ **Parameters**: Path, query, and body parameters
- ✅ **Request Schema**: Body structure with examples
- ✅ **Response Codes**: All possible status codes
- ✅ **Response Examples**: Example response bodies

## 🔍 Key Endpoints to Test

### 1. Authentication Flow
```
POST /auth/login → Get token
GET /auth/profile → Test protected endpoint
```

### 2. Programs
```
GET /programs → List all
POST /programs → Create new
GET /programs/:id → Get details
```

### 3. Patients
```
POST /patients → Create patient
POST /patients/:id/enroll → Enroll in program
GET /patients/:id/stats → Get statistics
```

### 4. Dispensations (Test Duplicate Prevention!)
```
POST /dispensations → Record dispensation
POST /dispensations → Try again (should fail - duplicate prevention!)
GET /dispensations/patient/:id/history → View history
```

### 5. Attendance
```
POST /attendance → Mark attendance
GET /attendance/statistics → Get stats
```

## 💡 Tips

1. **Save Token**: After login, save your token - it's valid for 7 days by default
2. **Test Scenarios**: Create test data, then try different operations
3. **Error Handling**: Try invalid data to see error responses
4. **Filters**: Test query parameters to see filtered results
5. **Bulk Operations**: Test bulk attendance updates

## 🐛 Troubleshooting

### Swagger UI Not Loading
- Check server is running on correct port
- Verify URL: `http://localhost:3001/api`
- Check browser console for errors

### Authorization Not Working
- Ensure token is valid (not expired)
- Check token format: `Bearer <token>`
- Try logging in again to get fresh token

### Endpoints Not Visible
- Refresh the page
- Check server logs for errors
- Verify all modules are properly imported

## 📸 Screenshots Reference

After starting the server, you should see:
- Organized endpoint groups
- Green "Authorize" button at top
- Each endpoint expandable with details
- "Try it out" buttons for testing

## 🚀 Next Steps

1. ✅ Explore all endpoints in Swagger
2. ✅ Test authentication flow
3. ✅ Create test data
4. ✅ Test duplicate prevention
5. ✅ Integrate with frontend

---

**Happy API Testing! 📚✨**


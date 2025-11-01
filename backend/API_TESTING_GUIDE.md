# HealthTrack API Testing Guide

This guide provides step-by-step instructions for testing all API endpoints using Swagger UI, Postman, or cURL.

## 📋 Table of Contents
1. [Setup](#setup)
2. [Accessing Swagger UI](#accessing-swagger-ui)
3. [Authentication Flow](#authentication-flow)
4. [Testing Endpoints](#testing-endpoints)
5. [Postman Collection](#postman-collection)
6. [cURL Examples](#curl-examples)

---

## 🔧 Setup

### Prerequisites
- Backend server running on `http://localhost:3001`
- PostgreSQL database created and configured
- Environment variables set in `.env` file

### Required Environment Variables (.env)
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=healthtrack
JWT_SECRET=your-secret-key-change-in-production-minimum-32-characters
JWT_EXPIRES_IN=7d
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

---

## 📚 Accessing Swagger UI

1. Start the backend server:
   ```bash
   cd backend
   npm run start:dev
   ```

2. Open your browser and navigate to:
   ```
   http://localhost:3001/api
   ```

3. Swagger UI will display all available endpoints organized by tags.

---

## 🔐 Authentication Flow

### Step 1: Login
1. In Swagger UI, find the **Authentication** section
2. Click on `POST /auth/login`
3. Click "Try it out"
4. Use one of these test accounts:
   ```json
   {
     "email": "admin@healthtrack.app",
     "password": "admin123",
     "role": "Admin"
   }
   ```
   Or:
   ```json
   {
     "email": "staff@healthtrack.app",
     "password": "staff123",
     "role": "Healthcare Staff"
   }
   ```
5. Click "Execute"
6. **Copy the `access_token` from the response** - you'll need this for all other requests

### Step 2: Authorize in Swagger
1. Click the **"Authorize"** button at the top of Swagger UI
2. In the "JWT-auth" field, paste your `access_token`
3. Click "Authorize"
4. Click "Close"

Now all protected endpoints will automatically include the token.

---

## 🧪 Testing Endpoints

### 1. Authentication Endpoints

#### Login
- **Endpoint**: `POST /auth/login`
- **Method**: Swagger UI → Authentication → POST /auth/login
- **Body**:
  ```json
  {
    "email": "admin@healthtrack.app",
    "password": "admin123",
    "role": "Admin"
  }
  ```
- **Expected Response**: 200 OK with `access_token` and `user` object

#### Register
- **Endpoint**: `POST /auth/register`
- **Body**:
  ```json
  {
    "name": "New User",
    "email": "newuser@example.com",
    "password": "password123",
    "role": "Healthcare Staff"
  }
  ```
- **Expected Response**: 201 Created with user object

#### Get Profile
- **Endpoint**: `GET /auth/profile`
- **Auth Required**: Yes (use JWT token)
- **Expected Response**: 200 OK with user profile

---

### 2. Users Endpoints (Admin Only)

#### Create User
- **Endpoint**: `POST /users`
- **Auth Required**: Yes (Admin role)
- **Body**:
  ```json
  {
    "name": "Dr. Test",
    "email": "doctor@test.com",
    "password": "password123",
    "role": "Healthcare Staff",
    "programIds": []
  }
  ```
- **Expected Response**: 201 Created

#### List Users
- **Endpoint**: `GET /users`
- **Query Params**: `?search=doctor` (optional)
- **Expected Response**: 200 OK with array of users

#### Get User by ID
- **Endpoint**: `GET /users/:id`
- **Replace**: `:id` with actual user UUID
- **Expected Response**: 200 OK with user details

#### Update User
- **Endpoint**: `PATCH /users/:id`
- **Body**:
  ```json
  {
    "name": "Updated Name",
    "status": "Inactive"
  }
  ```
- **Expected Response**: 200 OK

#### Delete User
- **Endpoint**: `DELETE /users/:id`
- **Expected Response**: 200 OK with message

---

### 3. Programs Endpoints

#### Create Program
- **Endpoint**: `POST /programs`
- **Auth Required**: Yes (Admin)
- **Body**:
  ```json
  {
    "name": "Mental Health Support",
    "type": "Mental Health",
    "description": "Weekly group sessions",
    "status": "Active",
    "sessionFreq": "weekly",
    "medicationIds": []
  }
  ```
- **Expected Response**: 201 Created

#### List Programs
- **Endpoint**: `GET /programs`
- **Query Params**: 
  - `?type=Mental Health`
  - `?status=Active`
  - `?search=mental`
  - `?startDate=2025-01-01&endDate=2025-12-31`
- **Expected Response**: 200 OK with array

#### Get Program Details
- **Endpoint**: `GET /programs/:id`
- **Expected Response**: 200 OK with program details

---

### 4. Patients Endpoints

#### Create Patient
- **Endpoint**: `POST /patients`
- **Body**:
  ```json
  {
    "fullName": "John Doe",
    "dateOfBirth": "1990-01-15",
    "gender": "Male",
    "contactNumber": "+250 700 000 000",
    "email": "john@example.com",
    "address": "123 Main St",
    "emergencyContact": "+250 700 000 001"
  }
  ```
- **Expected Response**: 201 Created

#### Enroll Patient
- **Endpoint**: `POST /patients/:id/enroll`
- **Body**:
  ```json
  {
    "patientId": "patient-uuid",
    "programId": "program-uuid",
    "assignedStaffId": "staff-uuid",
    "enrollmentDate": "2025-01-15"
  }
  ```
- **Expected Response**: 200 OK

#### List Patients
- **Endpoint**: `GET /patients`
- **Query Params**: 
  - `?search=john`
  - `?programId=program-uuid`
  - `?status=Active`
- **Expected Response**: 200 OK

---

### 5. Medications Endpoints

#### Create Medication (Admin Only)
- **Endpoint**: `POST /medications`
- **Body**:
  ```json
  {
    "name": "Sertraline",
    "dosage": "50mg",
    "frequency": "Daily",
    "status": "Active",
    "programIds": []
  }
  ```
- **Expected Response**: 201 Created

#### List Medications
- **Endpoint**: `GET /medications`
- **Query Params**: `?search=sertraline`
- **Expected Response**: 200 OK

---

### 6. Dispensations Endpoints (With Duplicate Prevention)

#### Record Dispensation
- **Endpoint**: `POST /dispensations`
- **Body**:
  ```json
  {
    "patientId": "patient-uuid",
    "medicationId": "medication-uuid",
    "programId": "program-uuid",
    "dispensedAt": "2025-01-15T09:00:00Z",
    "notes": "Patient confirmed"
  }
  ```
- **Expected Response**: 201 Created
- **Duplicate Test**: Try the same request again within the frequency window (daily/monthly) - should return 400 Bad Request

#### Get Patient Medication History
- **Endpoint**: `GET /dispensations/patient/:patientId/history`
- **Expected Response**: 200 OK with history array

#### Get Pending Dispensations
- **Endpoint**: `GET /dispensations/pending`
- **Expected Response**: 200 OK

#### Get Overdue Count
- **Endpoint**: `GET /dispensations/overdue/count`
- **Expected Response**: 200 OK with count

---

### 7. Sessions Endpoints

#### Create Session
- **Endpoint**: `POST /sessions`
- **Body**:
  ```json
  {
    "programId": "program-uuid",
    "scheduledDate": "2025-01-20T10:00:00Z",
    "frequency": "weekly",
    "location": "Room 101",
    "notes": "Group session"
  }
  ```
- **Expected Response**: 201 Created

#### List Sessions
- **Endpoint**: `GET /sessions`
- **Query Params**: 
  - `?programId=uuid`
  - `?frequency=daily|weekly|monthly`
  - `?status=Scheduled`
  - `?startDate=2025-01-01&endDate=2025-12-31`

---

### 8. Attendance Endpoints

#### Mark Attendance
- **Endpoint**: `POST /attendance`
- **Body**:
  ```json
  {
    "sessionId": "session-uuid",
    "attendances": [
      {
        "patientId": "patient-uuid",
        "status": "Present",
        "checkInTime": "2025-01-20T10:05:00Z",
        "notes": "On time"
      }
    ]
  }
  ```
- **Expected Response**: 201 Created

#### Get Attendance Statistics
- **Endpoint**: `GET /attendance/statistics`
- **Query Params**: 
  - `?programId=uuid`
  - `?startDate=2025-01-01&endDate=2025-12-31`
- **Expected Response**: 200 OK with statistics

---

### 9. Dashboard Endpoints

#### Get Metrics
- **Endpoint**: `GET /dashboard/metrics`
- **Expected Response**: 
  ```json
  {
    "totalPrograms": 8,
    "activePatients": 128,
    "pendingMedications": 12,
    "overdueSessions": 3
  }
  ```

#### Get Programs Overview
- **Endpoint**: `GET /dashboard/programs-overview`
- **Expected Response**: Array of programs with patient counts

---

### 10. Reports Endpoints (Admin Only)

#### Patient Report
- **Endpoint**: `GET /reports/patient`
- **Query Params**: `?programId=uuid&startDate=2025-01-01&endDate=2025-12-31`

#### Program Report
- **Endpoint**: `GET /reports/program`

#### Medication Report
- **Endpoint**: `GET /reports/medication`

#### Attendance Report
- **Endpoint**: `GET /reports/attendance`

---

## 📬 Postman Collection

### Import Steps:
1. Open Postman
2. Click "Import"
3. Create a new collection manually or use these endpoints:

### Environment Variables:
Create a Postman environment with:
- `base_url`: `http://localhost:3001`
- `token`: (set after login)

### Pre-request Script (for collection):
```javascript
pm.environment.set("token", pm.response.json().access_token);
```

---

## 🔧 cURL Examples

### Login
```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@healthtrack.app",
    "password": "admin123",
    "role": "Admin"
  }'
```

### Get Programs (with token)
```bash
TOKEN="your-access-token-here"

curl -X GET http://localhost:3001/programs \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"
```

### Create Program
```bash
curl -X POST http://localhost:3001/programs \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Program",
    "type": "Mental Health",
    "description": "Test description",
    "sessionFreq": "weekly"
  }'
```

### Record Medication Dispensation
```bash
curl -X POST http://localhost:3001/dispensations \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "patient-uuid",
    "medicationId": "medication-uuid",
    "programId": "program-uuid",
    "dispensedAt": "2025-01-15T09:00:00Z"
  }'
```

---

## ⚠️ Common Issues & Solutions

### Issue: 401 Unauthorized
- **Solution**: Make sure you've authorized in Swagger or included the Bearer token

### Issue: 403 Forbidden
- **Solution**: You need Admin role for this endpoint. Login as admin user.

### Issue: 400 Bad Request (Duplicate Dispensation)
- **Solution**: This is expected! The system prevents duplicate medication dispensations based on frequency.

### Issue: Database Connection Error
- **Solution**: Check PostgreSQL is running and `.env` credentials are correct

---

## 📝 Testing Checklist

- [ ] Login with admin account
- [ ] Login with staff account
- [ ] Create a new user (Admin only)
- [ ] Create a program (Admin only)
- [ ] Create a patient
- [ ] Enroll patient in program
- [ ] Create a medication (Admin only)
- [ ] Record medication dispensation
- [ ] Try duplicate dispensation (should fail)
- [ ] Create a session
- [ ] Mark attendance
- [ ] View dashboard metrics
- [ ] Generate a report (Admin only)

---

## 🎯 Next Steps

1. Test all endpoints using Swagger UI
2. Integrate with frontend application
3. Set up automated tests
4. Monitor API performance

---

**Happy Testing! 🚀**


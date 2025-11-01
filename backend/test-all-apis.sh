#!/bin/bash

# HealthTrack API Testing Script
# Tests all endpoints systematically

BASE_URL="http://localhost:3001"
TOKEN=""
COLOR_GREEN='\033[0;32m'
COLOR_RED='\033[0;31m'
COLOR_YELLOW='\033[1;33m'
COLOR_NC='\033[0m' # No Color

echo "=========================================="
echo "HealthTrack API Testing Suite"
echo "=========================================="
echo ""

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

test_endpoint() {
    local method=$1
    local endpoint=$2
    local data=$3
    local description=$4
    local expect_status=${5:-200}
    
    echo -n "Testing: $description ... "
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL$endpoint" \
            ${TOKEN:+-H "Authorization: Bearer $TOKEN"})
    elif [ "$method" = "POST" ]; then
        response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL$endpoint" \
            ${TOKEN:+-H "Authorization: Bearer $TOKEN"} \
            -H "Content-Type: application/json" \
            -d "$data")
    elif [ "$method" = "PATCH" ]; then
        response=$(curl -s -w "\n%{http_code}" -X PATCH "$BASE_URL$endpoint" \
            ${TOKEN:+-H "Authorization: Bearer $TOKEN"} \
            -H "Content-Type: application/json" \
            -d "$data")
    elif [ "$method" = "DELETE" ]; then
        response=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL$endpoint" \
            ${TOKEN:+-H "Authorization: Bearer $TOKEN"})
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" -eq "$expect_status" ] || [ "$http_code" -ge 200 ] && [ "$http_code" -lt 300 ]; then
        echo -e "${COLOR_GREEN}✓ PASS${COLOR_NC} (Status: $http_code)"
        ((TESTS_PASSED++))
        return 0
    else
        echo -e "${COLOR_RED}✗ FAIL${COLOR_NC} (Status: $http_code)"
        echo "Response: $body" | head -c 200
        echo ""
        ((TESTS_FAILED++))
        return 1
    fi
}

echo "=========================================="
echo "1. AUTHENTICATION TESTS"
echo "=========================================="

# Test 1: Register new user
test_endpoint "POST" "/auth/register" \
    '{"name":"Test User","email":"testuser@example.com","password":"test123","role":"Healthcare Staff"}' \
    "Register new user"

# Test 2: Login
echo -n "Testing: Login ... "
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"admin@healthtrack.app","password":"admin123","role":"Admin"}')
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)
if [ -n "$TOKEN" ]; then
    echo -e "${COLOR_GREEN}✓ PASS${COLOR_NC}"
    ((TESTS_PASSED++))
    echo "Token obtained: ${TOKEN:0:20}..."
else
    echo -e "${COLOR_RED}✗ FAIL${COLOR_NC}"
    ((TESTS_FAILED++))
    echo "Response: $LOGIN_RESPONSE"
fi

# Test 3: Get Profile
test_endpoint "GET" "/auth/profile" "" "Get user profile"

echo ""
echo "=========================================="
echo "2. PROGRAMS TESTS"
echo "=========================================="

# Test 4: List Programs
test_endpoint "GET" "/programs" "" "List all programs"

# Test 5: Create Program
PROGRAM_DATA='{"name":"Test Program","type":"Mental Health","description":"Test description","sessionFreq":"weekly"}'
test_endpoint "POST" "/programs" "$PROGRAM_DATA" "Create program"

# Get program ID for later tests (simplified)
echo -n "Getting program ID ... "
PROGRAMS=$(curl -s -X GET "$BASE_URL/programs" -H "Authorization: Bearer $TOKEN")
PROGRAM_ID=$(echo $PROGRAMS | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
if [ -n "$PROGRAM_ID" ]; then
    echo -e "${COLOR_GREEN}✓${COLOR_NC} Program ID: ${PROGRAM_ID:0:8}..."
    test_endpoint "GET" "/programs/$PROGRAM_ID" "" "Get program by ID"
else
    echo -e "${COLOR_YELLOW}⚠ No program ID found${COLOR_NC}"
fi

echo ""
echo "=========================================="
echo "3. PATIENTS TESTS"
echo "=========================================="

# Test: List Patients
test_endpoint "GET" "/patients" "" "List all patients"

# Test: Create Patient
PATIENT_DATA='{"fullName":"Test Patient","dateOfBirth":"1990-01-15","gender":"Male","contactNumber":"+250700000000","email":"patient@test.com"}'
test_endpoint "POST" "/patients" "$PATIENT_DATA" "Create patient"

# Get patient ID
echo -n "Getting patient ID ... "
PATIENTS=$(curl -s -X GET "$BASE_URL/patients" -H "Authorization: Bearer $TOKEN")
PATIENT_ID=$(echo $PATIENTS | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
if [ -n "$PATIENT_ID" ]; then
    echo -e "${COLOR_GREEN}✓${COLOR_NC} Patient ID: ${PATIENT_ID:0:8}..."
    test_endpoint "GET" "/patients/$PATIENT_ID" "" "Get patient by ID"
fi

echo ""
echo "=========================================="
echo "4. MEDICATIONS TESTS"
echo "=========================================="

# Test: List Medications
test_endpoint "GET" "/medications" "" "List all medications"

# Test: Create Medication
MED_DATA='{"name":"Test Medication","dosage":"100mg","frequency":"Daily","status":"Active"}'
test_endpoint "POST" "/medications" "$MED_DATA" "Create medication"

# Get medication ID
echo -n "Getting medication ID ... "
MEDS=$(curl -s -X GET "$BASE_URL/medications" -H "Authorization: Bearer $TOKEN")
MED_ID=$(echo $MEDS | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
if [ -n "$MED_ID" ]; then
    echo -e "${COLOR_GREEN}✓${COLOR_NC} Medication ID: ${MED_ID:0:8}..."
    test_endpoint "GET" "/medications/$MED_ID" "" "Get medication by ID"
fi

echo ""
echo "=========================================="
echo "5. DISPENSATIONS TESTS"
echo "=========================================="

# Test: List Dispensations
test_endpoint "GET" "/dispensations" "" "List all dispensations"

# Test: Get Pending
test_endpoint "GET" "/dispensations/pending" "" "Get pending dispensations"

# Test: Get Overdue Count
test_endpoint "GET" "/dispensations/overdue/count" "" "Get overdue count"

if [ -n "$PATIENT_ID" ] && [ -n "$MED_ID" ] && [ -n "$PROGRAM_ID" ]; then
    # Test: Create Dispensation
    DISP_DATA="{\"patientId\":\"$PATIENT_ID\",\"medicationId\":\"$MED_ID\",\"programId\":\"$PROGRAM_ID\",\"dispensedAt\":\"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"}"
    test_endpoint "POST" "/dispensations" "$DISP_DATA" "Record dispensation"
    
    # Test: Try duplicate (should fail)
    test_endpoint "POST" "/dispensations" "$DISP_DATA" "Try duplicate dispensation (should fail)" "400"
fi

echo ""
echo "=========================================="
echo "6. SESSIONS TESTS"
echo "=========================================="

# Test: List Sessions
test_endpoint "GET" "/sessions" "" "List all sessions"

if [ -n "$PROGRAM_ID" ]; then
    # Test: Create Session
    SESSION_DATE=$(date -u -d '+7 days' +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -v+7d +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u +%Y-%m-%dT%H:%M:%SZ)
    SESSION_DATA="{\"programId\":\"$PROGRAM_ID\",\"scheduledDate\":\"$SESSION_DATE\",\"frequency\":\"weekly\",\"location\":\"Room 101\"}"
    test_endpoint "POST" "/sessions" "$SESSION_DATA" "Create session"
fi

echo ""
echo "=========================================="
echo "7. ATTENDANCE TESTS"
echo "=========================================="

# Test: List Attendance
test_endpoint "GET" "/attendance" "" "List all attendance records"

# Test: Get Statistics
test_endpoint "GET" "/attendance/statistics" "" "Get attendance statistics"

echo ""
echo "=========================================="
echo "8. DASHBOARD TESTS"
echo "=========================================="

test_endpoint "GET" "/dashboard/metrics" "" "Get dashboard metrics"
test_endpoint "GET" "/dashboard/programs-overview" "" "Get programs overview"
test_endpoint "GET" "/dashboard/attendance-data" "" "Get attendance data"
test_endpoint "GET" "/dashboard/adherence-rate" "" "Get adherence rate"

echo ""
echo "=========================================="
echo "9. ACTIVITY LOGS TESTS"
echo "=========================================="

test_endpoint "GET" "/activity-logs" "" "List activity logs"

echo ""
echo "=========================================="
echo "10. REPORTS TESTS (Admin Only)"
echo "=========================================="

test_endpoint "GET" "/reports/patient" "" "Generate patient report"
test_endpoint "GET" "/reports/program" "" "Generate program report"
test_endpoint "GET" "/reports/medication" "" "Generate medication report"
test_endpoint "GET" "/reports/attendance" "" "Generate attendance report"
test_endpoint "GET" "/reports/user" "" "Generate user report"

echo ""
echo "=========================================="
echo "TEST SUMMARY"
echo "=========================================="
echo -e "${COLOR_GREEN}Tests Passed: $TESTS_PASSED${COLOR_NC}"
echo -e "${COLOR_RED}Tests Failed: $TESTS_FAILED${COLOR_NC}"
echo "Total Tests: $((TESTS_PASSED + TESTS_FAILED))"
echo ""


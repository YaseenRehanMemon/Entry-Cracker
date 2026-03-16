# MCQ360 — API Reference

Complete API documentation for the MCQ360 platform. All endpoints are prefixed with `/api`.

---

## Table of Contents

- [Authentication](#authentication)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [Endpoints](#endpoints)
  - [Authentication](#authentication-endpoints)
  - [Books & Chapters](#books--chapters)
  - [Practice Mode](#practice-mode)
  - [Test Mode](#test-mode)
  - [Bookmarks](#bookmarks)
  - [Streaks & Goals](#streaks--goals)
  - [Purchases](#purchases)
  - [Settings](#settings)
  - [Admin Endpoints](#admin-endpoints)
- [Types](#types)

---

## Authentication

MCQ360 uses NextAuth.js with JWT-based sessions. Most endpoints require authentication.

### Authentication Methods

| Method | Use Case |
|--------|----------|
| Session Cookie | Browser requests (automatic) |
| Authorization Header | API clients (not currently supported) |

### Session Header

Include the session cookie with all requests:

```
Cookie: next-auth.session-token=<token>
```

### Authentication Errors

| Status Code | Error | Description |
|-------------|-------|-------------|
| 401 | `Unauthorized` | No valid session found |
| 403 | `Forbidden` | Authenticated but lacks permission |

---

## Error Handling

All endpoints follow a consistent error format:

```json
{
  "error": "Error message describing what went wrong"
}
```

### HTTP Status Codes

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful GET/PATCH |
| 201 | Created | Successful POST creating resource |
| 400 | Bad Request | Invalid input, validation failure |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource |
| 500 | Internal Server Error | Unexpected server error |

---

## Rate Limiting

Currently, no rate limiting is implemented at the API level. Rate limiting is handled at the infrastructure level (Caddy/Cloudflare).

---

## Endpoints

### Authentication Endpoints

#### POST /api/auth/register

Register a new user account.

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "confirmPassword": "SecurePass123"
}
```

**Validation:**
- `name`: Min 2 characters
- `email`: Valid email format
- `password`: Min 8 characters, must include uppercase, lowercase, and number
- `confirmPassword`: Must match `password`

**Response (201):**

```json
{
  "message": "Account created successfully",
  "userId": "clx123abc"
}
```

**Response (400):**

```json
{
  "error": "Password must be at least 8 characters"
}
```

**Notes:**
- Duplicate email registration returns 200 with generic message (security measure)
- Account is created with `role: "USER"` and `isActive: true`

---

#### POST /api/auth/[...nextauth]

NextAuth.js authentication endpoint. Handles:
- `POST /api/auth/signin/credentials` — Credentials login
- `POST /api/auth/signin/google` — Google OAuth
- `POST /api/auth/signout` — Logout
- `GET /api/auth/session` — Get current session
- `GET /api/auth/csrf` — CSRF token

**Credentials Login:**

```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Device Limit:**
- Maximum 3 concurrent sessions per user
- Admins are exempt from device limits

---

### Books & Chapters

#### GET /api/books

Get all books with access information for the current user.

**Authentication:** Required

**Response:**

```json
{
  "books": [
    {
      "id": "clx123",
      "name": "KIPS MDCAT Biology",
      "slug": "kips-mdcat-biology",
      "description": "Complete MDCAT Biology preparation",
      "coverColor": "#10B981",
      "subject": "Biology",
      "exam": "MDCAT",
      "chapterCount": 12,
      "hasAccess": true
    }
  ]
}
```

---

#### GET /api/books/[bookId]

Get a single book with chapters.

**Authentication:** Required

**Response:**

```json
{
  "id": "clx123",
  "name": "KIPS MDCAT Biology",
  "slug": "kips-mdcat-biology",
  "description": "Complete MDCAT Biology preparation",
  "coverColor": "#10B981",
  "subject": {
    "name": "Biology",
    "exam": { "name": "MDCAT", "slug": "mdcat" }
  },
  "chapters": [
    {
      "id": "clx456",
      "name": "Cell Biology",
      "slug": "cell-biology",
      "sortOrder": 1,
      "isFreeDemo": true,
      "_count": { "questions": 150 }
    }
  ]
}
```

---

#### GET /api/chapters/[chapterId]

Get chapter details.

**Authentication:** Required

**Response:**

```json
{
  "id": "clx456",
  "name": "Cell Biology",
  "slug": "cell-biology",
  "sortOrder": 1,
  "isFreeDemo": true,
  "book": {
    "id": "clx123",
    "name": "KIPS MDCAT Biology",
    "subject": { "name": "Biology", "exam": { "name": "MDCAT" } }
  },
  "_count": { "questions": 150 }
}
```

---

#### GET /api/chapters/[chapterId]/questions

Get questions for a chapter.

**Authentication:** Required

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `mode` | string | `practice` | `practice` or `test` |
| `page` | number | 1 | Page number (practice mode) |
| `pageSize` | number | 20 | Items per page, max 100 |
| `limit` | number | - | Max questions (test mode) |

**Practice Mode Response:**

```json
{
  "questions": [
    {
      "id": "clx789",
      "questionText": "What is the powerhouse of the cell?",
      "difficulty": "EASY",
      "options": [
        { "id": "opt1", "key": "A", "text": "Nucleus" },
        { "id": "opt2", "key": "B", "text": "Mitochondria" },
        { "id": "opt3", "key": "C", "text": "Ribosome" },
        { "id": "opt4", "key": "D", "text": "Golgi apparatus" }
      ],
      "tags": [{ "tag": { "name": "Cell Biology" } }],
      "examHistory": [{ "examName": "MDCAT", "year": 2023 }]
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalQuestions": 150,
    "totalPages": 8,
    "hasNext": true
  }
}
```

**Test Mode:**
- Returns randomized questions
- Options don't include `isCorrect`
- No pagination; use `limit` parameter

---

### Practice Mode

#### POST /api/practice/session

Create or update a practice session.

**Authentication:** Required

**Request Body:**

```json
{
  "chapterId": "clx456",
  "currentIndex": 5,
  "totalQuestions": 150,
  "correctCount": 4,
  "incorrectCount": 1,
  "skippedCount": 0,
  "elapsedMs": 120000,
  "isComplete": false
}
```

**Response:**

```json
{
  "success": true
}
```

---

#### POST /api/practice/submit

Submit an answer for a practice question.

**Authentication:** Required

**Request Body:**

```json
{
  "questionId": "clx789",
  "selectedOption": "B",
  "timeTakenMs": 15000
}
```

**Response:**

```json
{
  "isCorrect": true,
  "correctOption": "B",
  "explanation": "Mitochondria are the powerhouse of the cell..."
}
```

---

#### POST /api/practice/sessions/sync

Sync practice session progress across devices.

**Authentication:** Required

**Request Body:**

```json
{
  "sessions": [
    {
      "chapterId": "clx456",
      "currentIndex": 10,
      "correctCount": 8,
      "incorrectCount": 2
    }
  ]
}
```

---

#### GET /api/practice/wrong-questions

Get questions the user answered incorrectly.

**Authentication:** Required

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `bookId` | string | Filter by book |
| `chapterId` | string | Filter by chapter |

**Response:**

```json
{
  "questions": [
    {
      "id": "clx789",
      "questionText": "What is the powerhouse of the cell?",
      "selectedOption": "A",
      "correctOption": "B",
      "attemptedAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

---

### Test Mode

#### POST /api/test/start

Start a new timed test session.

**Authentication:** Required

**Request Body:**

```json
{
  "chapterId": "clx456",
  "questionCount": 20,
  "timeLimitMs": 1800000
}
```

**Validation:**
- `questionCount`: 1-100 (default: 20)
- `timeLimitMs`: Min 60000ms (default: 30 minutes)

**Response:**

```json
{
  "sessionId": "test123",
  "questions": [
    {
      "id": "clx789",
      "questionText": "What is the powerhouse of the cell?",
      "difficulty": "EASY",
      "options": [
        { "id": "opt1", "key": "A", "text": "Nucleus" },
        { "id": "opt2", "key": "B", "text": "Mitochondria" }
      ]
    }
  ],
  "timeLimitMs": 1800000
}
```

---

#### GET /api/test/[sessionId]

Get test session status and answers.

**Authentication:** Required

**Response:**

```json
{
  "id": "test123",
  "status": "IN_PROGRESS",
  "totalQuestions": 20,
  "timeLimitMs": 1800000,
  "startedAt": "2024-01-15T10:00:00Z",
  "answers": [
    {
      "questionId": "clx789",
      "selectedOption": "B",
      "isFlagged": false
    }
  ]
}
```

---

#### POST /api/test/submit

Submit a completed test.

**Authentication:** Required

**Request Body:**

```json
{
  "sessionId": "test123"
}
```

**Response:**

```json
{
  "score": 85,
  "correct": 17,
  "total": 20,
  "answered": 20,
  "sessionId": "test123"
}
```

---

### Bookmarks

#### GET /api/bookmarks

Get user's bookmarked questions.

**Authentication:** Required

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `bookId` | string | Filter by book |
| `chapterId` | string | Filter by chapter |
| `subjectId` | string | Filter by subject |

**Response:**

```json
{
  "bookmarks": [
    {
      "id": "bm123",
      "note": "Review this concept",
      "createdAt": "2024-01-15T10:30:00Z",
      "question": {
        "id": "clx789",
        "questionText": "What is the powerhouse of the cell?",
        "chapter": {
          "name": "Cell Biology",
          "book": { "name": "KIPS MDCAT Biology" }
        }
      }
    }
  ]
}
```

---

#### POST /api/bookmarks

Add a bookmark.

**Authentication:** Required

**Request Body:**

```json
{
  "questionId": "clx789",
  "note": "Review this concept"
}
```

**Response (201):**

```json
{
  "id": "bm123",
  "questionId": "clx789",
  "note": "Review this concept"
}
```

---

#### DELETE /api/bookmarks/[questionId]

Remove a bookmark.

**Authentication:** Required

**Response:**

```json
{
  "success": true
}
```

---

### Streaks & Goals

#### GET /api/streaks

Get user's streak data.

**Authentication:** Required

**Response:**

```json
{
  "currentStreak": 7,
  "longestStreak": 14,
  "todayCount": 25,
  "dailyGoal": 20,
  "goalReached": true,
  "lastActiveDate": "2024-01-15T00:00:00Z"
}
```

---

#### POST /api/streaks

Update daily goal.

**Authentication:** Required

**Request Body:**

```json
{
  "dailyGoal": 30
}
```

**Response:** Returns updated streak data.

---

### Purchases

#### GET /api/purchases

Get user's purchase history.

**Authentication:** Required

**Response:**

```json
{
  "purchases": [
    {
      "id": "pur123",
      "bookId": "clx123",
      "bookName": "KIPS MDCAT Biology",
      "bundleType": null,
      "amount": 499,
      "status": "APPROVED",
      "startDate": "2024-01-01T00:00:00Z",
      "endDate": "2025-01-01T00:00:00Z",
      "createdAt": "2024-01-01T10:00:00Z"
    }
  ]
}
```

---

#### POST /api/purchases

Submit a purchase request with payment screenshot.

**Authentication:** Required

**Request Body (multipart/form-data):**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `bookId` | string | No* | Book to purchase |
| `bundleType` | string | No* | Bundle type (MDCAT_BUNDLE, FULL_ACCESS) |
| `screenshot` | File | Yes | Payment screenshot (JPG/PNG/WebP, max 5MB) |

*Either `bookId` or `bundleType` required, not both.

**Response (201):**

```json
{
  "purchase": {
    "id": "pur123",
    "status": "PENDING",
    "amount": 499
  }
}
```

---

#### GET /api/pricing

Get current pricing information.

**Authentication:** Required

**Response:**

```json
{
  "books": [
    { "id": "clx123", "name": "KIPS MDCAT Biology", "price": 499 }
  ],
  "bundles": {
    "MDCAT_BUNDLE": { "label": "MDCAT Bundle", "price": 2499 },
    "FULL_ACCESS": { "label": "Full Access", "price": 3999 }
  }
}
```

---

### Settings

#### GET /api/settings

Get user's settings.

**Authentication:** Required

**Response:**

```json
{
  "dailyGoal": 20,
  "academicGoals": ["MDCAT", "NUMS"],
  "notifyNewBooks": true,
  "notifyReminder": true,
  "notifyWeekly": true
}
```

---

#### PATCH /api/settings

Update user's settings.

**Authentication:** Required

**Request Body:**

```json
{
  "dailyGoal": 30,
  "notifyNewBooks": false
}
```

**Response:**

```json
{
  "success": true
}
```

---

### Admin Endpoints

All admin endpoints require `role: "ADMIN"`.

#### GET /api/admin/stats

Get platform statistics.

**Response:**

```json
{
  "users": 1250,
  "questions": 16500,
  "attempts": 45000,
  "accuracy": 72
}
```

---

#### GET /api/admin/users

List all users with pagination.

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `search` | string | - | Search by name/email |
| `page` | number | 1 | Page number |
| `pageSize` | number | 50 | Items per page (max 100) |

**Response:**

```json
{
  "users": [
    {
      "id": "user123",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "USER",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "_count": {
        "attempts": 500,
        "bookAccess": 2
      }
    }
  ],
  "total": 1250,
  "page": 1,
  "pageSize": 50
}
```

---

#### PATCH /api/admin/users

Update a user's role or status.

**Request Body:**

```json
{
  "userId": "user123",
  "isActive": false,
  "role": "USER"
}
```

**Notes:**
- Cannot modify your own account
- At least one of `isActive` or `role` must be provided

---

#### GET /api/admin/purchases

List purchases with optional status filter.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Filter by status (PENDING/APPROVED/REJECTED) |
| `page` | number | Page number |
| `pageSize` | number | Items per page |

**Response:**

```json
{
  "purchases": [
    {
      "id": "pur123",
      "userId": "user123",
      "userName": "John Doe",
      "userEmail": "john@example.com",
      "bookId": "clx123",
      "bookName": "KIPS MDCAT Biology",
      "bundleType": null,
      "amount": 499,
      "status": "PENDING",
      "screenshotUrl": "/api/uploads/screenshots/user123-1704067200000.jpg",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 50,
  "page": 1,
  "pageSize": 50
}
```

---

#### PATCH /api/admin/purchases

Approve or reject a purchase.

**Request Body:**

```json
{
  "purchaseId": "pur123",
  "action": "approve",
  "durationDays": 365
}
```

**For rejection:**

```json
{
  "purchaseId": "pur123",
  "action": "reject",
  "rejectionNote": "Payment screenshot unclear"
}
```

---

#### POST /api/admin/access

Grant book access to a user.

**Request Body:**

```json
{
  "userId": "user123",
  "bookId": "clx123"
}
```

---

#### GET /api/admin/settings

Get site-wide settings.

**Response:**

```json
{
  "siteName": "MCQ360",
  "maintenanceMode": false,
  "registrationOpen": true,
  "bundlePrices": {
    "MDCAT_BUNDLE": 2499,
    "FULL_ACCESS": 3999
  }
}
```

---

#### PATCH /api/admin/settings

Update site settings.

**Request Body:**

```json
{
  "settings": {
    "maintenanceMode": "true"
  },
  "bookPrices": [
    { "id": "clx123", "price": 599 }
  ]
}
```

---

#### GET /api/admin/sessions/revoke

List active sessions (for session management).

---

#### POST /api/admin/sessions/revoke

Revoke a user's session.

---

#### GET /api/admin/chapters/reports/[reportId]/resolve

Resolve a chapter report.

---

#### GET /api/admin/chapters/[chapterId]/questions-raw

Get raw question data for a chapter (for content editing).

---

#### POST /api/admin/questions/ai-solve

AI-powered question solving.

---

#### POST /api/admin/questions/update

Update question data.

---

### Sessions

#### GET /api/sessions

Get user's active sessions.

**Authentication:** Required

**Response:**

```json
{
  "sessions": [
    {
      "id": "sess123",
      "userAgent": "Mozilla/5.0...",
      "ipAddress": "192.168.1.1",
      "lastActiveAt": "2024-01-15T10:30:00Z",
      "isCurrent": true
    }
  ]
}
```

---

#### POST /api/sessions/revoke

Revoke a specific session.

**Request Body:**

```json
{
  "sessionId": "sess123"
}
```

---

### Questions

#### POST /api/questions/report

Report a question issue.

**Authentication:** Required

**Request Body:**

```json
{
  "questionId": "clx789",
  "issueType": "Wrong Answer",
  "description": "The correct answer should be B, not A"
}
```

**Issue Types:**
- `Wrong Answer`
- `Typo`
- `Broken Math`
- `Other`

---

#### POST /api/chapters/report

Report a chapter-wide issue.

**Request Body:**

```json
{
  "chapterId": "clx456",
  "issueType": "Latex Audit",
  "description": "Multiple math expressions not rendering"
}
```

---

### Health Check

#### GET /api/health

Check API health status.

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## Types

### Role

```typescript
type Role = "USER" | "ADMIN";
```

### Difficulty

```typescript
type Difficulty = "EASY" | "MEDIUM" | "HARD";
```

### PurchaseStatus

```typescript
type PurchaseStatus = "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED";
```

### TestStatus

```typescript
type TestStatus = "IN_PROGRESS" | "COMPLETED";
```

### Question

```typescript
interface Question {
  id: string;
  questionText: string;
  difficulty: Difficulty;
  options: QuestionOption[];
  explanation1?: string;
  explanation2?: string;
  tags?: { tag: { name: string } }[];
  examHistory?: { examName: string; year: number; session?: string }[];
}

interface QuestionOption {
  id: string;
  key: string; // "A", "B", "C", "D"
  text: string;
  isCorrect?: boolean;
}
```

### Book

```typescript
interface Book {
  id: string;
  name: string;
  slug: string;
  description?: string;
  coverColor: string;
  subject: string;
  exam: string;
  chapterCount: number;
  hasAccess: boolean;
}
```

---

## Changelog

### v1.0.0

- Initial API release
- 35+ endpoints for practice, testing, and admin management
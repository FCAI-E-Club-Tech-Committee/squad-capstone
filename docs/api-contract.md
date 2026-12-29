# SynQ REST API Contract

**Version:** 1.0
**Status:** Draft
**Milestone:** Week 6

## 1. Overview

This document defines the REST API contract between
the frontend and backend of SynQ.

It specifies the API endpoints, HTTP methods,
JSON request and response structures, validation
rules, HTTP status codes, and error responses.

The contract is based on the data models and JSON
Schemas defined in the `docs/schemas/` directory.

The purpose of this contract is to ensure consistent
communication between frontend and backend
components before API implementation.

## 2. General API Conventions

### 2.1 Base Path

All API endpoints use the `/api` prefix.

The server base URL will be configured separately
based on the development or production environment.

### 2.2 Data Format

JSON is used for standard API request and response bodies.

Required headers for JSON requests with a body:

- Content-Type: application/json
- Accept: application/json

File uploads use multipart/form-data.

Responses without a body do not contain JSON data.

### 2.3 Naming Conventions

- API resource names use lowercase plural nouns.
- HTTP methods define the operation on each resource.
- JSON field names use camelCase.

### 2.4 Data Conventions

- IDs are positive integers.
- Dates use the YYYY-MM-DD format.
- Timestamps use ISO 8601 in UTC.
- Task statuses follow task.schema.json.
- Data structures follow the JSON Schemas
  defined in docs/schemas/.

### 2.5 Validation

Incoming request data must be validated before processing.

The backend is responsible for validating business rules,
resource relationships, and user permissions.

Server-generated IDs and timestamps must not be
controlled by the client.

## 3. HTTP Status Codes

The SynQ API uses standard HTTP status codes
to indicate the result of each request.

| Status Code | Meaning | Usage |
|-------------|---------|-------|
| 200 | OK | Successful read or update operation |
| 201 | Created | Resource created successfully |
| 204 | No Content | Successful operation without a response body |
| 400 | Bad Request | Invalid request data or validation failure |
| 401 | Unauthorized | Missing or invalid authentication |
| 403 | Forbidden | Insufficient user permissions |
| 404 | Not Found | Requested resource not found |
| 409 | Conflict | Request conflicts with the current resource state |
| 500 | Internal Server Error | Unexpected server-side error |

## 4. Error Response Structure

All application-generated API error responses
use the following JSON structure:

```json
{
    "error": {
        "code": "VALIDATION_ERROR",
        "message": "Task title is required."
    }
}
```

### 4.1 Error Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| error | Object | Yes | Contains error information |
| error.code | String | Yes | Machine-readable error code |
| error.message | String | Yes | Human-readable error message |

### 4.2 Common Error Codes

| Error Code | HTTP Status |
|------------|-------------|
| VALIDATION_ERROR | 400 |
| UNAUTHORIZED | 401 |
| FORBIDDEN | 403 |
| NOT_FOUND | 404 |
| PROJECT_NOT_FOUND | 404 |
| TASK_NOT_FOUND | 404 |
| ALREADY_MEMBER | 409 |
| CONFLICT | 409 |
| INTERNAL_SERVER_ERROR | 500 |

### 4.3 Error Handling Rules

- Error responses must follow the defined structure.
- Validation errors must describe the invalid input.
- Sensitive information and internal stack traces
  must not be exposed to the client.
- Network failures may occur without an HTTP response.
- Responses with status 204 have no response body.

## 5. Authentication & Users API

### 5.1 Authentication Conventions

- Protected endpoints require a valid access token.
- The token must be sent using the following header:

  Authorization: Bearer <accessToken>

- Public registration creates student accounts.
- User roles must be assigned and controlled by the backend.
- Passwords must be securely hashed before storage.
- Passwords and password hashes must never be returned
  in API responses.

### 5.2 Register User

**Method:** POST

**Endpoint:** /api/auth/register

**Authentication:** Not required

**Description:** Creates a new student account.

#### Request Body

```json
{
    "name": "Rahma Ahmed",
    "email": "rahma@example.com",
    "password": "ExamplePass123"
}
```

#### Validation Rules

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| name | String | Yes | 2-100 characters |
| email | String | Yes | Valid email format |
| password | String | Yes | 8-128 characters |

#### Success Response — 201 Created

```json
{
    "id": 1,
    "name": "Rahma Ahmed",
    "email": "rahma@example.com",
    "role": "student",
    "createdAt": "2026-12-10T10:00:00Z"
}
```

Response schema: `schemas/user.schema.json`

#### Error Responses

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 409 | EMAIL_ALREADY_EXISTS |
| 500 | INTERNAL_SERVER_ERROR |

Example — 409 Conflict:

```json
{
    "error": {
        "code": "EMAIL_ALREADY_EXISTS",
        "message": "This email is already registered."
    }
}
```

### 5.3 Login User

**Method:** POST

**Endpoint:** /api/auth/login

**Authentication:** Not required

**Description:** Authenticates an existing user.

#### Request Body

```json
{
    "email": "rahma@example.com",
    "password": "ExamplePass123"
}
```

#### Validation Rules

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| email | String | Yes | Valid email format |
| password | String | Yes | Non-empty, maximum 128 characters |

#### Success Response — 200 OK

```json
{
    "accessToken": "example-access-token",
    "tokenType": "Bearer",
    "expiresIn": 3600,
    "user": {
        "id": 1,
        "name": "Rahma Ahmed",
        "email": "rahma@example.com",
        "role": "student",
        "createdAt": "2026-12-10T10:00:00Z"
    }
}
```

The user object follows `schemas/user.schema.json`.

The expiresIn field represents the token lifetime
in seconds.

#### Error Responses

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | INVALID_CREDENTIALS |
| 500 | INTERNAL_SERVER_ERROR |

Example — 401 Unauthorized:

```json
{
    "error": {
        "code": "INVALID_CREDENTIALS",
        "message": "Invalid email or password."
    }
}
```

### 5.4 Get Current User

**Method:** GET

**Endpoint:** /api/users/me

**Authentication:** Required

**Description:** Returns the authenticated user's profile.

#### Request Body

None.

#### Success Response — 200 OK

```json
{
    "id": 1,
    "name": "Rahma Ahmed",
    "email": "rahma@example.com",
    "role": "student",
    "createdAt": "2026-12-10T10:00:00Z"
}
```

Response schema: `schemas/user.schema.json`

#### Error Responses

| Status | Error Code |
|--------|------------|
| 401 | UNAUTHORIZED |
| 500 | INTERNAL_SERVER_ERROR |

Example — 401 Unauthorized:

```json
{
    "error": {
        "code": "UNAUTHORIZED",
        "message": "Valid authentication is required."
    }
}
```
## 6. Projects API

All endpoints in this section require authentication.

### 6.1 Create Project

**Method:** POST
**Endpoint:** `/api/projects`

**Permission:** Student.

**Request Body:**

```json
{
    "name": "SynQ",
    "description": "Academic collaboration workspace",
    "goal": "Improve team collaboration",
    "deadline": "2027-03-20"
}
```

All fields are required and follow the validation
rules in `schemas/project.schema.json`.

The backend generates the ID, ownerId, joinCode,
and createdAt fields.

The project creator is automatically added
as a project leader.

**Success Response — 201 Created:**

```json
{
    "id": 101,
    "name": "SynQ",
    "description": "Academic collaboration workspace",
    "goal": "Improve team collaboration",
    "ownerId": 1,
    "deadline": "2027-03-20",
    "joinCode": "SYNQ123",
    "createdAt": "2026-12-10T10:00:00Z"
}
```

Response schema: `schemas/project.schema.json`

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 500 | INTERNAL_SERVER_ERROR |

### 6.2 Get All Projects

**Method:** GET
**Endpoint:** `/api/projects`

**Description:** Returns projects accessible
to the authenticated user.

**Request Body:** None.

**Success Response — 200 OK:**

```json
[
    {
        "id": 101,
        "name": "SynQ",
        "description": "Academic collaboration workspace",
        "goal": "Improve team collaboration",
        "ownerId": 1,
        "deadline": "2027-03-20",
        "createdAt": "2026-12-10T10:00:00Z"
    }
]
```

Each item follows the Project Schema,
excluding the private joinCode field.

Returns an empty array if no projects exist.

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 401 | UNAUTHORIZED |
| 500 | INTERNAL_SERVER_ERROR |

### 6.3 Get Project by ID

**Method:** GET
**Endpoint:** `/api/projects/:id`

**Permission:** Authorized project participant.

**Path Parameter:** id (positive integer).

**Request Body:** None.

**Success Response — 200 OK:**

```json
{
    "id": 101,
    "name": "SynQ",
    "description": "Academic collaboration workspace",
    "goal": "Improve team collaboration",
    "ownerId": 1,
    "deadline": "2027-03-20",
    "createdAt": "2026-12-10T10:00:00Z"
}
```

The joinCode is included only when the
authenticated user is the project leader.

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | PROJECT_NOT_FOUND |
| 500 | INTERNAL_SERVER_ERROR |

### 6.4 Update Project

**Method:** PATCH
**Endpoint:** `/api/projects/:id`

**Permission:** Project leader.

**Request Body Example:**

```json
{
    "name": "SynQ Updated",
    "deadline": "2027-04-01"
}
```

At least one editable field is required.

Editable fields: name, description, goal, deadline.

Fields not provided remain unchanged.

The project ID, ownerId, joinCode, and createdAt
cannot be modified through this endpoint.

**Success Response — 200 OK:**

```json
{
    "id": 101,
    "name": "SynQ Updated",
    "description": "Academic collaboration workspace",
    "goal": "Improve team collaboration",
    "ownerId": 1,
    "deadline": "2027-04-01",
    "joinCode": "SYNQ123",
    "createdAt": "2026-12-10T10:00:00Z"
}
```

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | PROJECT_NOT_FOUND |
| 409 | CONFLICT |
| 500 | INTERNAL_SERVER_ERROR |

### 6.5 Delete Project

**Method:** DELETE
**Endpoint:** `/api/projects/:id`

**Permission:** Project owner.

**Request Body:** None.

**Success Response — 204 No Content**

No response body.

Deletion must preserve data integrity.
Projects containing verified contribution records
cannot be deleted through this endpoint.

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | PROJECT_NOT_FOUND |
| 409 | CONFLICT |
| 500 | INTERNAL_SERVER_ERROR |

### 6.6 Join Project

**Method:** POST
**Endpoint:** `/api/projects/join`

**Permission:** Student.

**Request Body:**

```json
{
    "joinCode": "SYNQ123"
}
```

The joinCode must contain 6-10 uppercase
letters or digits.

The backend identifies the user from
the access token and assigns the member role.

**Success Response — 201 Created:**

```json
{
    "id": 2,
    "projectId": 101,
    "userId": 3,
    "role": "member",
    "joinedAt": "2026-12-10T12:00:00Z"
}
```

Response schema: `schemas/project-member.schema.json`

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | PROJECT_NOT_FOUND |
| 409 | ALREADY_MEMBER |
| 500 | INTERNAL_SERVER_ERROR |


## 7. Project Members API

All endpoints require authentication.

### 7.1 Get Project Members

**Method:** GET
**Endpoint:** `/api/projects/:projectId/members`

**Permission:** Authorized project participant.

**Request Body:** None.

**Success Response — 200 OK:**

```json
[
    {
        "id": 1,
        "projectId": 101,
        "userId": 1,
        "role": "leader",
        "joinedAt": "2026-12-10T10:00:00Z"
    },
    {
        "id": 2,
        "projectId": 101,
        "userId": 3,
        "role": "member",
        "joinedAt": "2026-12-10T12:00:00Z"
    }
]
```

Each item follows `schemas/project-member.schema.json`.

Returns an empty array if no records exist.

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | PROJECT_NOT_FOUND |
| 500 | INTERNAL_SERVER_ERROR |

### 7.2 Add Project Member

**Method:** POST
**Endpoint:** `/api/projects/:projectId/members`

**Permission:** Project leader.

**Request Body:**

```json
{
    "userId": 4,
    "role": "supervisor"
}
```

Both fields are required.

userId must be a positive integer.

Allowed roles: member, supervisor.

The backend must verify the user's account role.
Only authorized instructor or TA accounts may
be assigned the supervisor role.

**Success Response — 201 Created:**

```json
{
    "id": 3,
    "projectId": 101,
    "userId": 4,
    "role": "supervisor",
    "joinedAt": "2026-12-10T13:00:00Z"
}
```

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | NOT_FOUND |
| 409 | ALREADY_MEMBER |
| 500 | INTERNAL_SERVER_ERROR |

### 7.3 Remove Project Member

**Method:** DELETE
**Endpoint:** `/api/projects/:projectId/members/:memberId`

**Permission:** Project leader.

memberId refers to the membership ID,
not the user ID.

**Request Body:** None.

**Success Response — 204 No Content**

No response body.

The project owner cannot be removed.

Members with assigned tasks or verified
contributions cannot be removed until
the relevant integrity rules are satisfied.

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | NOT_FOUND |
| 409 | CONFLICT |
| 500 | INTERNAL_SERVER_ERROR |


## 8. Tasks API

All endpoints require authentication.

### 8.1 Create Task

**Method:** POST
**Endpoint:** `/api/projects/:projectId/tasks`

**Permission:** Project leader.

**Request Body:**

```json
{
    "title": "Create JSON Schemas",
    "description": "Define SynQ data structures",
    "assignedTo": 3,
    "deadline": "2026-12-20"
}
```

All fields are required.

Validation follows `schemas/task.schema.json`.

The assigned user must be a project member.

The backend generates id, projectId, createdBy,
createdAt, updatedAt, and the initial todo status.

**Success Response — 201 Created:**

```json
{
    "id": 501,
    "projectId": 101,
    "title": "Create JSON Schemas",
    "description": "Define SynQ data structures",
    "assignedTo": 3,
    "createdBy": 1,
    "deadline": "2026-12-20",
    "status": "todo",
    "createdAt": "2026-12-10T10:00:00Z",
    "updatedAt": "2026-12-10T10:00:00Z"
}
```

Response schema: `schemas/task.schema.json`

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | NOT_FOUND |
| 500 | INTERNAL_SERVER_ERROR |

### 8.2 Get Project Tasks

**Method:** GET
**Endpoint:** `/api/projects/:projectId/tasks`

**Permission:** Authorized project participant.

**Request Body:** None.

**Optional Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| status | String | Filter by task status |
| assignedTo | Integer | Filter by assigned user ID |

Allowed statuses: todo, in-progress, review, done.

Example:

`/api/projects/101/tasks?status=todo&assignedTo=3`

**Success Response — 200 OK:**

```json
[
    {
        "id": 501,
        "projectId": 101,
        "title": "Create JSON Schemas",
        "description": "Define SynQ data structures",
        "assignedTo": 3,
        "createdBy": 1,
        "deadline": "2026-12-20",
        "status": "todo",
        "createdAt": "2026-12-10T10:00:00Z",
        "updatedAt": "2026-12-10T10:00:00Z"
    }
]
```

Each item follows `schemas/task.schema.json`.

Returns an empty array if no tasks match.

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | PROJECT_NOT_FOUND |
| 500 | INTERNAL_SERVER_ERROR |

### 8.3 Get Task by ID

**Method:** GET
**Endpoint:** `/api/tasks/:id`

**Permission:** Authorized project participant.

**Request Body:** None.

**Success Response — 200 OK:**

```json
{
    "id": 501,
    "projectId": 101,
    "title": "Create JSON Schemas",
    "description": "Define SynQ data structures",
    "assignedTo": 3,
    "createdBy": 1,
    "deadline": "2026-12-20",
    "status": "todo",
    "createdAt": "2026-12-10T10:00:00Z",
    "updatedAt": "2026-12-10T10:00:00Z"
}
```

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | TASK_NOT_FOUND |
| 500 | INTERNAL_SERVER_ERROR |

### 8.4 Update Task

**Method:** PATCH
**Endpoint:** `/api/tasks/:id`

**Permission:** Project leader or assigned member,
depending on the fields being updated.

**Request Body Example:**

```json
{
    "status": "in-progress"
}
```

At least one editable field is required.

Project leaders may update title, description,
assignedTo, and deadline.

Assigned members may change their task status
from todo to in-progress.

Task transitions to review or done are managed
through evidence submission and review operations.

The backend automatically updates updatedAt.

**Success Response — 200 OK:**

```json
{
    "id": 501,
    "projectId": 101,
    "title": "Create JSON Schemas",
    "description": "Define SynQ data structures",
    "assignedTo": 3,
    "createdBy": 1,
    "deadline": "2026-12-20",
    "status": "in-progress",
    "createdAt": "2026-12-10T10:00:00Z",
    "updatedAt": "2026-12-10T11:00:00Z"
}
```

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | TASK_NOT_FOUND |
| 409 | CONFLICT |
| 500 | INTERNAL_SERVER_ERROR |

### 8.5 Delete Task

**Method:** DELETE
**Endpoint:** `/api/tasks/:id`

**Permission:** Project leader.

**Request Body:** None.

**Success Response — 204 No Content**

No response body.

Tasks with submitted evidence, reviews,
or verified contributions cannot be deleted
through this endpoint.

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | TASK_NOT_FOUND |
| 409 | CONFLICT |
| 500 | INTERNAL_SERVER_ERROR |


## 9. Evidence API

All endpoints require authentication.

### 9.1 Submit Evidence

**Method:** POST
**Endpoint:** `/api/tasks/:taskId/evidence`

**Permission:** Assigned task member.

#### Option A: Link Submission

Content-Type: application/json

**Request Body:**

```json
{
    "type": "link",
    "title": "GitHub Pull Request",
    "url": "https://github.com/example/synq/pull/10",
    "description": "Completed the assigned task."
}
```

Required fields: type, title, url.

description is optional.

#### Option B: File Submission

Content-Type: multipart/form-data

| Field | Type | Required |
|-------|------|----------|
| type | String (file) | Yes |
| title | String | Yes |
| file | Binary file | Yes |
| description | String | No |

The backend validates the file and stores it
securely before generating an access URL.

File size limits and permitted file types
must be agreed before implementation.

The backend generates id, taskId,
submittedBy, and submittedAt.

Submitting evidence for an in-progress task
moves the task to review.

Additional evidence may be submitted while
the task is awaiting review.

**Success Response — 201 Created:**

```json
{
    "id": 701,
    "taskId": 501,
    "submittedBy": 3,
    "type": "link",
    "title": "GitHub Pull Request",
    "url": "https://github.com/example/synq/pull/10",
    "description": "Completed the assigned task.",
    "submittedAt": "2026-12-10T12:00:00Z"
}
```

Response schema: `schemas/evidence.schema.json`

For file submissions, type is file and url
contains the backend-generated access URL.

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | TASK_NOT_FOUND |
| 409 | CONFLICT |
| 500 | INTERNAL_SERVER_ERROR |

### 9.2 Get Task Evidence

**Method:** GET
**Endpoint:** `/api/tasks/:taskId/evidence`

**Permission:** Authorized project participant.

**Request Body:** None.

**Success Response — 200 OK:**

```json
[
    {
        "id": 701,
        "taskId": 501,
        "submittedBy": 3,
        "type": "link",
        "title": "GitHub Pull Request",
        "url": "https://github.com/example/synq/pull/10",
        "description": "Completed the assigned task.",
        "submittedAt": "2026-12-10T12:00:00Z"
    }
]
```

Each item follows `schemas/evidence.schema.json`.

Returns an empty array if no evidence exists.

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | TASK_NOT_FOUND |
| 500 | INTERNAL_SERVER_ERROR |

## 10. Reviews API

All endpoints require authentication.

### 10.1 Create Evidence Review

**Method:** POST
**Endpoint:** `/api/evidence/:evidenceId/reviews`

**Permission:** Project leader.

**Request Body Example — Approval:**

```json
{
    "decision": "approved",
    "feedback": "The task meets all requirements."
}
```

**Request Body Example — Revision:**

```json
{
    "decision": "revision-required",
    "feedback": "Please correct the validation rules."
}
```

**Validation Rules:**

- decision is required.
- Allowed decisions: approved, revision-required.
- feedback is optional for approved decisions.
- Non-blank feedback is required for
  revision-required decisions.
- Maximum feedback length is 2000 characters.
- A user cannot review their own evidence.

The backend generates id, evidenceId,
reviewedBy, and reviewedAt.

**Success Response — 201 Created:**

```json
{
    "id": 801,
    "evidenceId": 701,
    "reviewedBy": 1,
    "decision": "approved",
    "feedback": "The task meets all requirements.",
    "reviewedAt": "2026-12-10T14:00:00Z"
}
```

Response schema: `schemas/review.schema.json`

**Business Rules:**

- Each evidence record receives one final review.
- Revision-required returns the task to in-progress.
- Corrected work must be submitted as new evidence.
- Approval records a verified contribution.
- A task moves to done when all evidence required
  for its current review cycle has been approved.
- Review creation, contribution creation, and
  task status updates must be atomic.

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | NOT_FOUND |
| 409 | CONFLICT |
| 500 | INTERNAL_SERVER_ERROR |

### 10.2 Get Evidence Reviews

**Method:** GET
**Endpoint:** `/api/evidence/:evidenceId/reviews`

**Permission:** Authorized project participant.

**Request Body:** None.

**Success Response — 200 OK:**

```json
[
    {
        "id": 801,
        "evidenceId": 701,
        "reviewedBy": 1,
        "decision": "approved",
        "feedback": "The task meets all requirements.",
        "reviewedAt": "2026-12-10T14:00:00Z"
    }
]
```

Each item follows `schemas/review.schema.json`.

Returns an empty array if no review exists.

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | NOT_FOUND |
| 500 | INTERNAL_SERVER_ERROR |

## 11. Contributions API

All endpoints require authentication.

### 11.1 Get Project Contributions

**Method:** GET
**Endpoint:** `/api/projects/:projectId/contributions`

**Permission:** Authorized project participant.

**Request Body:** None.

**Optional Query Parameter:**

| Parameter | Type | Description |
|-----------|------|-------------|
| userId | Integer | Filter contributions by user |

Example:

`/api/projects/101/contributions?userId=3`

**Success Response — 200 OK:**

```json
[
    {
        "id": 901,
        "projectId": 101,
        "taskId": 501,
        "userId": 3,
        "evidenceId": 701,
        "reviewId": 801,
        "recordedAt": "2026-12-10T14:00:00Z"
    }
]
```

Each item follows `schemas/contribution.schema.json`.

Returns an empty array if no contributions match.

**Error Responses:**

| Status | Error Code |
|--------|------------|
| 400 | VALIDATION_ERROR |
| 401 | UNAUTHORIZED |
| 403 | FORBIDDEN |
| 404 | PROJECT_NOT_FOUND |
| 500 | INTERNAL_SERVER_ERROR |

### 11.2 Contribution Business Rules

- Contributions are generated by the backend
  after evidence approval.
- Contributions must reference an approved review.
- Evidence, task, project, and user references
  must be consistent.
- Each approved evidence record may generate
  only one contribution record.
- Clients cannot directly create, update,
  or delete verified contributions.
- Contribution counts do not automatically
  represent student grades or effort scores.

### 11.3 Progress and Workload

The frontend may derive project progress
from the existing task list.

Progress percentage:

(completed tasks / total tasks) * 100

Progress is 0 when no tasks exist.

Completed tasks are tasks with status done.

Workload summaries may be calculated by
grouping tasks by assignedTo and status.

Contribution records provide evidence-backed
activity history rather than automatic grades.

## 12. Frontend Integration Guidelines

- API calls should be centralized in apiService.js.
- Requests should use fetch with async/await.
- The frontend must check response.ok.
- HTTP errors should follow the error structure
  defined in Section 4.
- Network failures must be handled separately.
- Responses with status 204 must not be parsed as JSON.
- Empty collections return 200 OK with an empty array.
- Loading, error, empty, and success states
  must be handled by the frontend.
- All path parameters representing IDs must
  contain positive integers.
- Request bodies must contain only documented fields.
- Unknown request fields must be rejected.
- API examples in this document are illustrative.

## 13. Implementation Status

This document is a draft API contract for Week 6.

The backend server and database are not yet implemented.

The mock API source, base URL, authentication details,
file upload restrictions, review-cycle rules,
and final permissions must be agreed upon
by the frontend and backend leads.

Project responses that exclude joinCode use
a public projection of the Project Schema,
not the full stored Project Schema.

Authentication, authorization, resource relationships,
and business rules require backend implementation
and integration testing.
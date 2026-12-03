# CivicFix API Documentation

This document describes all internal API operations implemented in the CivicFix MVP backend.

---

## Response Envelope Standard

All API endpoints follow a predictable JSON response envelope:

### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error description"
  }
}
```

### HTTP Status Codes
- `200 OK`: Successful retrieval or update.
- `201 Created`: Resource successfully created.
- `400 Bad Request`: Input validation failed (`INVALID_INPUT`, `INVALID_JSON`).
- `401 Unauthorized`: Authentication token missing or invalid.
- `403 Forbidden`: Insufficient role permissions (`FORBIDDEN`).
- `404 Not Found`: Resource not found (`NOT_FOUND`).
- `500 Internal Server Error`: Unhandled server exception (`INTERNAL_ERROR`).

---

## 1. Complaint APIs

### `POST /api/complaints`

- **Purpose**: Submit a new civic complaint with coordinates, description, category, and optional photo.
- **Authentication**: Authenticated Citizen (or guest in development mode).
- **Request Body**:
  ```json
  {
    "description": "Deep pothole causing accidents near main crossroad.",
    "category": "road_potholes",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "address": "MG Road, Sector 14",
    "image_url": "https://xyz.supabase.co/storage/v1/object/public/complaint-images/photo.jpg",
    "duplicate_of": null
  }
  ```
- **Response**: `201 Created`
  ```json
  {
    "success": true,
    "data": {
      "id": "18f5d023-455b-4395-8ba9-04fa2829ec9d",
      "user_id": "84a2d140-5a39-44fb-868d-8a1bf19ce771",
      "description": "Deep pothole causing accidents near main crossroad.",
      "category": "road_potholes",
      "latitude": 28.6139,
      "longitude": 77.2090,
      "address": "MG Road, Sector 14",
      "image_url": "https://xyz.supabase.co/storage/v1/object/public/complaint-images/photo.jpg",
      "ai_confidence": 0.92,
      "suggested_department": "Roads",
      "department_id": "06b0d912-4f36-4d2c-8ff5-0e1cb2f57a3e",
      "status": "pending",
      "duplicate_of": null,
      "created_at": "2026-10-06T12:00:00Z",
      "updated_at": "2026-10-06T12:00:00Z"
    }
  }
  ```
- **Errors**:
  - `400`: `INVALID_INPUT` if description is shorter than 5 characters or coordinates are out of bounds.

---

### `GET /api/complaints`

- **Purpose**: Retrieve complaints submitted by the currently authenticated citizen.
- **Authentication**: Authenticated Citizen.
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "18f5d023-455b-4395-8ba9-04fa2829ec9d",
        "description": "Deep pothole causing accidents near main crossroad.",
        "category": "road_potholes",
        "status": "pending",
        "created_at": "2026-10-06T12:00:00Z"
      }
    ]
  }
  ```

---

### `GET /api/complaints/[id]`

- **Purpose**: Retrieve complete details of a specific complaint, including its timeline audit activity.
- **Authentication**: Authenticated Citizen or Admin.
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": {
      "complaint": {
        "id": "18f5d023-455b-4395-8ba9-04fa2829ec9d",
        "description": "Deep pothole causing accidents near main crossroad.",
        "status": "in_progress",
        "category": "road_potholes"
      },
      "activities": [
        {
          "id": "c1f76d90-3882-4f01-9258-297fa11cbe8d",
          "action": "Complaint created",
          "description": "Reported under category: road_potholes. AI suggested: Roads.",
          "created_at": "2026-10-06T12:00:00Z"
        }
      ]
    }
  }
  ```
- **Errors**:
  - `404`: `NOT_FOUND` if complaint does not exist.

---

### `PATCH /api/complaints/[id]`

- **Purpose**: Allow a citizen to update allowed fields (e.g. description, address) on their own complaint.
- **Authentication**: Authenticated Citizen (Author).
- **Request Body**:
  ```json
  {
    "description": "Updated details regarding the pothole depth."
  }
  ```
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": { ... }
  }
  ```
- **Errors**:
  - `403`: `FORBIDDEN` if modifying another user's complaint.

---

## 2. AI APIs

### `POST /api/ai/classify`

- **Purpose**: Classify an issue description into one of 6 municipal categories and suggest a department.
- **Authentication**: Server-side or authenticated client.
- **Request Body**:
  ```json
  {
    "description": "Garbage dump near public park overflowing since 3 days."
  }
  ```
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": {
      "category": "garbage",
      "confidence": 0.94,
      "suggestedDepartment": "Sanitation"
    }
  }
  ```
- **Fallback**: If AI is offline, returns `category = "other"`, `confidence = 0`, `suggestedDepartment = "Other"` without failing.

---

### `POST /api/ai/check-duplicate`

- **Purpose**: Evaluate similarity of a new complaint against existing database records using semantic comparison and geographic distance.
- **Authentication**: Citizen.
- **Request Body**:
  ```json
  {
    "description": "Pothole right outside the college front gate.",
    "latitude": 28.6139,
    "longitude": 77.2090,
    "category": "road_potholes"
  }
  ```
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": {
      "isDuplicate": true,
      "similarity": 0.88,
      "existingComplaintId": "CF-1025",
      "matchedTitle": "Deep pothole near college gate entrance",
      "reason": "A similar complaint (#CF-1025) was previously reported approximately 85m away."
    }
  }
  ```

---

## 3. Admin APIs

### `GET /api/admin/complaints`

- **Purpose**: Retrieve all complaints across the municipality with optional filtering and search.
- **Authentication**: Admin (`role = 'admin'`).
- **Query Parameters**:
  - `status`: `pending`, `in_progress`, `resolved`
  - `category`: `road_potholes`, `garbage`, `street_lights`, `water`, `drainage`, `other`
  - `search`: string (matches complaint ID, description, address)
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "18f5d023-455b-4395-8ba9-04fa2829ec9d",
        "description": "Deep pothole causing accidents near main crossroad.",
        "category": "road_potholes",
        "status": "pending",
        "profiles": { "name": "Jane Doe", "email": "citizen@civicfix.gov" },
        "departments": { "name": "Roads" }
      }
    ]
  }
  ```
- **Errors**:
  - `403`: `FORBIDDEN` if caller lacks admin privileges.

---

### `PATCH /api/admin/complaints/[id]`

- **Purpose**: Update complaint workflow status (`pending`, `in_progress`, `resolved`) or assign a municipal department.
- **Authentication**: Admin (`role = 'admin'`).
- **Request Body**:
  ```json
  {
    "status": "in_progress",
    "department_id": "06b0d912-4f36-4d2c-8ff5-0e1cb2f57a3e",
    "resolution_note": "Field repair team dispatched to site."
  }
  ```
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "data": {
      "id": "18f5d023-455b-4395-8ba9-04fa2829ec9d",
      "status": "in_progress",
      "department_id": "06b0d912-4f36-4d2c-8ff5-0e1cb2f57a3e",
      "updated_at": "2026-10-06T12:30:00Z"
    }
  }
  ```
- **Audit Logging**: Automatically records an audit entry into `complaint_activity` ("Status changed", "Department assigned", or "Complaint resolved").

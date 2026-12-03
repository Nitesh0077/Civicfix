# Security Hardening & Audit Notes — CivicFix

This document summarizes the comprehensive security bug fixes and architectural hardening applied to the CivicFix application.

---

## 1. Authentication Guards & Session Protection (`src/lib/auth/guards.ts`)

- **`requireUser()`**: Validates active session via Supabase server client and retrieves the user profile. Throws an `AuthGuardError` with status `401` if unauthenticated or profile is missing.
- **`requireAdmin()`**: Chains on `requireUser()` and enforces `profile.role === "admin"`. Throws status `403 Forbidden` if a non-admin attempts access.
- **`apiGuard()`**: Helper that catches `AuthGuardError` and converts it directly into standard `apiError("UNAUTHORIZED" | "FORBIDDEN", ..., 401 | 403)` responses. Can be used either as an async wrapper function or inside standard `catch` blocks.

---

## 2. API Route Protection & Authorization Matrix

| Endpoint | Method(s) | Guard Applied | Access Rules |
| :--- | :--- | :--- | :--- |
| `/api/admin/complaints` | `GET` | `requireAdmin()` | Admins only. Removed previous `session.user && !session.isAdmin` flaw that allowed logged-out users in. |
| `/api/admin/complaints/[id]` | `PATCH` | `requireAdmin()` | Admins only. Removed dev simulation fallback. Validates body via `adminUpdateComplaintSchema`. |
| `/api/profile` | `GET`, `PATCH` | `requireUser()` | **Deleted arbitrary `.limit(1)` default profile fallback**. Users can only read and update their own profile. `PATCH` is strictly restricted to `name` and `phone` fields. |
| `/api/complaints` | `GET` | `requireUser()` | Citizens only receive complaints matching `user_id = profile.id`. Admins receive all complaints. |
| `/api/complaints` | `POST` | `requireUser()` | Requires authenticated user. Removed fallback that assigned complaints to arbitrary default database profiles. `user_id` is set strictly to `profile.id`. |
| `/api/complaints/[id]` | `GET`, `PATCH` | `requireUser()` | Citizens can only view/update their own complaint (`user_id === profile.id`). Citizens are strictly blocked from changing `status`, `department_id`, or `priority`. Admins can view/update any. |
| `/api/ai/classify` | `POST` | `requireUser()` + Rate Limit | Requires authenticated user. In-memory rate limit enforced: maximum 20 requests/minute per user. |
| `/api/ai/check-duplicate` | `POST` | `requireUser()` + Rate Limit | Requires authenticated user. In-memory rate limit enforced: maximum 20 requests/minute per user. |
| `/api/ai/duplicates` | `POST` | `requireUser()` + Rate Limit | Shares implementation with `check-duplicate`; inherits user guard and rate limit. |

---

## 3. Database-Authoritative Roles (No Metadata Spoofing)

- **Eliminated `user_metadata.role`**: Removed all references to `user.user_metadata?.role` across `src/lib/auth/server-auth.ts`, `src/lib/auth/auth-service.ts`, and `src/providers/auth-provider.tsx`.
- **Default Citizen Role**: All new profiles created in Supabase default unconditionally to `role: "citizen"`.
- **Client Signup Sanitization**: Removed `role` from `signUp` payload `options.data` in `auth-service.ts`.
- **Server DB Lookup**: Administrative rights are verified exclusively by inspecting `public.profiles.role = 'admin'` via trusted server-side client queries.

---

## 4. Account Takeover & Signup Hardening (`src/app/api/auth/signup/route.ts`)

- **Server-Side Zod Validation**: Validates the request body against `signupSchema`.
- **Prevent Account Takeover**: Removed the critical vulnerability where existing accounts had their passwords overwritten upon duplicate signup calls (`admin.auth.admin.updateUserById`).
- **Conflict Handling**: Returns `409 Conflict` with `"An account with this email already exists. Please sign in."` if the email is already registered.
- **Removed Dangerous Admin Functions**: Removed `admin.auth.admin.listUsers` and `admin.auth.admin.updateUserById` from the signup endpoint.

---

## 5. Login Hardening & Credential Protection (`src/app/api/auth/login/route.ts`)

- **Removed Auto-Provisioning on Failed Login**: Completely deleted the block that auto-created accounts when invalid credentials were provided.
- **Removed Admin Client & `listUsers`**: Standard login relies strictly on standard Supabase password authentication.
- **Generic Auth Errors**: Invalid login attempts uniformly return status `401` with `"Invalid email or password."`.

---

## 6. Information Leakage Elimination

- Auth failure stack traces, database schema details, and raw Supabase driver error messages (`error.message`) are no longer forwarded to clients.
- Errors are logged on the server console using `console.error()`, while clients receive consistent, sanitized error codes and messages.

---

## 7. Explicit SQL Projections (Eliminated `select("*")`)

Replaced all wildcard `select("*")` queries with explicit column selections across all 14 locations:
- `complaints`: `id, user_id, description, image_url, latitude, longitude, address, category, ai_confidence, suggested_department, department_id, status, duplicate_of, created_at, updated_at`
- `profiles`: `id, auth_user_id, name, email, phone, role, created_at`
- `complaint_activity`: `id, complaint_id, actor_id, action, description, created_at`
- `departments`: `id, name`
- Count queries now use `.select("id", { count: "exact", head: true })`.

---

## 8. Supabase Row Level Security (RLS) Hardening Script

A complete RLS migration script has been generated at `supabase/migrations/20261111_security_rls_hardening.sql`:
- **`public.profiles`**: RLS enabled. Users can only read/update their own profile. Non-admins cannot alter the `role` column (enforced via both RLS `WITH CHECK` and a `BEFORE UPDATE` trigger).
- **`public.complaints`**: RLS enabled. Citizens can only read/insert their own complaints. Citizens can update details of their complaints but are blocked from changing `status` or `department_id`. Admins can read and update all complaints.
- **`public.complaint_activity`**: RLS enabled. Users can only read activity related to complaints they own.
- **`public.departments`**: RLS enabled. Readable by all authenticated users, writable exclusively by admins (`is_admin() = true`).


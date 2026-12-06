
# LeaseBilis backend (NestJS + MySQL)

This is the backend on LeaseBilis Project this include the
authentication, role-based access, user management, property CRUD/search, tenant
preferences, weighted property matching, rental requests, favorites, and a positions module.

## 1. Setup

1. Install Node.js 20 or newer and MySQL.
2. Copy `.env.example` to `.env` and fill in the database connection details.
3. Run `database/schema.sql` in MySQL database.
4. Run `npm install`, then `npm run start:dev`.
5. The API runs at `http://localhost:3000`.

Never commit `.env` or real database credentials. Use a strong, unique JWT secret.

## 2. Roles

- `tenant`: search properties, manage preferences/favorites, submit rental requests.
- `owner`: create and manage their own property listings, decide rental requests.
- `admin`: access all user records and moderate listings.

Registration always creates a `tenant`. An administrator should assign owner/admin roles through a protected admin workflow or database operation; never trust a role sent by a public registration form.

## 3. Main endpoints

| Method                |            Endpoint             |                      Purpose                   |
|-----------------------|---------------------------------|------------------------------------------------|
| POST                  | `/auth/register`                | Register tenant                                |
| POST                  | `/auth/login`                   | Login; returns access token                    |
| GET                   | `/users/me`                     | Current account                                |
| GET                   | `/users`                        | Admin: list users                              |
| GET                   | `/properties`                   | Search published/available properties          |
| GET                   | `/properties/:id`               | Property details                               |
| POST                  | `/properties`                   | Owner/admin creates listing                    |
| PATCH                 | `/properties/:id`               | Owner/admin updates own listing                |
| DELETE                | `/properties/:id`               | Owner/admin deletes own listing                |
| GET                   | `/preferences/me`               | Get tenant preference profile                  |
| PUT                   | `/preferences/me`               | Create/update preference profile               |
| GET                   | `/matching/recommendations`     | Ranked available properties                    |
| POST                  | `/favorites/:propertyId`        | Save a property                                |
| DELETE                | `/favorites/:propertyId`        | Remove saved property                          |
| GET                   | `/favorites`                    | List saved properties                          |
| POST                  | `/rental-requests/:propertyId`  | Tenant requests a rental                       |
| GET                   | `/rental-requests/mine`         | Tenant's requests                              |
| GET                   | `/rental-requests/incoming`     | Owner's incoming requests                      |
| PATCH                 | `/rental-requests/:id/decision` | Owner accepts/rejects                          |
| GET/POST/PATCH/DELETE | `/positions`                    | Generic position CRUD retained from screenshot |

Send `Authorization: Bearer <access_token>` for protected routes.

## 4. Matching algorithm

1. Main algorithms

|      Algorithm                            |	        Purpose
|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
- Weighted Scoring Algorithm	            - Calculates how well a rental property matches a tenant's preferences using assigned weights.
- Property Filtering Algorithm              -	Filters available properties based on search criteria such as location, budget, property type, and number of bedrooms.
- Property Ranking / Sorting Algorithm      -	Arranges recommended properties according to their matching scores, from highest to lowest. If scores are equal, the lower rental price comes first.
- Location Matching Technique	            -Supports matching properties with the tenant's preferred location. The exact location calculation method needs to be checked in the locations and matching service code.

2. Security algorithms and techniques

|    Algorithm / Technique	                |           Purpose
|----------------------------------------------------------------------------------------------------------------------------------------------|
-   bcrypt Password Hashing	                - Protects user passwords by converting them into secure hashes before saving them in the database.
-   JWT Authentication	                    - Generates and verifies access tokens to identify logged-in users.
-   Role-Based Access Control (RBAC)        - Controls access based on user roles: tenant, owner, and admin.
-   SQL Parameterized Queries	            - Uses placeholders in SQL statements to reduce the risk of SQL injection.
-   Input Validation	                    - Checks submitted information to make sure it follows the required format and rules.
-   Ownership Verification	                - Checks whether a property belongs to the owner before allowing updates or deletion.

3. Database algorithms and techniques
|    Algorithm / Technique	                |      Purpose
|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
-	Database Transaction	                - Groups database operations so that they can succeed or fail together.
-	Row-Level Locking	                    -Temporarily locks a property record while checking its availability and processing a rental request. This helps prevent conflicting requests.

## 5. Important implementation notes

- Passwords are hashed with bcrypt.
- SQL statements use placeholders to reduce SQL injection risk.
- DTO validation is enabled globally.
- JWT guard protects private routes; role guard checks tenant/owner/admin access.
- Property ownership is checked before edits/deletes.
- Rental request creation uses a database transaction and locks the property row while checking availability, reducing race conditions.
- For production, add email verification, password reset, rate limiting, audit logs, image upload/storage, moderation/report endpoints, automated tests, and refresh-token
rotation."# SE-backend_project" 

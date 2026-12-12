# PasigSpot: Technical Documentation

## 1. Project Overview, Objectives, and Scope

### 1.1 Overview

PasigSpot is a web application that helps visitors find tourist spots in Pasig City. Before this project, people who wanted to visit places like the Pasig City Museum or Maybunga Rainforest Park had to look through social media posts, vlogs, and random web articles. It was hard to compare entrance fees, check operating hours, or find spots in a certain barangay. PasigSpot puts all of that in one place so users do not need to open many tabs just to check if a place is free or what time it closes.

The system has two roles. **Visitors** can browse the public directory, search and filter spots, and view the details of each spot. If they log in, they can also save spots to a bookmark list, write reviews, and report wrong or outdated information. **Administrators** log in to a restricted dashboard where they manage spot records, moderate reviews, and handle the reports sent by visitors.

### 1.2 Objectives

1. Let users search and filter Pasig tourist spots by keyword, category, and entrance fee.
2. Let registered users bookmark spots into their own saved list.
3. Give administrators a page for adding, updating, and removing destination records.
4. (Second update) Let visitors report outdated or inaccurate spot details, and give administrators tools to moderate reviews and process those reports so the listings stay accurate.

### 1.3 Scope

**Scope:**

- Search and filter tourist spots
- View spot details
- Bookmark a tourist spot
- Manage the saved list
- Manage spot records (admin)
- Reviews and review moderation (second update)
- Visitor reports for outdated information and the admin reports section (second update)

**Out of scope:**

- Interactive GPS maps
- Online ticket reservation
- Payment features
- Connection to external map, booking, or payment services

Two main rules apply in the system. First, guests can search and view listings freely, but they must log in to save bookmarks. Second, a user cannot bookmark the same spot twice.

*Note on scope:* In our first proposal, user reviews were listed as out of scope. In the second update we added reviews because the review moderation tools need something to moderate.

## 2. System Architecture

PasigSpot uses a three-tier setup: a React frontend, an Express backend that serves a REST API, and a MariaDB/MySQL database.

```
+--------------------+      HTTP / JSON       +----------------------+      SQL (mysql2)      +-------------------+
|  FRONTEND          |  /api/* (cookies)      |  BACKEND / API       |  connection pool       |  DATABASE         |
|  React + Vite      | ---------------------> |  Node.js + Express   | ---------------------> |  MariaDB / MySQL  |
|  React Router      | <--------------------- |  express-session     | <--------------------- |  (XAMPP locally)  |
|  Tailwind CSS      |      JSON responses    |  bcryptjs            |      result rows       |                   |
+--------------------+                        +----------------------+                        +-------------------+
                                                         |
                                                         v
                                              server/uploads/ (spot images)

External services: NONE (no map API, no booking, no payment)
```

| Layer | Technology | What it does |
| --- | --- | --- |
| Frontend | React 19, React Router 7, Tailwind CSS 4, Lucide React, Vite | Pages, forms, modals, filters, and calling the API |
| Backend | Node.js, Express 5, express-session, bcryptjs, cors | REST API, login sessions, validation, image upload |
| Database | MariaDB/MySQL through mysql2 | Stores users, spots, bookmarks, reviews, reports, gallery images |
| Storage | Local folder `server/uploads/` | Uploaded spot cover and gallery photos |
| External services | None | The system is standalone |

In development, the Vite dev server runs on its own port and uses a proxy so that requests to `/api` and `/uploads` go to the Express server on port 3001. This way the frontend and backend look like they are on the same origin, so the session cookie works without trouble.

## 3. Feature Walkthrough

### 3.1 Visitor Features

**Landing page and Explore page.** The landing page introduces the system. The Explore page shows all spots as cards. The user can type a keyword (spot name, barangay, or category) in the search bar, pick a category (Nature & Parks, Heritage & Culture, Food & Lifestyle, Religious), and choose a budget filter (All, Free, or Paid).

**Spot details page.** Clicking a card opens the details: barangay, address, category, entrance fee, operating hours, status (Open, Closed, or Unverified), description, contact info, a photo gallery, and the visitor reviews.

**Bookmarking.** A logged-in visitor clicks "Save Spot" and the button changes to "Saved." The backend checks the session first, and the bookmarks table does not allow duplicates. If a guest clicks the button, the system shows a sign-in prompt and sends them to the login page instead of saving anything.

**Saved Spots page.** Shows the user's saved list. Spots can be removed from it, and a confirm modal appears before removing.

**Reviews.** Logged-in visitors can post a rating (1 to 5 stars) and a comment on a spot.

**Report modal.** On a spot page, a visitor can report outdated or wrong information such as changed hours, a different entrance fee, or a temporary closure. They choose a reason, write the suggested correction and details, and submit. A visitor can also report a review that looks inappropriate.

**Login and register.** Users register with name, email, and password, then log in. Sessions last for 24 hours.

### 3.2 Administrator Features

All of these are in the admin dashboard, which is only accessible to accounts with the Admin role. A visitor who tries to open it gets an Unauthorized page.

- **Manage spot records:** add, edit, and delete tourist spots. The admin can upload a cover image and up to 12 gallery images (PNG, JPEG, or WebP, max 5 MB each).
- **Review moderation:** view all reviews and delete the ones that should not be shown.
- **Reports section:** view all submitted reports with their status (Pending, Resolved, or Dismissed). Opening a report shows a modal with the report details, and for a review report it also shows the review that was flagged.
- **Fixing the data from a report:** from the modal, the admin can edit the spot record directly (for example, change the operating hours or fee), hide the flagged review, and then mark the report as Resolved or Dismissed.

### 3.3 Sample Scenario (Bookmarking)

1. The visitor logs in and filters the directory by the Heritage & Culture category.
2. The visitor opens the details page of Bahay na Tisa.
3. The visitor clicks "Save Spot."
4. The frontend sends a `PUT /api/bookmarks/:spotId` request.
5. The backend checks the session, makes sure the spot is not already saved, and inserts a row into `bookmarks`.
6. The button changes to "Saved."

**Exception:** if the user is a guest, the write is blocked, a short message says an account is needed, and the user is redirected to the login page.

## 4. API and Database Integration

### 4.1 How the Frontend Talks to the API

The frontend has one helper function, `apiRequest()` in `src/api/http.js`, that wraps `fetch`. It always sends cookies (`credentials: 'include'`), sends JSON, and throws an error with the server's message when the response is not OK. Other files like `src/api/auth.js` and `src/data/bookmarks.js` use this helper, so the pages do not call `fetch` by themselves.

### 4.2 API Endpoints

The full list of routes in `server/index.js`:

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Check if the API and database are running |
| GET | `/api/auth/me` | Public | Get the currently logged-in user |
| POST | `/api/auth/register` | Public | Create a visitor account |
| POST | `/api/auth/login` | Public | Log in |
| POST | `/api/auth/logout` | Logged in | Log out |
| GET | `/api/spots` | Public | List all spots with their gallery |
| GET | `/api/spots/:spotId` | Public | Get one spot |
| GET | `/api/spots/:spotId/reviews` | Public | List visible reviews of a spot |
| POST | `/api/spots/:spotId/reviews` | Logged in | Post a review |
| GET | `/api/bookmarks` | Logged in | Get the user's saved spot IDs |
| PUT | `/api/bookmarks/:spotId` | Logged in | Save a spot |
| DELETE | `/api/bookmarks/:spotId` | Logged in | Remove a saved spot |
| POST | `/api/reports` | Public | Submit a report (spot info or review) |
| POST | `/api/admin/spot-images` | Admin | Upload a spot image |
| POST | `/api/admin/spots` | Admin | Add a spot |
| PUT | `/api/admin/spots/:spotId` | Admin | Update a spot |
| DELETE | `/api/admin/spots/:spotId` | Admin | Delete a spot |
| GET | `/api/admin/reviews` | Admin | List all reviews for moderation |
| DELETE | `/api/admin/reviews/:reviewId` | Admin | Delete a review |
| GET | `/api/admin/reports` | Admin | List all reports |
| PATCH | `/api/admin/reports/:reportId` | Admin | Update report status, hide a review, or update the spot |

Protected routes use two middleware functions: `requireUser` (returns 401 if there is no session) and `requireAdmin` (returns 401 if not logged in, or 403 if the user is not an admin).

### 4.3 Database Design

The database is named `pasigspot`. The original proposal had three tables. The final version has six because of the images, reviews, and reports features.

| Table | Main columns | Notes |
| --- | --- | --- |
| `users` | id, name, email, password\_hash, role, created\_at | `email` is unique; role is `visitor` or `admin` |
| `tourist_spots` | id, name, barangay, address, category, entrance\_fee, operating\_hours, description, status, image\_url, closed\_reason, contact\_phone, facebook\_url, contact\_email | status is `Open`, `Closed`, or `Unverified`; `entrance_fee` can be NULL when unknown |
| `tourist_spot_images` | id, spot\_id, image\_url, position | Gallery photos; deleted automatically when the spot is deleted |
| `bookmarks` | user\_id, spot\_id, created\_at | Primary key is (user\_id, spot\_id), so duplicates are impossible |
| `reviews` | id, user\_id, spot\_id, rating, comment, is\_hidden | Rating has a CHECK of 1 to 5; `is_hidden` is used for moderation |
| `reports` | id, user\_id, reporter\_name, spot\_id, spot\_name, review\_id, report\_type, category, suggested\_correction, details, status | report\_type is `spot_info` or `review`; status is `Pending`, `Resolved`, or `Dismissed` |

**Relationships:**

- One user has many bookmarks, reviews, and reports.
- One spot has many bookmarks, reviews, gallery images, and reports.
- `bookmarks` is the link table between users and spots (many-to-many).
- Deleting a user or spot cascades to the bookmarks. For reviews and reports, deleting a user sets `user_id` to NULL so the content is kept.

### 4.4 Database Connection

The backend connects through a `mysql2` connection pool (`server/database/db.js`) with a limit of 10 connections. The queries use prepared statements (`pool.execute` with `?` placeholders), which helps protect against SQL injection. When an admin processes a report, the backend uses a **transaction** (`beginTransaction`, then commit) so that hiding a review and updating a spot happen together or not at all.

## 5. Technical Implementation, Development Workflow, and Deployment

### 5.1 Project Structure

```
PasigSpot/
├── src/                  React frontend
│   ├── api/              http.js, auth.js (API helpers)
│   ├── components/       NavBar, SpotCard, ReportModal, ConfirmModal, ...
│   ├── context/          Toast notifications
│   ├── data/             bookmarks.js and spot data helpers
│   └── pages/            Landing, Explore, SpotDetails, SavedSpots, LogIn, AdminDashboard, ...
├── server/
│   ├── index.js          Express API
│   ├── database/         schema.sql, db.js, migrate.js, seed.js, createAdmin.js
│   └── uploads/          Uploaded images
├── public/images/        Logo, cityscape, bundled spot photos
├── .env.example          Sample environment settings
└── package.json
```

### 5.2 Security Implementation

- Passwords are hashed with **bcryptjs** and never stored as plain text.
- Login sessions use `express-session` with an HTTP-only cookie (JavaScript in the browser cannot read it), `sameSite: lax`, and a `secure` flag in production.
- The session is regenerated on login to avoid session fixation.
- The server will not start unless `SESSION_SECRET` is at least 32 characters.
- Admin routes are protected by `requireAdmin`, and the frontend also hides the dashboard from non-admins.
- Inputs are validated on the server (required fields, fee must not be negative, status must be a valid value, image type and size limits).
- Only an allowed list of fields can be changed when an admin updates a spot from a report.

### 5.3 Development Workflow

We developed the project in two phases that match our two proposals. Version 1.0 covered the directory, search, bookmarks, and admin spot management. The second update added reviews, reports, and moderation. We used Git and GitHub for version control, and the repository has the commit history of both phases. Some commits came from merged pull requests from group members' branches. Code is checked with **Oxlint** (`npm run lint`).

Useful npm scripts:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite frontend |
| `npm run dev:server` | Start the Express API with auto-restart |
| `npm run db:migrate` | Add new columns to an existing database |
| `npm run db:seed` | Insert the sample Pasig spots |
| `npm run admin:create` | Create an admin account |
| `npm run build` | Build the frontend for production |
| `npm run lint` | Run Oxlint |

### 5.4 Setup and Local Deployment (XAMPP)

1. Start **MySQL** in the XAMPP Control Panel.
2. Open phpMyAdmin and import `server/database/schema.sql`.
3. Copy `.env.example` to `.env`. Set `DB_PORT`, `DB_USER`, and `DB_PASSWORD` to match XAMPP, and set `SESSION_SECRET` to a random string of at least 32 characters. (Our XAMPP MySQL uses port 8111, while the default is 3306.)
4. Run `npm run db:migrate`, then `npm run db:seed`.
5. Optionally import `server/attractions.sql` for the Rainforest Adventure Experience and the Pasig City Museum. Their hours and fees are left unverified on purpose.
6. Run `npm run dev:server` in one terminal and `npm run dev` in another, then open the Vite URL.
7. Run `npm run admin:create -- "Admin Name" admin@example.com "password"` to make an admin account.

### 5.5 Deployment Status

PasigSpot is currently **run locally** only (XAMPP + Node.js on a development computer). It is not yet hosted online. For a real deployment, the plan would be:

- Run `npm run build` and serve the built frontend as static files.
- Run the Express server with `NODE_ENV=production` so cookies become `secure` (this needs HTTPS).
- Use a hosted MySQL/MariaDB database instead of XAMPP, with a separate database user that is not `root`.
- Keep the secrets (`SESSION_SECRET`, database password) in environment variables and not in the repository.

## 6. Known Limitations and Proposed Improvements

| Limitation | Proposed improvement |
| --- | --- |
| Search and filters run in the browser after loading all spots, so it may be slow if there are thousands of spots | Move search and filters to the API with SQL queries and add pagination |
| Anyone, including guests, can submit a report (`POST /api/reports` does not require login), so it can be spammed | Require login for reports, add rate limiting, and maybe a CAPTCHA |
| Reviews have no limit per user, so one user can post many reviews on the same spot | Allow one review per user per spot, with an edit option |
| Uploaded images are saved on the server's local disk | Use cloud storage so images are not lost when the server changes |
| The project is not deployed and runs only on a local XAMPP setup | Host it online using the plan in Section 5.5 |
| No automated tests; we tested manually | Add API tests (for example with Jest and Supertest) and component tests |
| The system does not use maps, so users cannot see where a spot is | Add a map feature in a future version (currently out of scope) |
| Spot details such as fees and hours depend on admins or visitor reports, and they may still be outdated | Show a "last verified" date and notify admins about spots that have not been updated in a long time |
| The database port is set as a default in `db.js` and is separate from the `.env.example` note, which can confuse new developers | Read all database settings only from `.env` and document them clearly |
| No password reset or email verification | Add password reset and email confirmation |
| Hidden reviews are only hidden, and there is no screen to restore them | Add a restore option in the moderation tab |

## 7. Appendix

**A. Source code repository** https://github.com/gabdorado123/PasigSpot

**B. API documentation** The API endpoints are listed in Section 4.2 of this document and are implemented in `server/index.js` in the repository. There is no separate hosted API documentation (for example Swagger) yet.

**C. Database schema** `server/database/schema.sql` in the repository (tables, keys, and constraints). Sample data is in `server/database/seed.js` and `server/attractions.sql`.

**D. Setup guide** `README.md` and `.env.example` in the repository.

**E. Other supporting documents**

- Project proposal: *PasigSpot: A Web-Based Tourist Spot Directory and Bookmarking System for Pasig City* (including the second update) https://github.com/gabdorado123/PasigSpot/blob/main/PasigSpot%20Proposal%20Updated.pdf
- &#91;Video Link\]
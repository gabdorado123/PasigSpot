# PasigSpot

PasigSpot is a tourist spot directory and bookmarking system for Pasig City. Visitors can search and filter spots, view details, save bookmarks, write reviews, and report inaccurate information. Administrators manage spot records, review user feedback, and process visitor reports.

## Technical Documentation
- **https://github.com/gabdorado123/PasigSpot/blob/main/PasigSpot%20Technical%20Documentation.md**


## Tech stack

- **Frontend:** React 19, React Router 7, Tailwind CSS 4, Lucide React, and Vite 8.
- **Backend:** Node.js with Express 5, serving the REST API and uploaded images.
- **Database:** MariaDB/MySQL, accessed through `mysql2`; XAMPP is used for local development.
- **Authentication:** Express sessions with HTTP-only cookies and `bcryptjs` password hashing.
- **Tooling:** npm scripts, Vite, and Oxlint.

## Project structure

- `src/api`, `src/components`, `src/context`, `src/data`, and `src/pages` separate frontend responsibilities.
- `public/images` contains the logo, cityscape, and bundled spot photos.
- `server/index.js` runs the API, `server/database` contains database scripts and schema, and `server/uploads` stores uploaded images.

## Local development with XAMPP

1. Start **MySQL** from the XAMPP Control Panel.
2. Open phpMyAdmin and import `server/database/schema.sql`.
3. Copy `.env.example` to `.env`. Match `DB_PORT`, `DB_USER`, and `DB_PASSWORD` to your XAMPP configuration. This machine's XAMPP uses port `8111`. Replace `SESSION_SECRET` with a random string of at least 32 characters.
4. Run `npm run db:migrate` to add or update columns on an existing database.
5. In one terminal, run `npm run db:seed` to add the sample Pasig spots.
6. Optionally import `server/attractions.sql` to add Rainforest Adventure Experience and Pasig City Museum. Their unverified hours, fees, and status are deliberately left blank/unverified.
7. In a second terminal, run `npm run dev:server`.
8. In a third terminal, run `npm run dev` and open the Vite URL.
9. Create an administrator with `npm run admin:create -- "Admin Name" admin@example.com "a-password-with-8-characters"`.

The Vite development server proxies `/api` requests to the Node API on port 3001. User accounts, spots, bookmarks, reviews, and reports are stored in MariaDB/MySQL. Sessions use HTTP-only cookies; passwords are hashed with bcrypt.

Administrators can upload a spot cover image and up to 12 gallery images (PNG, JPEG, or WebP, up to 5 MB each). Gallery photos appear before visitor reviews and can be enlarged. Uploaded files are stored under `server/uploads/`.

The app does not connect to external map, booking, or payment services. XAMPP's local MySQL server must be running for API-backed pages to load or save data.

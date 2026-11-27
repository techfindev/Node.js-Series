# Airbnb-Style Home Rental App

A Node.js learning project that uses Express, EJS, MongoDB, and Tailwind CSS to build a simple home listing and booking website.

## Features

- Browse homes and view their details
- Add, edit, and delete host listings
- Upload home photos with type and size restrictions
- Upload a per-home rules PDF for guests to download from the home details page
- Save and remove favourite homes
- Create bookings with guest and date details
- Register and log in with email and password
- Keep login sessions in MongoDB and log out securely
- Render pages with EJS templates

Home listings, user accounts, and sessions are stored in MongoDB. Passwords are hashed before storage. Booking and favourite data are stored in JSON files under `data/`.
Uploaded JPEG, PNG, WEBP, and GIF photos and PDF rules files (each up to 5 MB) are stored outside the public directory with generated filenames. Host listing routes are limited to host accounts, and each host can manage only their own homes. Guest accounts can browse homes, favourites, and bookings; host navigation does not expose those routes. Uploaded-photo requests require an authenticated account, and rules PDFs are downloadable by guests. Replacing a photo or rules file, or deleting its home, also removes the old uploaded file.
The home page (`/`) and authentication routes remain public. Other application pages redirect unauthenticated browser requests to `/login`.

## Tech stack

- Node.js and Express
- MongoDB
- EJS
- Tailwind CSS

## Requirements

- Node.js and npm
- A MongoDB instance, either local or hosted

## Setup

1. Install the project dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root and set your MongoDB connection:

   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017
   MONGODB_DB=airbnb
   SESSION_SECRET=replace-this-with-a-random-secret-at-least-32-characters-long
   ```

   `MONGODB_DB` is optional and defaults to `airbnb`. `SESSION_SECRET` must be a random value of at least 32 characters. For MongoDB Atlas, use your own connection URI for `MONGODB_URI`. Do not commit `.env` or put database credentials in this README.

3. Start the development server:

   ```bash
   npm run dev
   ```

   The app runs at [http://localhost:3000](http://localhost:3000).

For a regular start, use:

```bash
npm start
```

Both start commands build the Tailwind CSS output before launching the server. To build the CSS separately, run `npm run build:css`.

## Main routes

| Page or action | Route |
| --- | --- |
| Home page | `/` |
| Create account | `GET /register` |
| Register account | `POST /register` |
| Log in | `GET /login` |
| Authenticate | `POST /login` |
| Log out | `POST /logout` |
| Browse homes | `/homes` |
| View a home | `/homes/:homeId` |
| Download a home's rules PDF | `/homes/:homeId/rules` |
| View bookings | `/bookings` |
| Book a home | `/bookings/new/:homeId` |
| View favourites | `/favourites` |
| Host listing management | `/host/host-home-list` |
| Add a home | `/host/add-home` |
| Authenticated uploaded photo | `/host/uploads/:filename` |

After signing in, guests see `/homes`, `/favourites`, and `/bookings`; hosts see their own listing management pages.
To try the house-rules feature, select `demo/house-rules-demo.pdf` in a host's Add Home or Edit Home form, save the listing, then open its details as a guest and download the PDF.

## Known issue

Unknown URLs currently return HTTP 500 instead of the intended 404 page. The 404 middleware references `errors.get404`, but `controllers/error.js` exports `pageNotFound`. That controller also renders `error/404`, while the existing template is `views/404.ejs`.

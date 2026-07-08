# Connectly - Mini Social Media Platform

Connectly is a full-stack mini social media website built for **CodeAlpha Internship Task 2**. Users can register, log in, create profiles, publish posts, like, comment, follow other users, search people, and view notifications.

## Features

- Session authentication with bcrypt password hashing
- Profile picture and cover image uploads with Multer
- Editable user profiles with bio, location, website, and joined date
- Create, edit, and delete owned posts with optional images
- AJAX likes, comments, follows, and notification actions
- Personalized home feed prioritizing followed users and your own posts
- Explore page, user search, profile pages, and single post pages
- Basic notifications for likes, comments, and follows
- Responsive three-column desktop layout and mobile bottom navigation
- Helmet, rate limiting, centralized errors, route protection, and input sanitization

## Technologies Used

HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, MongoDB, Mongoose, EJS, Express Session, bcrypt, Multer, Font Awesome.

## Screenshots

Add screenshots of the landing page, home feed, profile page, and notifications page here after running the app.

## Installation Requirements

- Node.js 18 or newer
- MongoDB running locally or a MongoDB Atlas URI
- npm

## Setup Commands

```bash
npm install
cp .env.example .env
npm run seed
npm run dev
```

Open `http://localhost:3000`.

## MongoDB Setup

For local MongoDB, start MongoDB and keep this value in `.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/connectly
```

For Atlas, replace `MONGODB_URI` with your Atlas connection string.

## Environment Variables

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/connectly
SESSION_SECRET=replace_with_a_secure_secret
NODE_ENV=development
```

## Demo Accounts

All seeded demo accounts use the password `Demo@123`.

- `aarav@connectly.test`
- `maya@connectly.test`
- `rohan@connectly.test`
- `sara@connectly.test`
- `dev@connectly.test`

## Main Routes

- `/` landing page
- `/register` registration
- `/login` login
- `/home` personalized feed
- `/explore` recent public posts
- `/search?q=maya` user search
- `/users/:username` profile
- `/profile/edit` edit profile
- `/posts/:id` single post
- `/notifications` notifications

## Folder Structure

```text
connectly/
  app.js
  config/
  controllers/
  middleware/
  models/
  routes/
  utils/
  views/
  public/
  seed/
```

## Scripts

- `npm start` starts the production server
- `npm run dev` starts Nodemon for development
- `npm run seed` creates demo users, posts, comments, likes, follows, and notifications
# connectly

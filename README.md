# InkSpace — Full Stack Blog Application

A responsive blog application built for the Codomax practical track. It includes the objectives of Modules 1–6:

| Module | Implemented features |
|---|---|
| 01 — Frontend Development | Responsive Home, Login, Register, Dashboard, Create Blog and Blog Details pages using HTML, CSS and JavaScript |
| 02 — Backend Development | Node.js + Express server and REST API routes |
| 03 — Database Integration | MongoDB with Mongoose models for users and blogs |
| 04 — CRUD Operations | Create, read, update and delete blog posts; search and category filter |
| 05 — Authentication & Dashboard | Password hashing with bcrypt, JWT login, protected dashboard and owner-only edit/delete |
| 06 — Final Project & Deployment | Complete application, README and deployment notes |

## Requirements

1. Node.js (LTS version) and npm.
2. MongoDB Community Server running locally, **or** a MongoDB Atlas connection string.
3. VS Code (recommended).

## Run on Windows

### Step 1 — Extract the ZIP
Extract `codomax_fullstack_blog.zip`. Open the extracted `codomax_fullstack_blog` folder in VS Code.

### Step 2 — Install packages
Open VS Code Terminal (**Terminal → New Terminal**) and run:

```bash
npm install
```

### Step 3 — Configure database and environment
Copy `.env.example` and rename the copy to `.env`. Open `.env` and set:

```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/codomax_blog
JWT_SECRET=make_this_a_long_random_secret
```

If you use MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string. Keep the `.env` file private; do not upload it to GitHub.

### Step 4 — Start MongoDB
If MongoDB Community Server is installed as a Windows service, start the **MongoDB Server** service from Windows Services. If using Atlas, make sure your internet connection and Atlas database user are configured.

### Step 5 — Start the application
In VS Code Terminal:

```bash
npm start
```

When you see `MongoDB connected successfully` and `Application running at http://localhost:5001`, open:

**http://localhost:5001**

The website is served by Express. You do not need Live Server.

## How to test

1. Open the website and select **Get started**.
2. Register with your name, email and password (minimum 6 characters).
3. Your dashboard opens after registration.
4. Select **Write a story**, enter title, category and content, then publish.
5. Go to **Explore** to see the story. Try search and category filter.
6. From **My dashboard**, open, edit or delete your own story.
7. Log out and log in again to test authentication.

## Main API endpoints

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| GET | `/api/health` | Check API status | No |
| POST | `/api/register` | Create user account | No |
| POST | `/api/login` | Login and receive JWT | No |
| GET | `/api/me` | Get current user | Yes |
| GET | `/api/blogs` | List/search/filter blogs | No |
| GET | `/api/blogs/:id` | View one blog | No |
| POST | `/api/blogs` | Create a blog | Yes |
| PUT | `/api/blogs/:id` | Update own blog | Yes |
| DELETE | `/api/blogs/:id` | Delete own blog | Yes |

## Project structure

```text
codomax_fullstack_blog/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## Deployment (Module 06)

This project can be deployed to Render or another Node.js hosting service. Use a hosted MongoDB database such as MongoDB Atlas. Configure `MONGODB_URI` and `JWT_SECRET` as environment variables in the hosting dashboard, set the start command to `npm start`, and deploy the repository. Test the deployed URL after deployment. Never commit `.env` or database credentials.

## Troubleshooting

- **MongoDB connection failed:** Start the local MongoDB service or check your Atlas URI, database user, network access and internet connection.
- **`npm` is not recognized:** Install Node.js LTS, close and reopen VS Code, then run `node -v` and `npm -v`.
- **Port already in use:** Change `PORT=5001` in `.env` to `5002`, then restart the server.
- **Cannot find module:** Run `npm install` in the folder that contains `package.json`.
- **Page does not open:** Confirm the terminal says the server is running, then visit `http://localhost:5001`.

## Notes

This is a learning/demo project. Before production use, add stronger validation, rate limiting, secure cookie-based token handling, logging, tests, and a deployment-specific security review.

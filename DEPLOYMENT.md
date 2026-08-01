# 🚢 EcomStore — Deployment Guide

---

## Option A — Local Development (Recommended to start)

### Prerequisites
- Node.js 18+
- MongoDB 6+ (local) or MongoDB Atlas account
- Git

### Steps

```bash
# 1. Open project folder
cd "E-commerce Store"

# 2. Install and seed backend
cd server
npm install
# Edit .env with your MONGO_URI and JWT_SECRET
npm run seed       # creates admin, customer, categories, products
npm run dev        # starts on http://localhost:5000

# 3. In a new terminal, start frontend
cd ../client
npm install
npm start          # starts on http://localhost:3000
```

Open http://localhost:3000 in your browser.

---

## Option B — Deploy Backend to Railway

[Railway](https://railway.app) offers free tier with MongoDB.

### 1. Create a Railway account

### 2. Deploy backend

```bash
cd server
# Initialize git if not done
git init
git add .
git commit -m "Initial backend"
```

- Go to Railway → New Project → Deploy from GitHub
- Select the `server` folder or repo
- Add environment variables in Railway dashboard (copy from `.env`)

### 3. Set the start command

Railway detects `package.json` and runs `npm start` automatically.

### 4. Add MongoDB

In Railway: Add Plugin → MongoDB  
Copy the `MONGO_URI` from Railway and paste into your environment variables.

### 5. Get your backend URL

Railway gives you a URL like `https://ecomstore-backend.up.railway.app`  
Update `REACT_APP_API_URL` in the client `.env`.

---

## Option C — Deploy Backend to Render

[Render](https://render.com) free tier works well.

1. Push `server/` to a GitHub repo
2. Create a new Web Service on Render
3. Set:
   - Build command: `npm install`
   - Start command: `npm start`
4. Add environment variables from `server/.env`
5. Use MongoDB Atlas for the database

---

## Option D — Deploy Frontend to Vercel

[Vercel](https://vercel.com) is ideal for React apps.

```bash
cd client
npm install -g vercel
vercel login
vercel
```

Or connect your GitHub repo to Vercel:
1. Push `client/` to GitHub
2. Import repo on vercel.com
3. Set framework: Create React App
4. Add environment variable: `REACT_APP_API_URL=https://your-backend-url/api`
5. Deploy

---

## Option E — Deploy Frontend to Netlify

```bash
cd client
npm run build

# Install Netlify CLI
npm install -g netlify-cli
netlify login
netlify deploy --prod --dir=build
```

Add `REACT_APP_API_URL` in Netlify dashboard → Site settings → Environment variables.

---

## MongoDB Atlas Setup (Free Cloud Database)

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Add a database user (username + password)
4. Add your IP address to the Network Access list (or `0.0.0.0/0` for all)
5. Click Connect → Connect your application
6. Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/ecommerce?retryWrites=true&w=majority
   ```
7. Paste into `MONGO_URI` in your `.env`

---

## Cloudinary Setup (Free Image Hosting)

1. Create a free account at [cloudinary.com](https://cloudinary.com)
2. From the Dashboard, copy:
   - Cloud Name
   - API Key
   - API Secret
3. Paste into `server/.env`:
   ```
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

Without Cloudinary configured, images are stored in `server/uploads/` locally (not suitable for production).

---

## CORS in Production

In `server/.env`, set `CLIENT_URL` to your deployed frontend URL:

```
CLIENT_URL=https://ecomstore.vercel.app
```

---

## Seeding in Production

```bash
# SSH into your server or run via Railway/Render console:
cd server
node utils/seeder.js

# To wipe all data:
node utils/seeder.js --destroy
```

---

## Production Checklist

- [ ] `NODE_ENV=production` in server `.env`
- [ ] Strong `JWT_SECRET` (use a random 64-char string)
- [ ] MongoDB Atlas connection string set
- [ ] Cloudinary credentials set
- [ ] `CLIENT_URL` set to production frontend URL
- [ ] Admin password changed from default
- [ ] SMTP credentials configured for email
- [ ] `npm run build` for the React client before deploying

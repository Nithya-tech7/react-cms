# Optica CMS

A full-stack content management system with a public eyeglass-store website. Editors manage products, pages, blog posts, images and customer enquiries from an admin panel, and visitors browse a fast, SEO-friendly React site that renders that content.

Built with React, TypeScript, Vite, Tailwind CSS, Node.js, Express, MySQL and Prisma, and hosted for free on Vercel, Render and TiDB Cloud.

**Live site:** https://react-cms-liart.vercel.app
**API health check:** https://react-cms-jsi1.onrender.com/api/health

> The API runs on Render's free plan, which sleeps after 15 minutes without visitors. The first page load after a quiet spell can take up to a minute.

---

## Features

### Public website
- Homepage with hero slider, promo banners, brand strip, featured products, category tiles, latest blog posts and newsletter band
- Shop with filters (category, gender, frame shape, brand) kept in the URL, pagination and product detail pages with an image gallery
- Blog list and blog post pages
- CMS pages at any slug (for example `/about-us`), created from the admin
- Contact page with a saved enquiry form ("Enquire now" on a product pre-fills it), protected by a honeypot field and rate limiting
- SEO: per-page title and meta description, `sitemap.xml` and `robots.txt` generated from published content
- Responsive layout for phones, tablets and desktops

### Admin panel (`/admin`)
- Login with a JWT stored in an httpOnly cookie
- Role-based access: **Admin**, **Editor** and **Author**
- Dashboard with content and enquiry counts
- Products: add, edit, publish, feature, image gallery
- Pages and posts: rich text editor (TipTap), draft/published status, SEO fields, cover image
- Media library: upload images to Cloudinary, add alt text, pick images in any form
- Enquiries inbox from the contact form
- Users screen (Admin only): add users, change roles, reset passwords, with protection against removing the last admin

| Role | Can manage |
|---|---|
| Admin | Everything, including users |
| Editor | Products, pages, posts, media, enquiries |
| Author | Posts and media |

---

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui (Radix), React Router, TanStack Query, React Hook Form + Zod, TipTap, DOMPurify, Lucide icons |
| Backend | Node.js 24, Express 5, TypeScript (ESM), Zod, JSON Web Tokens, bcryptjs, Multer, Helmet, express-rate-limit |
| Database | MySQL 8.4 (Docker locally, TiDB Cloud in production), Prisma ORM 7 with the MariaDB driver adapter |
| Media | Cloudinary |
| Hosting | Vercel (site), Render (API), TiDB Cloud (database) |

---

## Project structure

```
react-cms/
├── docker-compose.yml        # Local MySQL 8.4 on port 3307
├── client/                   # React + Vite frontend
│   ├── public/
│   └── src/
│       ├── components/       # Shared components (rich text editor, SEO, pagination, ui/ from shadcn)
│       ├── features/         # One folder per feature: auth, home, shop, blog, cms, contact,
│       │                     # content (pages + posts admin), products, media, users,
│       │                     # enquiries, dashboard, public (public API + product card)
│       ├── layouts/          # AdminLayout, PublicLayout and public/ (header, footer, newsletter)
│       ├── lib/              # API client, query client, types, formatting, site details
│       ├── pages/            # HomePage, NotFoundPage
│       └── routes/           # Router and ProtectedRoute (role checks)
└── server/                   # Express API
    ├── prisma/
    │   ├── schema.prisma     # Data model
    │   ├── migrations/       # SQL migrations
    │   └── seed.ts           # Admin user, categories and sample products
    ├── prisma.config.ts
    ├── requests.http         # REST Client requests for auth
    ├── content.http          # REST Client requests for content APIs
    └── src/
        ├── config/           # env, Prisma client, Cloudinary
        ├── middleware/       # auth, roles, validation, error handling
        ├── modules/          # auth, users, pages, posts, products, categories,
        │                     # media, enquiries, dashboard, public, seo
        ├── utils/
        ├── app.ts            # Express app and routes
        └── index.ts          # Server entry point
```

### Data model
`User`, `Media`, `Product`, `ProductCategory`, `ProductImage`, `Page`, `Post`, `Category`, `Tag` and `Enquiry`. See [`server/prisma/schema.prisma`](server/prisma/schema.prisma).

### API overview

| Route | Access | Purpose |
|---|---|---|
| `GET /api/health` | Public | API and database status |
| `/api/public/*` | Public | Published products, posts, pages, categories; `POST /api/public/enquiries` |
| `/api/auth` | Public / signed in | Login, logout, current user; register (Admin) |
| `/api/posts`, `/api/media` | Signed in | Manage posts and images |
| `/api/pages`, `/api/products`, `/api/categories`, `/api/enquiries` | Admin, Editor | Manage content and enquiries |
| `/api/users` | Admin | Manage users |
| `/api/dashboard` | Signed in | Dashboard counts |
| `/sitemap.xml`, `/robots.txt` | Public | SEO |

---

## Run it locally

Works on Windows (PowerShell) and macOS/Linux (Terminal). Where a command differs, both versions are shown.

### Prerequisites
- [Node.js 24](https://nodejs.org) (npm 11)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com)
- A free [Cloudinary](https://cloudinary.com) account (for image uploads)

### 1. Clone the repository
```bash
git clone https://github.com/Nithya-tech7/react-cms.git
cd react-cms
```

### 2. Start MySQL
From the repository root:
```bash
docker compose up -d
```
This starts MySQL 8.4 in a container named `react-cms-mysql`, on **port 3307** (so it doesn't clash with a MySQL already on 3306), with user `root`, password `rootpassword` and database `react_cms`. Data is kept in a Docker volume.

### 3. Set up the API
```bash
cd server
```
Copy the example environment file:
```powershell
# Windows (PowerShell)
Copy-Item .env.example .env
```
```bash
# macOS / Linux
cp .env.example .env
```

Open `server/.env` and fill in the values:

```env
NODE_ENV=development
PORT=4000
CLIENT_URL=http://localhost:5173
DATABASE_URL="mysql://root:rootpassword@127.0.0.1:3307/react_cms"
JWT_SECRET=paste-a-long-random-string-here
JWT_EXPIRES_IN_DAYS=7
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
CLOUDINARY_FOLDER=react-cms
```

| Variable | What it is |
|---|---|
| `CLIENT_URL` | Address of the React site, used for CORS and for links in the sitemap |
| `DATABASE_URL` | MySQL connection string. The value above matches `docker-compose.yml` |
| `JWT_SECRET` | Secret used to sign login tokens. Generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CLOUDINARY_*` | From your Cloudinary dashboard (Settings, API Keys) |

Never commit `.env`. It's already in `.gitignore`.

Install packages, create the tables and add the starter data:
```bash
npm install            # also generates the Prisma client
npm run db:migrate     # applies the migrations to MySQL
npm run db:seed        # admin user, categories and sample products
npm run dev            # starts the API on http://localhost:4000
```
Check http://localhost:4000/api/health. It should show `"database": "connected"`.

### 4. Set up the website
In a second terminal, from the repository root:
```bash
cd client
npm install
npm run dev
```
Open http://localhost:5173.

The client needs no `.env` file. In development, Vite forwards `/api`, `/sitemap.xml` and `/robots.txt` to the API on port 4000 (see `client/vite.config.ts`), so the browser sees a single origin and the login cookie just works.

### 5. Log in
Go to http://localhost:5173/login and use the seeded admin:

| Email | Password |
|---|---|
| `admin@optica.test` | `Admin@123` |

This demo password is only for local development. The live site uses a different one (see `SEED_ADMIN_PASSWORD` below).

### Useful scripts

| Folder | Command | What it does |
|---|---|---|
| `server` | `npm run dev` | API with auto-reload (tsx watch) |
| `server` | `npm run build` / `npm start` | Compile to `dist/` and run it |
| `server` | `npm run db:migrate` | Create and apply a migration after changing `schema.prisma` |
| `server` | `npm run db:seed` | Re-run the seed (safe to repeat) |
| `server` | `npm run db:studio` | Browse the database in Prisma Studio |
| `client` | `npm run dev` | Vite dev server |
| `client` | `npm run build` | Type-check and build to `dist/` |
| `client` | `npm run lint` | ESLint |

### Troubleshooting
- **`EALLOWSCRIPTS` during `npm install`** (npm 11): the packages that need install scripts (Prisma, esbuild) are listed under `allowScripts` in `server/package.json`. If npm asks again after an upgrade, approve them there.
- **Can't connect to MySQL**: check `docker ps` shows `react-cms-mysql`, and that `DATABASE_URL` uses port **3307**.
- **Image upload fails**: the error message names the Cloudinary problem; usually a wrong `CLOUDINARY_CLOUD_NAME` or key.
- **Port in use**: change `PORT` in `server/.env` and the proxy target in `client/vite.config.ts` together.

---

## Deployment

All three services have free plans that need no card.

| Part | Service | Settings |
|---|---|---|
| Database | **TiDB Cloud** Starter (MySQL-compatible) | Create database `react_cms`. Connection string uses port 4000, a prefixed user and must end with `?sslaccept=strict` |
| API | **Render** web service | Root directory `server`, build `npm ci --include=dev && npm run build && npx prisma migrate deploy`, start `npm start`, health check `/api/health` |
| Site | **Vercel** | Root directory `client`, Vite preset. `client/vercel.json` rewrites `/api/*`, `/sitemap.xml` and `/robots.txt` to the Render API and sends every other path to `index.html` |

Because Vercel forwards `/api` to Render, visitors only ever talk to the Vercel domain. The login cookie stays first-party (`sameSite: 'lax'`), there's no CORS setup in the browser, and it works in Safari.

### Render environment variables

| Key | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | `mysql://<prefix>.root:<password>@<host>.tidbcloud.com:4000/react_cms?sslaccept=strict` |
| `JWT_SECRET` | A new long random value (not your local one) |
| `CLIENT_URL` | Your Vercel address, for example `https://react-cms-liart.vercel.app` (no trailing slash) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | From Cloudinary |

Don't set `PORT`; Render provides it. Vercel needs no environment variables.

### First-time database setup
Run the migrations and seed against TiDB once, from your machine, with a strong admin password:

```powershell
# Windows (PowerShell), in the server folder
$env:DATABASE_URL = "mysql://<prefix>.root:<password>@<host>.tidbcloud.com:4000/react_cms?sslaccept=strict"
$env:SEED_ADMIN_PASSWORD = "Choose-A-Strong-Password"
npx prisma migrate deploy
npm run db:seed
Remove-Item Env:DATABASE_URL, Env:SEED_ADMIN_PASSWORD
```
```bash
# macOS / Linux, in the server folder
DATABASE_URL="mysql://..." SEED_ADMIN_PASSWORD="Choose-A-Strong-Password" npx prisma migrate deploy
DATABASE_URL="mysql://..." SEED_ADMIN_PASSWORD="Choose-A-Strong-Password" npm run db:seed
```

After that, each push to `main` redeploys both Render (which also runs any new migrations) and Vercel.

---

## Demo access

| | |
|---|---|
| Site | https://react-cms-liart.vercel.app |
| Admin login | https://react-cms-liart.vercel.app/login |
| Email | `admin@optica.test` |
| Password | Available on request |

---

## Credits
- Layout inspired by an eyeglass store theme; all code is original and images are placeholders or uploaded through the CMS.
- UI components from [shadcn/ui](https://ui.shadcn.com).

## License
This project is for learning and portfolio use.

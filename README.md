<div align="center">

# MERN Multi-Vendor Marketplace

**One marketplace. Many shops. A smoother way to buy and sell.**

<img src="https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=white" alt="React frontend">
<img src="https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white" alt="Node.js backend">
<img src="https://img.shields.io/badge/Express-API-000000?logo=express&logoColor=white" alt="Express API">
<img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" alt="MongoDB database">
<img src="https://img.shields.io/badge/Vite-Build-646CFF?logo=vite&logoColor=white" alt="Vite build tool">

</div>

An e-commerce marketplace where shoppers can discover products and events from multiple independent shops, while sellers manage their storefronts and admins oversee the platform.

The project is built with MongoDB, Express, React, and Node.js. The frontend is a Vite application and the backend exposes a REST API under `/api/v2`.

## Explore

- [Features](#what-you-can-do)
- [Technology stack](#built-with)
- [Local setup](#get-started-locally)
- [Environment variables](#environment-variables)
- [Deployment](#deployment)

## What you can do

### Shop
- Create an account, activate it by email, and manage your profile and saved addresses.
- Browse and search products, view product details, and explore shop storefronts and events.
- Keep a cart and wishlist, then check out with the available payment flows.
- Track orders and submit a product review after delivery.
- Message shops through the inbox, including image messages.

### Sell
- Register and activate a shop, then manage its dashboard.
- Create and manage products, events, and coupon codes.
- View shop orders and update their status.

### Administer
- Open a role-protected admin dashboard for platform overview and management of users, sellers, products, events, and orders.

Payment providers require valid credentials and provider-side configuration for live transactions. Uploaded shop, user, product, event, and chat images are streamed to Cloudinary rather than stored on the backend filesystem.

## Built with

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router, Redux Toolkit |
| UI | Tailwind CSS, Material UI, React Icons |
| Backend | Node.js, Express |
| Data | MongoDB, Mongoose |
| Authentication | JWT and HTTP-only cookies |
| Integrations | Stripe, PayPal, Nodemailer, Multer |
| Deployment configuration | Vercel |

## Repository layout

```text
.
├── backend/
│   ├── config/          # Local backend environment file location
│   ├── controller/      # Express route handlers
│   ├── db/              # MongoDB connection
│   ├── middleware/      # Authentication, uploads, and errors
│   ├── model/           # Mongoose models
│   ├── app.js           # Express app and API route registration
│   ├── server.js        # Local server entry point
│   └── vercel.json      # Backend Vercel configuration
└── frontend/
    ├── src/
    │   ├── components/  # Shared and feature UI
    │   ├── pages/       # Route-level pages
    │   ├── redux/       # Store, reducers, and actions
    │   ├── routes/      # Protected route wrappers
    │   └── App.jsx      # Route registration and app initialization
    └── vercel.json      # SPA routing configuration
```

## Get started locally

### Prerequisites

- Node.js and npm
- A MongoDB connection string (local MongoDB or MongoDB Atlas)
- Optional credentials for email activation and payment integrations

### 1. Configure the backend

From the repository root, copy `backend/.env.example` to `backend/config/.env` and fill in the values you need. The backend loads its local environment from `backend/config/.env`.

```sh
cd backend
npm install
npm run dev
```

The API listens on `http://localhost:8000` by default. You can set `PORT` to use another port.

### 2. Configure the frontend

In a second terminal, copy `frontend/.env.example` to `frontend/.env.local`. The checked-in example points to the default local backend.

```sh
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

### Environment variables

Use the example files as templates; do not commit real credentials.

#### Backend (`backend/config/.env`)

| Variable | Purpose |
| --- | --- |
| `PORT` | Local HTTP port; defaults to `8000`. |
| `NODE_ENV` | Runtime environment setting. |
| `DB_URL` or `MONGODB_URI` | MongoDB connection string; configure one. |
| `JWT_SECRET_KEY` | Secret used to sign authentication tokens. |
| `JWT_EXPIRES` | JWT lifetime, for example `7d`. |
| `ACTIVATION_SECRET` | Secret used for account activation tokens. |
| `FRONTEND_URL` | Allowed frontend origin for credentialed CORS and activation links. |
| `SMPT_SERVICE`, `SMPT_HOST`, `SMPT_PORT`, `SMPT_MAIL`, `SMPT_PASSWORD` | Email activation configuration (the project supports these existing `SMPT_*` names). |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Alternative SMTP host/user/password variable names supported by the mail helper. |
| `STRIPE_SECRET_KEY` | Backend Stripe secret key. |
| `STRIPE_API_KEY` | Stripe publishable key returned by the backend API. |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name used for image uploads. |
| `CLOUDINARY_API_KEY` | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret; keep it private. |

#### Frontend (`frontend/.env.local`)

| Variable | Purpose |
| --- | --- |
| `VITE_SERVER_URL` | API base URL, normally `http://localhost:8000/api/v2` locally. |
| `VITE_API_URL` | Legacy API base URL fallback. |
| `VITE_BACKEND_URL` | Backend origin used to display uploaded assets. |
| `VITE_STRIPE_API_KEY` | Optional Stripe publishable-key override. |
| `VITE_PAYPAL_CLIENT_ID` | PayPal client ID for the payment UI. |

The backend accepts `DB_URL` or `MONGODB_URI`. The frontend checks `VITE_SERVER_URL`, then `VITE_API_URL`, then defaults to `/api/v2`.

## Useful commands

Run these from the appropriate directory:

| Directory | Command | Description |
| --- | --- | --- |
| `backend/` | `npm run dev` | Start the API with Nodemon. |
| `backend/` | `npm start` | Start the API with Node.js. |
| `frontend/` | `npm run dev` | Start the Vite development server. |
| `frontend/` | `npm run build` | Create the production frontend build in `dist/`. |
| `frontend/` | `npm run preview` | Preview the production build locally. |

## Deployment

The repository includes Vercel configuration for deploying the frontend and backend as separate projects:

1. Import the repository into Vercel and set the project root to `backend`.
2. Add the backend variables from `backend/.env.example` in the Vercel project settings. Set the MongoDB connection string and the production frontend origin.
3. Deploy the backend and note its public URL.
4. Create a second Vercel project from the same repository with its root set to `frontend`.
5. Set `VITE_SERVER_URL` to `<backend-url>/api/v2` and `VITE_BACKEND_URL` to `<backend-url>/`. Add the Stripe and PayPal client variables if those payment options are enabled.
6. Deploy the frontend, then update the backend `FRONTEND_URL` to the deployed frontend origin and redeploy the backend so its CORS allow-list matches.
7. Configure MongoDB Atlas network access for the deployed backend. Prefer the narrowest network access supported by your hosting setup; avoid leaving broad access enabled unnecessarily.

### Deployment notes

- Configure all three Cloudinary credentials in both local backend configuration and the backend Vercel project. Uploads use in-memory Multer buffers and Cloudinary folders under `multi-vendor/`; the backend does not serve a local `/uploads` directory.
- Image uploads are limited to 5 MB and image MIME types by the backend upload middleware.
- Keep database, JWT, SMTP, and payment secrets in the hosting provider's environment settings, never in source control or frontend variables.
- Frontend variables are bundled into the browser build. Only put public client configuration (such as Stripe publishable keys and PayPal client IDs) in `VITE_*` variables; never expose secret keys there.

## Security

- `.env` files are intended for local use and are ignored by Git. Keep real secrets out of commits, screenshots, and issue reports.
- The `.env.example` files contain variable names and placeholders only. Replace placeholders locally or in deployment settings; do not put working credentials in the examples.
- Use HTTPS and correctly scoped production origins when deploying the frontend and backend separately.

## Contributing

Bug reports and focused improvements are welcome. Before opening a pull request, run the frontend production build and check the backend logs for startup or API errors.

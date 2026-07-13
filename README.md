# Airtable & Gmail Integration Sample Project

A modern, full-stack Next.js application showing a live product catalog with client service inquiries integrated directly with **Airtable** (serving as a database/CMS) and **Gmail** (via Nodemailer for automated email notifications).

---

## 🌟 Key Features

*   **Premium Interactive Catalog**: A beautiful dark-theme layout displaying workspace products with category sorting, pricing, and stock status indicators.
*   **Glassmorphic Inquiry Form**: A sleek overlay form capturing custom customer details (Name, Email, Message) with real-time field validation and success notifications.
*   **Dual API Execution Path**: 
    *   **Mock Mode**: Active by default, allowing you to test database logs and status changes instantly using a local JSON file (`.inquiries_db.json`) without any API keys.
    *   **Live Mode**: Activates automatically as soon as Airtable and Gmail credentials are set in your local environment.
*   **Dynamic Data Actions (Admin Dashboard)**: A full administration control panel (`/admin`) presenting key inquiry metrics and an interactive table with dropdown status updates (`New` ➜ `In Progress` ➜ `Resolved`) syncing directly back to Airtable.
*   **Automated Gmail Alerts**: Generates and delivers beautiful HTML confirmation emails to the client and alerts to the business owner when inquiries are submitted.

---

## 📂 Project Architecture

```
├── app/
│   ├── admin/
│   │   ├── page.js             # Admin Dashboard UI
│   │   └── page.module.css      # Admin styling with status badges
│   ├── api/
│   │   ├── inquiries/
│   │   │   └── route.js        # GET (logs), POST (submit + mail), PATCH (status sync)
│   │   └── products/
│   │       └── route.js        # GET (fetch catalog and system env info)
│   ├── globals.css             # Unified CSS variables and custom animations
│   ├── layout.js               # Global html header, viewport, and SEO metadata
│   └── page.js                 # Catalog homepage UI
│   └── page.module.css         # Catalog layout styling
├── components/
│   ├── InquiryModal.js         # Glassmorphic Form Overlay component
│   └── InquiryModal.module.css  # Modal styles and transition animations
├── lib/
│   ├── airtable.js             # Airtable client wrapper with mock fallback logic
│   └── email.js                # Nodemailer Gmail transporter & HTML templates
├── .env.example                # Secrets configuration template
└── .env.local                  # Local system environment variables
```

---

## ⚙️ Step-by-Step Setup Guide

### 1. Set Up Airtable Base
Create a new base in your Airtable account containing these two tables:

#### Table A: `Products`
*   `Name` (Single line text)
*   `Description` (Long text)
*   `Price` (Currency)
*   `Category` (Single select: `Electronics`, `Office`, `Apparel`, `Services`)
*   `Status` (Single select: `In Stock`, `Low Stock`, `Out of Stock`)
*   `ImageUrl` (URL)

#### Table B: `Inquiries`
*   `ClientName` (Single line text)
*   `ClientEmail` (Email)
*   `Message` (Long text)
*   `ProductId` (Single line text - stores the Airtable Record ID of the related product)
*   `Status` (Single select: `New`, `In Progress`, `Resolved`)
*   `CreatedAt` (Created time)

*Make sure your Airtable tables have these exact names and types to map properly to the SDK.*

---

### 2. Obtain Airtable Keys
1.  Navigate to the [Airtable Developer Hub](https://airtable.com/create/tokens) and create a **Personal Access Token (PAT)**.
2.  Assign the following scopes:
    *   `data.records:read`
    *   `data.records:write`
3.  Add access to your created base.
4.  Copy the token (starts with `pat.`).

---

### 3. Obtain Google Gmail App Password
To send emails securely via Gmail SMTP without triggering spam blocks, generate a Google App Password:
1.  Go to your [Google Account Settings](https://myaccount.google.com/).
2.  Select **Security** from the left-hand menu.
3.  Ensure **2-Step Verification** is turned on.
4.  Search for **App Passwords** or go into 2-Step Verification ➜ App Passwords (at the bottom).
5.  Set the name (e.g., `Nextjs-Airtable`) and click **Create**.
6.  Copy the 16-character passcode (discarding spaces).

---

### 4. Configure Environment Variables
Create a file named `.env.local` in your root directory (we have already created one with dummy keys for you) and paste your credentials:

```env
# Airtable API Keys
AIRTABLE_PAT=pat_your_personal_access_token
AIRTABLE_BASE_ID=app_your_base_id

# Nodemailer Gmail Credentials
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your_16_character_app_password

# Notification Target
NEXT_PUBLIC_ADMIN_EMAIL=your-recipient-email@gmail.com
```

---

## 🚀 Running the Project

### Development Server
Start the local server. The app detects if credentials are configured in your `.env.local` and switches modes dynamically.
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

### Production Build & Deploy
Compile and bundle the optimized static pages and endpoints:
```bash
npm run build
npm run start
```

---

## 🔄 Data Action Flow

1.  **Product Loading**: When the user opens the page, Next.js calls `GET /api/products`, which references `lib/airtable.js`. If credentials aren't set, it loads mock catalog data with images from Unsplash.
2.  **Inquiry Submission**: The client completes the modal form. Next.js triggers `POST /api/inquiries`.
3.  **Database Storage**: `lib/airtable.js` inserts the record into Airtable (or stores it in `.inquiries_db.json` when in mock mode).
4.  **Email Dispatch**: If email keys are active, `lib/email.js` connects to Google's Gmail SMTP servers, sending a confirmation to the customer and a notification to the admin containing details and a dashboard link.
5.  **Admin Update (Dynamic Actions)**: On `/admin`, the admin retrieves the inquiry log. Changing the status dropdown triggers `PATCH /api/inquiries`, which updates the status field in Airtable and shows a confirmation toast.

# GenGov AI Configuration & Authentication

## Supabase User Authentication & Database Setup

The Sign-In and Sign-Up systems are powered by Supabase:
- Users register with **Name**, **Email**, and **Password**.
- User accounts are stored in Supabase (`auth.users` and `public.users_new`).
- The database schema and synchronization trigger are located in `config/supabase-schema.sql`.

### Supabase Database Setup
1. Open your Supabase Dashboard: [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Go to **SQL Editor** -> Click **New Query**.
3. Paste the contents of `config/supabase-schema.sql` and click **Run**.
   - This creates the `public.users_new` table with Row Level Security.
   - It also attaches the `handle_new_user()` trigger on `auth.users` to automatically populate user records upon sign up.

### Simple Frictionless Sign-Up
To enable instant sign-up without waiting for confirmation emails:
1. In Supabase Dashboard, go to **Authentication** -> **Providers** -> **Email**.
2. Set **Confirm email** to **OFF** (disabled).
3. Save changes. Users can now sign up and immediately access their dashboard and services.

## Application Architecture

- **Frontend (`frontend/`)**: Vite-based multi-page application.
  - `login.html`: Simplified sign-in and account creation form (Name, Email, Password).
  - `dashboard.html`: Authenticated citizen dashboard with user details and logout.
  - `index.html` / `src/main.jsx`: React AI citizen assistant.
  - `supabaseClient.js`: Client handling Supabase Auth and session persistence.
- **Backend (`backend/`)**: Express API on port 5000.
  - Validates Supabase Bearer tokens in `backend/src/middleware/auth.js`.
  - `/api/auth/me`: Authenticated endpoint returning current user information.
  - `/api/queries`: Stores citizen inquiries in MongoDB associated with `req.user.id`.

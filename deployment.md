# Deployment Guide

## 1. Supabase (Database)
1. Go to your Supabase Project Settings -> Database -> Connection String.
2. Select **JDBC**.
3. Copy the URL. It should look like:
   `jdbc:postgresql://aws-0-....pooler.supabase.com:6543/postgres?user=...&password=...&sslmode=require`
4. **Important**: Since you are using the Transaction Pooler (port 6543), append `&prepareThreshold=0` to the end of the URL if it's not there.
   - Final URL format: `...&sslmode=require&prepareThreshold=0`

## 2. Render (Backend)
1. Dashboard -> New -> **Blueprint**.
2. Connect your repository.
3. It will detect `render.yaml` and ask for environment variables.
4. Fill in the values:
   - `SPRING_DATASOURCE_URL`: The JDBC URL from Supabase (Step 1).
   - `SPRING_DATASOURCE_USERNAME`: Your Supabase database user (usually `postgres` or `postgres.[project-ref]`).
   - `SPRING_DATASOURCE_PASSWORD`: Your database password.
   - `GOOGLE_CLIENT_ID`: Your Google OAuth Client ID.
   - `GOOGLE_CLIENT_SECRET`: Your Google OAuth Secret.
   - `CORS_ALLOWED_ORIGINS`: Your Vercel Frontend URL (e.g., `https://enma-chess.vercel.app`).
   - `JAVA_TOOL_OPTIONS`: `-Xms256m -Xmx512m` (VM Arguments for Production Memory Optimization)
     - *Note: For initial deployment, you can put `*` or `http://localhost:5173`, then update it once Vercel is live.*

## 3. Vercel (Frontend)
1. Import the `frontend` directory project in Vercel.
2. Environment Variables:
   - `VITE_API_URL`: The URL of your deployed Render backend (e.g., `https://enma-backend.onrender.com`).
     - *Note: Do not add a trailing slash.*
   - `VITE_GOOGLE_CLIENT_ID`: (Optional if already hardcoded, but better to use env var)
3. Deploy.

## 4. Final Configuration
1. Once Frontend is live, go back to Render Dashboard -> Env Vars.
2. Update `CORS_ALLOWED_ORIGINS` to match your actual Vercel URL.
3. Redeploy Backend (Manual Deploy -> Clear Build Cache & Deploy if needed).



# Team168 Tool Hub — Implementation Plan

## Overview
A SaaS web app where users sign in with email OTP, subscribe to access AI-powered tools (powered by Google Gemini via user-provided API keys), and admins manage users and access.

---

## Phase 1: Foundation & Auth

### Landing Page (`/`)
- Clean marketing-style page with app name "Team168 Tool Hub"
- Feature highlights for the 4 AI tools
- "Get Started" CTA → navigates to `/auth`

### Authentication (`/auth`)
- Email OTP (magic code) login/registration using Supabase Auth
- After OTP verification → redirect to `/dashboard`
- Lovable Cloud handles the email sending

### Database Setup
- **profiles** table: user metadata (display name, created_at)
- **user_roles** table: role-based access (admin vs user), with a specific email auto-assigned as admin on signup
- **subscriptions** table: user_id, starts_at, expires_at, is_active
- **user_settings** table: user_id, encrypted_api_key (stored as text, never exposed in UI responses)
- **access_overrides** table: user_id, override_enabled, granted_by, notes
- RLS policies on all tables to ensure users can only access their own data; admins can access all

---

## Phase 2: Dashboard & Tool Access

### Dashboard (`/dashboard`)
- Grid of tool cards: Suno Lyric, Image Prompt, Video Prompt, Media Analyst
- Each card shows tool name, description, and icon
- **Locked state**: If user has no active subscription AND no admin override → show lock icon and "Subscribe to access" message
- **Active state**: Show "Active until: [date]" badge if subscribed
- **Override state**: Show "Access granted by admin" badge if override enabled

### Access Logic
- Check subscription expiry date OR access_override flag
- Gate all `/tools/*` routes behind this check

---

## Phase 3: AI Tools

Each tool page follows the same pattern: a form where users input their prompt, which is sent to Google Gemini via a Supabase Edge Function using the user's own API key.

### Suno Lyric Generator (`/tools/suno-lyric`)
- Text input for song description/theme
- Generates song lyrics via Gemini

### Image Prompt Generator (`/tools/image-prompt`)
- Text input for desired image concept
- Generates detailed image generation prompts

### Video Prompt Generator (`/tools/video-prompt`)
- Text input for video concept
- Generates video production prompts

### Media Analyst (`/tools/media-analyst`)
- Tabbed interface: Image tab / Video tab
- Upload or paste URL of media
- Gemini analyzes and returns insights

### Edge Function: `generate-ai-response`
- Receives: tool type, user prompt, user's API key (fetched server-side from DB)
- Calls Google Gemini API
- Returns generated content
- User's API key is never sent from the frontend — always fetched securely server-side

---

## Phase 4: Settings & Billing

### Settings Page (`/settings`)
- **API Key Manager**: Input field to save Google AI Studio API key
- Key is stored in the database, masked in the UI (show only last 4 chars)
- **"Test API Key" button**: Calls an edge function that makes a test request to Gemini and returns success/fail

### Billing Page (`/billing`)
- Placeholder page: "Pay with KHQR — Coming Soon"
- Shows current subscription status (active/expired/none)
- Display expiry date if active

---

## Phase 5: Admin Panel

### Admin Dashboard (`/admin`)
- Overview stats: total users, active subscriptions, overridden users
- Quick links to user management

### User Management (`/admin/users`)
- Table of all users with: email, role, subscription status, override status
- Search and filter capabilities

### User Detail (`/admin/users/[id]`)
- View/edit user details
- Toggle **access_override** on/off
- Manually set subscription expiry date
- View user's subscription history

### Admin Protection
- All `/admin/*` routes protected — only users with admin role can access
- Role checked via secure `has_role()` database function to prevent privilege escalation

---

## Design & UX
- Clean, modern dashboard layout with sidebar navigation
- Tailwind CSS with consistent color scheme
- Responsive design for desktop and mobile
- Toast notifications for actions (key saved, access granted, etc.)
- Loading states and error handling throughout


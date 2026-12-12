# Christian Marriage (Gracefully Bound)

A private, text-only, mobile-first Christian marriage matchmaking web application (**App Name:** Christian Marriage · **Project Name:** Gracefully Bound). Built with React, TypeScript, Vite, Tailwind CSS, Firebase Authentication (Google Sign-In), and Cloud Firestore.

## Key Architecture & Privacy Principles
- **Login-First Flow**: Unauthenticated visitors see a clean Google Sign-In screen first, then route automatically to Profile Setup (for new members) or the Match Feed (for existing profiles).
- **Text-Only Profiles & Opposite-Gender Feed**: No photos, no avatars, no public chat, and no direct contact sharing inside the app. The feed queries and displays active opposite-gender profiles only; members may update their gender inside My Profile on the same account and the feed immediately updates.
- **PII Isolation**: WhatsApp numbers are stored exclusively in `users/{uid}/private/contact` and are never included in `users/{uid}` or `connection_requests`.
- **Mediator-Only Introductions**: All connection requests go through verified community mediators (`mediators/{uid}`), who contact both parties respectfully via WhatsApp (`https://wa.me/...`).
- **Free Community App**: No fee, no payment, no paid service — mediator introduction is free for now.
- **Share & Referral Tracking**: Each member gets a unique `?ref=<shareCode>` link stored in `share_links/{uid}`, with clicks and verified signups recorded in `share_clicks` and `users/{uid}.referredBy`.
- **Google AdMob Test Placeholders**: Controlled by `ADS_ENABLED` in `src/types/models.ts` and `src/components/AdMobPlaceholders.tsx`, using Google's official test unit IDs only—banner (`ca-app-pub-3940256099942544/6300978111`) inline on the Match Feed after every 5th card and at the bottom of Home, and interstitial (`ca-app-pub-3940256099942544/1033173712`) only after a Connect action (never on first load, login, profile form, or Mediator Panel).
- **Deterministic Duplicate Prevention**: Connection requests use `{senderUid}_{receiverUid}` as the document ID, enforced in both client logic and `firestore.rules`.

---

## Firebase Setup Guide

### 1. Create a Firebase Project
1. Open the [Firebase Console](https://console.firebase.google.com/) and click **Add project**.
2. Register a **Web app** (`</>`) inside your project to obtain your Firebase configuration values.

### 2. Enable Google Sign-In
1. In the Firebase Console, go to **Authentication → Sign-in method**.
2. Enable **Google** as a sign-in provider and set a support email.
3. Under **Authentication → Settings → Authorized domains**, ensure your local (`localhost`) and production domains are listed.

### 3. Create Cloud Firestore
1. Go to **Firestore Database → Create database**.
2. Choose your preferred region and start in production mode.

### 4. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Firebase Web App credentials (or use `firebase-applet-config.json` when provisioned via AI Studio):

```env
VITE_FIREBASE_API_KEY="your-api-key"
VITE_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your-project-id"
VITE_FIREBASE_STORAGE_BUCKET="your-project.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
VITE_FIREBASE_APP_ID="your-app-id"
```

### 5. Deploy `firestore.rules`
Install the Firebase CLI (`npm install -g firebase-tools`), authenticate (`firebase login`), initialize Firestore in your project directory, and deploy the security rules:

```bash
firebase deploy --only firestore:rules
```

You can also lint the security rules locally with:

```bash
npx eslint firestore.rules
```

### 6. Required Firestore Indexes
- **Composite index for the opposite-gender feed** (Standard Edition):
  - Collection `users`: `profileStatus` (Ascending), `gender` (Ascending)
- **Single-field queries (automatic)**: Sent requests (`where('senderUid', '==', uid)`), share lookup (`where('shareCode', '==', code)`), and share clicks (`where('sharerUid', '==', uid)`) rely on Firestore's automatic single-field indexes.
- **Optional composite indexes (for server-side sorting at scale)**:
  - Collection `users`: `profileStatus` (Ascending), `gender` (Ascending), `updatedAt` (Descending)
  - Collection `connection_requests`: `senderUid` (Ascending), `createdAt` (Descending)
  - Collection `share_clicks`: `sharerUid` (Ascending), `clickedAt` (Descending)
  - Collection `reports`: `status` (Ascending), `createdAt` (Descending)

### 7. Registering a Community Mediator
Mediator access is verified strictly by the existence of a `mediators/{uid}` document in Firestore (never by a hardcoded email in client code). To grant mediator access:
1. Have the mediator sign in once with Google to create their Firebase Auth UID.
2. In **Firestore Database**, create a document in the `mediators` collection with Document ID equal to their `{uid}`:
   - `uid`: string (`<their-auth-uid>`)
   - `email`: string (`<their-google-email>`)
   - `role`: string (`"mediator"`)
   - `createdAt`: timestamp (current server time)

---

## Firebase project — WRONG-PROJECT FALLBACK WARNING
`src/services/firebase.ts` uses `VITE_FIREBASE_*` env vars first, but falls back to
`firebase-applet-config.json` when they are missing. That file still points to the
AI Studio project `capable-tensor-p224x` (database
`ai-studio-gracefullyboundp-3a963fb0-ec5e-4aa5-b8ae-c7a843bb4685`), NOT to
`gracefully-bound`. Any build without the `gracefully-bound` env vars silently
connects to the wrong project. The file was deliberately NOT deleted: removing it
breaks the build (firebase.ts imports it), so the fix is procedural — always build
with the `gracefully-bound` env vars set (see `.env.example`), and the GitHub
Actions workflow fails the build if `VITE_FIREBASE_PROJECT_ID` is not set.
Do NOT ship an APK/AAB built without those secrets.

## Local Development & Production Build

```bash
# Install dependencies
npm install

# Run development server (port 3000)
npm run dev

# Type-check
npm run lint

# Build for production
npm run build
```

## Account Deletion Web Link & AdMob Release Checklist
- Update `DELETE_ACCOUNT_URL` in `src/types/models.ts` with your hosted web deletion instructions URL prior to Google Play Store / web submission.
- Replace `ADMOB_TEST_BANNER_ID` and `ADMOB_TEST_INTERSTITIAL_ID` in `src/types/models.ts` and connect a native AdMob SDK wrapper inside `src/components/AdMobPlaceholders.tsx` (or toggle `ADS_ENABLED`) when packaging for mobile stores.

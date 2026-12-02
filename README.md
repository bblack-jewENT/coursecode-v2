# CourseCode

A study tool for learning web development: 17 courses, lessons, quizzes, assignments and verifiable certificates.
Stack: React + Vite, Firebase (Auth + Firestore), PayPal, Vercel.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill in the Firebase and PayPal values.
3. `npm run dev`

## Deploy checklist (important)
1. **Firestore rules:** paste `firestore.rules` into Firebase Console > Firestore > Rules and publish.
2. **Vercel env vars:** add everything in `.env.example`. `PAYPAL_CLIENT_SECRET` and `FIREBASE_SERVICE_ACCOUNT` are server-only.
3. **Payments:** Premium is unlocked by `api/paypal-capture.js` after it verifies the payment. Keep `PAYPAL_ENV=sandbox` until you have tested, then switch to `live` with live keys.
4. Premium is a **one-time** $3.82 payment (change `PRICE` in `Pricing.jsx` and `api/paypal-capture.js` together).

## Data model
- `users/{uid}`: `subscription`, `progress` (map), `submissions/{courseId-lessonId}`
- `certificates/{id}`: public so anyone can verify at `/verify/{id}`

## Known limits
- Every lesson in courses 1-16 shares one quiz per course.
- Course content still lives in `Quiz.jsx` / `Courses.jsx` (next step: move it to data files).

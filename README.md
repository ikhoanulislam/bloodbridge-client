# BloodBridge

BloodBridge is an educational blood donation platform for Bangladesh. It connects people who need blood with registered donors and lets donors, volunteers and administrators manage requests through role-based dashboards.

## Live website

Frontend deployment URL: https://bloodbridge-client-two.vercel.app/ (redeploy and verify the latest build before submission).

The backend runs separately; configure its production URL in the frontend deployment environment. Test API health and authenticated routes before submitting.

## Features

- Registration and login with Better Auth and JWT-protected APIs
- Cascading division, district and upazila selectors; blood group search
- Donor, volunteer and administrator dashboards with role-specific permissions
- Donation request management, status updates, filtering and pagination
- Profile editing and ImgBB avatar hosting
- Stripe test-mode funding and confirmed contribution history
- Groq-powered blood donation education assistant with a medical disclaimer
- Contact form and administrator-only contact inbox
- Responsive design, animations and dashboard status charts

## Local development

Prerequisites: Node.js, npm, a configured BloodBridge Express server and access to its MongoDB database.

```powershell
npm ci
npm run dev
```

Run the API from the server repository in a separate terminal. By default the frontend uses port 3000 and the API uses port 5000. Configure the API destination in the client environment and Next.js rewrite configuration. Never put MongoDB credentials, Stripe secret keys, Groq keys or ImgBB secrets in browser code.

```powershell
npm run build
```

To run the supplied read-only route and API smoke checks while both servers are running:

```powershell
& .\scripts\smoke-test.ps1
```

## Manual release checklist

- Register a test donor, sign in, change profile details, and refresh private routes.
- Create a clearly fictional pending request; verify it in the public list, then respond from another donor account and confirm the state transition.
- Check admin user management and volunteer status-only permissions; verify restricted endpoints and pages.
- Try a Stripe **test** contribution, verify it in the signed-in funding ledger, and confirm the dashboard total.
- Send a demo contact message and confirm it appears in the admin inbox.
- Test the AI widget in English and Bangla; verify the medical disclaimer.
- Check mobile, tablet and desktop layouts, navigation, deployed API health and page reloads.
- Confirm client and server environment files are ignored and secrets do not appear in commits.

## Technology

Next.js App Router, React, TypeScript, Tailwind CSS, Better Auth on the frontend; Express, MongoDB, JWT, ImgBB, Stripe test mode and Groq on the server.

## Safety and privacy

This is an educational assignment, not an emergency or clinical service. Test payments do not transfer real money. Do not submit confidential medical records or real payment credentials. AI output is general education only.

## Installed client npm packages
- better-auth ^1.7.30
- next 16.5.2
- react 19.3.1
- react-dom 19.3.1
- @tailwindcss/turbopack 4.3.3
- @types/node ^20
- @types/react ^19
- @types/react-dom ^19
- eslint ^9.39.5
- eslint-config-next 16.5.2
- tailwindcss 4.3.3
- typescript ^5

## Additional UI and Analytics Packages

- jspdf: PDF generation
- jspdf-autotable: PDF table export
- motion: UI and scroll animations
- recharts: Dashboard charts and analytics
- sonner: Toast notifications

## UI Component Library

- DaisyUI 5.8.3
- Tailwind CSS 4.3.3
- DaisyUI skeleton components integrated with the
  existing BloodBridge design system.

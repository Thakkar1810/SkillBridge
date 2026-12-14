# SkillBridge — Where Skills Meet Opportunities

Full-stack **MERN** services and project marketplace connecting **Customers**, **Trusted Businesses**, and **Verified Professionals** across 11 industry verticals.

## Key Features
- **Plain-Language Need Translator:** Everyday users can describe what they want in plain words (e.g., *"I want customers to order cakes from my bakery online"*) and SkillBridge translates it into sector, skills, complexity, transparent `₹Min – ₹Max` price estimation, and a milestone blueprint.
- **Explainable 5-Factor BridgeMatch™:** Transparent match scoring across **Skills (40%)**, **Experience (25%)**, **Rating (15%)**, **Budget Fit (15%)**, and **Live Availability (5%)** with plain-English reasons—plus **Smart Alternative Finder** when a slot or search is tight.
- **Atomic Double-Booking Shield:** Live slot availability calendar enforced atomically via a MongoDB partial unique index on `{ provider, date, timeSlot }`.
- **Two-Way Fair-Deal Negotiation & Milestone Escrow:** Auditable counter-offer ledger converting directly into milestone contracts with simulated escrow (`SIM-...` / `REF-...`), deliverable approvals, and pro-rata cancellation refund calculations.
- **Trust Passport™ & Real-Time Collaboration:** Document verification workflow, Admin Analytics Command Center, Favorites, Complaints & Dispute Resolution, and hybrid Socket.IO + serverless-safe Live Chat.

## Architecture
- **Frontend:** React 19, Vite, Tailwind CSS v4, Framer Motion, Recharts, Lucide Icons (`client/`)
- **Backend:** Node.js, Express, MongoDB + Mongoose, JWT, Socket.IO (`server/`, exposed on Vercel via `api/index.js`)
- **Live URL:** https://skillbridge-theapp.vercel.app

## Notes
Payments and refunds operate via simulated SkillBridge references (`SIM-...` / `REF-...`); no real banking credentials are stored. Healthcare listings are strictly for clinic discovery and appointment scheduling, not medical diagnosis or patient medical records.

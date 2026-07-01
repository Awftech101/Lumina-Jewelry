# Lumina Jewelry Website

A futuristic jewelry brand website built with Tailwind CSS via CDN. The project includes:

- `index.html` — homepage
- `collections.html` — product collection page
- `about.html` — brand story page
- `contact.html` — contact and consultation page
- `styles.css` — custom visual styles
- `app.js` — mobile menu toggle

## Run locally

Open `index.html` in your browser for the static site.

## Backend system

Install dependencies and start the backend server:

```bash
npm install
npm start
```

Then open `http://localhost:3000` in your browser. The contact form now submits to `/api/contact`, and submitted messages are saved in `data/messages.json`.

## Deploy to Vercel

This project is ready for Vercel deployment using the provided `vercel.json` config. From the project root:

```bash
npx vercel
```

Or connect the repository to Vercel through the dashboard.

> Note: the backend uses temporary storage on Vercel serverless functions, so data changes are ephemeral and may reset between cold starts. For production-grade persistence, connect to a database or external storage service.

# NOXHOSTER starter

A responsive glassmorphism landing page for the NOXHOSTER hosting platform.

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Run `npm run dev`.

## Deploy on Render
1. Push this project to a GitHub repository named `noxhoster`.
2. In Render, choose **New + → Static Site** and connect the repository.
3. Use:
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
4. Deploy.

This is the initial public-facing landing page only. It does not yet provision customer hosting, run PHP/Node apps, store uploads, or provide user accounts. Those require a backend, database, object storage, and isolated runtime infrastructure. Configure the contact email and domain before public launch.

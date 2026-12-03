This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Test on phone

To test CivicFix on a physical smartphone during local development:

1. **Connect to the same Wi-Fi**: Ensure your smartphone and development machine are on the same local Wi-Fi network.
2. **Start the dev server**:
   ```bash
   npm run dev
   ```
   The dev server starts with `-H 0.0.0.0` to listen on all local network interfaces.
3. **Open on phone**: Navigate to `http://<PC-IP>:3000` in your mobile browser (e.g. `http://10.137.198.51:3000` or your Wi-Fi IPv4 address).
4. **How to check hydration**:
   - If tapping **Sign in** changes the URL to `/login?...` (native form submission query params), the page has **not** hydrated properly.
   - Verify that your PC's local IP is listed in `allowedDevOrigins` in `next.config.ts`, so Next.js serves dev chunks and hot-reload WebSockets to the phone without CORS blocking.
   - Also ensure your operating system firewall allows inbound TCP traffic on port `3000`.
5. **Testing over HTTPS (Tunnels & Cookies)**:
   - Modern mobile browsers (iOS Safari, Chrome Mobile) enforce strict cookie policies (e.g. `SameSite`, `Secure`, storage partitioning) that may behave differently over plain HTTP on LAN IPs.
   - For complete end-to-end cookie and authentication testing, expose your server over HTTPS using a tunnel (e.g., `ngrok http 3000` or `cloudflared tunnel --url http://localhost:3000`), and add the tunnel domain to `allowedDevOrigins` in `next.config.ts`.


You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

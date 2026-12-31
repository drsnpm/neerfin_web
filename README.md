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

## Railway OTP testing

For testing customer login without an SMS provider, set `APP_AUTH_EXPOSE_OTP=true` in the Railway environment variables for the Spring Boot service and redeploy it. The generated OTP will then appear in the Next.js customer OTP screen. OTP exposure is disabled by default; remove this variable or set it to `false` outside testing.

## Railway product image uploads

Attach a Railway Volume to the Spring Boot service with mount path `/data`, then set these variables on that service:

- `APP_UPLOAD_DIR=/data/product-images`
- `APP_UPLOAD_PUBLIC_BASE_URL=https://<your-spring-boot-service-domain>`

The admin product form uploads JPEG, PNG, or WebP files (up to 10 MB). The backend stores files on the mounted volume and returns an image URL; product records continue using the existing image URL field. Keep the volume attached to the backend because Railway's non-volume filesystem is not persistent across deployments.

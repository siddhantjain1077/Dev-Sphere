# DevSphere frontend

The frontend is a Next.js App Router application. For the project overview,
implemented features, API expectations, and setup instructions, see the
[project README](../README.md).

## Run locally

```bash
npm ci
npm run dev
```

The development server is available at [http://localhost:3000](http://localhost:3000).
The frontend expects the API at `http://localhost:8000` by default; configure
`NEXT_PUBLIC_API_URL` in `.env.local` if your backend uses a different address.

## Validate changes

```bash
npm run lint
npx tsc --noEmit --incremental false
npm run build
```

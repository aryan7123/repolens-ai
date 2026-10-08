# Setup

```bash
npx create-next-app@latest repolens --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd repolens
npx shadcn@latest init            # accept the defaults
npx shadcn@latest add button input label card
npm i @tanstack/react-query lucide-react
```

Copy everything inside `src/` from this folder into your project's `src/`
(overwrite `app/layout.tsx` and `app/page.tsx`; keep your generated `globals.css`).

Create `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Run `npm run dev` and open http://localhost:3000.
Routes: /login, /signup, /dashboard (mock data until FastAPI is ready).

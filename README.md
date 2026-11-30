# FifthAisle Frontend

This is the Next.js frontend foundation for the FifthAisle storefront.

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Confirm the API URL points to the backend at `http://localhost:5000`.
3. Install dependencies:

```bash
npm install
```

4. Start the app:

```bash
npm run dev
```

5. Open `http://localhost:3000`.

## Scripts

- `npm run dev` — start Next.js in development mode
- `npm run build` — create a production build
- `npm run start` — run the production build
- `npm test` — run frontend tests
- `npm run lint` — lint the app

## Design system

The app uses the approved FifthAisle palette:

- Warm cream: `#F7F0E5`
- Coral: `#F27C65`
- Yellow: `#F4C66A`
- Sage: `#8EAA91`
- Charcoal: `#3F4142`
- White: `#FFFFFF`
- Light Grey: `#F4F4F1`
- Border: `#E5E1DA`
- Muted: `#777777`

Typography uses Plus Jakarta Sans for headings and Inter for body text and pricing.

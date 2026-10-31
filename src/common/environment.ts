// Which environment this backend runs in, from MODE in .env / the Render service:
//   DEV  → local development and the Render dev services (the dev database)
//   PROD → the live site (the production database)
// Required, so a misconfigured service fails at startup instead of quietly
// connecting to the wrong database.
export type AppMode = 'DEV' | 'PROD';

export const appMode = (): AppMode => {
  const mode = process.env.MODE;
  if (mode !== 'DEV' && mode !== 'PROD') {
    throw new Error(
      `MODE must be "DEV" or "PROD" (got ${mode ? `"${mode}"` : 'nothing'}). ` +
        'Set it in back/.env or in the Render service environment.',
    );
  }
  return mode;
};

export const isProduction = () => appMode() === 'PROD';

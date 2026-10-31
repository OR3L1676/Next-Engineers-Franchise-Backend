import { isProduction } from '../common/environment';

// Example content (the /ro/demo franchise and rows flagged is_example) is for
// development only: returned when SHOW_EXAMPLE_DATA=true (local .env, Render dev),
// and never in production (MODE=PROD), even if the flag is set there by mistake.
export const showExampleData = () =>
  !isProduction() && process.env.SHOW_EXAMPLE_DATA === 'true';

// Spread into a TypeORM `where` to hide example rows unless enabled
export const exampleFilter = () =>
  showExampleData() ? {} : { isExample: false };

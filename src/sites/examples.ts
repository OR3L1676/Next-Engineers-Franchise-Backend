// Example content (the /ro/demo franchise and rows flagged is_example) is for
// development only. It's returned when SHOW_EXAMPLE_DATA=true (local .env) and
// hidden everywhere else, including production, which shares the database.
export const showExampleData = () => process.env.SHOW_EXAMPLE_DATA === 'true';

// Spread into a TypeORM `where` to hide example rows unless enabled
export const exampleFilter = () =>
  showExampleData() ? {} : { isExample: false };

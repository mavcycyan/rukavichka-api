// One file per environment: .development.env, .production.env. There is no shared .env.
// Variables that are already set in the environment win over the file.
export const NODE_ENV = process.env.NODE_ENV || 'development';
export const envFilePath = `.${NODE_ENV}.env`;

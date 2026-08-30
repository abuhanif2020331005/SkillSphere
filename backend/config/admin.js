module.exports = ({ env }) => ({
  auth: {
    secret: env('ADMIN_JWT_SECRET', 'adminSecretKey1234567890abcdef'),
  },
  apiToken: {
    salt: env('API_TOKEN_SALT', 'apiTokenSalt1234567890abcdef'),
  },
  transfer: {
    token: {
      salt: env('TRANSFER_TOKEN_SALT', 'transferTokenSalt1234567890abcdef'),
    },
  },
  flags: {
    nps: env.bool('FLAG_NPS', false),
    promoteEE: env.bool('FLAG_PROMOTE_EE', false),
  },
});

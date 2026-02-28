/**
 * RapidAPI Proxy Secret Middleware
 *
 * RapidAPI sends a secret header (X-RapidAPI-Proxy-Secret) with every request.
 * Set your proxy secret in the RapidAPI dashboard and mirror it in your .env file.
 * This prevents consumers from bypassing RapidAPI and calling your server directly.
 */

const RAPIDAPI_PROXY_SECRET = process.env.RAPIDAPI_PROXY_SECRET;

/**
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function validateRapidApiKey(req, res, next) {
  // Skip validation in development when no secret is configured
  if (!RAPIDAPI_PROXY_SECRET) {
    if (process.env.NODE_ENV !== "production") {
      return next();
    }
    return res
      .status(500)
      .json({ error: "Server misconfiguration: proxy secret not set." });
  }

  const incomingSecret = req.headers["x-rapidapi-proxy-secret"];

  if (!incomingSecret || incomingSecret !== RAPIDAPI_PROXY_SECRET) {
    return res
      .status(403)
      .json({ error: "Forbidden: invalid or missing proxy secret." });
  }

  next();
}

module.exports = { validateRapidApiKey };

import "dotenv/config";

const bool = (value, fallback = false) => {
  if (value === undefined) return fallback;
  return ["1", "true", "yes", "on"].includes(String(value).toLowerCase());
};

const nodeEnv = process.env.NODE_ENV || "development";
const clientUrls = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

export const env = {
  nodeEnv,
  isProduction: nodeEnv === "production",
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGODB_URI || "",
  redisUrl: process.env.REDIS_URL || "",
  jwtSecret: process.env.JWT_SECRET || "dev-only-secret-change-me",
  jwtExpires: process.env.JWT_EXPIRES || "7d",
  jwtRememberExpires: process.env.JWT_REMEMBER_EXPIRES || "30d",
  clientUrls,
  clientUrl: clientUrls[0] || "http://localhost:5173",
  cookieName: "haat_token",
  cookieSecure: bool(process.env.COOKIE_SECURE, nodeEnv === "production"),
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT || 587),
    secure: bool(process.env.SMTP_SECURE, false),
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.SMTP_FROM || "Haat <no-reply@haat.local>",
  },
};

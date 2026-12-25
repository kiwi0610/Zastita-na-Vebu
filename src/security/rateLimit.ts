import { rateLimit } from "express-rate-limit";

// Najviše 5 neuspešnih prijava po IP adresi u 15 minuta, zatim 429
export const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  message: "Previše pokušaja. Probaj za 15 minuta.",
});
import type { Request, Response, NextFunction } from "express";
import cors from "cors";

const allowed = process.env.ORIGIN;

// zahtev sa drugog origina odbijamo; bez Origin zaglavlja je obično otvaranje stranice
function checkOrigin(req: Request, res: Response, next: NextFunction) {
  const origin = req.get("Origin");
  if (origin && origin !== allowed) return void res.status(403).send("Origin nije dozvoljen");
  next();
}

export const corsPolicy = [checkOrigin, cors({ origin: allowed, credentials: true })];

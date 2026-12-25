import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    // verify proverava potpis i rok trajanja
    const data = jwt.verify(req.cookies.access, process.env.JWT_SECRET!) as { userId: number };
    res.locals.userId = data.userId; // pamtimo ko je prijavljen
    next(); // pusti dalje
  } catch {
    res.redirect("/refresh"); //Token je istekao
  }
}
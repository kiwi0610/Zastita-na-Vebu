import type { Request, Response, NextFunction } from "express";
import { randomBytes } from "node:crypto";

// pravi token ako ga nema i priprema ga za forme
export function csrfSetup(req: Request, res: Response, next: NextFunction) {
  let token = req.cookies.csrf;
  if (!token) {
    token = randomBytes(32).toString("hex");
        res.cookie("csrf", token, {
          httpOnly: true,
          sameSite: "strict",
          secure: process.env.ORIGIN?.startsWith("https"),
        });
  }
  res.locals.csrfToken = token;
  next();
}

// tuđi sajt ne može da pročita token, pa ne može ni da ga stavi u formu
export function csrfCheck(req: Request, res: Response, next: NextFunction) {
  if (!req.cookies.csrf || req.body?._csrf !== req.cookies.csrf) {
    return void res.status(403).send("Neispravan CSRF token");
  }
  next();
}
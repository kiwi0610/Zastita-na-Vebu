import { Router } from "express";
import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import { validationResult } from "express-validator";
import { db } from "../db.ts";
import { render } from "../views.ts";
import { loginRules, registerRules } from "../security/validation.ts";
import jwt from "jsonwebtoken";
import { randomBytes, createHash } from "node:crypto";
import { loginLimit } from "../security/rateLimit.ts";
import { csrfCheck } from "../security/csrf.ts";

export const auth = Router();

auth.get("/login", (req, res) => void res.send(render("login")));
auth.get("/register", (req, res) => void res.send(render("register")));
auth.get("/", (req, res) => void res.send(render("home")));

auth.post("/register", registerRules, async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = errors
      .array()
      .map((e) => e.msg)
      .join("\n");
    return void res.status(400).send(render("register", { error }));
  }
  const hash = await bcrypt.hash(req.body.password, 12);
  const result = db.prepare("INSERT OR IGNORE INTO users (email, password_hash) VALUES (?, ?)").run(req.body.email.toLowerCase(), hash);
  if (result.changes === 0) {
    return void res.status(400).send(render("register", { error: "email: registracija nije uspela" }));
  }
  res.redirect("/login");
});

auth.post("/login", loginLimit, loginRules, async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = errors
      .array()
      .map((e) => e.msg)
      .join("\n");
    return void res.status(400).send(render("login", { error }));
  }
  const user = db.prepare("SELECT id, password_hash FROM users WHERE email = ?").get(req.body.email.toLowerCase()) as
    | { id: number; password_hash: string }
    | undefined;
  if (!user || !(await bcrypt.compare(req.body.password, user.password_hash))) {
    // Ista poruka, da se ne otkrije da li nalog postoji
    return void res.status(401).send(render("login", { error: "Pogrešan email ili lozinka" }));
  }

  const access = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: "15m" });
  const refresh = randomBytes(32).toString("hex");
  const week = 7 * 24 * 60 * 60 * 1000;
  db.prepare("INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)").run(
    user.id,
    createHash("sha256").update(refresh).digest("hex"),
    Date.now() + week,
  );

  // HttpOnly: JavaScript ne može da pročita kolačić; SameSite: ne šalje se sa tuđih sajtova
  const options = { httpOnly: true, sameSite: "strict", secure: process.env.ORIGIN?.startsWith("https") } as const;
  res.cookie("access", access, { ...options, maxAge: 15 * 60 * 1000 });
  res.cookie("refresh", refresh, { ...options, maxAge: week });
  res.redirect("/notes");
});

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

auth.get("/refresh", (req, res) => {
  // tražimo token u bazi i proveravamo da nije istekao
  const row = db
    .prepare("SELECT user_id FROM refresh_tokens WHERE token_hash = ? AND expires_at > ?")
    .get(hashToken(req.cookies.refresh ?? ""), Date.now()) as { user_id: number } | undefined;
  if (!row) return void res.redirect("/login");

  const access = jwt.sign({ userId: row.user_id }, process.env.JWT_SECRET!, { expiresIn: "15m" });
  res.cookie("access", access, { 
    httpOnly: true, 
    sameSite: "strict", 
    maxAge: 15 * 60 * 1000,
    secure: process.env.ORIGIN?.startsWith("https"), 
  });
  res.redirect("/notes");
});

auth.post("/logout", csrfCheck, (req, res) => {
  // brisanjem iz baze token više ne važi, čak i ako ga je neko kopirao
  db.prepare("DELETE FROM refresh_tokens WHERE token_hash = ?").run(hashToken(req.cookies.refresh ?? ""));
  res.clearCookie("access");
  res.clearCookie("refresh");
  res.clearCookie("csrf");
  res.redirect("/login");
});
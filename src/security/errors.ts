import type { Request, Response, NextFunction } from "express";
import { render } from "../views.ts";

export function notFoundPage(req: Request, res: Response) {
  res.status(404).send(render("error", { status: "404", message: "Stranica ne postoji" }));
}

// detalji greške idu samo u konzolu, korisnik ih ne vidi
export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  console.error(err.message);
  const status = err.status ?? 500;
  res.status(status).send(render("error", { status: String(status), message: "Došlo je do greške" }));
}
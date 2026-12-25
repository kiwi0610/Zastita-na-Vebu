import { Router } from "express";
import type { Request, Response } from "express";
import { validationResult } from "express-validator";
import { db } from "../db.ts";
import { render, escape } from "../views.ts";
import { requireAuth } from "../security/requireAuth.ts";
import { csrfCheck } from "../security/csrf.ts";
import { noteRules } from "../security/validation.ts";

export const notes = Router();

type Note = { id: number; title: string; content: string };

// Provera vlasništva: beleška se vraća samo ako pripada prijavljenom korisniku
const findNote = (req: Request, res: Response) =>
  db.prepare("SELECT id, title, content FROM notes WHERE id = ? AND user_id = ?")
    .get(Number(req.params.id), res.locals.userId) as Note | undefined;

const notFound = (res: Response) =>
  void res.status(404).send(render("error", { status: "404", message: "Beleška nije pronađena" }));

const errorText = (req: Request) =>
  validationResult(req).array().map((e) => e.msg).join("\n");

function showList(res: Response, error = "") {
  const rows = db.prepare("SELECT id, title FROM notes WHERE user_id = ?")
    .all(res.locals.userId) as Note[];
  const items = rows.map((n) => `<li><a href="/notes/${n.id}">${escape(n.title)}</a></li>`).join("");
  res.send(render("notes", { csrfToken: res.locals.csrfToken, error })
    .replace("<!--items-->", () => items));
}

function showNote(res: Response, note: Note, error = "") {
  res.send(render("note", {
    id: String(note.id), title: note.title, content: note.content,
    csrfToken: res.locals.csrfToken, error,
  }));
}

notes.get("/notes", requireAuth, (req, res) => showList(res));

notes.post("/notes", requireAuth, csrfCheck, noteRules, (req: Request, res: Response) => {
  const error = errorText(req);
  if (error) return showList(res.status(400), error);
  db.prepare("INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)")
    .run(res.locals.userId, req.body.title, req.body.content);
  res.redirect("/notes");
});

notes.get("/notes/:id", requireAuth, (req, res) => {
  const note = findNote(req, res);
  if (!note) return notFound(res);
  showNote(res, note);
});

notes.post("/notes/:id/edit", requireAuth, csrfCheck, noteRules, (req: Request, res: Response) => {
  const note = findNote(req, res);
  if (!note) return notFound(res);
  const error = errorText(req);
  if (error) return showNote(res.status(400), note, error);
  db.prepare("UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?")
    .run(req.body.title, req.body.content, note.id, res.locals.userId);
  res.redirect(`/notes/${note.id}`);
});

notes.post("/notes/:id/delete", requireAuth, csrfCheck, (req: Request, res: Response) => {
  const note = findNote(req, res);
  if (!note) return notFound(res);
  db.prepare("DELETE FROM notes WHERE id = ? AND user_id = ?").run(note.id, res.locals.userId);
  res.redirect("/notes");
});
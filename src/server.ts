import express from "express";
import cookieParser from "cookie-parser";
import { headers } from "./security/headers.ts";
import { corsPolicy } from "./security/cors.ts";
import { csrfSetup } from "./security/csrf.ts";
import { notFoundPage, errorHandler } from "./security/errors.ts";
import { auth } from "./routes/auth.ts";
import { notes } from "./routes/notes.ts";

const app = express();
app.use(headers);
app.use(corsPolicy);
app.use(express.static("public"));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(csrfSetup);
app.use(auth);
app.use(notes);
app.use(notFoundPage); // posle svih ruta
app.use(errorHandler); // uvek poslednji

const port = Number(process.env.PORT);
app.listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${port}/login`));
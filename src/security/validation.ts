//Proverava email i lozinke
import { body } from "express-validator";

export const registerRules = [
  body("email").trim().isEmail().withMessage("E-pošta nije ispravna"),
  body("password")
    .isString()
    .isLength({ min: 8 })
    .withMessage("Lozinka mora imati bar 8 karaktera")
    .custom((p) => Buffer.byteLength(String(p)) <= 72)
    .withMessage("Lozinka je preduga"),
];

export const loginRules = [
  body("email").trim().isEmail().withMessage("E-pošta nije ispravna"),
  body("password").isString().notEmpty().withMessage("Unesi lozinku"),
];

export const noteRules = [
  body("title").isString().trim().notEmpty().withMessage("title: naslov je obavezan")
    .isLength({ max: 100 }).withMessage("title: najviše 100 karaktera"),
  body("content").isString().customSanitizer((v) => String(v).replace(/\r\n/g, "\n")).notEmpty().withMessage("content: tekst je obavezan")
    .isLength({ max: 2000 }).withMessage("content: najviše 2000 karaktera"),
];

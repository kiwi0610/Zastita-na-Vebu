//Helmet zaglavlja
import helmet from "helmet";

export const headers = helmet({
  contentSecurityPolicy: { directives: { 
    scriptSrc: ["'self'"], 
    frameAncestors: ["'none'"],
    styleSrc: ["'self'"],
    defaultSrc:"'none'",
  } },
  referrerPolicy: { policy: "same-origin" },
  xFrameOptions: { action: "deny" },
});

/*Preko konzole je instalirano:
    npm install express helmet cors bcrypt express-validator express-rate-limit cookie-parser jsonwebtoken
    npm install -D typescript @types/node @types/express @types/cors @types/bcrypt @types/cookie-parser @types/jsonwebtoken
*/

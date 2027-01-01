import express, { type NextFunction, type Request, type Response } from "express";
import notesRouter from "./routes/notes.routes.js";

const app = express();

function isMalformedJsonError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.parse.failed"
  );
}

app.use(express.json());
app.use("/api/notes", notesRouter);

app.use(
  (
    error: unknown,
    _req: Request,
    res: Response,
    next: NextFunction,
  ): void => {
    if (isMalformedJsonError(error)) {
      res.status(400).json({ error: "Malformed JSON request body" });
      return;
    }

    next(error);
  },
);

export default app;

import { Router } from "express";
import {
  createNote,
  deleteNote,
  getAllNotes,
  getNoteById,
  updateNote,
} from "../services/notes.service.js";
import type { Note } from "../types/note.js";

const notesRouter = Router();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

notesRouter.get("/", (_req, res) => {
  res.json(getAllNotes());
});

notesRouter.get("/:id", (req, res) => {
  const note = getNoteById(req.params.id);
  if (!note) {
    res.status(404).json({ error: "Note not found" });
    return;
  }

  res.json(note);
});

notesRouter.post("/", (req, res) => {
  if (
    !isRecord(req.body) ||
    typeof req.body.title !== "string" ||
    typeof req.body.content !== "string"
  ) {
    res.status(400).json({ error: "title and content must be strings" });
    return;
  }

  const note = createNote(req.body.title, req.body.content);
  res.status(201).json(note);
});

notesRouter.patch("/:id", (req, res) => {
  if (!isRecord(req.body)) {
    res.status(400).json({ error: "Request body must be an object" });
    return;
  }

  const changes: Partial<Pick<Note, "title" | "content">> = {};
  if ("title" in req.body) {
    if (typeof req.body.title !== "string") {
      res.status(400).json({ error: "title must be a string" });
      return;
    }
    changes.title = req.body.title;
  }
  if ("content" in req.body) {
    if (typeof req.body.content !== "string") {
      res.status(400).json({ error: "content must be a string" });
      return;
    }
    changes.content = req.body.content;
  }
  if (Object.keys(changes).length === 0) {
    res.status(400).json({ error: "Provide title or content to update" });
    return;
  }

  const note = updateNote(req.params.id, changes);
  if (!note) {
    res.status(404).json({ error: "Note not found" });
    return;
  }

  res.json(note);
});

notesRouter.delete("/:id", (req, res) => {
  if (!deleteNote(req.params.id)) {
    res.status(404).json({ error: "Note not found" });
    return;
  }

  res.json({ message: "Note deleted" });
});

export default notesRouter;

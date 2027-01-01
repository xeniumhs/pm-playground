import { Router } from "express";
import {
  createNote,
  deleteNote,
  getAllNotes,
  getNoteById,
  updateNote,
} from "../services/notes.service.js";
import { createNoteSchema, updateNoteSchema } from "../schemas/note.schema.js";

const notesRouter = Router();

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
  const result = createNoteSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({
      error: "Validation failed",
      details: result.error.issues,
    });
    return;
  }

  const note = createNote(result.data.title, result.data.content);
  res.status(201).json(note);
});

notesRouter.patch("/:id", (req, res) => {
  const result = updateNoteSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({
      error: "Validation failed",
      details: result.error.issues,
    });
    return;
  }

  const note = updateNote(req.params.id, result.data);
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

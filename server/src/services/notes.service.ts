import { randomUUID } from "node:crypto";
import type { Note } from "../types/note.js";

const notes = new Map<string, Note>();

export function getAllNotes(): Note[] {
  return Array.from(notes.values());
}

export function getNoteById(id: string): Note | undefined {
  return notes.get(id);
}

export function createNote(title: string, content: string): Note {
  const timestamp = new Date().toISOString();
  const note: Note = {
    id: randomUUID(),
    title,
    content,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  notes.set(note.id, note);
  return note;
}

export function updateNote(
  id: string,
  changes: Partial<Pick<Note, "title" | "content">>,
): Note | undefined {
  const note = notes.get(id);
  if (!note) {
    return undefined;
  }

  const updatedNote: Note = {
    ...note,
    ...changes,
    updatedAt: new Date().toISOString(),
  };

  notes.set(id, updatedNote);
  return updatedNote;
}

export function deleteNote(id: string): boolean {
  return notes.delete(id);
}

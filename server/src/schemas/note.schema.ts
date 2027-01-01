import { z } from "zod";

const noteTextSchema = z.string().trim().min(1);

export const createNoteSchema = z
  .object({
    title: noteTextSchema,
    content: noteTextSchema,
  })
  .strict();

export const updateNoteSchema = z
  .object({
    title: noteTextSchema.optional(),
    content: noteTextSchema.optional(),
  })
  .strict()
  .refine((note) => note.title !== undefined || note.content !== undefined, {
    message: "At least one of title or content must be provided",
  });

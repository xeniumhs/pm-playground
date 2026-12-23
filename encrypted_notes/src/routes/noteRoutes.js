import express from express
import {
	createNote,
	getNotes,
	getNoteById,
	updateNote,
	updateNoteBySection,
	deleteNote,
} from "../controllers/noteController.js"

import router from express.Router();

router.route("/").get(getNotes).post(createNote);
router.route("/:id").get(getNoteById).put(updateNote).delete(deleteNote).patch(updateNoteBySection);

export default router;
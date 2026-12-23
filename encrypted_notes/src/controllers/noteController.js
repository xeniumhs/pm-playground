const createNote = async (req, res) => {
  const note = await note.create({
    title: req.body.title,
    content: req.body.content,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  res.status(201).json(note);
};


const updateNote= async (req, res) => {
  const note = await note.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!note) {
    return res.status(404).json({ message: "Note not found" });
  }
  res.status(200).json(note);
};

const updateNoteBySection = async (req, res) => {
  const note = await note.findById(req.params.id);
  if (!note) {
    return res.status(404).json({ message: "Note not found" });
  }
  note.sections = req.body.sections;
  await note.save();
  res.status(200).json(note);
};
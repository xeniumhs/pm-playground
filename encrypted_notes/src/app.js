//express application
import express from "express";
import noteRoutes from "./routes/noteRoutes.js";

const app = express();

//middleware
app.use(express.json());
app.use("/api/notes", noteRoutes);

//default route
app.get("/", (req, res) => {
    res.status(200).json({ message: " Encrypted Notes API is running!" });
});


export default app;
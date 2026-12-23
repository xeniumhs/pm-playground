//express application
import express from "express";

const app = express();

//middleware
app.use(express.json());

//default route
app.get("/", (req, res) => {
    res.status(200).json({ message: " Encrypted Notes API is running!" });
});

export default app;
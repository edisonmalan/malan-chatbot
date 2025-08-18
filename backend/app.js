import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import chatRoutes from "./routes/chat.js";
import imageRoutes from "./routes/images.js";
import 'dotenv/config';


const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json({ limit: "5mb" }));
app.use(bodyParser.urlencoded({ extended: true, limit: "5mb" }));

// Rutas
app.use("/api/chat", chatRoutes);
app.use("/api/upload-image", imageRoutes);

app.listen(PORT, () => {
  console.log(`Backend escuchando en http://localhost:${PORT}`);
});

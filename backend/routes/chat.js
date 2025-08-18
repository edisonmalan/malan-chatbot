// chat.js
import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

// Configuración OpenAI
const client = new OpenAI({
  apiKey: process.env.OPENAI_KEY,
});

// Multer para subir imágenes
const upload = multer({ dest: "uploads/" });

// Endpoint para mensajes de texto
router.post("/", async (req, res) => {
  const { message } = req.body;

  if (!message) return res.status(400).json({ error: "No hay mensaje" });

  try {
    console.log("🔹 Mensaje recibido:", message);

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "Eres un asistente útil." },
        { role: "user", content: message },
      ],
    });

    console.log("🔹 Respuesta cruda:", JSON.stringify(completion, null, 2));

    const reply = completion.choices[0].message.content;

    res.json({
      from: "bot",
      type: "text",
      text: reply,
      timestamp: Date.now(),
    });
  } catch (err) {
    console.error("❌ Error en chat:", err);
    res.status(500).json({ error: "Error al procesar el mensaje", detalle: err.message });
  }
});

// Endpoint para enviar imágenes y procesarlas con tu modelo
router.post("/image", upload.single("image"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No se subió imagen" });

  const imagePath = path.resolve(req.file.path);

  try {
    // Aquí llamas a tu modelo de TensorFlow.js o Python para clasificar
    // Supongamos que tienes un script Python que recibe la ruta y devuelve la clase
    const { spawn } = await import("child_process");
    const python = spawn("python3", ["./classify_image.py", imagePath]);

    let result = "";
    python.stdout.on("data", (data) => {
      result += data.toString();
    });

    python.stderr.on("data", (data) => {
      console.error(data.toString());
    });

    python.on("close", (code) => {
      fs.unlinkSync(imagePath); // elimina la imagen temporal
      res.json({
        from: "bot",
        type: "text",
        text: `La imagen fue clasificada como: ${result.trim()}`,
        timestamp: Date.now(),
      });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al procesar la imagen" });
  }
});

export default router;

// routes/images.js
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";

const router = express.Router();

// Asegura uploads/ exista
if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

// Configuración de multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// Variables para TF y modelo
let tf = null;
let model = null;
let usingTfNode = false;
const MODEL_PATH = path.resolve("models/MalanBrayan_Prediccion/model.json");

// Intentamos cargar @tensorflow/tfjs-node dinámicamente
(async () => {
  try {
    // intenta cargar tfjs-node (si está instalado)
    const tfModule = await import("@tensorflow/tfjs-node");
    tf = tfModule;                // tfjs-node exporta con * as tf
    usingTfNode = true;
    // Cargar modelo con soporte file://
    try {
      model = await tf.loadLayersModel(`file://${MODEL_PATH}`);
      console.log("Modelo cargado con @tensorflow/tfjs-node");
    } catch (err) {
      console.error("Error cargando modelo con tfjs-node:", err);
      model = null;
    }
  } catch (err) {
    // No está instalado tfjs-node: lo notificamos y usaremos fallback
    console.warn("@tensorflow/tfjs-node no disponible — se usará fallback simulado.");
    tf = null;
    usingTfNode = false;
    model = null;
  }
})();

// Endpoint para subir imagen
router.post("/", upload.single("image"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No se subió imagen" });

  const filePath = req.file.path;
  try {
    if (usingTfNode && tf && model) {
      // flujo con tfjs-node (real)
      const imageBuffer = fs.readFileSync(filePath);
      const imageTensor = tf.node.decodeImage(imageBuffer, 3)
        .resizeBilinear([224, 224])
        .expandDims(0)
        .toFloat()
        .div(tf.scalar(255.0));

      const prediction = model.predict(imageTensor);
      const probs = prediction.arraySync()[0];
      const topIndex = probs.indexOf(Math.max(...probs));

      fs.unlinkSync(filePath);
      return res.json({
        type: "image_classification",
        topIndex,
        probability: probs[topIndex],
        timestamp: Date.now(),
        using: "@tensorflow/tfjs-node",
      });
    } else {
      // FALLBACK SIMULADO (no requiere tf)
      // Aquí puedes reemplazar por tu propio script Python remoto u otro servicio si quieres
      fs.unlinkSync(filePath);
      return res.json({
        type: "image_classification",
        topIndex: 0,
        probability: 1,
        timestamp: Date.now(),
        using: "fallback-simulado",
        note: "tfjs-node no está instalado; instala @tensorflow/tfjs-node para predicciones reales",
      });
    }
  } catch (error) {
    console.error("Error procesando imagen:", error);
    try { fs.unlinkSync(filePath); } catch(e){/* noop */ }
    res.status(500).json({ error: "Error al procesar la imagen" });
  }
});

export default router;

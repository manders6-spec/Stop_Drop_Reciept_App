const express = require("express");
const router = express.Router();
const multer = require("multer");
// google document ai credentials
const { DocumentProcessorServiceClient } =
  require("@google-cloud/documentai").v1;

const path = require("path");

const projectId = "stop-drop-receipt";
const location = "us";
const processorId = "6734231c0d3d232c";

// connect to google service account
const client = new DocumentProcessorServiceClient({
  keyFilename: path.join(
    __dirname,
    "..",
    "credentials",
    "google_document_ai.json",
  ),
  apiEndpoint: `${location}-documentai.googleapis.com`,
});
//multer memory
const upload = multer({
  storage: multer.memoryStorage(),
});

// Require a logged-in user before using OCR
router.use((req, res, next) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({
      success: false,
      error: "You must be logged in to use OCR.",
    });
  }

  next();
});

router.post("/ocr", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "No image uploaded",
      });
    }

    const name = `projects/${projectId}/locations/${location}/processors/${processorId}`;

    const request = {
      name,
      rawDocument: {
        content: req.file.buffer.toString("base64"),
        mimeType: req.file.mimetype,
      },
    };
    console.log("Sending image to Document AI...");

    const [result] = await client.processDocument(request);
    console.log("Document AI response recieve.");

    const document = result.document;

    let company = "";
    let date = "";
    let amount = "";

    for (const entity of document.entities || []) {
      if (entity.type === "supplier_name") {
        company = entity.mentionText;
      }

      if (entity.type === "receipt_date") {
        date = entity.mentionText;
      }

      if (entity.type === "total_amount") {
        amount = entity.mentionText;
      }
    }

    res.json({
      success: true,
      company,
      date,
      amount,
    });
  } catch (error) {
    console.error("OCR ERROR:", error);

    res.status(500).json({
      success: false,
      error: "Could not process receipt",
    });
  }
});

module.exports = router;

const { DocumentProcessorServiceClient } =
  require("@google-cloud/documentai").v1;

const fs = require("fs");
const path = require("path");

// Your Google Document AI information
const projectId = "stop-drop-receipt";
const location = "us";
const processorId = "6734231c0d3d232c";

// Connect to Google using your service account
const client = new DocumentProcessorServiceClient({
  keyFilename: path.join(__dirname, "credentials", "google_document_ai.json"),
  apiEndpoint: `${location}-documentai.googleapis.com`,
});

async function testDocumentAI() {
  try {
    // Read the receipt image
    const imagePath = path.join(__dirname, "receipt.jpg");
    const imageFile = fs.readFileSync(imagePath);

    // Identify the Expense Parser we created
    const name = `projects/${projectId}/locations/${location}/processors/${processorId}`;

    // Build the request to Google
    const request = {
      name,
      rawDocument: {
        content: imageFile.toString("base64"),
        mimeType: "image/jpeg",
      },
    };

    console.log("Sending receipt to Google Document AI...");

    // Send receipt to Document AI
    const [result] = await client.processDocument(request);

    const document = result.document;

    console.log("\nDocument AI finished!\n");

    // Print the structured fields Google found
    // Values we want from the receipt
    let company = "";
    let date = "";
    let amount = "";

    // Look through the entities Google found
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

    console.log("Company:", company);
    console.log("Date:", date);
    console.log("Amount:", amount);
  } catch (error) {
    console.error("Document AI error:");
    console.error(error);
  }
}

testDocumentAI();

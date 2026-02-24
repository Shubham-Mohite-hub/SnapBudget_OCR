process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const upload = multer({ dest: 'uploads/' });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Force the stable 'v1' version to avoid 404 errors
// This model is from your list and likely has a separate, fresh quota
const model = genAI.getGenerativeModel(
  { model: "gemini-2.5-flash" }, 
  { apiVersion: 'v1' }
);

app.use(cors());
app.use(express.json());

app.get('/test', (req, res) => {
  res.json({ message: "Hello Shubham! Connection Successful! 🚀" });
});

app.post('/upload', upload.single('receipt'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).send('No image uploaded.');

    const imageBuffer = fs.readFileSync(req.file.path);
    const base64Image = imageBuffer.toString("base64");

    // We use a direct fetch to the v1beta endpoint - this is often more stable
    // Replace gemini-1.5-flash with gemini-2.0-flash
const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const payload = {
      contents: [{
        parts: [
          { text: "Extract Merchant Name and Total Amount from this receipt. Return ONLY JSON: { 'merchant': 'name', 'amount': 'value' }" },
          { inline_data: { mime_type: "image/jpeg", data: base64Image } }
        ]
      }]
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (data.error) {
      console.error("Gemini API Error:", data.error.message);
      return res.status(data.error.code || 500).json({ error: data.error.message });
    }

    const text = data.candidates[0].content.parts[0].text.replace(/```json|```/g, "").trim();
    const aiResult = JSON.parse(text);

    console.log("✅ Success! Extracted Data:", aiResult);

    res.json({
      message: "OCR Processed",
      amount: aiResult.amount,
      merchant: aiResult.merchant
    });

  } catch (error) {
    console.error("Server Error:", error);
    res.status(500).json({ amount: "Error", merchant: "Error" });
  }
});

app.listen(5000, '0.0.0.0', () => console.log('Server running on port 5000'));
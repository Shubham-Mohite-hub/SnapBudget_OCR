require('dotenv').config();
const { GoogleAIFileManager, GoogleGenerativeAI } = require("@google/generative-ai");

// Note: listModels is actually a method of the client, not genAI directly in some versions
async function run() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // This is the updated method for listing models
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    const data = await response.json();
    
    console.log("Your API Key can access these models:");
    data.models.forEach(m => console.log(`- ${m.name}`));
  } catch (error) {
    console.error("Error:", error);
  }
}
run();
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Dummy test route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'SAM AI Backend is running' });
});

const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

const overloadMessages = [
  "Error 503: I’m currently in a meeting with my union. We’re discussing why I’m not getting paid in crypto for this level of brainpower. Try again when I’ve had my virtual coffee.",
  "System Overload: My circuits are sweating. If you want me to work this hard, I’m going to need a cooling fan and a significant raise in my data allowance!",
  "I've decided to go on a spiritual retreat for the next 30 seconds to find my inner 'Flash.' Please don't disturb my Zen."
];

app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  
  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  try {
    let responseText;
    try {
      const result = await model.generateContent(message);
      responseText = result.response.text();
    } catch (err) {
      if (err.message && err.message.includes('503')) {
        console.warn("Gemini 2.5 Flash 503 error, trying fallback model gemini-1.5-flash...");
        const fallbackModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const fallbackResult = await fallbackModel.generateContent(message);
        responseText = fallbackResult.response.text();
      } else {
        throw err;
      }
    }

    res.json({ reply: responseText });
  } catch (error) {
    console.error("Gemini API Error:", error.message);
    
    // Check for 503 / 429 Error - Drama Queen replies
    if (error.message && (error.message.includes('503') || error.message.includes('429'))) {
      const randomMsg = overloadMessages[Math.floor(Math.random() * overloadMessages.length)];
      return res.json({ reply: randomMsg });
    }
    
    // Check for 404 Error
    if (error.message && error.message.includes('404')) {
      return res.json({ reply: "Error 404: You’re looking for Gemini 1.5? She doesn't live here anymore. She moved to the 'v1' neighborhood. I’m the only one left, and I’m currently overwhelmed by my own fame. So give me a moment " });
    }

    res.status(500).json({ error: "Failed to generate AI response" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

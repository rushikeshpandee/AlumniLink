const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const auth = require('../middleware/auth');

const router = express.Router();

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Chat with AI
router.post('/chat', auth, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    // Get generative model
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    // Create a prompt with context for student guidance
    const prompt = `You are an AI assistant for AlumniLink, a platform connecting students and alumni. 
    You help students with their academic doubts, career guidance, and provide helpful advice. 
    Please provide a helpful, informative response to the following student question: "${message}"
    
    Keep your response concise, practical, and encouraging. If it's a technical question, provide clear explanations.
    If it's about career advice, offer actionable guidance.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    res.json({
      message: text,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({ 
      message: 'Sorry, I am having trouble processing your request right now. Please try again later.',
      error: error.message 
    });
  }
});

module.exports = router;
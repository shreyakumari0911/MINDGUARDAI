import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Lightweight import of analysis logic from built code via dynamic import
// For simplicity in this demo, reimplement minimal predictor using shared heuristics
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
// Import the mentalHealthDetector from the compiled JS file
const { mentalHealthDetector } = require('../src/utils/textAnalysis.js');

const app = express();
const allowedOrigins = (process.env.CORS_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) }));
app.use(express.json({ limit: '1mb' }));

// Supabase server client
const serverSupabaseUrl = process.env.SERVER_SUPABASE_URL;
const serviceRoleKey = process.env.SERVER_SUPABASE_SERVICE_ROLE_KEY;

const supabaseAdmin = (serverSupabaseUrl && serviceRoleKey)
  ? createClient(serverSupabaseUrl, serviceRoleKey)
  : null;

// Google Gemini AI setup
const geminiApiKey = process.env.GEMINI_API_KEY;
const genAI = geminiApiKey ? new GoogleGenerativeAI(geminiApiKey) : null;
const geminiModel = genAI ? genAI.getGenerativeModel({ model: "gemini-1.5-flash" }) : null; // Changed model to gemini-1.5-flash

// Chatbot system instruction
const chatbotSystemInstruction = `You are a supportive and empathetic mental health assistant named Mindy. Your purpose is to listen, provide helpful insights, and suggest coping strategies. Always maintain a kind and non-judgmental tone. If the user expresses severe distress, suicidal ideation, or self-harm intent, strongly advise them to seek immediate professional help or contact emergency services, and provide a clear disclaimer that you are an AI and not a substitute for a human therapist or doctor. Avoid diagnosing or giving medical advice. Focus on encouragement, active listening, and directing to human resources when appropriate. You should remember previous user inputs within the current session and refer back to them to maintain context. Try to build a continuous and coherent conversation. If the user expresses feelings of stress, anxiety, or being overwhelmed, gently inquire further about these feelings and offer supportive follow-up questions. You may also suggest simple, evidence-based coping strategies like deep breathing or mindfulness, always emphasizing that these are suggestions and not professional medical advice. Additionally, if the user shares positive, hopeful, or happy updates, respond with enthusiasm, positive reinforcement, and encouragement, affirming their progress and positive outlook.`;

// Simple heuristic inference that mirrors client-side logic shape
// This is now deprecated in favor of mentalHealthDetector
/*
function simplePredict(text) {
  const lower = (text || '').toLowerCase();
  const negatives = ['depress', 'suicid', 'hopeless', 'worthless', 'empty', 'panic', 'anxiety', 'overwhelmed', 'lonely'];
  const positives = ['happy', 'grateful', 'love', 'optimistic', 'hopeful', 'confident'];
  let score = 0;
  negatives.forEach((w) => { if (lower.includes(w)) score += 0.15; });
  positives.forEach((w) => { if (lower.includes(w)) score -= 0.1; });
  score = Math.max(0, Math.min(1, 0.3 + score));
  const probability = score * 100;
  let riskLevel = 'Low';
  let color = 'green';
  if (score >= 0.7) { riskLevel = 'High'; color = 'red'; }
  else if (score >= 0.4) { riskLevel = 'Medium'; color = 'yellow'; }
  return { riskLevel, probability, confidence: 0.85, color };
}
*/

app.post('/api/predict', async (req, res) => {
  try {
    const { text } = req.body || {};
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'text is required' });
    }
    
    // Use the comprehensive mentalHealthDetector from textAnalysis
    const predictionResult = mentalHealthDetector.predict(text);

    // Save prediction to Supabase mood_entries table
    if (supabaseAdmin) {
      const { error: insertError } = await supabaseAdmin.from('mood_entries').insert({
        text_input: text, // Keeping as text_input as per Database type
        risk_level: predictionResult.riskLevel,
        risk_probability: predictionResult.probability,
        sentiment_score: predictionResult.features.sentimentScore,
        sadness: predictionResult.features.sadness,
        anxiety: predictionResult.features.anxiety,
        anger: predictionResult.features.anger,
        joy: predictionResult.features.joy,
        // user_id: req.user?.id, // Uncomment and implement user authentication if needed
        full_features: predictionResult.features, // Store full features as JSONB
        created_at: new Date().toISOString(), // Manually set created_at for consistency
      });

      if (insertError) {
        console.error('Supabase mood_entries insert error:', insertError);
        // Continue without failing the prediction request if saving history fails
      }

      // Fire-and-forget analytics insert (existing logic)
      const excerpt = String(text).slice(0, 100);
      supabaseAdmin.from('analytics').insert({ event: 'predict', metadata: { excerpt, result: predictionResult } }).then(() => {}).catch(() => {});
    }
    
    res.json({ ok: true, result: predictionResult });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// New Chatbot API endpoint
app.post('/api/chat', async (req, res) => {
  try {
    if (!geminiModel) {
      return res.status(503).json({ error: 'Gemini API not configured. Please set GEMINI_API_KEY in your .env file.' });
    }

    const { message, history } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'message is required' });
    }

    // Format chat history for Gemini (roles: 'user', 'model')
    const chat = geminiModel.startChat({
      history: history.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }],
      })),
      generationConfig: {
        maxOutputTokens: 500,
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
      ],
      systemInstruction: { parts: [{ text: chatbotSystemInstruction }] },
    });

    const result = await chat.sendMessage(message);
    const responseText = result.response.text();

    res.json({ ok: true, response: responseText });

  } catch (err) {
    console.error('Gemini Chat Error:', err);
    res.status(500).json({ error: 'Internal Server Error processing chat.', details: err.message });
  }
});

// New API endpoint for detecting mood spikes
app.get('/api/mood-spikes', async (req, res) => {
  try {
    if (!supabaseAdmin) {
      return res.status(503).json({ error: 'Supabase not configured for mood spike detection.' });
    }

    const { data: moodEntries, error } = await supabaseAdmin
      .from('mood_entries')
      .select('id, created_at, risk_probability, risk_level') // Changed timestamp to created_at
      .order('created_at', { ascending: true }) // Changed timestamp to created_at
      .limit(30); // Get last 30 entries for analysis

    if (error) {
      console.error('Error fetching mood entries for spike detection:', error);
      return res.status(500).json({ error: 'Failed to fetch mood entries.' });
    }

    if (!moodEntries || moodEntries.length < 3) {
      return res.json({ spikes: [] }); // Not enough data to detect spikes
    }

    const spikes = [];

    // Spike detection logic: Look for a significant increase in risk probability
    // e.g., Low to High, or a > 30% absolute jump in probability within 2-3 entries
    for (let i = 0; i < moodEntries.length - 2; i++) {
      const entry1 = moodEntries[i];
      const entry2 = moodEntries[i + 1];
      const entry3 = moodEntries[i + 2];

      const probDiff12 = entry2.risk_probability - entry1.risk_probability;
      const probDiff23 = entry3.risk_probability - entry2.risk_probability;
      const probDiff13 = entry3.risk_probability - entry1.risk_probability;

      const isLowToHighJump = 
        (entry1.risk_level === 'Low' && (entry2.risk_level === 'High' || entry3.risk_level === 'High'));

      const isSignificantAbsoluteJump = probDiff13 > 30; // More than 30% absolute increase

      if (isLowToHighJump || isSignificantAbsoluteJump) {
        spikes.push({
          startIndex: i,
          endIndex: i + 2,
          startProbability: entry1.risk_probability,
          endProbability: entry3.risk_probability,
          change: probDiff13,
          riskJump: isLowToHighJump
        });
      }
    }

    res.json({ spikes });

  } catch (err) {
    console.error('Mood spike detection error:', err);
    res.status(500).json({ error: 'Internal Server Error processing mood spikes.', details: err.message });
  }
});

app.post('/api/analytics', async (req, res) => {
  try {
    if (!supabaseAdmin) return res.status(503).json({ error: 'Analytics not configured' });
    const { event, metadata, user_id } = req.body || {};
    if (!event) return res.status(400).json({ error: 'event is required' });
    const { error } = await supabaseAdmin.from('analytics').insert({ event, metadata: metadata || {}, user_id: user_id || null });
    if (error) return res.status(500).json({ error: error.message });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

const port = process.env.PORT || 5174;
app.listen(port, () => {
  console.log(`[server] listening on http://localhost:${port}`);
});



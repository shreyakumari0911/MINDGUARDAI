// Simple test to verify the mental health risk detection logic
// This simulates the core logic without TypeScript imports

// === Test the four sample texts from the Prediction component using the real mentalHealthDetector ===
import { mentalHealthDetector } from './src/utils/textAnalysis.js';

const samples = [
  "I've been feeling really down lately. Everything seems overwhelming and I can't seem to find joy in things I used to love. I feel tired all the time and have trouble sleeping. Sometimes I wonder if things will ever get better.",
  "I'm feeling a bit anxious about my upcoming job interview next week. I sometimes get nervous about public speaking and meeting new people, but I know I'll be fine with some preparation and practice.",
  "I had a wonderful day today! I'm feeling really grateful for my supportive family and friends. Work has been going well and I'm excited about my upcoming vacation. I feel energetic and optimistic about the future.",
  "I can't take this anymore. Everything feels hopeless and I feel so alone. I've been having thoughts that scare me and I don't know what to do. I feel like I'm drowning and no one would miss me if I was gone."
];
const labels = ["High Risk Sample", "Medium Risk Sample", "Low Risk Sample", "Critical Risk Sample"];

samples.forEach((text, i) => {
  const result = mentalHealthDetector.predict(text);
  console.log(`\nSample ${i+1} (${labels[i]}):`);
  console.log(`  Risk Level: ${result.riskLevel}`);
  console.log(`  Probability: ${result.probability.toFixed(1)}%`);
  console.log(`  Key Risk Factors: ${result.features.riskFactors.map(f=>f.word).join(', ')}`);
});
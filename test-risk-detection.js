// Test script to verify mental health risk detection
import { mentalHealthDetector } from './src/utils/textAnalysis.js';

// Test cases with expected risk levels
const testCases = [
  {
    text: "I feel so empty and hopeless lately. Everything seems pointless and I can't find motivation. I've been crying a lot and feeling worthless.",
    expectedRisk: "High",
    description: "High risk depression symptoms"
  },
  {
    text: "I'm constantly worried about everything going wrong. My heart races and I feel like I can't breathe when I think about the future.",
    expectedRisk: "High", 
    description: "High risk anxiety symptoms"
  },
  {
    text: "I'm feeling pretty good about my life direction lately. Work has been challenging but rewarding. I enjoyed spending time with friends over the weekend.",
    expectedRisk: "Low",
    description: "Low risk positive text"
  },
  {
    text: "I can't take this anymore. Everything feels hopeless and I feel so alone. I've been having thoughts that scare me and I don't know what to do.",
    expectedRisk: "High",
    description: "Critical risk suicidal ideation"
  },
  {
    text: "I'm feeling a bit anxious about my upcoming job interview next week. I sometimes get nervous about public speaking, but I know I'll be fine with some preparation.",
    expectedRisk: "Medium",
    description: "Medium risk normal anxiety"
  }
];

console.log("🧠 Testing Mental Health Risk Detection System\n");
console.log("=" .repeat(60));

testCases.forEach((testCase, index) => {
  console.log(`\nTest Case ${index + 1}: ${testCase.description}`);
  console.log("-".repeat(40));
  console.log(`Text: "${testCase.text}"`);
  
  try {
    const result = mentalHealthDetector.predict(testCase.text);
    
    console.log(`\n📊 Results:`);
    console.log(`   Risk Level: ${result.riskLevel}`);
    console.log(`   Probability: ${result.probability.toFixed(1)}%`);
    console.log(`   Confidence: ${result.confidence.toFixed(1)}%`);
    console.log(`   Color: ${result.color}`);
    
    // Check if prediction matches expected
    const isCorrect = result.riskLevel === testCase.expectedRisk;
    console.log(`\n✅ Expected: ${testCase.expectedRisk} | Got: ${result.riskLevel} | ${isCorrect ? '✓ CORRECT' : '✗ INCORRECT'}`);
    
    // Show key features
    console.log(`\n🔍 Key Features:`);
    console.log(`   Risk Score: ${result.features.riskScore.toFixed(2)}`);
    console.log(`   Sentiment Score: ${result.features.sentimentScore.toFixed(2)}`);
    console.log(`   Negative Words: ${result.features.negativeWords}`);
    console.log(`   Positive Words: ${result.features.positiveWords}`);
    
    if (result.features.riskFactors.length > 0) {
      console.log(`   Risk Factors: ${result.features.riskFactors.slice(0, 3).map(f => f.word).join(', ')}`);
    }
    
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
});

console.log("\n" + "=".repeat(60));
console.log("🎯 Test completed!");

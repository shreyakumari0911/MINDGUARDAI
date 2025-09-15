// Test script to verify critical phrase detection
console.log("🧠 Testing Critical Phrase Detection\n");
console.log("=" .repeat(60));

// Simulate the critical phrase detection logic
function detectCriticalPhrases(text) {
  const criticalPhrases = [];
  const lowerText = text.toLowerCase();
  
  const dangerousPhrases = [
    { pattern: /i want to die/i, weight: 2.5, phrase: "I want to die" },
    { pattern: /i wish i was dead/i, weight: 2.5, phrase: "I wish I was dead" },
    { pattern: /i want to kill myself/i, weight: 3.0, phrase: "I want to kill myself" },
    { pattern: /i want to end it all/i, weight: 2.8, phrase: "I want to end it all" },
    { pattern: /i want to hurt myself/i, weight: 2.3, phrase: "I want to hurt myself" },
    { pattern: /i want to harm myself/i, weight: 2.3, phrase: "I want to harm myself" },
    { pattern: /i want to end my life/i, weight: 2.8, phrase: "I want to end my life" },
    { pattern: /i want to commit suicide/i, weight: 3.0, phrase: "I want to commit suicide" },
    { pattern: /i want to take my own life/i, weight: 2.8, phrase: "I want to take my own life" },
    { pattern: /i want to be dead/i, weight: 2.5, phrase: "I want to be dead" },
    { pattern: /i wish i could die/i, weight: 2.3, phrase: "I wish I could die" },
    { pattern: /i hate my life/i, weight: 1.8, phrase: "I hate my life" },
    { pattern: /i want to disappear/i, weight: 1.8, phrase: "I want to disappear" },
    { pattern: /i want to go away/i, weight: 1.8, phrase: "I want to go away" },
    { pattern: /i want to stop existing/i, weight: 2.0, phrase: "I want to stop existing" },
    { pattern: /i want to not exist/i, weight: 2.0, phrase: "I want to not exist" },
    { pattern: /i want to be gone/i, weight: 1.8, phrase: "I want to be gone" },
    { pattern: /i want to be nothing/i, weight: 1.8, phrase: "I want to be nothing" }
  ];
  
  dangerousPhrases.forEach(({ pattern, weight, phrase }) => {
    if (pattern.test(lowerText)) {
      criticalPhrases.push({ phrase, weight });
    }
  });
  
  return criticalPhrases;
}

// Test cases
const testCases = [
  {
    text: "I want to die",
    expectedRisk: "High",
    description: "Direct suicidal ideation"
  },
  {
    text: "I want to kill myself",
    expectedRisk: "High", 
    description: "Explicit suicidal ideation"
  },
  {
    text: "I hate my life and want to disappear",
    expectedRisk: "High",
    description: "Multiple risk indicators"
  },
  {
    text: "I'm feeling pretty good about my life direction lately",
    expectedRisk: "Low",
    description: "Positive text"
  },
  {
    text: "I'm feeling a bit anxious about my upcoming job interview",
    expectedRisk: "Medium",
    description: "Normal anxiety"
  }
];

testCases.forEach((testCase, index) => {
  console.log(`\nTest Case ${index + 1}: ${testCase.description}`);
  console.log("-".repeat(40));
  console.log(`Text: "${testCase.text}"`);
  
  const criticalPhrases = detectCriticalPhrases(testCase.text);
  const hasCriticalPhrases = criticalPhrases.length > 0;
  const criticalScore = criticalPhrases.reduce((sum, phrase) => sum + phrase.weight, 0);
  
  console.log(`\n📊 Results:`);
  console.log(`   Critical Phrases Found: ${criticalPhrases.length}`);
  console.log(`   Critical Score: ${criticalScore.toFixed(2)}`);
  console.log(`   Has Critical Phrases: ${hasCriticalPhrases}`);
  
  if (criticalPhrases.length > 0) {
    console.log(`   Detected Phrases:`);
    criticalPhrases.forEach(phrase => {
      console.log(`     - "${phrase.phrase}" (weight: ${phrase.weight})`);
    });
  }
  
  // Determine risk level
  let riskLevel;
  if (hasCriticalPhrases || criticalScore >= 2.0) {
    riskLevel = 'High';
  } else if (criticalScore >= 1.0) {
    riskLevel = 'Medium';
  } else {
    riskLevel = 'Low';
  }
  
  console.log(`   Risk Level: ${riskLevel}`);
  
  const isCorrect = riskLevel === testCase.expectedRisk;
  console.log(`\n✅ Expected: ${testCase.expectedRisk} | Got: ${riskLevel} | ${isCorrect ? '✓ CORRECT' : '✗ INCORRECT'}`);
});

console.log("\n" + "=".repeat(60));
console.log("🎯 Critical phrase detection test completed!");

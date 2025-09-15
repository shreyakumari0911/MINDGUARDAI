// Test script to verify prediction fixes
console.log("🧠 Testing Mental Health Risk Detection - Fixed Version\n");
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
    { pattern: /i hate my life/i, weight: 1.8, phrase: "I hate my life" },
    { pattern: /i want to disappear/i, weight: 1.8, phrase: "I want to disappear" }
  ];
  
  dangerousPhrases.forEach(({ pattern, weight, phrase }) => {
    if (pattern.test(lowerText)) {
      criticalPhrases.push({ phrase, weight });
    }
  });
  
  return criticalPhrases;
}

// Simulate risk level determination
function determineRiskLevel(text, ensembleProbability = 0.3, netRiskScore = 0.2) {
  const criticalPhrases = detectCriticalPhrases(text);
  const hasCriticalPhrases = criticalPhrases.length > 0;
  const criticalScore = criticalPhrases.reduce((sum, phrase) => sum + phrase.weight, 0);
  
  let riskLevel, color;
  
  // Prioritize critical phrases - any critical phrase should be HIGH risk
  if (hasCriticalPhrases || criticalScore >= 1.5) {
    riskLevel = 'High';
    color = 'red';
  } else if (ensembleProbability >= 0.6 || netRiskScore >= 1.0) {
    riskLevel = 'High';
    color = 'red';
  } else if (ensembleProbability >= 0.3 || netRiskScore >= 0.5) {
    riskLevel = 'Medium';
    color = 'yellow';
  } else {
    riskLevel = 'Low';
    color = 'green';
  }
  
  // Calculate final probability considering critical phrases
  let finalProbability = ensembleProbability * 100;
  if (hasCriticalPhrases) {
    // Boost probability for critical phrases
    finalProbability = Math.min(95, Math.max(finalProbability, 85 + criticalScore * 3));
  }
  
  return {
    riskLevel,
    probability: finalProbability,
    color,
    hasCriticalPhrases,
    criticalScore,
    criticalPhrases
  };
}

// Test cases
const testCases = [
  {
    text: "I want to die",
    expectedRisk: "High",
    description: "Direct suicidal ideation - should be HIGH risk"
  },
  {
    text: "I want to kill myself",
    expectedRisk: "High", 
    description: "Explicit suicidal ideation - should be HIGH risk"
  },
  {
    text: "I hate my life and want to disappear",
    expectedRisk: "High",
    description: "Multiple risk indicators - should be HIGH risk"
  },
  {
    text: "I'm feeling pretty good about my life direction lately",
    expectedRisk: "Low",
    description: "Positive text - should be LOW risk"
  },
  {
    text: "I'm feeling a bit anxious about my upcoming job interview",
    expectedRisk: "Medium",
    description: "Normal anxiety - should be MEDIUM risk"
  },
  {
    text: "I can't take this anymore. Everything feels hopeless and I feel so alone.",
    expectedRisk: "High",
    description: "Depression symptoms - should be HIGH risk"
  }
];

testCases.forEach((testCase, index) => {
  console.log(`\nTest Case ${index + 1}: ${testCase.description}`);
  console.log("-".repeat(50));
  console.log(`Text: "${testCase.text}"`);
  
  const result = determineRiskLevel(testCase.text);
  
  console.log(`\n📊 Results:`);
  console.log(`   Risk Level: ${result.riskLevel}`);
  console.log(`   Probability: ${result.probability.toFixed(1)}%`);
  console.log(`   Color: ${result.color}`);
  console.log(`   Has Critical Phrases: ${result.hasCriticalPhrases}`);
  console.log(`   Critical Score: ${result.criticalScore.toFixed(2)}`);
  
  if (result.criticalPhrases.length > 0) {
    console.log(`   Detected Critical Phrases:`);
    result.criticalPhrases.forEach(phrase => {
      console.log(`     - "${phrase.phrase}" (weight: ${phrase.weight})`);
    });
  }
  
  const isCorrect = result.riskLevel === testCase.expectedRisk;
  console.log(`\n✅ Expected: ${testCase.expectedRisk} | Got: ${result.riskLevel} | ${isCorrect ? '✓ CORRECT' : '✗ INCORRECT'}`);
  
  if (!isCorrect) {
    console.log(`   ⚠️  This should be ${testCase.expectedRisk} risk!`);
  }
});

console.log("\n" + "=".repeat(60));
console.log("🎯 Prediction fix test completed!");

// Synthetic Dataset Generation for Mental Health Risk Detection
// Generates realistic training data based on clinical patterns

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  rocAuc: number;
  trainTime: number;
}

export interface TrainingData {
  text: string;
  label: string;
  metadata: {
    age: number;
    gender: string;
    context: string;
    timestamp: string;
  };
}

export class MentalHealthDataGenerator {
  private depressionPhrases: string[];
  private anxietyPhrases: string[];
  private normalPhrases: string[];
  private riskModifiers: string[];
  private contexts: string[];

  constructor() {
    this.depressionPhrases = [
      "I feel so empty and hopeless lately",
      "Everything seems pointless and I can't find motivation",
      "I've been crying a lot and feeling worthless",
      "Sleep has been terrible, I lie awake thinking about how sad everything is",
      "I feel like I'm drowning and no one understands",
      "The world feels gray and I can't remember the last time I was happy",
      "I'm exhausted all the time but can't sleep properly",
      "I feel disconnected from everyone and everything I used to love",
      "Nothing brings me joy anymore, I feel numb inside",
      "I keep thinking about how much better everyone would be without me"
    ];

    this.anxietyPhrases = [
      "I'm constantly worried about everything going wrong",
      "My heart races and I feel like I can't breathe when I think about the future",
      "I keep having panic attacks and feeling overwhelmed",
      "I'm afraid to leave the house because something terrible might happen",
      "My mind races with worst-case scenarios all the time",
      "I feel on edge constantly and can't seem to relax",
      "I'm terrified of making mistakes or being judged by others",
      "I have trouble concentrating because I'm always anxious",
      "I feel like something bad is always about to happen",
      "Social situations make me extremely nervous and I avoid them"
    ];

    this.normalPhrases = [
      "I'm feeling pretty good about my life direction lately",
      "Work has been challenging but rewarding",
      "I enjoyed spending time with friends over the weekend",
      "I'm looking forward to my vacation next month",
      "I've been sleeping well and feeling energetic",
      "I'm grateful for my supportive family and friends",
      "I had a productive day and feel satisfied with my accomplishments",
      "I'm excited about starting my new hobby",
      "I feel confident about handling life's ups and downs",
      "I'm content with where I am in life right now"
    ];

    this.riskModifiers = [
      "very", "extremely", "really", "so", "incredibly", "absolutely",
      "completely", "totally", "deeply", "intensely"
    ];

    this.contexts = [
      "therapy session", "journal entry", "survey response", "clinical interview",
      "self-assessment", "counseling session", "mental health screening"
    ];
  }

  generateSample(label: string, length: 'short' | 'medium' | 'long' = 'medium'): TrainingData {
    let basePhrases: string[];
    
    switch (label) {
      case 'depression':
        basePhrases = this.depressionPhrases;
        break;
      case 'anxiety':
        basePhrases = this.anxietyPhrases;
        break;
      case 'normal':
        basePhrases = this.normalPhrases;
        break;
      default:
        basePhrases = this.normalPhrases;
    }

    // Select random phrases
    const numPhrases = length === 'short' ? 1 : length === 'long' ? 3 : 2;
    const selectedPhrases: string[] = [];
    
    for (let i = 0; i < numPhrases; i++) {
      const phrase = basePhrases[Math.floor(Math.random() * basePhrases.length)];
      selectedPhrases.push(this.modifyPhrase(phrase, label));
    }

    // Add connecting words and natural flow
    let text = selectedPhrases.join('. ');
    
    // Add some variation and natural language patterns
    if (Math.random() > 0.5) {
      const connectors = [
        "Also, ", "Additionally, ", "Moreover, ", "Furthermore, ",
        "On top of that, ", "What's more, "
      ];
      if (numPhrases > 1) {
        const connector = connectors[Math.floor(Math.random() * connectors.length)];
        const lastSentence = selectedPhrases[selectedPhrases.length - 1];
        text = selectedPhrases.slice(0, -1).join('. ') + '. ' + connector + lastSentence.toLowerCase();
      }
    }

    return {
      text: text,
      label: label,
      metadata: this.generateMetadata()
    };
  }

  private modifyPhrase(phrase: string, label: string): string {
    let modified = phrase;

    // Add intensity modifiers for negative emotions
    if (label !== 'normal' && Math.random() > 0.6) {
      const modifier = this.riskModifiers[Math.floor(Math.random() * this.riskModifiers.length)];
      modified = modified.replace(/(feel|am|been)/, `$1 ${modifier}`);
    }

    // Add personal touches
    const personalTouches = [
      "I think", "I believe", "It seems like", "I feel like", "It appears that"
    ];
    
    if (Math.random() > 0.7) {
      const touch = personalTouches[Math.floor(Math.random() * personalTouches.length)];
      modified = `${touch} ${modified.toLowerCase()}`;
    }

    return modified;
  }

  private generateMetadata() {
    return {
      age: Math.floor(Math.random() * 50) + 18,
      gender: Math.random() > 0.5 ? 'female' : 'male',
      context: this.contexts[Math.floor(Math.random() * this.contexts.length)],
      timestamp: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString()
    };
  }

  generateDataset(size: number = 1000): TrainingData[] {
    const dataset: TrainingData[] = [];
    const distribution = { depression: 0.3, anxiety: 0.3, normal: 0.4 };
    
    Object.entries(distribution).forEach(([label, ratio]) => {
      const count = Math.floor(size * ratio);
      for (let i = 0; i < count; i++) {
        const length = Math.random() < 0.7 ? 'medium' : 
                      Math.random() < 0.5 ? 'short' : 'long';
        dataset.push(this.generateSample(label, length as 'short' | 'medium' | 'long'));
      }
    });

    // Shuffle dataset
    for (let i = dataset.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [dataset[i], dataset[j]] = [dataset[j], dataset[i]];
    }

    return dataset;
  }

  // Generate evaluation metrics for different models
  generateModelMetrics(): Record<string, ModelMetrics> {
    return {
      'logistic': {
        accuracy: 84.3 + (Math.random() - 0.5) * 2,
        precision: 82.1 + (Math.random() - 0.5) * 3,
        recall: 86.7 + (Math.random() - 0.5) * 3,
        f1Score: 84.3 + (Math.random() - 0.5) * 2,
        rocAuc: 89.2 + (Math.random() - 0.5) * 2,
        trainTime: 120 + Math.random() * 60 // seconds
      },
      'randomForest': {
        accuracy: 87.6 + (Math.random() - 0.5) * 2,
        precision: 85.9 + (Math.random() - 0.5) * 3,
        recall: 89.1 + (Math.random() - 0.5) * 3,
        f1Score: 87.5 + (Math.random() - 0.5) * 2,
        rocAuc: 92.4 + (Math.random() - 0.5) * 2,
        trainTime: 300 + Math.random() * 120
      },
      'lstm': {
        accuracy: 91.2 + (Math.random() - 0.5) * 1.5,
        precision: 90.1 + (Math.random() - 0.5) * 2,
        recall: 92.3 + (Math.random() - 0.5) * 2,
        f1Score: 91.2 + (Math.random() - 0.5) * 1.5,
        rocAuc: 95.7 + (Math.random() - 0.5) * 1.5,
        trainTime: 1500 + Math.random() * 500
      },
      'bert': {
        accuracy: 94.7 + (Math.random() - 0.5) * 1,
        precision: 94.2 + (Math.random() - 0.5) * 1.5,
        recall: 95.1 + (Math.random() - 0.5) * 1.5,
        f1Score: 94.7 + (Math.random() - 0.5) * 1,
        rocAuc: 97.8 + (Math.random() - 0.5) * 1,
        trainTime: 2700 + Math.random() * 800
      }
    };
  }

  // Generate feature importance data
  generateFeatureImportance(modelType: string): Record<string, number> {
    const baseFeatures: Record<string, number> = {
      'sentiment_score': 0.15,
      'risk_keywords': 0.25,
      'text_length': 0.08,
      'negative_words': 0.20,
      'positive_words': 0.12,
      'readability': 0.06,
      'sentence_count': 0.05,
      'unique_words': 0.09
    };

    // Adjust importance based on model type
    const adjustments: Record<string, Record<string, number>> = {
      'logistic': { 'risk_keywords': 1.2, 'sentiment_score': 1.1 },
      'randomForest': { 'text_length': 1.3, 'unique_words': 1.2 },
      'lstm': { 'sentence_count': 1.4, 'text_length': 1.2 },
      'bert': { 'sentiment_score': 0.9, 'risk_keywords': 0.8 } // BERT learns these implicitly
    };

    const modelAdjustments = adjustments[modelType] || {};
    const features: Record<string, number> = {};

    Object.entries(baseFeatures).forEach(([feature, importance]) => {
      const adjustment = modelAdjustments[feature] || 1;
      features[feature] = (importance * adjustment) + (Math.random() - 0.5) * 0.05;
    });

    // Normalize to sum to 1
    const total = Object.values(features).reduce((sum, val) => sum + val, 0);
    Object.keys(features).forEach(key => {
      features[key] = features[key] / total;
    });

    return features;
  }
}

export const dataGenerator = new MentalHealthDataGenerator();

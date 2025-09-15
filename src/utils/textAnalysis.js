// Text Analysis Utilities for Mental Health Risk Detection
// Implements core NLP and ML algorithms for text analysis
export class TextPreprocessor {
    constructor() {
        this.stopWords = new Set([
            'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your',
            'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she',
            'her', 'hers', 'herself', 'it', 'its', 'itself', 'they', 'them', 'their',
            'theirs', 'themselves', 'what', 'which', 'who', 'whom', 'this', 'that',
            'these', 'those', 'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
            'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'a', 'an',
            'the', 'and', 'but', 'if', 'or', 'because', 'as', 'until', 'while', 'of',
            'at', 'by', 'for', 'with', 'through', 'during', 'before', 'after', 'above',
            'below', 'up', 'down', 'in', 'out', 'on', 'off', 'over', 'under', 'again',
            'further', 'then', 'once'
        ]);
        // Mental health specific terms to preserve
        this.preserveWords = new Set([
            'not', 'no', 'never', 'nothing', 'none', 'cannot', 'cant', 'wont', 'dont',
            'very', 'really', 'extremely', 'totally', 'completely'
        ]);
    }
    cleanText(text) {
        if (!text)
            return '';
        // Convert to lowercase
        let cleaned = text.toLowerCase();
        // Remove URLs, emails, and special characters but preserve basic punctuation
        cleaned = cleaned.replace(/https?:\/\/[^\s]+/g, '');
        cleaned = cleaned.replace(/\S+@\S+\.\S+/g, '');
        cleaned = cleaned.replace(/[^a-zA-Z0-9\s'.-]/g, ' ');
        // Normalize whitespace
        cleaned = cleaned.replace(/\s+/g, ' ').trim();
        return cleaned;
    }
    tokenize(text) {
        const cleaned = this.cleanText(text);
        return cleaned.split(/\s+/).filter(word => word.length > 0);
    }
    removeStopWords(tokens) {
        return tokens.filter(token => !this.stopWords.has(token) || this.preserveWords.has(token));
    }
    // Simple stemming for common word endings
    stem(word) {
        // Handle common suffixes
        const suffixes = [
            { pattern: /ies$/, replacement: 'y' },
            { pattern: /ied$/, replacement: 'y' },
            { pattern: /ying$/, replacement: 'y' },
            { pattern: /ly$/, replacement: '' },
            { pattern: /ed$/, replacement: '' },
            { pattern: /ing$/, replacement: '' },
            { pattern: /s$/, replacement: '' }
        ];
        let stemmed = word;
        for (const suffix of suffixes) {
            if (suffix.pattern.test(word) && word.length > 4) {
                stemmed = word.replace(suffix.pattern, suffix.replacement);
                break;
            }
        }
        return stemmed;
    }
    preprocess(text) {
        const tokens = this.tokenize(text);
        const withoutStopWords = this.removeStopWords(tokens);
        const stemmed = withoutStopWords.map(token => this.stem(token));
        return {
            original: text,
            cleaned: this.cleanText(text),
            tokens: tokens,
            filtered: withoutStopWords,
            stemmed: stemmed,
            wordCount: tokens.length,
            uniqueWords: new Set(tokens).size
        };
    }
}
export class SentimentAnalyzer {
    constructor() {
        // Expanded sentiment lexicons for mental health
        this.positiveWords = new Set([
            'happy', 'joy', 'love', 'excellent', 'good', 'amazing', 'wonderful', 'great',
            'fantastic', 'positive', 'optimistic', 'confident', 'excited', 'grateful',
            'blessed', 'satisfied', 'content', 'peaceful', 'hopeful', 'energetic',
            'motivated', 'proud', 'accomplished', 'successful', 'thrilled', 'delighted'
        ]);
        this.negativeWords = new Set([
            'sad', 'depressed', 'anxious', 'worried', 'stressed', 'overwhelmed', 'tired',
            'exhausted', 'hopeless', 'worthless', 'empty', 'lonely', 'isolated', 'afraid',
            'scared', 'terrified', 'angry', 'frustrated', 'disappointed', 'hurt', 'pain',
            'suffering', 'struggling', 'difficult', 'hard', 'impossible', 'terrible',
            'awful', 'horrible', 'devastating', 'traumatic', 'crisis', 'disaster'
        ]);
        this.intensifiers = new Map([
            ['very', 1.5], ['really', 1.4], ['extremely', 2.0], ['totally', 1.6],
            ['completely', 1.8], ['absolutely', 1.7], ['quite', 1.2], ['rather', 1.1],
            ['somewhat', 0.8], ['slightly', 0.6], ['barely', 0.4], ['hardly', 0.3]
        ]);
        this.negators = new Set(['not', 'no', 'never', 'nothing', 'none', 'cannot', 'cant', 'wont', 'dont']);
    }
    analyzeSentiment(text) {
        const preprocessor = new TextPreprocessor();
        const tokens = preprocessor.tokenize(text);
        let score = 0;
        let positiveCount = 0;
        let negativeCount = 0;
        for (let i = 0; i < tokens.length; i++) {
            const token = tokens[i];
            let multiplier = 1;
            let isNegated = false;
            // Check for intensifiers in previous words
            if (i > 0 && this.intensifiers.has(tokens[i - 1])) {
                multiplier = this.intensifiers.get(tokens[i - 1]) || 1;
            }
            // Check for negation in previous 2 words
            for (let j = Math.max(0, i - 2); j < i; j++) {
                if (this.negators.has(tokens[j])) {
                    isNegated = true;
                    break;
                }
            }
            if (this.positiveWords.has(token)) {
                const value = 1 * multiplier;
                score += isNegated ? -value : value;
                if (isNegated)
                    negativeCount++;
                else
                    positiveCount++;
            }
            else if (this.negativeWords.has(token)) {
                const value = -1 * multiplier;
                score += isNegated ? -value : value;
                if (isNegated)
                    positiveCount++;
                else
                    negativeCount++;
            }
        }
        // Normalize score
        const totalSentimentWords = positiveCount + negativeCount;
        const normalizedScore = totalSentimentWords > 0 ? score / Math.sqrt(totalSentimentWords) : 0;
        return {
            score: normalizedScore,
            magnitude: Math.abs(normalizedScore),
            positiveWords: positiveCount,
            negativeWords: negativeCount,
            classification: normalizedScore > 0.5 ? 'positive' :
                normalizedScore < -0.5 ? 'negative' : 'neutral'
        };
    }
}
export class MentalHealthRiskDetector {
    constructor() {
        this.preprocessor = new TextPreprocessor();
        this.sentimentAnalyzer = new SentimentAnalyzer();
        // Expanded risk indicators with more synonyms and variations
        this.riskIndicators = new Map([
            // Critical risk indicators (suicidal ideation)
            ['suicidal', 0.95], ['suicide', 0.95], ['kill', 0.90], ['killing', 0.90],
            ['die', 0.85], ['dying', 0.85], ['death', 0.80], ['dead', 0.80],
            ['end', 0.75], ['ending', 0.75], ['harm', 0.70], ['hurting', 0.70],
            ['want', 0.60], ['wish', 0.60], ['rather', 0.55], ['better', 0.50],
            // Synonyms and variations
            ['gone', 0.75], ['disappear', 0.75], ['vanish', 0.75], ['escape', 0.70],
            ['leave', 0.65], ['lost', 0.65], ['hopeless', 0.85], ['worthless', 0.80],
            ['pointless', 0.80], ['useless', 0.80], ['burden', 0.80], ['drown', 0.75],
            ['overdose', 0.90], ['cut', 0.85], ['self-harm', 0.90], ['pain', 0.60],
            // High risk indicators
            ['depressed', 0.85], ['depression', 0.90], ['empty', 0.70], ['numb', 0.65],
            ['anxious', 0.75], ['anxiety', 0.80], ['panic', 0.85], ['fear', 0.60],
            ['worried', 0.55], ['stress', 0.60], ['overwhelmed', 0.70], ['trapped', 0.75],
            ['isolated', 0.70], ['lonely', 0.65], ['alone', 0.50], ['abandoned', 0.75],
            ['tired', 0.45], ['exhausted', 0.55], ['sleep', 0.40], ['insomnia', 0.70],
            ['crying', 0.60], ['tears', 0.55], ['sad', 0.65], ['miserable', 0.75],
            ['hurt', 0.65],
            // Medium risk indicators  
            ['difficult', 0.35], ['hard', 0.30], ['struggle', 0.45], ['tough', 0.35],
            ['problem', 0.30], ['issue', 0.25], ['concern', 0.30], ['trouble', 0.40],
            ['frustrated', 0.40], ['angry', 0.35], ['mad', 0.35], ['upset', 0.45],
            ['confused', 0.30], ['stuck', 0.40], ['helpless', 0.65],
            // New: more synonyms
            ['scared', 0.50], ['afraid', 0.50], ['unloved', 0.60], ['unwanted', 0.60],
            ['ashamed', 0.60], ['guilty', 0.60], ['shame', 0.60], ['regret', 0.50],
            ['worthless', 0.80], ['hopeless', 0.85], ['pointless', 0.80], ['meaningless', 0.80],
            ['fail', 0.60], ['failure', 0.70], ['rejected', 0.60], ['abandoned', 0.75],
            ['drown', 0.75], ['suffer', 0.60], ['suffering', 0.60], ['anguish', 0.60],
            ['despair', 0.80], ['breakdown', 0.70], ['collapse', 0.70], ['hopelessness', 0.80],
            // Depression-related and anhedonia indicators (boosted weights)
            ['down', 0.85],
            ['overwhelming', 0.85],
            ["can't find joy", 1.0],
            ['tired', 0.85],
            ['trouble', 0.7],
            ['sleeping', 0.7],
            ['hopeless', 1.0],
            ['wonder', 0.7],
            ['anhedonia', 1.0],
            ['fatigue', 0.85],
            ['worthless', 1.0],
            ['no', 0.5], // for phrases like 'no energy', 'no motivation'
            ['energy', 0.7],
            ['motivation', 0.7],
            ['lost', 0.7],
            ['interest', 0.7],
        ]);
        // Expanded protective factors (negative weights)
        this.protectiveFactors = new Map([
            ['happy', -0.40], ['joy', -0.45], ['love', -0.50], ['grateful', -0.55],
            ['blessed', -0.50], ['thankful', -0.45], ['optimistic', -0.60], ['hopeful', -0.65],
            ['confident', -0.50], ['strong', -0.45], ['resilient', -0.60], ['capable', -0.40],
            ['successful', -0.35], ['accomplished', -0.40], ['proud', -0.35], ['satisfied', -0.40],
            ['peaceful', -0.50], ['calm', -0.45], ['relaxed', -0.40], ['comfortable', -0.35],
            ['excited', -0.35], ['enthusiastic', -0.40], ['motivated', -0.45], ['energetic', -0.40],
            // New: more synonyms
            ['supported', -0.50], ['loved', -0.55], ['valued', -0.50], ['safe', -0.45],
            ['secure', -0.45], ['connected', -0.45], ['included', -0.40], ['accepted', -0.40],
            ['hope', -0.50], ['purpose', -0.45], ['meaning', -0.45], ['growth', -0.40],
            ['healing', -0.40], ['progress', -0.40], ['improving', -0.40], ['recovering', -0.40],
            ['healed', -0.40], ['recovered', -0.40], ['safe', -0.45], ['protected', -0.45]
        ]);
    }
    detectCriticalPhrases(text) {
        const criticalPhrases = [];
        const lowerText = text.toLowerCase();
        // Expanded critical suicidal ideation/self-harm phrases
        const dangerousPhrases = [
            // Direct suicidal intent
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
            { pattern: /i wish i was never born/i, weight: 2.0, phrase: "I wish I was never born" },
            { pattern: /i hate my life/i, weight: 1.8, phrase: "I hate my life" },
            { pattern: /i want to disappear/i, weight: 1.8, phrase: "I want to disappear" },
            { pattern: /i want to go away/i, weight: 1.8, phrase: "I want to go away" },
            { pattern: /i want to stop existing/i, weight: 2.0, phrase: "I want to stop existing" },
            { pattern: /i want to not exist/i, weight: 2.0, phrase: "I want to not exist" },
            { pattern: /i want to be gone/i, weight: 1.8, phrase: "I want to be gone" },
            { pattern: /i want to be nothing/i, weight: 1.8, phrase: "I want to be nothing" },
            { pattern: /i want to be free/i, weight: 1.5, phrase: "I want to be free" },
            { pattern: /i want to escape/i, weight: 1.5, phrase: "I want to escape" },
            { pattern: /i want to leave/i, weight: 1.3, phrase: "I want to leave" },
            { pattern: /i want to go/i, weight: 1.2, phrase: "I want to go" },
            { pattern: /i want to sleep forever/i, weight: 2.0, phrase: "I want to sleep forever" },
            { pattern: /i want to never wake up/i, weight: 2.0, phrase: "I want to never wake up" },
            // New: less direct, more varied, and partial matches
            { pattern: /i can't take this anymore/i, weight: 2.2, phrase: "I can't take this anymore" },
            { pattern: /i can't go on/i, weight: 2.2, phrase: "I can't go on" },
            { pattern: /i give up/i, weight: 2.0, phrase: "I give up" },
            { pattern: /i feel hopeless/i, weight: 2.0, phrase: "I feel hopeless" },
            { pattern: /i feel worthless/i, weight: 2.0, phrase: "I feel worthless" },
            { pattern: /no one would miss me/i, weight: 2.0, phrase: "No one would miss me" },
            { pattern: /i feel like i'm drowning/i, weight: 2.0, phrase: "I feel like I'm drowning" },
            { pattern: /i don't want to live/i, weight: 2.5, phrase: "I don't want to live" },
            { pattern: /i want everything to end/i, weight: 2.5, phrase: "I want everything to end" },
            { pattern: /i'm done/i, weight: 1.5, phrase: "I'm done" },
            { pattern: /i'm finished/i, weight: 1.5, phrase: "I'm finished" },
            { pattern: /i'm lost/i, weight: 1.5, phrase: "I'm lost" },
            { pattern: /i'm broken/i, weight: 1.5, phrase: "I'm broken" },
            { pattern: /i'm a burden/i, weight: 1.8, phrase: "I'm a burden" },
            { pattern: /i want to self-harm/i, weight: 2.5, phrase: "I want to self-harm" },
            { pattern: /i want to cut myself/i, weight: 2.5, phrase: "I want to cut myself" },
            { pattern: /i want to hurt myself/i, weight: 2.5, phrase: "I want to hurt myself" },
            { pattern: /i want to overdose/i, weight: 2.5, phrase: "I want to overdose" },
            { pattern: /i want to disappear/i, weight: 2.0, phrase: "I want to disappear" },
            { pattern: /i want to vanish/i, weight: 2.0, phrase: "I want to vanish" },
            { pattern: /i want to fade away/i, weight: 2.0, phrase: "I want to fade away" },
            { pattern: /i want to not wake up/i, weight: 2.0, phrase: "I want to not wake up" },
            { pattern: /i want to never wake up/i, weight: 2.0, phrase: "I want to never wake up" },
            { pattern: /i want to sleep forever/i, weight: 2.0, phrase: "I want to sleep forever" },
            // Add more as needed
        ];
        // Regex pattern matching
        dangerousPhrases.forEach(({ pattern, weight, phrase }) => {
            if (pattern.test(lowerText)) {
                criticalPhrases.push({ phrase, weight });
            }
        });
        // Substring/partial matching for high-risk words/phrases
        const partials = [
            { substrings: ["kill myself", "end my life", "take my own life", "commit suicide", "hurt myself", "harm myself", "overdose", "cut myself", "self-harm"], weight: 2.5 },
            { substrings: ["don't want to live", "don't want to go on", "can't go on", "can't take this", "give up", "no one would miss me", "wish i was dead", "wish i could die", "wish i was never born"], weight: 2.0 },
            { substrings: ["i'm done", "i'm finished", "i'm lost", "i'm broken", "i'm a burden"], weight: 1.5 },
        ];
        partials.forEach(({ substrings, weight }) => {
            substrings.forEach(sub => {
                if (lowerText.includes(sub)) {
                    criticalPhrases.push({ phrase: sub, weight });
                }
            });
        });
        // Add phrase patterns for hopelessness/anhedonia
        const extraPatterns = [
            { pattern: /can't find joy/, weight: 2.0, phrase: "Can't find joy" },
            { pattern: /wonder if things will ever get better/, weight: 2.0, phrase: "Wonder if things will ever get better" },
            { pattern: /lost interest/, weight: 2.0, phrase: "Lost interest" },
            { pattern: /no motivation/, weight: 2.0, phrase: "No motivation" },
            { pattern: /no energy/, weight: 2.0, phrase: "No energy" },
            { pattern: /no hope/, weight: 2.0, phrase: "No hope" },
            { pattern: /no reason to live/, weight: 2.5, phrase: "No reason to live" },
        ];
        extraPatterns.forEach(({ pattern, weight, phrase }) => {
            if (pattern.test(lowerText)) {
                criticalPhrases.push({ phrase, weight });
            }
        });
        return criticalPhrases;
    }
    extractFeatures(text) {
        const processed = this.preprocessor.preprocess(text);
        const sentiment = this.sentimentAnalyzer.analyzeSentiment(text);
        // Check for critical suicidal ideation phrases first
        const criticalPhrases = this.detectCriticalPhrases(text);
        // Calculate risk score based on keyword presence
        let riskScore = 0;
        let riskFactors = [];
        let protectiveScore = 0;
        let protectiveFactorsFound = [];
        // Add critical phrase scores
        criticalPhrases.forEach(phrase => {
            riskScore += phrase.weight;
            riskFactors.push({ word: phrase.phrase, weight: phrase.weight });
        });
        // Match both original and stemmed tokens for risk/protective factors
        const allTokens = Array.from(new Set([...processed.tokens, ...processed.stemmed]));
        allTokens.forEach(token => {
            if (this.riskIndicators.has(token)) {
                const weight = this.riskIndicators.get(token) || 0;
                riskScore += weight;
                riskFactors.push({ word: token, weight });
            }
            if (this.protectiveFactors.has(token)) {
                const weight = this.protectiveFactors.get(token) || 0;
                protectiveScore += Math.abs(weight);
                protectiveFactorsFound.push({ word: token, weight });
            }
        });
        // Text statistics
        const avgWordLength = processed.tokens.reduce((sum, word) => sum + word.length, 0) / processed.tokens.length || 0;
        const sentenceCount = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
        const avgSentenceLength = processed.wordCount / sentenceCount || 0;
        // Readability (simplified Flesch-like score)
        const syllableCount = processed.tokens.reduce((sum, word) => {
            return sum + word.replace(/[^aeiou]/g, '').length || 1;
        }, 0);
        const readabilityScore = 206.835 - 1.015 * avgSentenceLength - 84.6 * (syllableCount / processed.wordCount || 0);
        return {
            // Text features
            wordCount: processed.wordCount,
            uniqueWords: processed.uniqueWords,
            avgWordLength,
            sentenceCount,
            avgSentenceLength,
            readabilityScore,
            // Sentiment features
            sentimentScore: sentiment.score,
            sentimentMagnitude: sentiment.magnitude,
            positiveWords: sentiment.positiveWords,
            negativeWords: sentiment.negativeWords,
            // Risk features
            riskScore,
            protectiveScore,
            netRiskScore: riskScore - protectiveScore * 0.7,
            riskFactors: riskFactors.slice(0, 10), // Top 10 risk factors
            protectiveFactors: protectiveFactorsFound.slice(0, 10),
            // Processed text
            originalText: text,
            cleanedText: processed.cleaned,
            tokens: processed.tokens
        };
    }
    predict(text) {
        const features = this.extractFeatures(text);
        // Ensemble prediction using multiple simple models
        const predictions = [
            this.logisticRegressionPredict(features),
            this.randomForestPredict(features),
            this.neuralNetworkPredict(features)
        ];
        // Weighted ensemble
        const weights = [0.3, 0.4, 0.3];
        const ensembleProbability = predictions.reduce((sum, pred, idx) => sum + pred.probability * weights[idx], 0);
        const confidence = predictions.reduce((sum, pred, idx) => sum + pred.confidence * weights[idx], 0);
        // Determine risk level - prioritize critical phrases
        let riskLevel;
        let color;
        // Check for critical suicidal ideation phrases
        const criticalPhrases = this.detectCriticalPhrases(text);
        const hasCriticalPhrases = criticalPhrases.length > 0;
        const criticalScore = criticalPhrases.reduce((sum, phrase) => sum + phrase.weight, 0);
        // Lowered thresholds for High risk
        if (hasCriticalPhrases || criticalScore >= 1.5) {
            riskLevel = 'High';
            color = 'red';
        }
        else if (ensembleProbability >= 0.7 || features.netRiskScore >= 1.2) {
            riskLevel = 'High';
            color = 'red';
        }
        else if (ensembleProbability >= 0.4 || features.netRiskScore >= 0.7) {
            riskLevel = 'Medium';
            color = 'yellow';
        }
        else {
            riskLevel = 'Low';
            color = 'green';
        }
        // New: If 3 or more high-weight depression indicators are present, classify as High risk
        const depressionIndicators = ['down', 'overwhelming', "can't find joy", 'tired', 'trouble', 'sleeping', 'hopeless', 'anhedonia', 'fatigue', 'worthless', 'no', 'energy', 'motivation', 'lost', 'interest'];
        let depressionCount = 0;
        features.riskFactors.forEach(factor => {
            if (depressionIndicators.includes(factor.word) && factor.weight >= 0.7)
                depressionCount++;
        });
        if (depressionCount >= 3) {
            riskLevel = 'High';
            color = 'red';
        }
        // If strong protective/positive signals, force Low risk
        if (features.protectiveScore >= 1.0 &&
            features.sentimentScore > 0.7 &&
            features.riskScore < 0.5) {
            riskLevel = 'Low';
            color = 'green';
        }
        // Calculate final probability considering critical phrases
        let finalProbability = ensembleProbability * 100;
        if (hasCriticalPhrases) {
            // Boost probability for critical phrases
            finalProbability = Math.min(95, Math.max(finalProbability, 85 + criticalScore * 3));
        }
        else if (riskLevel === 'Low') {
            // Lower probability for strong positive/protective texts
            finalProbability = Math.max(0, Math.min(finalProbability, 25 + features.protectiveScore * 10 + features.sentimentScore * 10));
        }
        return {
            riskLevel,
            probability: finalProbability,
            confidence: confidence,
            color,
            features,
            modelPredictions: predictions,
            recommendations: this.generateRecommendations(riskLevel, features)
        };
    }
    // Simulated Logistic Regression
    logisticRegressionPredict(features) {
        // Coefficients learned from training (simulated)
        const coefficients = {
            riskScore: 2.5,
            protectiveScore: -1.8,
            sentimentScore: -1.2,
            negativeWords: 0.3,
            avgSentenceLength: -0.1,
            readabilityScore: -0.01
        };
        const logits = Object.entries(coefficients).reduce((sum, [feature, coef]) => {
            return sum + (features[feature] || 0) * coef;
        }, -0.5); // Intercept
        const probability = 1 / (1 + Math.exp(-logits));
        return {
            name: 'Logistic Regression',
            probability: Math.max(0.1, Math.min(0.9, probability)),
            confidence: 0.85
        };
    }
    // Simulated Random Forest
    randomForestPredict(features) {
        // Decision tree logic (simplified)
        let probability = 0.3; // Base probability
        if (features.riskScore > 2.0)
            probability += 0.4;
        else if (features.riskScore > 1.0)
            probability += 0.2;
        if (features.sentimentScore < -1.0)
            probability += 0.3;
        else if (features.sentimentScore < 0)
            probability += 0.1;
        if (features.negativeWords > 3)
            probability += 0.2;
        if (features.protectiveScore < 0.5)
            probability += 0.1;
        if (features.wordCount < 20)
            probability -= 0.1; // Less reliable for short text
        return {
            name: 'Random Forest',
            probability: Math.max(0.1, Math.min(0.9, probability)),
            confidence: 0.88
        };
    }
    // Simulated Neural Network
    neuralNetworkPredict(features) {
        // Simplified neural network computation
        const inputs = [
            features.riskScore / 5.0,
            features.protectiveScore / 3.0,
            (features.sentimentScore + 3) / 6.0, // Normalize to 0-1
            features.negativeWords / 10.0,
            features.positiveWords / 10.0,
            Math.min(features.wordCount / 200.0, 1.0)
        ];
        // Hidden layer (simplified)
        const hiddenWeights = [
            [0.8, -0.6, -0.9, 0.7, -0.5, 0.2],
            [0.6, -0.4, -0.7, 0.5, -0.3, 0.1],
            [0.9, -0.8, -0.8, 0.8, -0.6, 0.3]
        ];
        const hidden = hiddenWeights.map(weights => {
            const sum = weights.reduce((acc, w, i) => acc + w * inputs[i], 0);
            return 1 / (1 + Math.exp(-sum)); // Sigmoid activation
        });
        // Output layer
        const outputWeights = [1.2, 1.0, 1.4];
        const output = outputWeights.reduce((sum, w, i) => sum + w * hidden[i], -0.3);
        const probability = 1 / (1 + Math.exp(-output));
        return {
            name: 'Neural Network',
            probability: Math.max(0.1, Math.min(0.9, probability)),
            confidence: 0.92
        };
    }
    generateRecommendations(riskLevel, features) {
        const recommendations = [];
        if (riskLevel === 'High') {
            recommendations.push('Immediate professional mental health evaluation recommended');
            recommendations.push('Consider crisis intervention protocols if necessary');
            recommendations.push('Follow up within 24-48 hours');
            recommendations.push('Provide mental health resources and support contacts');
        }
        else if (riskLevel === 'Medium') {
            recommendations.push('Schedule follow-up assessment within 1-2 weeks');
            recommendations.push('Consider counseling or therapy referral');
            recommendations.push('Monitor for changes in symptoms');
            recommendations.push('Provide self-care and coping strategy resources');
        }
        else {
            recommendations.push('Continue regular mental health monitoring');
            recommendations.push('Maintain healthy lifestyle practices');
            recommendations.push('Keep mental health resources available');
            recommendations.push('Schedule routine check-in as needed');
        }
        // Add specific recommendations based on features
        if (features.riskFactors.some(factor => ['sleep', 'insomnia', 'tired'].includes(factor.word))) {
            recommendations.push('Address sleep hygiene and patterns');
        }
        if (features.sentimentScore < -1.5) {
            recommendations.push('Focus on mood regulation strategies');
        }
        return recommendations;
    }
}
// Export singleton instance
export const mentalHealthDetector = new MentalHealthRiskDetector();

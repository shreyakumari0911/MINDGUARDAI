import { useState, useRef, useEffect } from 'react';
import { MessageSquare, AlertTriangle, CheckCircle, Brain, TrendingUp, Activity, AlertCircle as AlertIcon } from 'lucide-react';
import { mentalHealthDetector, type PredictionResult, type RiskFactor, type ProtectiveFactor } from '../utils/textAnalysis';

interface AnalysisHistoryEntry {
  id: number;
  text: string;
  risk: string;
  probability: number;
  timestamp: string;
}

const Prediction = () => {
  const [inputText, setInputText] = useState('');
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisHistoryEntry[]>([]);
  const [showCrisisAlert, setShowCrisisAlert] = useState(false); // New state for crisis alert

  // Create a ref for the analysis results section
  const resultsRef = useRef<HTMLDivElement>(null);

  // Effect to scroll to results when a prediction is made
  useEffect(() => {
    if (prediction && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [prediction]);

  const sampleTexts = [
    {
      text: "I've been feeling really down lately. Everything seems overwhelming and I can't seem to find joy in things I used to love. I feel tired all the time and have trouble sleeping. Sometimes I wonder if things will ever get better.",
      label: "High Risk Sample",
      expectedRisk: "High"
    },
    {
      text: "I'm feeling a bit anxious about my upcoming job interview next week. I sometimes get nervous about public speaking and meeting new people, but I know I'll be fine with some preparation and practice.",
      label: "Medium Risk Sample",
      expectedRisk: "Medium"
    },
    {
      text: "I had a wonderful day today! I'm feeling really grateful for my supportive family and friends. Work has been going well and I'm excited about my upcoming vacation. I feel energetic and optimistic about the future.",
      label: "Low Risk Sample",
      expectedRisk: "Low"
    },
    {
      text: "I can't take this anymore. Everything feels hopeless and I feel so alone. I've been having thoughts that scare me and I don't know what to do. I feel like I'm drowning and no one would miss me if I was gone.",
      label: "Critical Risk Sample",
      expectedRisk: "High"
    }
  ];

  const handlePredict = async () => {
    if (!inputText.trim()) return;
    
    setIsAnalyzing(true);
    try {
      // Prefer local analysis unless explicitly using API
      const forceLocal = (import.meta as any).env?.VITE_FORCE_LOCAL === 'true';
      let result: any;
      if (!forceLocal) {
        try {
          const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5174';
          const res = await fetch(`${apiUrl}/api/predict`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: inputText })
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          result = data?.result;
        } catch {
          result = mentalHealthDetector.predict(inputText);
        }
      } else {
        result = mentalHealthDetector.predict(inputText);
      }

      setPrediction({
        ...result,
        // Fallback fields expected by UI when using local analysis
        modelPredictions: result.modelPredictions || [
          { name: 'Server Model', probability: (result.probability || 0) / 100, confidence: result.confidence || 0.85 }
        ],
        features: result.features || mentalHealthDetector.extractFeatures(inputText),
        recommendations: result.recommendations || []
      });

      // Set crisis alert state
      setShowCrisisAlert(result.isCriticalAlert);

      // Add to local history
      const historyEntry = {
        id: Date.now(),
        text: inputText.substring(0, 100) + (inputText.length > 100 ? '...' : ''),
        risk: result.riskLevel,
        probability: result.probability,
        timestamp: new Date().toLocaleString()
      };
      setAnalysisHistory(prev => [historyEntry, ...prev.slice(0, 4)]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSampleText = (sampleText: string) => {
    setInputText(sampleText);
    setPrediction(null);
  };

  const getRiskColor = (riskLevel: string): 'red' | 'yellow' | 'green' | 'gray' => {
    switch (riskLevel) {
      case 'High': return 'red';
      case 'Medium': return 'yellow';
      case 'Low': return 'green';
      default: return 'gray';
    }
  };

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case 'High': return AlertTriangle;
      case 'Medium': return AlertIcon;
      case 'Low': return CheckCircle;
      default: return MessageSquare;
    }
  };

  // Helper to render text with highlighted risk/protective factors
  const renderHighlightedText = (text: string, riskFactors: RiskFactor[], protectiveFactors: ProtectiveFactor[]) => {
    if (!text || (!riskFactors.length && !protectiveFactors.length)) {
      return <p className="text-gray-700 leading-relaxed">{text}</p>;
    }

    const segments: (string | JSX.Element)[] = [];
    let lastIndex = 0;

    // Combine all factors and sort by importance/length for priority matching
    const allFactors = [
      ...riskFactors.map(f => ({ ...f, type: 'risk' as const })),
      ...protectiveFactors.map(f => ({ ...f, type: 'protective' as const }))
    ].sort((a, b) => (b.word.length - a.word.length) || (Math.abs(b.weight) - Math.abs(a.weight)));

    // Use an array to store matches to avoid overlapping highlights
    const matches: { start: number; end: number; type: 'risk' | 'protective'; weight: number; word: string }[] = [];

    allFactors.forEach(factor => {
      const regex = new RegExp(`\\b${factor.word.replace(/[.*+?^${}()|\[\]\\]/g, '\\$&')}\\b`, 'gi');
      let match;
      while ((match = regex.exec(text)) !== null) {
        const start = match.index;
        const end = match.index + match[0].length;
        // Check for overlaps with already accepted matches
        const isOverlapping = matches.some(existingMatch => 
          (start < existingMatch.end && end > existingMatch.start)
        );

        if (!isOverlapping) {
          matches.push({ start, end, type: factor.type, weight: factor.weight, word: factor.word });
        }
      }
    });

    // Sort matches by start index
    matches.sort((a, b) => a.start - b.start);

    matches.forEach(match => {
      // Add text before the match
      if (match.start > lastIndex) {
        segments.push(text.substring(lastIndex, match.start));
      }

      let bgColorClass = '';
      if (match.type === 'risk') {
        if (match.weight >= 1.5) bgColorClass = 'bg-red-300 text-red-900 font-semibold'; // Critical risk
        else if (match.weight >= 0.7) bgColorClass = 'bg-red-200 text-red-800'; // High risk
        else if (match.weight >= 0.3) bgColorClass = 'bg-yellow-200 text-yellow-800'; // Medium risk
      } else if (match.type === 'protective') {
        if (match.weight <= -1.0) bgColorClass = 'bg-green-300 text-green-900 font-semibold'; // Strong protective
        else if (match.weight <= -0.5) bgColorClass = 'bg-green-200 text-green-800'; // Moderate protective
      }

      segments.push(
        <span key={`${match.start}-${match.end}-${match.word}`} className={`rounded px-1 py-0.5 ${bgColorClass}`}>
          {text.substring(match.start, match.end)}
        </span>
      );
      lastIndex = match.end;
    });

    // Add any remaining text after the last match
    if (lastIndex < text.length) {
      segments.push(text.substring(lastIndex));
    }

    return <p className="text-gray-700 leading-relaxed break-words whitespace-pre-wrap">{segments}</p>;
  };

  return (
    <div className="space-y-8 dark:text-gray-100">
      {/* Crisis Alert Banner */}
      {showCrisisAlert && (
        <div className="fixed inset-x-0 top-0 z-50 bg-red-800 text-white p-4 text-center shadow-lg animate-pulse-slow">
          <div className="max-w-4xl mx-auto flex items-center justify-center space-x-3">
            <AlertTriangle className="h-8 w-8 text-white" />
            <div>
              <p className="font-bold text-lg mb-1">URGENT: CRITICAL RISK DETECTED!</p>
              <p className="text-sm mb-2">Please seek immediate professional help or contact emergency services.</p>
              <ul className="text-xs font-medium space-y-1">
                <li>📞 National Suicide Prevention Lifeline: <a href="tel:988" className="underline">988</a></li>
                <li>📱 Crisis Text Line: Text HOME to <a href="tel:741741" className="underline">741741</a></li>
                <li>🌐 Find a Therapist: <a href="https://www.psychologytoday.com/us/therapists" target="_blank" rel="noopener noreferrer" className="underline">Psychology Today</a></li>
              </ul>
            </div>
            <button
              onClick={() => setShowCrisisAlert(false)}
              className="ml-4 p-2 rounded-full hover:bg-red-700 transition-colors"
            >
              ✖
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4 dark:text-white">Live Mental Health Risk Prediction</h2>
        <p className="text-lg text-gray-600 mb-6 dark:text-gray-300">
          Enter text to get real-time mental health risk assessment with explainable AI insights
        </p>
        <div className="flex justify-center space-x-2 sm:space-x-4 text-sm">
          <div className="bg-teal-50 px-3 py-1 rounded-full shadow-sm dark:bg-teal-900/40">
            <span className="text-teal-700 font-medium dark:text-teal-300">🧠 AI-Powered</span>
          </div>
          <div className="bg-emerald-50 px-3 py-1 rounded-full shadow-sm dark:bg-emerald-900/40">
            <span className="text-emerald-700 font-medium dark:text-emerald-300">⚡ Real-time</span>
          </div>
          <div className="bg-indigo-50 px-3 py-1 rounded-full shadow-sm dark:bg-indigo-900/40">
            <span className="text-indigo-700 font-medium dark:text-indigo-300">📊 Explainable</span>
          </div>
        </div>
      </div>

      {/* Input Section */}
      <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200 dark:from-gray-800 dark:to-gray-700 dark:border-gray-700">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 dark:text-white">Text Analysis Input</h3>
        <div className="space-y-4">
          <div className="relative">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter text to analyze for mental health risk indicators... (e.g., patient notes, survey responses, journal entries, or self-descriptions)"
              className="w-full h-40 p-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-400/60 focus:border-teal-300 resize-none shadow-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100 dark:placeholder-gray-400"
              maxLength={2000}
            />
            <div className="absolute bottom-3 right-3 text-xs text-gray-400 dark:text-gray-500">
              {inputText.length}/2000
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500 space-x-4 dark:text-gray-400">
              <span>{inputText.length} characters</span>
              <span>•</span>
              <span>{inputText.split(/\s+/).filter(w => w.length > 0).length} words</span>
              <span>•</span>
              <span>{inputText.split(/[.!?]+/).filter(s => s.trim().length > 0).length} sentences</span>
            </div>
            <button
              onClick={handlePredict}
              disabled={!inputText.trim() || isAnalyzing}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all transform ${
                !inputText.trim() || isAnalyzing
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-gray-700 dark:text-gray-400'
                  : 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white hover:from-teal-700 hover:to-emerald-700 hover:scale-105 shadow-lg hover:shadow-xl'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <Activity className="h-5 w-5 animate-pulse" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Brain className="h-5 w-5" />
                  <span>Analyze Text</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Sample Texts */}
      <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-xl shadow-lg border border-purple-200 dark:from-gray-800 dark:to-purple-900 dark:border-purple-700">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 dark:text-white">Try Sample Texts</h3>
        <div className="grid gap-4">
          {sampleTexts.map((sample, index) => (
            <div key={index} className="p-4 bg-gradient-to-r from-gray-50 to-indigo-50 rounded-lg hover:from-gray-100 hover:to-indigo-100 transition-all duration-200 dark:from-gray-700 dark:to-indigo-900 dark:hover:from-gray-600 dark:hover:to-indigo-800">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <span className={`text-sm font-medium px-2 py-1 rounded ${
                    sample.expectedRisk === 'High' ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' :
                    sample.expectedRisk === 'Medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300' :
                    'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
                  }`}>
                    {sample.label}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">Expected: {sample.expectedRisk} Risk</span>
                </div>
                <button
                  onClick={() => handleSampleText(sample.text)}
                  className="text-sm text-teal-700 hover:text-teal-900 font-medium px-3 py-1 rounded hover:bg-teal-50 transition-colors dark:text-teal-400 dark:hover:text-teal-200 dark:hover:bg-teal-800"
                >
                  Use this text
                </button>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed dark:text-gray-300">{sample.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Analysis Progress */}
      {isAnalyzing && (
        <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl dark:bg-blue-900/40 dark:border-blue-700">
          <div className="flex items-center space-x-3 mb-4">
            <Brain className="h-6 w-6 text-blue-600 animate-pulse dark:text-blue-300" />
            <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-200">AI Analysis in Progress</h3>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-blue-700 dark:text-blue-300">
              <span>Processing text and extracting features...</span>
              <span>🔄</span>
            </div>
            <div className="w-full bg-blue-200 rounded-full h-2 dark:bg-blue-700">
              <div className="bg-blue-600 h-2 rounded-full animate-pulse dark:bg-blue-400" style={{ width: '70%' }}></div>
            </div>
          </div>
        </div>
      )}

      {/* Prediction Results */}
      {prediction && (
        <div ref={resultsRef} className="space-y-6">
          {/* Main Results */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 dark:bg-gray-800 dark:border-gray-700">
            <h3 className="text-xl font-semibold text-gray-900 mb-6 dark:text-white">Analysis Results</h3>
            
            {/* Highlighted Text Display */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200 dark:bg-gray-700 dark:border-gray-600">
              <h4 className="font-medium text-gray-800 mb-3 dark:text-gray-100">Analyzed Text with Highlights</h4>
              {prediction && renderHighlightedText(
                inputText,
                prediction.features.riskFactors,
                prediction.features.protectiveFactors
              )}
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div className="text-center">
                <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
                  prediction.color === 'red' ? 'bg-red-100 dark:bg-red-900/40' : 
                  prediction.color === 'yellow' ? 'bg-yellow-100 dark:bg-yellow-900/40' : 'bg-green-100 dark:bg-green-900/40'
                }`}>
                  {prediction.color === 'red' ? (
                    <AlertTriangle className="h-10 w-10 text-red-600 dark:text-red-300" />
                  ) : prediction.color === 'yellow' ? (
                    <AlertIcon className="h-10 w-10 text-yellow-600 dark:text-yellow-300" />
                  ) : (
                    <CheckCircle className="h-10 w-10 text-green-600 dark:text-green-300" />
                  )}
                </div>
                <p className={`text-3xl font-bold mb-2 ${
                  prediction.color === 'red' ? 'text-red-600 dark:text-red-300' : 
                  prediction.color === 'yellow' ? 'text-yellow-600 dark:text-yellow-300' : 'text-green-600 dark:text-green-300'
                }`}>
                  {prediction.riskLevel} Risk
                </p>
                <p className="text-gray-600 text-sm dark:text-gray-400">Risk Level</p>
              </div>
              
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-4 dark:bg-blue-900/40">
                  <TrendingUp className="h-10 w-10 text-blue-600 dark:text-blue-300" />
                </div>
                <p className="text-3xl font-bold text-blue-600 mb-2 dark:text-blue-300">{prediction.probability.toFixed(1)}%</p>
                <p className="text-gray-600 text-sm dark:text-gray-400">Risk Probability</p>
              </div>
              
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-purple-100 rounded-full mb-4 dark:bg-purple-900/40">
                  <Brain className="h-10 w-10 text-purple-600 dark:text-purple-300" />
                </div>
                <p className="text-3xl font-bold text-purple-600 mb-2 dark:text-purple-300">{prediction.confidence.toFixed(1)}%</p>
                <p className="text-gray-600 text-sm dark:text-gray-400">Confidence</p>
              </div>
            </div>

            {/* Risk Assessment Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2 dark:text-gray-400">
                <span>Low Risk</span>
                <span>Medium Risk</span>
                <span>High Risk</span>
              </div>
              <div className="relative w-full bg-gray-200 rounded-full h-4 dark:bg-gray-700">
                <div 
                  className={`h-4 rounded-full transition-all duration-1000 ${
                    prediction.color === 'red' ? 'bg-gradient-to-r from-red-400 to-red-600 dark:from-red-600 dark:to-red-800' : 
                    prediction.color === 'yellow' ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 dark:from-yellow-600 dark:to-yellow-800' : 
                    'bg-gradient-to-r from-green-400 to-green-600 dark:from-green-600 dark:to-green-800'
                  }`}
                  style={{ width: `${prediction.probability}%` }}
                ></div>
                <div 
                  className="absolute top-0 w-1 h-4 bg-gray-600 rounded dark:bg-gray-400" 
                  style={{ left: `${prediction.probability}%` }}
                ></div>
              </div>
            </div>

            {/* Model Predictions Breakdown */}
            <div className="bg-gray-50 p-4 rounded-lg dark:bg-gray-700">
              <h4 className="font-medium text-gray-900 mb-3 dark:text-white">Model Predictions Breakdown</h4>
              <div className="grid md:grid-cols-3 gap-4">
                {prediction.modelPredictions.map((model: any, index: number) => (
                  <div key={index} className="text-center p-3 bg-white rounded border dark:bg-gray-800 dark:border-gray-600">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{model.name}</p>
                    <p className="text-lg font-bold text-blue-600 dark:text-blue-300">{(model.probability * 100).toFixed(1)}%</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Confidence: {(model.confidence * 100).toFixed(0)}%</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Explainable AI Features */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Important Words */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 dark:bg-gray-800 dark:border-gray-700">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 dark:text-white">Key Influential Features</h4>
              {prediction.features.riskFactors.length > 0 || prediction.features.protectiveFactors.length > 0 ? (
                <div className="space-y-4">
                  {prediction.features.riskFactors.length > 0 && (
                    <div>
                      <h5 className="font-medium text-red-700 mb-2 dark:text-red-300">Risk Indicators</h5>
                      <div className="space-y-2">
                        {prediction.features.riskFactors.slice(0, 5).map((factor: any, index: number) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-red-50 rounded dark:bg-red-900/30">
                            <span className="font-medium text-red-800 dark:text-red-200">{factor.word}</span>
                            <div className="flex items-center space-x-3">
                              <div className="w-24 bg-red-200 rounded-full h-2 dark:bg-red-700">
                                <div 
                                  className="bg-red-600 h-2 rounded-full dark:bg-red-400" 
                                  style={{ width: `${Math.min(factor.weight * 40, 100)}%` }}
                                ></div>
                              </div>
                              <span className="text-sm text-red-600 font-medium min-w-[3rem] dark:text-red-300">+{(factor.weight * 100).toFixed(0)}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {prediction.features.protectiveFactors.length > 0 && (
                    <div>
                      <h5 className="font-medium text-green-700 mb-2 dark:text-green-300">Protective Factors</h5>
                      <div className="space-y-2">
                        {prediction.features.protectiveFactors.slice(0, 3).map((factor: any, index: number) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-green-50 rounded dark:bg-green-900/30">
                            <span className="font-medium text-green-800 dark:text-green-200">{factor.word}</span>
                            <div className="flex items-center space-x-3">
                              <div className="w-24 bg-green-200 rounded-full h-2 dark:bg-green-700">
                                <div 
                                  className="bg-green-600 h-2 rounded-full dark:bg-green-400" 
                                  style={{ width: `${Math.min(Math.abs(factor.weight) * 40, 100)}%` }}
                                ></div>
                              </div>
                              <span className="text-sm text-green-600 font-medium min-w-[3rem] dark:text-green-300">{(factor.weight * 100).toFixed(0)}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* New: Influential Terms Word Cloud/List */}
                  {(prediction.features.riskFactors.length > 0 || prediction.features.protectiveFactors.length > 0) && (
                    <div className="mt-4">
                      <h5 className="font-medium text-gray-700 mb-2 dark:text-gray-300">Most Influential Terms</h5>
                      <div className="flex flex-wrap gap-2">
                        {prediction.features.riskFactors.slice(0, 5).map((factor: any, index: number) => (
                          <span 
                            key={`risk-${index}`}
                            className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full shadow-sm dark:bg-red-900/40 dark:text-red-300"
                          >
                            {factor.word} <sup className="text-red-600 dark:text-red-400">+{factor.weight.toFixed(1)}</sup>
                          </span>
                        ))}
                        {prediction.features.protectiveFactors.slice(0, 3).map((factor: any, index: number) => (
                          <span 
                            key={`protective-${index}`}
                            className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full shadow-sm dark:bg-green-900/40 dark:text-green-300"
                          >
                            {factor.word} <sup className="text-green-600 dark:text-green-400">{factor.weight.toFixed(1)}</sup>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              ) : (
                <p className="text-gray-500 text-center py-4 dark:text-gray-400">No significant risk or protective factors detected in this text.</p>
              )}
            </div>

            {/* Text Analysis */}
            <div className="bg-gradient-to-br from-white to-pink-50 p-6 rounded-xl shadow-lg border border-pink-200 dark:from-gray-800 dark:to-pink-900 dark:border-pink-700">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 dark:text-white">Detailed Text Analysis</h4>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 rounded-lg dark:bg-gray-700">
                    <span className="text-gray-700 text-sm dark:text-gray-300">Word Count</span>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{prediction.features.wordCount}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg dark:bg-gray-700">
                    <span className="text-gray-700 text-sm dark:text-gray-300">Unique Words</span>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{prediction.features.uniqueWords}</p>
                  </div>
                </div>
                
                <div className="p-3 bg-blue-50 rounded-lg dark:bg-blue-900/30">
                  <div className="flex justify-between items-center">
                    <span className="text-blue-700 text-sm dark:text-blue-300">Sentiment Score</span>
                    <span className={`text-lg font-semibold ${
                      prediction.features.sentimentScore >= 0 ? 'text-green-600 dark:text-green-300' : 'text-red-600 dark:text-red-300'
                    }`}>
                      {prediction.features.sentimentScore >= 0 ? '+' : ''}{prediction.features.sentimentScore.toFixed(2)}
                    </span>
                  </div>
                  <div className="mt-2 w-full bg-blue-200 rounded-full h-2 dark:bg-blue-700">
                    <div 
                      className={`h-2 rounded-full ${
                        prediction.features.sentimentScore >= 0 ? 'bg-green-500 dark:bg-green-400' : 'bg-red-500 dark:bg-red-400'
                      }`}
                      style={{ width: `${Math.min(Math.abs(prediction.features.sentimentScore) * 20, 100)}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-red-50 rounded-lg text-center dark:bg-red-900/30">
                    <span className="text-red-700 text-sm dark:text-red-300">Risk Words</span>
                    <p className="text-xl font-bold text-red-800 dark:text-red-200">{prediction.features.negativeWords}</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg text-center dark:bg-green-900/30">
                    <span className="text-green-700 text-sm dark:text-green-300">Positive Words</span>
                    <p className="text-xl font-bold text-green-800 dark:text-green-200">{prediction.features.positiveWords}</p>
                  </div>
                </div>

                {/* New: Emotion Breakdown */}
                <div className="p-3 bg-white rounded-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
                  <h5 className="text-gray-700 text-sm mb-2 dark:text-gray-300">Emotional Tone</h5>
                  <div className="space-y-2">
                    {[{ label: 'Sadness', value: prediction.features.sadness, color: 'blue' },
                      { label: 'Anxiety', value: prediction.features.anxiety, color: 'purple' },
                      { label: 'Anger', value: prediction.features.anger, color: 'red' },
                      { label: 'Joy', value: prediction.features.joy, color: 'green' }
                    ].map((emotion, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <span className="text-xs text-gray-600 w-16 dark:text-gray-400">{emotion.label}</span>
                        <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                          <div 
                            className={`h-2 rounded-full bg-${emotion.color}-500 dark:bg-${emotion.color}-400`}
                            style={{ width: `${Math.min(emotion.value ?? 0, 100)}%` }}
                          ></div>
                        </div>
                        <span className={`text-xs text-${emotion.color}-700 font-medium w-10 text-right dark:text-${emotion.color}-300`}>
                          {(emotion.value ?? 0).toFixed(1)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="p-3 bg-purple-50 rounded-lg dark:bg-purple-900/30">
                  <div className="flex justify-between items-center">
                    <span className="text-purple-700 text-sm dark:text-purple-300">Readability Score</span>
                    <span className="text-lg font-semibold text-purple-900 dark:text-purple-200">
                      {prediction.features.readabilityScore.toFixed(0)}
                    </span>
                  </div>
                  <p className="text-xs text-purple-600 mt-1 dark:text-purple-400">
                    {prediction.features.readabilityScore > 60 ? 'Easy to read' : 
                     prediction.features.readabilityScore > 30 ? 'Moderate complexity' : 'Complex language'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Clinical Recommendations */}
          <div className={`p-6 rounded-xl border ${
            prediction.color === 'red' 
              ? 'bg-red-50 border-red-200 dark:bg-red-900/30 dark:border-red-700' 
              : prediction.color === 'yellow' 
              ? 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/30 dark:border-yellow-700' 
              : 'bg-green-50 border-green-200 dark:bg-green-900/30 dark:border-green-700'
          }`}>
            <h4 className={`text-lg font-semibold mb-4 ${
              prediction.color === 'red' 
                ? 'text-red-900 dark:text-red-200' 
                : prediction.color === 'yellow' 
                ? 'text-yellow-900 dark:text-yellow-200' 
                : 'text-green-900 dark:text-green-200'
            }`}>
              Clinical Recommendations
            </h4>
            <div className={`grid md:grid-cols-2 gap-4 text-sm ${
              prediction.color === 'red' 
                ? 'text-red-800 dark:text-red-300' 
                : prediction.color === 'yellow' 
                ? 'text-yellow-800 dark:text-yellow-300' 
                : 'text-green-800 dark:text-green-300'
            }`}>
              <div>
                <h5 className="font-medium mb-2">Immediate Actions:</h5>
                <ul className="space-y-1">
                  {prediction.recommendations.slice(0, 3).map((rec: string, index: number) => (
                    <li key={index}>• {rec}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="font-medium mb-2">Follow-up Steps:</h5>
                <ul className="space-y-1">
                  {prediction.recommendations.slice(3).map((rec: string, index: number) => (
                    <li key={index}>• {rec}</li>
                  ))}
                </ul>
              </div>
            </div>
            
            {prediction.riskLevel === 'High' && (
              <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded dark:bg-red-900/40 dark:border-red-700">
                <p className="text-red-900 text-sm font-medium dark:text-red-200">
                  ⚠️ <strong>Important:</strong> High-risk assessments require immediate professional evaluation. 
                  This AI system is for screening purposes only and should not replace clinical judgment.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Analysis History */}
      {analysisHistory.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 dark:bg-gray-800 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 dark:text-white">Recent Analysis History</h3>
          <div className="space-y-3">
            {analysisHistory.map((entry) => {
              const RiskIcon = getRiskIcon(entry.risk);
              const color = getRiskColor(entry.risk);
              return (
                <div key={entry.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg dark:bg-gray-700">
                  <div className="flex items-start space-x-3 flex-1">
                    <RiskIcon className={`h-5 w-5 mt-0.5 ${
                      color === 'red' ? 'text-red-600 dark:text-red-300' :
                      color === 'yellow' ? 'text-yellow-600 dark:text-yellow-300' : 'text-green-600 dark:text-green-300'
                    }`} />
                    <div className="flex-1">
                      <p className="text-sm text-gray-900 dark:text-gray-100">{entry.text}</p>
                      <p className="text-xs text-gray-500 mt-1 dark:text-gray-400">{entry.timestamp}</p>
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      color === 'red' ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300' :
                      color === 'yellow' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300' :
                      'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
                    }`}>
                      {entry.risk}
                    </span>
                    <p className="text-xs text-gray-500 mt-1 dark:text-gray-400">{entry.probability.toFixed(1)}%</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Prediction;
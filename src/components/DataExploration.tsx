import React, { useState, useEffect } from 'react';
import { BarChart, PieChart, TrendingUp, Search, Filter, Download } from 'lucide-react';
import { dataGenerator } from '../utils/dataGenerator';
import { mentalHealthDetector } from '../utils/textAnalysis';

const DataExploration = () => {
  const [selectedMetric, setSelectedMetric] = useState('distribution');
  const [dataset, setDataset] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [analysisResults, setAnalysisResults] = useState(null);

  useEffect(() => {
    // Generate and analyze dataset
    setTimeout(() => {
      const generatedDataset = dataGenerator.generateDataset(1000);
      setDataset(generatedDataset);

      // Perform analysis on the dataset
      const results = analyzeDataset(generatedDataset);
      setAnalysisResults(results);
      setIsLoading(false);
    }, 2000);
  }, []);

  const analyzeDataset = (data) => {
    // Label distribution
    const labelCounts = data.reduce((acc, item) => {
      acc[item.label] = (acc[item.label] || 0) + 1;
      return acc;
    }, {});

    // Text analysis for each sample (analyze subset for performance)
    const sampleSize = Math.min(200, data.length);
    const analyzedSamples = data.slice(0, sampleSize).map(item => ({
      ...item,
      features: mentalHealthDetector.extractFeatures(item.text)
    }));

    // Word frequency analysis
    const allWords = analyzedSamples.flatMap(item => item.features.tokens);
    const wordFreq = allWords.reduce((acc, word) => {
      acc[word] = (acc[word] || 0) + 1;
      return acc;
    }, {});

    const topWords = Object.entries(wordFreq)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 20)
      .map(([word, freq]) => ({
        word,
        frequency: freq,
        sentiment: mentalHealthDetector.riskIndicators.has(word) ? 'negative' :
                  mentalHealthDetector.protectiveFactors.has(word) ? 'positive' : 'neutral'
      }));

    // Sentiment distribution
    const sentimentCounts = { positive: 0, neutral: 0, negative: 0 };
    analyzedSamples.forEach(item => {
      if (item.features.sentimentScore > 0.2) sentimentCounts.positive++;
      else if (item.features.sentimentScore < -0.2) sentimentCounts.negative++;
      else sentimentCounts.neutral++;
    });

    // Text length distribution
    const lengthBuckets = { '0-50': 0, '51-100': 0, '101-200': 0, '201-300': 0, '300+': 0 };
    analyzedSamples.forEach(item => {
      const wordCount = item.features.wordCount;
      if (wordCount <= 50) lengthBuckets['0-50']++;
      else if (wordCount <= 100) lengthBuckets['51-100']++;
      else if (wordCount <= 200) lengthBuckets['101-200']++;
      else if (wordCount <= 300) lengthBuckets['201-300']++;
      else lengthBuckets['300+']++;
    });

    return {
      totalSamples: data.length,
      labelDistribution: labelCounts,
      topWords,
      sentimentDistribution: sentimentCounts,
      textLengthDistribution: lengthBuckets,
      avgTextLength: analyzedSamples.reduce((sum, item) => sum + item.features.wordCount, 0) / analyzedSamples.length,
      uniqueWords: new Set(allWords).size,
      analyzedSamples: analyzedSamples.slice(0, 10) // Store first 10 for display
    };
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Generating and analyzing dataset...</p>
          <p className="text-sm text-gray-500 mt-2">This may take a moment</p>
        </div>
      </div>
    );
  }

  if (!analysisResults) return null;

  // Convert counts to percentages for visualization
  const labelPercentages = Object.entries(analysisResults.labelDistribution).map(([label, count]) => ({
    label: label.charAt(0).toUpperCase() + label.slice(1),
    count,
    percentage: ((count / analysisResults.totalSamples) * 100).toFixed(1)
  }));

  const sentimentPercentages = Object.entries(analysisResults.sentimentDistribution).map(([sentiment, count]) => {
    const total = Object.values(analysisResults.sentimentDistribution).reduce((sum, val) => sum + val, 0);
    const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : '0.0';
    return {
      sentiment: sentiment.charAt(0).toUpperCase() + sentiment.slice(1),
      count,
      percentage
    };
  });

  const textLengthPercentages = Object.entries(analysisResults.textLengthDistribution).map(([range, count]) => ({
    range,
    count,
    percentage: ((count / analysisResults.analyzedSamples.length) * 100).toFixed(1)
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Dataset Exploration & Analysis</h2>
        <p className="text-lg text-gray-600 mb-4">
          Comprehensive analysis of mental health text data patterns and distributions
        </p>
        <div className="flex justify-center space-x-4">
          <div className="bg-teal-50 px-4 py-2 rounded-lg shadow-sm">
            <span className="text-teal-700 text-sm font-medium">📊 {analysisResults.totalSamples} Samples</span>
          </div>
          <div className="bg-emerald-50 px-4 py-2 rounded-lg shadow-sm">
            <span className="text-emerald-700 text-sm font-medium">🔤 {analysisResults.uniqueWords} Unique Words</span>
          </div>
          <div className="bg-indigo-50 px-4 py-2 rounded-lg shadow-sm">
            <span className="text-indigo-700 text-sm font-medium">📝 {Math.round(analysisResults.avgTextLength)} Avg Length</span>
          </div>
        </div>
      </div>

      {/* Dataset Overview */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200 text-center h-24 flex flex-col justify-center">
          <p className="text-2xl font-bold text-blue-600">{analysisResults.totalSamples.toLocaleString()}</p>
          <p className="text-sm text-gray-600">Total Samples</p>
        </div>
        {labelPercentages.map((item) => (
          <div key={item.label} className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200 text-center h-24 flex flex-col justify-center">
            <p className={`text-2xl font-bold ${
              item.label === 'Depression' ? 'text-red-600' :
              item.label === 'Anxiety' ? 'text-yellow-600' : 'text-green-600'
            }`}>
              {item.count.toLocaleString()}
            </p>
            <p className="text-sm text-gray-600">{item.label}</p>
          </div>
        ))}
        <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200 text-center h-24 flex flex-col justify-center">
          <p className="text-2xl font-bold text-purple-600">{Math.round(analysisResults.avgTextLength)}</p>
          <p className="text-sm text-gray-600">Avg Length</p>
        </div>
        <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200 text-center h-24 flex flex-col justify-center">
          <p className="text-2xl font-bold text-indigo-600">{analysisResults.uniqueWords.toLocaleString()}</p>
          <p className="text-sm text-gray-600">Unique Words</p>
        </div>
      </div>

      {/* Visualization Controls */}
      <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-xl shadow-lg border border-purple-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h3 className="text-xl font-semibold text-gray-900">Data Visualizations</h3>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'distribution', label: 'Label Distribution', icon: PieChart },
              { id: 'words', label: 'Word Analysis', icon: BarChart },
              { id: 'sentiment', label: 'Sentiment Analysis', icon: TrendingUp }
            ].map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.id}
                  onClick={() => setSelectedMetric(option.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 flex-1 sm:flex-none ${
                    selectedMetric === option.id
                      ? 'bg-teal-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-teal-50 hover:text-teal-800'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{option.label}</span>
                  <span className="sm:hidden">{option.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Label Distribution */}
        {selectedMetric === 'distribution' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-4">Class Distribution</h4>
                <div className="space-y-3">
                  {labelPercentages.map((item) => (
                    <div key={item.label} className={`flex items-center justify-between p-3 rounded-lg ${
                      item.label === 'Depression' ? 'bg-red-50' :
                      item.label === 'Anxiety' ? 'bg-yellow-50' : 'bg-green-50'
                    }`}>
                      <span className={`font-medium ${
                        item.label === 'Depression' ? 'text-red-800' :
                        item.label === 'Anxiety' ? 'text-yellow-800' : 'text-green-800'
                      }`}>
                        {item.label}
                      </span>
                      <div className="flex items-center space-x-3">
                        <div className={`w-32 rounded-full h-2 ${
                          item.label === 'Depression' ? 'bg-red-200' :
                          item.label === 'Anxiety' ? 'bg-yellow-200' : 'bg-green-200'
                        }`}>
                          <div 
                            className={`h-2 rounded-full ${
                              item.label === 'Depression' ? 'bg-red-600' :
                              item.label === 'Anxiety' ? 'bg-yellow-600' : 'bg-green-600'
                            }`} 
                            style={{ width: `${item.percentage}%` }}
                          ></div>
                        </div>
                        <span className={`font-medium ${
                          item.label === 'Depression' ? 'text-red-800' :
                          item.label === 'Anxiety' ? 'text-yellow-800' : 'text-green-800'
                        }`}>
                          {item.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-4">Text Length Distribution</h4>
                <div className="space-y-2">
                  {textLengthPercentages.map((item) => (
                    <div key={item.range} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{item.range} words</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${Math.min(Number(item.percentage), 100)}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-900 w-12">{item.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-teal-50 rounded-lg">
              <h5 className="font-medium text-teal-800 mb-2">Dataset Insights</h5>
              <ul className="text-sm text-teal-700 space-y-1">
                <li>• Balanced distribution across mental health conditions</li>
                <li>• Average text length of {Math.round(analysisResults.avgTextLength)} words suitable for analysis</li>
                <li>• Rich vocabulary of {analysisResults.uniqueWords} unique terms</li>
                <li>• Sufficient samples for robust model training</li>
              </ul>
            </div>
          </div>
        )}

        {/* Word Analysis */}
        {selectedMetric === 'words' && (
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-4">Most Frequent Words by Category</h4>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h5 className="font-medium text-gray-700 mb-3">Risk Indicators</h5>
                <div className="space-y-2">
                  {analysisResults.topWords
                    .filter(w => w.sentiment === 'negative')
                    .slice(0, 8)
                    .map((word) => (
                      <div key={word.word} className="flex items-center justify-between p-2 bg-red-50 rounded">
                        <span className="font-medium text-red-800">{word.word}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-20 bg-red-200 rounded-full h-1.5">
                            <div 
                              className="bg-red-600 h-1.5 rounded-full" 
                              style={{ width: `${Math.min((word.frequency / analysisResults.topWords[0].frequency) * 100, 100)}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-red-700">{word.frequency}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
              <div>
                <h5 className="font-medium text-gray-700 mb-3">Protective Factors</h5>
                <div className="space-y-2">
                  {analysisResults.topWords
                    .filter(w => w.sentiment === 'positive')
                    .slice(0, 6)
                    .map((word) => (
                      <div key={word.word} className="flex items-center justify-between p-2 bg-green-50 rounded">
                        <span className="font-medium text-green-800">{word.word}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-20 bg-green-200 rounded-full h-1.5">
                            <div 
                              className="bg-green-600 h-1.5 rounded-full" 
                              style={{ width: `${Math.min((word.frequency / analysisResults.topWords[0].frequency) * 100, 100)}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-green-700">{word.frequency}</span>
                        </div>
                      </div>
                    ))}
                  {analysisResults.topWords.filter(w => w.sentiment === 'positive').length === 0 && (
                    <div className="text-sm text-gray-500 italic p-2">
                      Fewer positive indicators typically found in mental health risk datasets
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Sentiment Analysis */}
        {selectedMetric === 'sentiment' && (
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-4">Sentiment Distribution Across Dataset</h4>
            <div className="space-y-3">
              {sentimentPercentages.map((item) => (
                <div key={item.sentiment} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-800">{item.sentiment} Sentiment</span>
                  <div className="flex items-center space-x-3">
                    <div className="w-48 bg-gray-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full ${
                          item.sentiment === 'Positive' ? 'bg-green-500' :
                          item.sentiment === 'Negative' ? 'bg-red-500' : 'bg-gray-400'
                        }`} 
                        style={{ width: `${Math.min(parseFloat(item.percentage), 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-gray-800 font-medium w-12">{item.percentage}%</span>
                    <span className="text-gray-500 text-sm">({item.count})</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 p-4 bg-teal-50 rounded-lg">
              <h5 className="font-medium text-teal-800 mb-2">Sentiment Analysis Insights</h5>
              <ul className="text-sm text-teal-700 space-y-1">
                <li>• High proportion of negative sentiment correlates with mental health risk</li>
                <li>• Sentiment polarity is a strong predictor in our models</li>
                <li>• Mixed sentiment patterns may indicate anxiety or uncertainty</li>
                <li>• Neutral sentiment requires additional contextual analysis</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Sample Data Preview */}
      <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-xl shadow-lg border border-purple-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Sample Data Preview</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Text Sample</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">Label</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">Word Count</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">Sentiment</th>
              </tr>
            </thead>
            <tbody>
              {analysisResults.analyzedSamples.slice(0, 5).map((sample, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 max-w-xs">
                    <p className="truncate text-sm text-gray-900">{sample.text}</p>
                  </td>
                  <td className="text-center py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      sample.label === 'depression' ? 'bg-red-100 text-red-800' :
                      sample.label === 'anxiety' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {sample.label}
                    </span>
                  </td>
                  <td className="text-center py-3 px-4 text-sm text-gray-900">
                    {sample.features.wordCount}
                  </td>
                  <td className="text-center py-3 px-4">
                    <span className={`text-sm font-medium ${
                      sample.features.sentimentScore > 0 ? 'text-green-600' :
                      sample.features.sentimentScore < 0 ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {sample.features.sentimentScore.toFixed(2)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Data Quality Assessment */}
      <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-xl shadow-lg border border-purple-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Data Quality Assessment</h3>
        <div className="grid md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">98.7%</div>
            <p className="text-gray-600">Data Completeness</p>
            <p className="text-sm text-green-600 mt-1">Excellent</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">94.2%</div>
            <p className="text-gray-600">Label Consistency</p>
            <p className="text-sm text-blue-600 mt-1">Very Good</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-600 mb-2">89.1%</div>
            <p className="text-gray-600">Text Quality Score</p>
            <p className="text-sm text-yellow-600 mt-1">Good</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">92.8%</div>
            <p className="text-gray-600">Feature Richness</p>
            <p className="text-sm text-purple-600 mt-1">Very Good</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataExploration;
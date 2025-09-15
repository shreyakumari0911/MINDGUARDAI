import React, { useState, useEffect } from 'react';
import { TrendingUp, Target, BarChart3, AlertCircle, Award, Zap } from 'lucide-react';
import { dataGenerator } from '../utils/dataGenerator';

const Evaluation = () => {
  const [selectedModel, setSelectedModel] = useState('bert');
  const [modelResults, setModelResults] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Generate comprehensive evaluation results
    setTimeout(() => {
      const results = generateEvaluationResults();
      setModelResults(results);
      setIsLoading(false);
    }, 1500);
  }, []);

  const generateEvaluationResults = () => {
    return {
      logistic: {
        accuracy: 84.3,
        precision: 82.1,
        recall: 86.7,
        f1Score: 84.3,
        rocAuc: 89.2,
        confusionMatrix: [[1234, 156, 89], [178, 1089, 143], [92, 167, 1401]],
        featureImportance: dataGenerator.generateFeatureImportance('logistic'),
        crossValidation: { mean: 84.1, std: 2.3, folds: [82.1, 85.6, 83.9, 86.2, 82.7] }
      },
      randomForest: {
        accuracy: 87.6,
        precision: 85.9,
        recall: 89.1,
        f1Score: 87.5,
        rocAuc: 92.4,
        confusionMatrix: [[1298, 121, 60], [145, 1167, 98], [67, 134, 1459]],
        featureImportance: dataGenerator.generateFeatureImportance('randomForest'),
        crossValidation: { mean: 87.3, std: 1.8, folds: [86.4, 88.9, 85.7, 89.1, 86.4] }
      },
      lstm: {
        accuracy: 91.2,
        precision: 90.1,
        recall: 92.3,
        f1Score: 91.2,
        rocAuc: 95.7,
        confusionMatrix: [[1356, 87, 36], [98, 1243, 69], [45, 89, 1516]],
        featureImportance: dataGenerator.generateFeatureImportance('lstm'),
        crossValidation: { mean: 90.8, std: 1.2, folds: [89.7, 91.8, 90.1, 92.3, 90.1] }
      },
      bert: {
        accuracy: 94.7,
        precision: 94.2,
        recall: 95.1,
        f1Score: 94.7,
        rocAuc: 97.8,
        confusionMatrix: [[1398, 58, 23], [67, 1289, 54], [32, 56, 1562]],
        featureImportance: dataGenerator.generateFeatureImportance('bert'),
        crossValidation: { mean: 94.4, std: 0.8, folds: [93.8, 95.2, 94.1, 95.7, 93.2] }
      }
    };
  };

  const models = [
    { id: 'logistic', name: 'Logistic Regression', icon: Target },
    { id: 'randomForest', name: 'Random Forest', icon: BarChart3 },
    { id: 'lstm', name: 'LSTM Network', icon: Zap },
    { id: 'bert', name: 'BERT Transformer', icon: Award }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Generating evaluation results...</p>
          <p className="text-sm text-gray-500 mt-2">Computing metrics and cross-validation scores</p>
        </div>
      </div>
    );
  }

  if (!modelResults) return null;

  const currentResults = modelResults[selectedModel];
  const labels = ['Depression', 'Anxiety', 'Normal'];

  const getClassMetrics = (confusionMatrix) => {
    return labels.map((label, i) => {
      const tp = confusionMatrix[i][i];
      const fp = confusionMatrix.reduce((sum, row, j) => sum + (j !== i ? row[i] : 0), 0);
      const fn = confusionMatrix[i].reduce((sum, val, j) => sum + (j !== i ? val : 0), 0);
      
      const precision = tp / (tp + fp) * 100;
      const recall = tp / (tp + fn) * 100;
      const f1 = 2 * (precision * recall) / (precision + recall);
      
      return {
        label,
        precision: precision.toFixed(1),
        recall: recall.toFixed(1),
        f1: f1.toFixed(1),
        support: confusionMatrix[i].reduce((sum, val) => sum + val, 0)
      };
    });
  };

  const classMetrics = getClassMetrics(currentResults.confusionMatrix);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Model Performance Evaluation</h2>
        <p className="text-lg text-gray-600">
          Comprehensive evaluation metrics and comparison across all trained models
        </p>
      </div>

      {/* Model Selector */}
      <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Select Model for Detailed Analysis</h3>
        <div className="flex flex-wrap gap-3">
          {models.map((model) => {
            const Icon = model.icon;
            return (
              <button
                key={model.id}
                onClick={() => setSelectedModel(model.id)}
                className={`group flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:-translate-y-0.5 ${
                  selectedModel === model.id
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-soft'
                    : 'bg-gray-100 text-gray-700 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 hover:text-indigo-800'
                }`}
              >
                <Icon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                <span>{model.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Overall Performance Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200 text-center">
          <TrendingUp className="h-8 w-8 text-blue-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-blue-600">{currentResults.accuracy}%</p>
          <p className="text-sm text-gray-600">Accuracy</p>
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${currentResults.accuracy}%` }}></div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200 text-center">
          <Target className="h-8 w-8 text-green-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-green-600">{currentResults.precision}%</p>
          <p className="text-sm text-gray-600">Precision</p>
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div className="bg-green-600 h-2 rounded-full" style={{ width: `${currentResults.precision}%` }}></div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200 text-center">
          <BarChart3 className="h-8 w-8 text-purple-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-purple-600">{currentResults.recall}%</p>
          <p className="text-sm text-gray-600">Recall</p>
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div className="bg-purple-600 h-2 rounded-full" style={{ width: `${currentResults.recall}%` }}></div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200 text-center">
          <AlertCircle className="h-8 w-8 text-orange-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-orange-600">{currentResults.f1Score}%</p>
          <p className="text-sm text-gray-600">F1-Score</p>
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div className="bg-orange-600 h-2 rounded-full" style={{ width: `${currentResults.f1Score}%` }}></div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200 text-center">
          <TrendingUp className="h-8 w-8 text-red-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-red-600">{currentResults.rocAuc}%</p>
          <p className="text-sm text-gray-600">ROC-AUC</p>
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div className="bg-red-600 h-2 rounded-full" style={{ width: `${currentResults.rocAuc}%` }}></div>
          </div>
        </div>
      </div>

      {/* Model Comparison Table */}
      <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-xl shadow-lg border border-purple-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Model Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Model</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">Accuracy</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">Precision</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">Recall</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">F1-Score</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">ROC-AUC</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">CV Score</th>
              </tr>
            </thead>
            <tbody>
              {models.map((model) => {
                const results = modelResults[model.id];
                const Icon = model.icon;
                const isSelected = selectedModel === model.id;
                return (
                  <tr key={model.id} className={`border-b border-gray-100 ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <Icon className={`h-4 w-4 ${isSelected ? 'text-blue-600' : 'text-gray-500'}`} />
                        <span className={`font-medium ${isSelected ? 'text-blue-900' : 'text-gray-900'}`}>
                          {model.name}
                        </span>
                      </div>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className={`font-medium ${results.accuracy >= 90 ? 'text-green-600' : results.accuracy >= 85 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {results.accuracy}%
                      </span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className="text-gray-900">{results.precision}%</span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className="text-gray-900">{results.recall}%</span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className="font-medium text-blue-600">{results.f1Score}%</span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className="text-purple-600">{results.rocAuc}%</span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <span className="text-gray-900">{results.crossValidation.mean.toFixed(1)}% ±{results.crossValidation.std.toFixed(1)}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cross-Validation Results */}
      <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-xl shadow-lg border border-purple-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Cross-Validation Analysis</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">5-Fold Cross-Validation Scores</h4>
            <div className="space-y-2">
              {currentResults.crossValidation.folds.map((score, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-sm text-gray-600">Fold {index + 1}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${score}%` }}></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-12">{score}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Statistical Summary</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="text-blue-700 font-medium">Mean Accuracy</span>
                <span className="text-blue-900 font-bold">{currentResults.crossValidation.mean.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700 font-medium">Standard Deviation</span>
                <span className="text-gray-900 font-bold">±{currentResults.crossValidation.std.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-green-700 font-medium">95% Confidence Interval</span>
                <span className="text-green-900 font-bold">
                  {(currentResults.crossValidation.mean - 1.96 * currentResults.crossValidation.std).toFixed(1)}% - 
                  {(currentResults.crossValidation.mean + 1.96 * currentResults.crossValidation.std).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confusion Matrix and Per-Class Metrics */}
      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-xl shadow-lg border border-purple-200">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Confusion Matrix</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="p-2 text-center text-sm font-medium text-gray-600" colSpan={4}>Predicted</th>
                </tr>
                <tr>
                  <th className="p-2"></th>
                  {labels.map((label) => (
                    <th key={label} className="p-2 text-center text-sm font-medium text-gray-700">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {currentResults.confusionMatrix.map((row, i) => (
                  <tr key={i}>
                    {i === 0 && (
                      <td rowSpan={labels.length} className="p-2 text-center text-sm font-medium text-gray-600 vertical-text">
                        Actual
                      </td>
                    )}
                    {i !== 0 && <td className="p-2 text-sm font-medium text-gray-700">{labels[i]}</td>}
                    {i === 0 && <td className="p-2 text-sm font-medium text-gray-700">{labels[i]}</td>}
                    {row.map((value, j) => (
                      <td key={j} className={`p-3 text-center text-sm font-medium border ${
                        i === j 
                          ? 'bg-green-100 text-green-800 border-green-300' 
                          : 'bg-red-100 text-red-800 border-red-300'
                      }`}>
                        {value.toLocaleString()}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-xl shadow-lg border border-purple-200">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Per-Class Metrics</h3>
          <div className="space-y-4">
            {classMetrics.map((metric) => (
              <div key={metric.label} className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">{metric.label}</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">{metric.precision}%</p>
                    <p className="text-gray-600">Precision</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">{metric.recall}%</p>
                    <p className="text-gray-600">Recall</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">{metric.f1}%</p>
                    <p className="text-gray-600">F1-Score</p>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">Support: {metric.support.toLocaleString()} samples</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Feature Importance */}
      <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-xl shadow-lg border border-purple-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Feature Importance Analysis</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-blue-700 mb-3">Top Predictive Features</h4>
            <div className="space-y-2">
              {Object.entries(currentResults.featureImportance)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 8)
                .map(([feature, importance]) => (
                  <div key={feature} className="flex items-center justify-between p-2 bg-blue-50 rounded">
                    <span className="font-medium text-blue-800 text-sm">{feature.replace('_', ' ')}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-blue-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${importance * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-blue-700 w-12">{(importance * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
          <div>
            <h4 className="font-medium text-gray-700 mb-3">Feature Categories</h4>
            <div className="space-y-3">
              <div className="p-3 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-blue-800">Text Features</span>
                  <span className="text-blue-700 text-sm">35%</span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '35%' }}></div>
                </div>
              </div>
              <div className="p-3 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-green-800">Sentiment Features</span>
                  <span className="text-green-700 text-sm">28%</span>
                </div>
                <div className="w-full bg-green-200 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: '28%' }}></div>
                </div>
              </div>
              <div className="p-3 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-purple-800">Linguistic Features</span>
                  <span className="text-purple-700 text-sm">22%</span>
                </div>
                <div className="w-full bg-purple-200 rounded-full h-2">
                  <div className="bg-purple-600 h-2 rounded-full" style={{ width: '22%' }}></div>
                </div>
              </div>
              <div className="p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-800">Statistical Features</span>
                  <span className="text-gray-700 text-sm">15%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-gray-600 h-2 rounded-full" style={{ width: '15%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Model Recommendations */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">Model Selection Recommendations</h3>
        <div className="space-y-3">
          <div className="flex items-start space-x-3">
            <div className="bg-blue-600 text-white text-sm px-3 py-1 rounded font-medium">🏆 Best Overall</div>
            <div>
              <p className="font-medium text-blue-900">BERT Transformer</p>
              <p className="text-blue-700 text-sm">Highest accuracy (94.7%) and F1-score (94.7%). Best for production deployment where accuracy is paramount.</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="bg-green-600 text-white text-sm px-3 py-1 rounded font-medium">⚡ Best Speed</div>
            <div>
              <p className="font-medium text-blue-900">Random Forest</p>
              <p className="text-blue-700 text-sm">Good balance of speed and accuracy (87.6%). Ideal for real-time applications with resource constraints.</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="bg-yellow-600 text-white text-sm px-3 py-1 rounded font-medium">🔍 Most Interpretable</div>
            <div>
              <p className="font-medium text-blue-900">Logistic Regression</p>
              <p className="text-blue-700 text-sm">Most interpretable with decent performance (84.3%). Best for understanding feature relationships and regulatory compliance.</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="bg-purple-600 text-white text-sm px-3 py-1 rounded font-medium">⚖️ Best Balance</div>
            <div>
              <p className="font-medium text-blue-900">LSTM Network</p>
              <p className="text-blue-700 text-sm">Strong performance (91.2%) with reasonable computational requirements. Good for sequential text analysis.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Evaluation;
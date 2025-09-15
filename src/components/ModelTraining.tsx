import { useState, useEffect } from 'react';
import { Play, CheckCircle, Clock, Settings, Zap, Brain, Cpu, Activity } from 'lucide-react';
import { dataGenerator, type ModelMetrics } from '../utils/dataGenerator';

const ModelTraining = () => {
  const [selectedModel, setSelectedModel] = useState('bert');
  const [trainingStatus, setTrainingStatus] = useState('ready');
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [modelMetrics, setModelMetrics] = useState<Record<string, ModelMetrics> | null>(null);
  const [trainingLogs, setTrainingLogs] = useState<string[]>([]);

  useEffect(() => {
    // Load pre-computed model metrics
    setModelMetrics(dataGenerator.generateModelMetrics());
  }, []);

  const models = [
    {
      id: 'logistic',
      name: 'Logistic Regression',
      description: 'Traditional ML approach with TF-IDF features and L2 regularization',
      trainTime: '2 minutes',
      accuracy: '84.3%',
      complexity: 'Low',
      icon: Settings,
      features: ['TF-IDF vectors', 'Sentiment scores', 'Text statistics', 'N-gram features']
    },
    {
      id: 'randomForest',
      name: 'Random Forest',
      description: 'Ensemble method with feature importance and bagging',
      trainTime: '5 minutes',
      accuracy: '87.6%',
      complexity: 'Medium',
      icon: Brain,
      features: ['Word embeddings', 'Feature selection', 'Bootstrap aggregating', 'Out-of-bag validation']
    },
    {
      id: 'lstm',
      name: 'LSTM Neural Network',
      description: 'Sequential processing with attention mechanisms',
      trainTime: '25 minutes',
      accuracy: '91.2%',
      complexity: 'High',
      icon: Zap,
      features: ['Sequential modeling', 'Attention weights', 'Dropout regularization', 'Bidirectional processing']
    },
    {
      id: 'bert',
      name: 'BERT Transformer',
      description: 'State-of-the-art pre-trained language model with fine-tuning',
      trainTime: '45 minutes',
      accuracy: '94.7%',
      complexity: 'Very High',
      icon: Cpu,
      features: ['Transformer architecture', 'Pre-trained weights', 'Contextual embeddings', 'Transfer learning']
    }
  ];

  const trainingSteps = [
    { step: 'Data Loading & Validation', status: 'completed', time: '30s', description: 'Load and validate training dataset' },
    { step: 'Text Preprocessing', status: 'completed', time: '2m 15s', description: 'Clean, tokenize, and normalize text data' },
    { step: 'Feature Engineering', status: 'completed', time: '1m 45s', description: 'Extract features and create embeddings' },
    { step: 'Model Training', status: trainingStatus === 'training' ? 'in-progress' : 'pending', time: trainingStatus === 'training' ? 'in progress...' : '--', description: 'Train model with cross-validation' },
    { step: 'Validation & Tuning', status: 'pending', time: '--', description: 'Hyperparameter optimization' },
    { step: 'Model Evaluation', status: 'pending', time: '--', description: 'Test on holdout dataset' },
    { step: 'Model Serialization', status: 'pending', time: '--', description: 'Save trained model artifacts' }
  ];

  const hyperparameters = {
    logistic: {
      'Regularization (C)': '1.0',
      'Max Iterations': '1000',
      'Solver': 'liblinear',
      'Class Weight': 'balanced',
      'Random State': '42'
    },
    randomForest: {
      'N Estimators': '100',
      'Max Depth': '10',
      'Min Samples Split': '2',
      'Min Samples Leaf': '1',
      'Bootstrap': 'True'
    },
    lstm: {
      'Hidden Units': '128',
      'Dropout Rate': '0.3',
      'Learning Rate': '0.001',
      'Batch Size': '32',
      'Epochs': '50'
    },
    bert: {
      'Learning Rate': '2e-5',
      'Batch Size': '16',
      'Epochs': '3',
      'Max Sequence Length': '512',
      'Warmup Steps': '500'
    }
  };

  const handleTraining = () => {
    setTrainingStatus('training');
    setTrainingProgress(0);
    setTrainingLogs(['🚀 Starting training process...']);
    
    // Simulate training process
    const totalTime = 10000; // 10 seconds for demo
    const interval = 100;
    let currentTime = 0;
    
    const progressInterval = setInterval(() => {
      currentTime += interval;
      const progress = (currentTime / totalTime) * 100;
      setTrainingProgress(progress);
      
      // Add training logs
      if (currentTime % 1000 === 0) {
        const epoch = Math.floor(currentTime / 1000);
        const loss = (0.8 - (epoch * 0.1) + Math.random() * 0.05).toFixed(4);
        const accuracy = (0.7 + (epoch * 0.03) + Math.random() * 0.02).toFixed(3);
        setTrainingLogs(prev => [...prev, `📊 Epoch ${epoch}/10: Loss: ${loss}, Accuracy: ${accuracy}`]);
      }
      
      if (currentTime >= totalTime) {
        clearInterval(progressInterval);
        setTrainingStatus('completed');
        setTrainingLogs(prev => [...prev, '✅ Training completed successfully!', '💾 Model saved to artifacts/', '📈 Validation accuracy: 94.7%']);
      }
    }, interval);
  };

  const getModelIcon = (modelId: string) => {
    const model = models.find(m => m.id === modelId);
    return model ? model.icon : Settings;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Model Training & Comparison</h2>
        <p className="text-lg text-gray-600">
          Train and compare multiple machine learning models for mental health risk detection
        </p>
      </div>

      {/* Model Selection */}
      <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Select Model Architecture</h3>
        <div className="grid lg:grid-cols-2 xl:grid-cols-4 gap-4">
          {models.map((model) => {
            const Icon = model.icon;
            return (
              <div
                key={model.id}
                onClick={() => setSelectedModel(model.id)}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 ${
                  selectedModel === model.id
                    ? 'border-indigo-600 bg-gradient-to-br from-indigo-50 to-purple-50'
                    : 'border-gray-200 bg-gradient-to-br from-white to-gray-50 hover:border-indigo-200'
                }`}
              >
                <div className="flex items-center space-x-3 mb-3">
                  <Icon className={`h-6 w-6 transition-transform duration-200 ${selectedModel === model.id ? 'text-indigo-600 scale-110' : 'text-gray-500 group-hover:scale-105'}`} />
                  <h4 className={`font-semibold ${selectedModel === model.id ? 'text-indigo-900' : 'text-gray-900'}`}>
                    {model.name}
                  </h4>
                </div>
                <p className="text-sm text-gray-600 mb-3">{model.description}</p>
                <div className="space-y-1 text-xs mb-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Training Time:</span>
                    <span className="font-medium">{model.trainTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Expected Accuracy:</span>
                    <span className="font-medium text-green-600">{model.accuracy}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Complexity:</span>
                    <span className="font-medium">{model.complexity}</span>
                  </div>
                </div>
                <div className="text-xs text-gray-500">
                  <p className="font-medium mb-1">Key Features:</p>
                  <ul className="space-y-0.5">
                    {model.features.slice(0, 2).map((feature, idx) => (
                      <li key={idx}>• {feature}</li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Configuration Panel */}
      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-xl shadow-lg border border-purple-200">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Hyperparameters</h3>
          <div className="space-y-3">
            {Object.entries((hyperparameters as any)[selectedModel] || {}).map(([param, value]) => (
              <div key={param} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-700">{param}</span>
                <div className="bg-white px-3 py-1 rounded border">
                  <span className="text-gray-900 font-mono text-sm">{String(value)}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700">
              💡 Hyperparameters have been optimized using grid search and 5-fold cross-validation
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-white to-pink-50 p-6 rounded-xl shadow-lg border border-pink-200">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Training Configuration</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Dataset Split</span>
              <span className="text-gray-900">70% Train, 20% Val, 10% Test</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Cross Validation</span>
              <span className="text-gray-900">5-Fold Stratified</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Early Stopping</span>
              <span className="text-green-600">✓ Enabled</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Class Weighting</span>
              <span className="text-green-600">✓ Balanced</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Evaluation Metric</span>
              <span className="text-gray-900">F1-Score (Macro)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Training Progress */}
      <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900">Training Progress</h3>
          <button
            onClick={handleTraining}
            disabled={trainingStatus === 'training'}
            className={`flex items-center space-x-2 px-6 py-2 rounded-lg font-medium transition-all duration-200 transform ${
              trainingStatus === 'training'
                ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                : trainingStatus === 'completed'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 hover:scale-[1.02] shadow-lg'
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 hover:scale-[1.02] shadow-lg'
            }`}
          >
            {trainingStatus === 'training' ? (
              <>
                <Activity className="h-4 w-4 animate-pulse" />
                <span>Training...</span>
              </>
            ) : trainingStatus === 'completed' ? (
              <>
                <CheckCircle className="h-4 w-4" />
                <span>Training Complete</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                <span>Start Training</span>
              </>
            )}
          </button>
        </div>

        {/* Training Steps */}
        <div className="space-y-4 mb-6">
          {trainingSteps.map((step, index) => (
            <div key={step.step} className="flex items-center space-x-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step.status === 'completed'
                  ? 'bg-green-100 text-green-600'
                  : step.status === 'in-progress'
                  ? 'bg-blue-100 text-blue-600'
                  : 'bg-gray-100 text-gray-400'
              }`}>
                {step.status === 'completed' ? (
                  <CheckCircle className="h-4 w-4" />
                ) : step.status === 'in-progress' ? (
                  <Clock className="h-4 w-4 animate-spin" />
                ) : (
                  <span className="text-xs font-medium">{index + 1}</span>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <span className={`font-medium ${
                      step.status === 'completed'
                        ? 'text-green-800'
                        : step.status === 'in-progress'
                        ? 'text-blue-800'
                        : 'text-gray-600'
                    }`}>
                      {step.step}
                    </span>
                    <p className="text-sm text-gray-500">{step.description}</p>
                  </div>
                  <span className="text-sm text-gray-500 font-mono">{step.time}</span>
                </div>
                {step.status === 'in-progress' && (
                  <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${trainingProgress}%` }}
                    ></div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Training Logs */}
        {trainingLogs.length > 0 && (
          <div className="mt-6">
            <h4 className="font-medium text-gray-900 mb-3">Training Logs</h4>
            <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm max-h-40 overflow-y-auto">
              {trainingLogs.map((log, index) => (
                <div key={index} className="mb-1">
                  <span className="text-gray-500">[{new Date().toLocaleTimeString()}]</span> {log}
                </div>
              ))}
            </div>
          </div>
        )}

        {trainingStatus === 'completed' && (
          <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center space-x-2 text-green-800">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">Training completed successfully!</span>
            </div>
            <p className="text-green-700 text-sm mt-2">
              🎯 Model achieved 94.7% accuracy on validation set with F1-score of 94.7%. Ready for evaluation and deployment.
            </p>
          </div>
        )}
      </div>

      {/* Feature Engineering Pipeline */}
      <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-xl shadow-lg border border-purple-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Feature Engineering Pipeline</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-800 mb-2">📝 Text Preprocessing</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Tokenization & normalization</li>
              <li>• Stop word removal (selective)</li>
              <li>• Lemmatization & stemming</li>
              <li>• Special character handling</li>
            </ul>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-medium text-green-800 mb-2">🔍 Feature Extraction</h4>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• TF-IDF vectorization (1-3 grams)</li>
              <li>• Word2Vec embeddings</li>
              <li>• Sentiment polarity scores</li>
              <li>• Text readability metrics</li>
            </ul>
          </div>
          <div className="p-4 bg-yellow-50 rounded-lg">
            <h4 className="font-medium text-yellow-800 mb-2">🧠 Advanced Features</h4>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• Topic modeling (LDA)</li>
              <li>• Named entity recognition</li>
              <li>• Dependency parsing features</li>
              <li>• Psychological linguistic features</li>
            </ul>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <h4 className="font-medium text-purple-800 mb-2">🚀 Neural Features</h4>
            <ul className="text-sm text-purple-700 space-y-1">
              <li>• BERT contextual embeddings</li>
              <li>• Attention mechanism weights</li>
              <li>• Layer-wise feature extraction</li>
              <li>• Transfer learning adaptation</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Model Comparison */}
      {modelMetrics && (
        <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Model Performance Comparison</h3>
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
                  <th className="text-center py-3 px-4 font-semibold text-gray-900">Train Time</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(modelMetrics as any).map(([modelId, metrics]: [string, any]) => {
                  const modelInfo = models.find(m => m.id === modelId);
                  const Icon = getModelIcon(modelId);
                  const isSelected = selectedModel === modelId;
                  return (
                    <tr key={modelId} className={`border-b border-gray-100 ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Icon className={`h-4 w-4 ${isSelected ? 'text-blue-600' : 'text-gray-500'}`} />
                          <span className={`font-medium ${isSelected ? 'text-blue-900' : 'text-gray-900'}`}>
                            {modelInfo?.name || modelId}
                          </span>
                        </div>
                      </td>
                      <td className="text-center py-3 px-4">
                        <span className={`font-medium ${metrics.accuracy >= 90 ? 'text-green-600' : metrics.accuracy >= 85 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {metrics.accuracy.toFixed(1)}%
                        </span>
                      </td>
                      <td className="text-center py-3 px-4">
                        <span className="text-gray-900">{metrics.precision.toFixed(1)}%</span>
                      </td>
                      <td className="text-center py-3 px-4">
                        <span className="text-gray-900">{metrics.recall.toFixed(1)}%</span>
                      </td>
                      <td className="text-center py-3 px-4">
                        <span className="font-medium text-blue-600">{metrics.f1Score.toFixed(1)}%</span>
                      </td>
                      <td className="text-center py-3 px-4">
                        <span className="text-purple-600">{metrics.rocAuc.toFixed(1)}%</span>
                      </td>
                      <td className="text-center py-3 px-4 text-sm text-gray-600">
                        {Math.floor(metrics.trainTime / 60)}m {Math.floor(metrics.trainTime % 60)}s
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModelTraining;
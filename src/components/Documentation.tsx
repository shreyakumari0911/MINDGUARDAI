import React from 'react';
import { BookOpen, FileText, Info, Lightbulb } from 'lucide-react';

const Documentation: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Documentation</h2>
        <p className="text-gray-600">How to use MindGuard AI modules and features</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-blue-600" /> Getting Started
          </h3>
          <ol className="space-y-2 text-sm text-gray-700 list-decimal list-inside">
            <li>Explore data patterns in Data Exploration</li>
            <li>Train and compare models in Model Training</li>
            <li>Evaluate performance in Evaluation</li>
            <li>Use Live Prediction for real-time analysis</li>
          </ol>
        </div>

        <div className="bg-gradient-to-br from-white to-indigo-50 p-6 rounded-xl shadow-lg border border-indigo-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <FileText className="h-5 w-5 text-purple-600" /> Notes
          </h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>• This demo uses synthetic data and simulated models</li>
            <li>• Results are for demonstration and educational purposes only</li>
            <li>• Do not use for clinical decision-making</li>
          </ul>
        </div>
      </div>

      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-2 flex items-center gap-2">
          <Info className="h-5 w-5" /> About
        </h3>
        <p className="text-sm text-blue-800">
          MindGuard AI showcases a full-stack flow for text-based mental health risk screening: data generation,
          feature extraction, model simulation, evaluation, and real-time prediction with explainable outputs.
        </p>
        <div className="mt-3 text-sm text-blue-900 flex items-center gap-2">
          <Lightbulb className="h-4 w-4" />
          <span>Tip: Navigate using the tabs above to explore each module.</span>
        </div>
      </div>
    </div>
  );
};

export default Documentation;

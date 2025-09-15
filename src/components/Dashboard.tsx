import React from 'react';
import { Activity, BarChart3, Brain, CheckCircle, FileText, MessageSquare, TrendingUp } from 'lucide-react';

const Dashboard: React.FC = () => {
  const stats = [
    { label: 'Total Analyses', value: 12456, icon: BarChart3, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'High Risk Flags', value: 342, icon: AlertIcon, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Models Trained', value: 4, icon: Brain, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Avg Confidence', value: '92.4%', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' }
  ];

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Overview</h2>
        <p className="text-gray-600">Key metrics and quick actions for MindGuard AI</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, idx) => {
          const Icon = s.icon as any;
          return (
            <div key={idx} className={`p-4 rounded-xl border border-slate-200 bg-gradient-to-br from-white to-indigo-50 shadow-lg`}> 
              <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg ${s.bg} mb-3`}>
                <Icon className={`h-5 w-5 ${s.color}`} />
              </div>
              <p className="text-2xl font-bold text-gray-900">{typeof s.value === 'number' ? s.value.toLocaleString() : s.value}</p>
              <p className="text-sm text-gray-600">{s.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-xl shadow-lg border border-purple-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-blue-600" /> Recent Activity
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2 text-gray-800">
                <Activity className="h-4 w-4 text-blue-600" />
                Model evaluation completed (BERT)
              </div>
              <span className="text-gray-500">2m ago</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2 text-gray-800">
                <MessageSquare className="h-4 w-4 text-purple-600" />
                28 texts analyzed
              </div>
              <span className="text-gray-500">10m ago</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2 text-gray-800">
                <FileText className="h-4 w-4 text-green-600" />
                Documentation updated
              </div>
              <span className="text-gray-500">1h ago</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-white to-pink-50 p-6 rounded-xl shadow-lg border border-pink-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600" /> Quick Start
          </h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>• Explore dataset characteristics in Data Exploration</li>
            <li>• Train or compare models in Model Training</li>
            <li>• Review metrics and confusion matrices in Evaluation</li>
            <li>• Try live predictions and explanations in Live Prediction</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

// Using AlertCircle as AlertIcon for a nicer API locally
const AlertIcon = (props: React.ComponentProps<'svg'>) => (
  <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
    <line x1="12" y1="9" x2="12" y2="13"></line>
    <line x1="12" y1="17" x2="12.01" y2="17"></line>
  </svg>
);

export default Dashboard;

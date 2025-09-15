import { useState, useEffect } from 'react';
import { Brain, BarChart3, Settings, MessageSquare, TrendingUp, FileText, Sun, Moon } from 'lucide-react';
import Dashboard from './components/Dashboard';
import DataExploration from './components/DataExploration';
import ModelTraining from './components/ModelTraining';
import Prediction from './components/Prediction';
import Evaluation from './components/Evaluation';
import Documentation from './components/Documentation';
import Chatbot from './components/Chatbot'; // Import the new Chatbot component
import MoodTracker from './components/MoodTracker'; // Import MoodTracker component
// Auth removed for now to avoid Supabase dependency

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(() => {
    // Initialize dark mode from localStorage or system preference
    const savedMode = localStorage.getItem('darkMode');
    if (savedMode !== null) {
      return savedMode === 'true';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Apply dark mode class to HTML element and save preference
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', String(darkMode));
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(prevMode => !prevMode);
  };

  const tabs = [
    { id: 'dashboard', label: 'Overview', icon: Brain },
    { id: 'data', label: 'Data Exploration', icon: BarChart3 },
    { id: 'models', label: 'Model Training', icon: Settings },
    { id: 'evaluation', label: 'Evaluation', icon: TrendingUp },
    { id: 'prediction', label: 'Live Prediction', icon: MessageSquare },
    { id: 'mood-tracker', label: 'Mood Tracker', icon: Sun }, // New tab for Mood Tracker
    { id: 'docs', label: 'Documentation', icon: FileText }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'data':
        return <DataExploration />;
      case 'models':
        return <ModelTraining />;
      case 'evaluation':
        return <Evaluation />;
      case 'prediction':
        return <Prediction />;
      case 'mood-tracker':
        return <MoodTracker />;
      case 'docs':
        return <Documentation />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      {/* Header */}
      <header className="bg-gradient-to-r from-white/90 to-indigo-50/90 backdrop-blur-sm shadow-lg border-b border-indigo-200 dark:from-gray-800/90 dark:to-gray-700/90 dark:border-gray-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 p-2 rounded-lg shadow-lg">
                <Brain className="h-6 w-6 text-white drop-shadow" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight dark:text-white">MindGuard AI</h1>
                <p className="text-sm text-gray-500 dark:text-gray-300">Mental Health Risk Detection System</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-full text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors duration-200"
                aria-label="Toggle dark mode"
              >
                {darkMode ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </button>
              <div className="bg-gradient-to-r from-emerald-100 to-teal-100 px-3 py-1 rounded-full shadow-sm dark:from-emerald-900 dark:to-teal-900">
                <span className="text-emerald-700 text-sm font-medium dark:text-emerald-300">Research Preview</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-gradient-to-r from-white/90 to-purple-50/90 backdrop-blur-sm border-b border-purple-200 shadow-sm dark:from-gray-800/90 dark:to-purple-900/90 dark:border-purple-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center space-y-1 px-3 py-4 border-b-2 text-xs sm:text-sm font-medium transition-all duration-200 rounded-t-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 ${
                    activeTab === tab.id
                      ? 'border-indigo-600 text-indigo-700 bg-gradient-to-r from-indigo-50 to-purple-50 dark:border-indigo-400 dark:text-indigo-400 dark:from-gray-700 dark:to-purple-800'
                      : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-indigo-200 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 dark:text-gray-300 dark:hover:text-gray-100 dark:hover:border-gray-500 dark:hover:from-gray-700 dark:hover:to-purple-900'
                  }`}
                >
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5 transition-transform duration-200 group-hover:scale-105" />
                  <span className="text-center leading-tight">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {renderContent()}
      </main>

      {/* Chatbot Widget */}
      <Chatbot />
    </div>
  );
}

export default App;
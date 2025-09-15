import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { supabase } from '../lib/supabaseClient';

// Define the structure of a mood entry for the frontend
interface MoodEntry {
  id: string;
  created_at: string; // Changed from timestamp
  risk_level: string;
  risk_probability: number;
  sentiment_score: number;
  sadness: number;
  anxiety: number;
  anger: number;
  joy: number;
}

const MoodTracker = () => {
  const [moodData, setMoodData] = useState<MoodEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false); // New state for dark mode

  useEffect(() => {
    // Check initial dark mode status
    setIsDarkMode(document.documentElement.classList.contains('dark'));

    // Observe changes to the 'dark' class on the html element
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          setIsDarkMode(document.documentElement.classList.contains('dark'));
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // This will eventually fetch data from Supabase
    const fetchMoodData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { data, error } = await supabase
          .from('mood_entries')
          .select('id, created_at, risk_level, risk_probability, sentiment_score, sadness, anxiety, anger, joy') // Changed timestamp to created_at
          .order('created_at', { ascending: true }); // Changed timestamp to created_at

        if (error) {
          throw new Error(error.message);
        }
        
        const fetchedData: MoodEntry[] = data.map(entry => ({
          id: entry.id,
          created_at: new Date(entry.created_at).toLocaleDateString(), // Changed timestamp to created_at
          risk_level: entry.risk_level,
          risk_probability: entry.risk_probability,
          sentiment_score: entry.sentiment_score,
          sadness: entry.sadness,
          anxiety: entry.anxiety,
          anger: entry.anger,
          joy: entry.joy,
        }));

        setMoodData(fetchedData);

        // Fetch mood spikes from backend
        const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5174';
        const spikesRes = await fetch(`${apiUrl}/api/mood-spikes`);
        if (!spikesRes.ok) throw new Error(`HTTP ${spikesRes.status} from mood-spikes API`);
        // const spikeData = await spikesRes.json(); // Removed as spikeData is no longer used
        // setSpikes(spikeData.spikes); // This line is removed

      } catch (err: any) {
        setError("Failed to fetch mood data: " + err.message);
        console.error("Mood data fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMoodData();
  }, []);

  const axisColor = isDarkMode ? '#cbd5e1' : '#475569'; // slate-300 vs slate-600
  const gridColor = isDarkMode ? '#475569' : '#e2e8f0'; // slate-600 vs slate-200

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mt-8 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100">
      <h3 className="text-xl font-semibold text-gray-900 mb-4 dark:text-white">Mood Trend Over Time</h3>
      {isLoading && <p className="text-gray-600 dark:text-gray-400">Loading mood data...</p>}
      {error && <p className="text-red-600">Error: {error}</p>}
      {!isLoading && !error && moodData.length === 0 && (
        <p className="text-gray-600 dark:text-gray-400">No mood entries found yet. Submit some text in the prediction tab!</p>
      )}
      {!isLoading && !error && moodData.length > 0 && (
        <div className="w-full h-80 bg-gray-50 rounded-lg flex items-center justify-center dark:bg-gray-700">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={moodData}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="created_at" stroke={axisColor} tick={{ fill: axisColor }} /> // Changed timestamp to created_at
              <YAxis yAxisId="left" orientation="left" stroke={axisColor} tick={{ fill: axisColor }} />
              <YAxis yAxisId="right" orientation="right" stroke={axisColor} tick={{ fill: axisColor }} />
              <Tooltip content={<CustomTooltip isDarkMode={isDarkMode} />} />
              <Line yAxisId="left" type="monotone" dataKey="risk_probability" stroke="#8884d8" name="Risk Probability (%)" />
              <Line yAxisId="right" type="monotone" dataKey="sentiment_score" stroke="#82ca9d" name="Sentiment Score" />
              {/* Highlight spikes */}
              {/* Removed due to persistent type errors */}
            </LineChart>
          </ResponsiveContainer>

          <h4 className="text-lg font-semibold text-gray-800 mt-8 mb-4 dark:text-white">Emotional Breakdown</h4>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={moodData}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="created_at" stroke={axisColor} tick={{ fill: axisColor }} /> // Changed timestamp to created_at
              <YAxis domain={[0, 100]} unit="%" stroke={axisColor} tick={{ fill: axisColor }} />
              <Tooltip content={<CustomTooltip isDarkMode={isDarkMode} />} />
              <Bar dataKey="sadness" stackId="a" fill="#60a5fa" name="Sadness (%)" />
              <Bar dataKey="anxiety" stackId="a" fill="#a78bfa" name="Anxiety (%)" />
              <Bar dataKey="anger" stackId="a" fill="#f87171" name="Anger (%)" />
              <Bar dataKey="joy" stackId="a" fill="#34d399" name="Joy (%)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default MoodTracker;

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  isDarkMode?: boolean; // New prop for dark mode status
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label, isDarkMode }) => {
  if (active && payload && payload.length) {
    const riskLevelColors = {
      'Low': 'text-green-600',
      'Medium': 'text-yellow-600',
      'High': 'text-red-600',
    };
    const riskEntry = payload.find(p => p.dataKey === 'risk_probability')?.payload;

    return (
      <div className={`p-3 rounded-lg shadow-md border text-sm ${isDarkMode ? 'bg-gray-700 border-gray-600 text-gray-100' : 'bg-white border-gray-200 text-gray-900'}`}>
        <p className={`font-semibold mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{`Date: ${label}`}</p>
        {riskEntry && (
          <p className={`${riskLevelColors[riskEntry.risk_level as keyof typeof riskLevelColors] || 'text-gray-700'}`}>
            <strong>Risk Level:</strong> {riskEntry.risk_level} ({riskEntry.risk_probability.toFixed(1)}%)
          </p>
        )}
        {payload.map((p, index) => {
          if (p.dataKey !== 'risk_probability') {
            return (
              <p key={index} style={{ color: p.color }}>
                {`${p.name}: ${p.value.toFixed(1)}${p.unit || ''}`}
              </p>
            );
          }
          return null;
        })}
        {riskEntry && (
          <div className={`mt-2 pt-2 border-t ${isDarkMode ? 'border-gray-600' : 'border-gray-100'}`}>
            <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}><strong>Sentiment Breakdown:</strong></p>
            <p className="text-blue-600">Sadness: {riskEntry.sadness.toFixed(1)}%</p>
            <p className="text-purple-600">Anxiety: {riskEntry.anxiety.toFixed(1)}%</p>
            <p className="text-red-600">Anger: {riskEntry.anger.toFixed(1)}%</p>
            <p className="text-green-600">Joy: {riskEntry.joy.toFixed(1)}%</p>
          </div>
        )}
      </div>
    );
  }

  return null;
};

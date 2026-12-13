import { useState, useEffect } from 'react'
import { 
  LayoutDashboard, 
  Sprout, 
  Droplets, 
  Thermometer, 
  Wind, 
  CheckCircle2, 
  AlertTriangle,
  FileSearch,
  Settings,
  ChevronRight,
  Loader2
} from 'lucide-react'
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line
} from 'recharts'
import './App.css'

const API_BASE = 'http://localhost:8000'

interface SoilData {
  name: string;
  moisture: number;
  ph: number;
  temp: number;
}

interface Task {
  id: number;
  title: string;
  sector: string;
  time: string;
  urgent: boolean;
}

interface FarmStats {
  moisture: string;
  temp: string;
  humidity: string;
  active_alerts: number;
}

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<FarmStats | null>(null);
  const [soilData, setSoilData] = useState<SoilData[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, soilRes, tasksRes] = await Promise.all([
        fetch(`${API_BASE}/stats`),
        fetch(`${API_BASE}/soil-history`),
        fetch(`${API_BASE}/tasks`)
      ]);

      const [statsData, soilData, tasksData] = await Promise.all([
        statsRes.json(),
        soilRes.json(),
        tasksRes.json()
      ]);

      setStats(statsData);
      setSoilData(soilData);
      setTasks(tasksData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setAnalyzing(true);
    setAnalysisResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${API_BASE}/analyze-crop`, {
        method: 'POST',
        body: formData,
      });
      const result = await response.json();
      setAnalysisResult(result);
    } catch (error) {
      console.error('Error analyzing crop:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-soft)' }}>
        <Loader2 className="animate-spin" size={48} color="var(--primary)" />
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Sprout size={32} />
          <span>AgroAI</span>
        </div>
        
        <nav className="nav-links">
          <div 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </div>
          <div 
            className={`nav-item ${activeTab === 'analysis' ? 'active' : ''}`}
            onClick={() => setActiveTab('analysis')}
          >
            <FileSearch size={20} />
            <span>Crop Analysis</span>
          </div>
          <div 
            className={`nav-item ${activeTab === 'soil' ? 'active' : ''}`}
            onClick={() => setActiveTab('soil')}
          >
            <Droplets size={20} />
            <span>Soil Monitoring</span>
          </div>
          <div className="nav-item">
            <Settings size={20} />
            <span>Settings</span>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="dashboard-header">
          <h1>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
          <p style={{ color: 'var(--text-muted)' }}>Welcome back, Farmer. Here's your farm status.</p>
        </header>

        {activeTab === 'dashboard' && stats && (
          <>
            {/* Stats Overview */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Avg. Soil Moisture</div>
                <div className="stat-value">{stats.moisture}</div>
                <div className="stat-trend trend-down">
                  <AlertTriangle size={14} /> 2% from yesterday
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Avg. Temperature</div>
                <div className="stat-value">{stats.temp}</div>
                <div className="stat-trend trend-up">
                  <Thermometer size={14} /> Normal
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Air Humidity</div>
                <div className="stat-value">{stats.humidity}</div>
                <div className="stat-trend">
                  <Wind size={14} /> Steady
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Active Alerts</div>
                <div className="stat-value">{stats.active_alerts}</div>
                <div className="stat-trend trend-down" style={{ color: '#FF9800' }}>
                  Action required
                </div>
              </div>
            </div>

            {/* Content Grid */}
            <div className="content-grid">
              {/* Chart Card */}
              <div className="card">
                <div className="card-title">
                  <Droplets size={20} /> Soil Moisture History
                </div>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={soilData}>
                      <defs>
                        <linearGradient id="colorMoisture" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2D5A27" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#2D5A27" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="moisture" stroke="#2D5A27" fillOpacity={1} fill="url(#colorMoisture)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Tasks Card */}
              <div className="card">
                <div className="card-title">
                  <CheckCircle2 size={20} /> AI Recommendations
                </div>
                <div className="tasks-list">
                  {tasks.map(task => (
                    <div key={task.id} className="task-item" style={{ borderLeftColor: task.urgent ? '#F44336' : 'var(--primary)' }}>
                      <div className="task-info">
                        <h4>{task.title}</h4>
                        <p>{task.sector} • {task.time}</p>
                      </div>
                      <ChevronRight size={20} style={{ marginLeft: 'auto', alignSelf: 'center', color: 'var(--text-muted)' }} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'analysis' && (
          <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
            <FileSearch size={64} style={{ color: 'var(--primary)', marginBottom: '1.5rem' }} />
            <h2>{analyzing ? 'Analyzing Crop...' : 'Upload Crop Photo'}</h2>
            
            {analyzing ? (
              <div style={{ padding: '2rem' }}>
                <Loader2 className="animate-spin" size={32} style={{ margin: '0 auto', color: 'var(--primary)' }} />
              </div>
            ) : analysisResult ? (
              <div style={{ marginTop: '2rem', padding: '2rem', backgroundColor: 'var(--bg-soft)', borderRadius: '12px', textAlign: 'left' }}>
                <h3 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Analysis Result</h3>
                <p><strong>Finding:</strong> {analysisResult.result}</p>
                <p><strong>Confidence:</strong> {Math.round(analysisResult.confidence * 100)}%</p>
                <p><strong>Date:</strong> {new Date(analysisResult.analysis_date).toLocaleString()}</p>
                <button 
                  onClick={() => setAnalysisResult(null)}
                  style={{ marginTop: '1.5rem', padding: '0.5rem 1rem', backgroundColor: 'transparent', border: '1px solid var(--primary)', borderRadius: '8px', cursor: 'pointer' }}
                >
                  Analyze New Photo
                </button>
              </div>
            ) : (
              <>
                <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                  Our AI will analyze the image for signs of disease, pests, or nutrient deficiencies.
                </p>
                <label className="file-upload-btn" style={{ 
                  padding: '1rem 2rem', 
                  backgroundColor: 'var(--primary)', 
                  color: 'white', 
                  borderRadius: '8px',
                  fontSize: '1rem',
                  cursor: 'pointer',
                  display: 'inline-block'
                }}>
                  Choose File
                  <input type="file" onChange={handleFileUpload} style={{ display: 'none' }} accept="image/*" />
                </label>
              </>
            )}
          </div>
        )}

        {activeTab === 'soil' && (
          <div className="card">
            <div className="card-title">
              <Thermometer size={20} /> Temperature & pH Trends
            </div>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={soilData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Line yAxisId="left" type="monotone" dataKey="temp" stroke="#FF9800" name="Temp (°C)" />
                  <Line yAxisId="right" type="monotone" dataKey="ph" stroke="#2196F3" name="pH Level" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default App

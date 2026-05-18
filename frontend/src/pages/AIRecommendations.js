import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { aiAPI, employeeAPI } from '../services/api';
import AIRecommendationDisplay from '../components/AIRecommendationDisplay';

const AIRecommendations = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingEmps, setFetchingEmps] = useState(true);
  const [aiData, setAiData] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const { data } = await employeeAPI.getAllEmployees();
        setEmployees(data.data);
      } catch {
        toast.error('Failed to load employees');
      } finally {
        setFetchingEmps(false);
      }
    };
    fetchEmployees();
  }, []);

  const handleRankAll = async () => {
    setLoading(true);
    try {
      const { data } = await aiAPI.rankEmployees();
      setAiData({ ranking: data.ranking, totalEmployees: data.totalEmployees });
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI ranking failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRecommendSelected = async () => {
    if (selectedIds.length === 0) return toast.warning('Select at least one employee');
    setLoading(true);
    try {
      const { data } = await aiAPI.getRecommendation(selectedIds);
      setAiData(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI recommendation failed');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const selectAll = () => setSelectedIds(employees.map((e) => e._id));
  const clearAll = () => setSelectedIds([]);

  const getScoreClass = (score) => score >= 80 ? 'score-high' : score >= 60 ? 'score-mid' : 'score-low';

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Insights & Rankings</h1>
          <p className="page-subtitle">Leverage AI to analyze and rank your workforce</p>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={handleRankAll} disabled={loading || employees.length === 0}>
            {loading ? '⏳ Analyzing...' : '🏆 Rank All Employees'}
          </button>
          {selectedIds.length > 0 && (
            <button className="btn-primary" onClick={handleRecommendSelected} disabled={loading}>
              {loading ? '⏳...' : `🤖 Recommend (${selectedIds.length})`}
            </button>
          )}
        </div>
      </div>

      {/* AI Features Info */}
      <div className="ai-features-grid">
        {[
          { icon: '📈', title: 'Promotion Recommendation', desc: 'Identify top candidates for promotion based on performance and experience' },
          { icon: '🎯', title: 'Employee Ranking', desc: 'AI-powered ranking of all employees with detailed reasoning' },
          { icon: '📚', title: 'Training Suggestions', desc: 'Personalized training and skill development recommendations' },
          { icon: '💬', title: 'AI Feedback', desc: 'Detailed AI-generated feedback on strengths and improvement areas' },
        ].map((f) => (
          <div key={f.title} className="ai-feature-card">
            <span className="ai-feature-icon">{f.icon}</span>
            <h4>{f.title}</h4>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Employee Selection */}
      <div className="selection-section">
        <div className="selection-header">
          <h3>Select Employees for Analysis</h3>
          <div className="selection-actions">
            <button className="btn-text" onClick={selectAll}>Select All</button>
            <button className="btn-text" onClick={clearAll}>Clear</button>
          </div>
        </div>

        {fetchingEmps ? (
          <div className="loading">Loading employees...</div>
        ) : employees.length === 0 ? (
          <p className="empty-state">No employees found. Add employees first.</p>
        ) : (
          <div className="selection-grid">
            {employees.map((emp) => (
              <div
                key={emp._id}
                className={`selection-card ${selectedIds.includes(emp._id) ? 'selected' : ''}`}
                onClick={() => toggleSelect(emp._id)}
              >
                <div className="sel-avatar">{emp.name.charAt(0)}</div>
                <div className="sel-info">
                  <span className="sel-name">{emp.name}</span>
                  <span className="sel-dept">{emp.department}</span>
                </div>
                <div className={`score-chip ${getScoreClass(emp.performanceScore)}`}>
                  {emp.performanceScore}
                </div>
                {selectedIds.includes(emp._id) && <span className="sel-check">✓</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {aiData && <AIRecommendationDisplay data={aiData} onClose={() => setAiData(null)} />}
    </div>
  );
};

export default AIRecommendations;

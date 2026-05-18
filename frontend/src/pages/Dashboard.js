import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const { data } = await employeeAPI.getAllEmployees();
        setEmployees(data.data);
      } catch {
        // silently fail on dashboard
      } finally {
        setLoading(false);
      }
    };
    fetchEmployees();
  }, []);

  const totalEmployees = employees.length;
  const avgScore = employees.length
    ? (employees.reduce((sum, e) => sum + e.performanceScore, 0) / employees.length).toFixed(1)
    : 0;
  const highPerformers = employees.filter((e) => e.performanceScore >= 80).length;
  const needsImprovement = employees.filter((e) => e.performanceScore < 60).length;

  const departments = [...new Set(employees.map((e) => e.department))];
  const deptStats = departments.map((dept) => {
    const deptEmps = employees.filter((e) => e.department === dept);
    const avg = (deptEmps.reduce((s, e) => s + e.performanceScore, 0) / deptEmps.length).toFixed(1);
    return { dept, count: deptEmps.length, avg };
  }).sort((a, b) => b.avg - a.avg);

  const topEmployees = [...employees].sort((a, b) => b.performanceScore - a.performanceScore).slice(0, 5);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name} 👋</h1>
          <p className="page-subtitle">Here's your workforce analytics overview</p>
        </div>
        <div className="header-actions">
          <button className="btn-primary" onClick={() => navigate('/employees/add')}>+ Add Employee</button>
          <button className="btn-secondary" onClick={() => navigate('/ai-recommendations')}>🤖 AI Rankings</button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-value">{totalEmployees}</div>
          <div className="stat-label">Total Employees</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-value">{avgScore}</div>
          <div className="stat-label">Avg Performance</div>
        </div>
        <div className="stat-card success">
          <div className="stat-icon">🌟</div>
          <div className="stat-value">{highPerformers}</div>
          <div className="stat-label">High Performers</div>
        </div>
        <div className="stat-card warning">
          <div className="stat-icon">⚠️</div>
          <div className="stat-value">{needsImprovement}</div>
          <div className="stat-label">Need Attention</div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Top Performers */}
        <div className="dashboard-card">
          <h3 className="card-title">🏆 Top Performers</h3>
          {topEmployees.length === 0 ? (
            <p className="empty-state">No employees yet. <span className="link" onClick={() => navigate('/employees/add')}>Add one!</span></p>
          ) : (
            <div className="top-list">
              {topEmployees.map((emp, idx) => (
                <div key={emp._id} className="top-list-item">
                  <span className={`rank-badge rank-${idx + 1}`}>#{idx + 1}</span>
                  <div className="top-emp-info">
                    <span className="top-emp-name">{emp.name}</span>
                    <span className="top-emp-dept">{emp.department}</span>
                  </div>
                  <div className={`score-chip ${emp.performanceScore >= 80 ? 'score-high' : emp.performanceScore >= 60 ? 'score-mid' : 'score-low'}`}>
                    {emp.performanceScore}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Department Stats */}
        <div className="dashboard-card">
          <h3 className="card-title">🏢 Department Performance</h3>
          {deptStats.length === 0 ? (
            <p className="empty-state">No departments yet.</p>
          ) : (
            <div className="dept-list">
              {deptStats.map(({ dept, count, avg }) => (
                <div key={dept} className="dept-item">
                  <div className="dept-info">
                    <span className="dept-name">{dept}</span>
                    <span className="dept-count">{count} employee{count !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="dept-bar-wrap">
                    <div className="dept-bar">
                      <div className="dept-bar-fill" style={{ width: `${avg}%` }} />
                    </div>
                    <span className="dept-avg">{avg}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

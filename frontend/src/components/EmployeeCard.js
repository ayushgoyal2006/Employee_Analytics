import React from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { employeeAPI } from '../services/api';

const EmployeeCard = ({ employee, onDelete, onRecommend }) => {
  const navigate = useNavigate();

  const getScoreClass = (score) => {
    if (score >= 80) return 'score-high';
    if (score >= 60) return 'score-mid';
    return 'score-low';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'High Performer';
    if (score >= 60) return 'Average';
    return 'Needs Improvement';
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete ${employee.name}?`)) return;
    try {
      await employeeAPI.deleteEmployee(employee._id);
      toast.success('Employee deleted successfully');
      onDelete(employee._id);
    } catch {
      toast.error('Failed to delete employee');
    }
  };

  return (
    <div className="employee-card">
      <div className="card-header">
        <div className="avatar">{employee.name.charAt(0).toUpperCase()}</div>
        <div className="card-meta">
          <h3 className="emp-name">{employee.name}</h3>
          <span className="emp-dept">{employee.department}</span>
        </div>
        <div className={`score-chip ${getScoreClass(employee.performanceScore)}`}>
          {employee.performanceScore}
        </div>
      </div>

      <div className="card-body">
        <p className="emp-email">✉ {employee.email}</p>
        <p className="emp-exp">🕐 {employee.experience} {employee.experience === 1 ? 'year' : 'years'} experience</p>
        <div className="skill-tags">
          {employee.skills.map((skill, idx) => (
            <span key={idx} className="skill-tag">{skill}</span>
          ))}
        </div>
        <div className="score-bar-wrap">
          <div className="score-bar">
            <div
              className={`score-fill ${getScoreClass(employee.performanceScore)}`}
              style={{ width: `${employee.performanceScore}%` }}
            />
          </div>
          <span className="score-label">{getScoreLabel(employee.performanceScore)}</span>
        </div>
      </div>

      <div className="card-actions">
        <button className="btn-sm btn-ai" onClick={() => onRecommend(employee._id)}>🤖 AI Insight</button>
        <button className="btn-sm btn-edit" onClick={() => navigate(`/employees/edit/${employee._id}`)}>✏ Edit</button>
        <button className="btn-sm btn-delete" onClick={handleDelete}>🗑 Delete</button>
      </div>
    </div>
  );
};

export default EmployeeCard;

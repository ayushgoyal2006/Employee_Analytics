import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { employeeAPI, aiAPI } from '../services/api';
import EmployeeCard from '../components/EmployeeCard';
import SearchFilter from '../components/SearchFilter';
import AIRecommendationDisplay from '../components/AIRecommendationDisplay';

const EmployeeList = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiData, setAiData] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const fetchEmployees = useCallback(async (filters = {}) => {
    setLoading(true);
    try {
      const hasFilters = Object.values(filters).some(Boolean);
      const { data } = hasFilters
        ? await employeeAPI.searchEmployees(filters)
        : await employeeAPI.getAllEmployees();
      setEmployees(data.data);
    } catch {
      toast.error('Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  const handleSearch = useCallback(
    (filters) => { fetchEmployees(filters); },
    [fetchEmployees]
  );

  const handleDelete = (id) => {
    setEmployees((prev) => prev.filter((e) => e._id !== id));
    setSelectedIds((prev) => prev.filter((sid) => sid !== id));
  };

  const handleSingleRecommend = async (employeeId) => {
    setAiLoading(true);
    try {
      const { data } = await aiAPI.getRecommendation([employeeId]);
      setAiData(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI recommendation failed');
    } finally {
      setAiLoading(false);
    }
  };

  const handleBulkRecommend = async () => {
    if (selectedIds.length === 0) return toast.warning('Select at least one employee');
    setAiLoading(true);
    try {
      const { data } = await aiAPI.getRecommendation(selectedIds);
      setAiData(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI recommendation failed');
    } finally {
      setAiLoading(false);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Employee Directory</h1>
          <p className="page-subtitle">{employees.length} employee{employees.length !== 1 ? 's' : ''} found</p>
        </div>
        <div className="header-actions">
          {selectedIds.length > 0 && (
            <button className="btn-ai-bulk" onClick={handleBulkRecommend} disabled={aiLoading}>
              {aiLoading ? '⏳ Analyzing...' : `🤖 AI Insight (${selectedIds.length} selected)`}
            </button>
          )}
          <button className="btn-primary" onClick={() => navigate('/employees/add')}>+ Add Employee</button>
        </div>
      </div>

      <SearchFilter onSearch={handleSearch} />

      {loading ? (
        <div className="loading">Loading employees...</div>
      ) : employees.length === 0 ? (
        <div className="empty-page">
          <p>No employees found.</p>
          <button className="btn-primary" onClick={() => navigate('/employees/add')}>Add First Employee</button>
        </div>
      ) : (
        <div className="employee-grid">
          {employees.map((emp) => (
            <div key={emp._id} className="card-wrapper">
              <label className="select-checkbox">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(emp._id)}
                  onChange={() => toggleSelect(emp._id)}
                />
                <span className="checkmark" />
              </label>
              <EmployeeCard
                employee={emp}
                onDelete={handleDelete}
                onRecommend={handleSingleRecommend}
              />
            </div>
          ))}
        </div>
      )}

      {aiData && <AIRecommendationDisplay data={aiData} onClose={() => setAiData(null)} />}
    </div>
  );
};

export default EmployeeList;

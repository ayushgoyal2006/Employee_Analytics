import React, { useState } from 'react';

const DEPARTMENTS = ['', 'Development', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'QA'];

const SearchFilter = ({ onSearch }) => {
  const [filters, setFilters] = useState({ name: '', department: '', minScore: '', maxScore: '' });

  const handleChange = (e) => {
    const updated = { ...filters, [e.target.name]: e.target.value };
    setFilters(updated);
    onSearch(updated);
  };

  const handleReset = () => {
    const reset = { name: '', department: '', minScore: '', maxScore: '' };
    setFilters(reset);
    onSearch(reset);
  };

  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="search-filter-bar">
      <div className="search-input-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          name="name"
          value={filters.name}
          onChange={handleChange}
          placeholder="Search by name..."
          className="search-input"
        />
      </div>

      <select name="department" value={filters.department} onChange={handleChange} className="filter-select">
        <option value="">All Departments</option>
        {DEPARTMENTS.filter(Boolean).map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>

      <div className="score-range">
        <input
          type="number"
          name="minScore"
          value={filters.minScore}
          onChange={handleChange}
          placeholder="Min score"
          min="0"
          max="100"
          className="score-input"
        />
        <span className="range-sep">—</span>
        <input
          type="number"
          name="maxScore"
          value={filters.maxScore}
          onChange={handleChange}
          placeholder="Max score"
          min="0"
          max="100"
          className="score-input"
        />
      </div>

      {hasFilters && (
        <button className="btn-reset" onClick={handleReset}>✕ Clear</button>
      )}
    </div>
  );
};

export default SearchFilter;

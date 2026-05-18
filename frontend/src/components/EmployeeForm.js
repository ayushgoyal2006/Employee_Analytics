import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { employeeAPI } from '../services/api';

const DEPARTMENTS = ['Development', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'QA'];

const EmployeeForm = ({ editMode = false }) => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    skills: '',
    performanceScore: '',
    experience: '',
  });
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(editMode);

  useEffect(() => {
    if (editMode && id) {
      const fetchEmployee = async () => {
        try {
          const { data } = await employeeAPI.getEmployeeById(id);
          const emp = data.data;
          setFormData({
            name: emp.name,
            email: emp.email,
            department: emp.department,
            skills: emp.skills.join(', '),
            performanceScore: emp.performanceScore,
            experience: emp.experience,
          });
        } catch (err) {
          toast.error('Failed to load employee data');
          navigate('/employees');
        } finally {
          setFetchLoading(false);
        }
      };
      fetchEmployee();
    }
  }, [editMode, id, navigate]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...formData,
      skills: formData.skills.split(',').map((s) => s.trim()).filter(Boolean),
      performanceScore: Number(formData.performanceScore),
      experience: Number(formData.experience),
    };

    try {
      if (editMode) {
        await employeeAPI.updateEmployee(id, payload);
        toast.success('Employee updated successfully!');
      } else {
        await employeeAPI.addEmployee(payload);
        toast.success('Employee added successfully!');
      }
      navigate('/employees');
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Operation failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) return <div className="loading">Loading employee data...</div>;

  return (
    <div className="form-container">
      <div className="form-card">
        <h2 className="form-title">{editMode ? 'Edit Employee' : 'Register New Employee'}</h2>
        <p className="form-subtitle">{editMode ? 'Update the employee details below' : 'Fill in the details to add a new team member'}</p>

        <form onSubmit={handleSubmit} className="employee-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Full Name *</label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Aman Verma"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g. aman@gmail.com"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="department">Department *</label>
              <select id="department" name="department" value={formData.department} onChange={handleChange} required>
                <option value="">Select Department</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="experience">Years of Experience *</label>
              <input
                id="experience"
                type="number"
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                placeholder="e.g. 3"
                min="0"
                step="0.5"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="skills">Skills * <span className="label-hint">(comma-separated)</span></label>
            <input
              id="skills"
              type="text"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="e.g. React, Node.js, MongoDB"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="performanceScore">
              Performance Score * <span className="label-hint">(0–100)</span>
            </label>
            <div className="score-input-wrapper">
              <input
                id="performanceScore"
                type="number"
                name="performanceScore"
                value={formData.performanceScore}
                onChange={handleChange}
                placeholder="e.g. 85"
                min="0"
                max="100"
                required
              />
              {formData.performanceScore !== '' && (
                <div className={`score-badge ${
                  formData.performanceScore >= 80 ? 'high' :
                  formData.performanceScore >= 60 ? 'mid' : 'low'
                }`}>
                  {formData.performanceScore >= 80 ? '🌟 High' :
                   formData.performanceScore >= 60 ? '👍 Mid' : '⚠️ Low'}
                </div>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate('/employees')}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : editMode ? 'Update Employee' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeForm;

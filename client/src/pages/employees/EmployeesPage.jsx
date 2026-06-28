import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeService, departmentService } from '../../services/dataService';
import { useDebounce } from '../../hooks/useDebounce';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Breadcrumb from '../../components/common/Breadcrumb';
import { formatDate } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';
import { exportToCSV } from '../../utils/exportCSV';
import { toast } from 'react-toastify';
import { HiOutlinePlus, HiOutlineSearch, HiOutlinePencil, HiOutlineTrash, HiOutlineEye, HiOutlineDownload, HiOutlineUsers } from 'react-icons/hi';

const EmployeesPage = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [debouncedSearch, department, status, page]);

  const fetchDepartments = async () => {
    try {
      const res = await departmentService.getAll({ limit: 100 });
      setDepartments(res.data.data);
    } catch (error) {
      console.error('Failed to load departments');
    }
  };

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (debouncedSearch) params.search = debouncedSearch;
      if (department) params.department = department;
      if (status) params.status = status;

      const res = await employeeService.getAll(params);
      setEmployees(res.data.data);
      setPagination(res.data.pagination);
    } catch (error) {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await employeeService.delete(deleteId);
      toast.success('Employee deleted successfully');
      setDeleteId(null);
      fetchEmployees();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete employee');
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCSV = () => {
    const csvData = employees.map((emp) => ({
      'Employee Code': emp.employeeCode,
      Name: emp.user?.name || '',
      Email: emp.user?.email || '',
      Department: emp.department?.name || '',
      Designation: emp.designation,
      Status: emp.status,
      'Joining Date': formatDate(emp.joiningDate),
      Salary: emp.salary,
    }));
    exportToCSV(csvData, 'employees');
    toast.success('CSV exported successfully');
  };

  return (
    <div>
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Employees' }]} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Employees</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleExportCSV} className="btn btn-secondary btn-sm">
            <HiOutlineDownload size={16} /> Export CSV
          </button>
          <button onClick={() => navigate('/employees/add')} className="btn btn-primary btn-sm">
            <HiOutlinePlus size={16} /> Add Employee
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '16px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <HiOutlineSearch size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-400)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '40px' }}
              placeholder="Search by name, email, or code..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select
            className="form-input form-select"
            style={{ flex: '0 1 200px' }}
            value={department}
            onChange={(e) => { setDepartment(e.target.value); setPage(1); }}
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
          </select>
          <select
            className="form-input form-select"
            style={{ flex: '0 1 160px' }}
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="terminated">Terminated</option>
            <option value="on-leave">On Leave</option>
          </select>
        </div>
      </div>

      {/* Employee Table */}
      {loading ? (
        <LoadingSpinner />
      ) : employees.length === 0 ? (
        <EmptyState
          icon={HiOutlineUsers}
          title="No employees found"
          message="Try adjusting your search or filters, or add a new employee."
          action={
            <button onClick={() => navigate('/employees/add')} className="btn btn-primary btn-sm">
              <HiOutlinePlus size={16} /> Add Employee
            </button>
          }
        />
      ) : (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Code</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Status</th>
                  <th>Joining Date</th>
                  <th>Salary</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '36px', height: '36px', borderRadius: '50%',
                          backgroundColor: 'var(--color-primary-100)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.8125rem',
                          overflow: 'hidden', flexShrink: 0,
                        }}>
                          {emp.user?.avatar?.url ? (
                            <img src={emp.user.avatar.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            emp.user?.name?.charAt(0)?.toUpperCase() || '?'
                          )}
                        </div>
                        <div>
                          <p style={{ fontWeight: 500, color: 'var(--color-gray-900)', fontSize: '0.875rem' }}>{emp.user?.name}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)' }}>{emp.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}>{emp.employeeCode}</td>
                    <td>{emp.department?.name || 'N/A'}</td>
                    <td>{emp.designation}</td>
                    <td><StatusBadge status={emp.status} /></td>
                    <td>{formatDate(emp.joiningDate)}</td>
                    <td>{formatCurrency(emp.salary)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                        <button onClick={() => navigate(`/employees/${emp._id}`)} className="btn btn-icon btn-secondary btn-sm" title="View">
                          <HiOutlineEye size={16} />
                        </button>
                        <button onClick={() => navigate(`/employees/edit/${emp._id}`)} className="btn btn-icon btn-secondary btn-sm" title="Edit">
                          <HiOutlinePencil size={16} />
                        </button>
                        <button onClick={() => setDeleteId(emp._id)} className="btn btn-icon btn-secondary btn-sm" title="Delete" style={{ color: 'var(--color-danger)' }}>
                          <HiOutlineTrash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination currentPage={pagination.page} totalPages={pagination.pages} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Employee"
        message="This will permanently delete the employee and their user account. This action cannot be undone."
        loading={deleting}
      />
    </div>
  );
};

export default EmployeesPage;

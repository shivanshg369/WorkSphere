import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { employeeService } from '../../services/dataService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Breadcrumb from '../../components/common/Breadcrumb';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';
import { toast } from 'react-toastify';
import { HiOutlinePencil, HiOutlineMail, HiOutlinePhone, HiOutlineCalendar, HiOutlineLocationMarker } from 'react-icons/hi';

const EmployeeDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchEmployee = useCallback(async () => {
    try {
      const res = await employeeService.getById(id);
      setEmployee(res.data.data);
    } catch (error) {
      console.error('Fetch employee error:', error);
      toast.error('Employee not found');
      navigate('/employees');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => { fetchEmployee(); }, [fetchEmployee]);

  if (loading) return <LoadingSpinner />;
  if (!employee) return null;

  const InfoRow = ({ icon: Icon, label, value }) => (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '10px 0', borderBottom: '1px solid var(--color-gray-100)' }}>
      {Icon && <Icon size={18} style={{ color: 'var(--color-gray-400)', marginTop: '2px', flexShrink: 0 }} />}
      <div>
        <p style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)', marginBottom: '2px' }}>{label}</p>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-gray-900)', fontWeight: 500 }}>{value || 'N/A'}</p>
      </div>
    </div>
  );

  return (
    <div>
      <Breadcrumb items={[
        { label: 'Dashboard', path: '/dashboard' },
        { label: 'Employees', path: '/employees' },
        { label: employee.user?.name || 'Employee' },
      ]} />

      {/* Header */}
      <div className="card" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '50%',
            backgroundColor: 'var(--color-primary-100)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--color-primary)', fontWeight: 700, fontSize: '1.5rem', overflow: 'hidden',
          }}>
            {employee.user?.avatar?.url ? (
              <img src={employee.user.avatar.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              employee.user?.name?.charAt(0)?.toUpperCase() || '?'
            )}
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{employee.user?.name}</h2>
            <p style={{ color: 'var(--color-gray-500)', fontSize: '0.875rem' }}>{employee.designation} • {employee.department?.name}</p>
            <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
              <StatusBadge status={employee.status} />
              <span className="badge badge-primary">{employee.employeeCode}</span>
            </div>
          </div>
        </div>
        <button onClick={() => navigate(`/employees/edit/${id}`)} className="btn btn-primary btn-sm">
          <HiOutlinePencil size={16} /> Edit Employee
        </button>
      </div>

      {/* Details Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px', color: 'var(--color-primary)' }}>Personal Information</h3>
          <InfoRow icon={HiOutlineMail} label="Email" value={employee.user?.email} />
          <InfoRow icon={HiOutlinePhone} label="Phone" value={employee.phone} />
          <InfoRow icon={HiOutlineCalendar} label="Date of Birth" value={formatDate(employee.dateOfBirth)} />
          <InfoRow label="Gender" value={employee.gender ? employee.gender.charAt(0).toUpperCase() + employee.gender.slice(1) : null} />
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px', color: 'var(--color-primary)' }}>Employment Details</h3>
          <InfoRow label="Employee Code" value={employee.employeeCode} />
          <InfoRow label="Department" value={employee.department?.name} />
          <InfoRow label="Designation" value={employee.designation} />
          <InfoRow icon={HiOutlineCalendar} label="Joining Date" value={formatDate(employee.joiningDate)} />
          <InfoRow label="Salary" value={formatCurrency(employee.salary)} />
        </div>

        {employee.address && (
          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px', color: 'var(--color-primary)' }}>Address</h3>
            <InfoRow icon={HiOutlineLocationMarker} label="Street" value={employee.address.street} />
            <InfoRow label="City" value={employee.address.city} />
            <InfoRow label="State" value={employee.address.state} />
            <InfoRow label="Zip Code" value={employee.address.zipCode} />
            <InfoRow label="Country" value={employee.address.country} />
          </div>
        )}

        {employee.emergencyContact && (
          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px', color: 'var(--color-primary)' }}>Emergency Contact</h3>
            <InfoRow label="Name" value={employee.emergencyContact.name} />
            <InfoRow label="Relationship" value={employee.emergencyContact.relationship} />
            <InfoRow icon={HiOutlinePhone} label="Phone" value={employee.emergencyContact.phone} />
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeDetailPage;

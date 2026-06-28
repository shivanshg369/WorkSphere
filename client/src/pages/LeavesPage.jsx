import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { leaveService } from '../services/dataService';
import { useForm } from 'react-hook-form';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import Breadcrumb from '../components/common/Breadcrumb';
import Pagination from '../components/common/Pagination';
import { formatDate } from '../utils/formatDate';
import { LEAVE_TYPES } from '../utils/constants';
import { toast } from 'react-toastify';
import { HiOutlinePlus, HiOutlineCalendar, HiOutlineCheck, HiOutlineX } from 'react-icons/hi';

const LeavesPage = () => {
  const { isAdminOrHR } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [statusFilter, setStatusFilter] = useState('');

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  const fetchLeaves = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;

      const res = isAdminOrHR
        ? await leaveService.getAll(params)
        : await leaveService.getMyLeaves(params);

      setLeaves(res.data.data);
      setPagination(res.data.pagination);
    } catch (error) {
      console.error('Fetch leaves error:', error);
      toast.error('Failed to load leaves');
    } finally {
      setLoading(false);
    }
  }, [isAdminOrHR, page, statusFilter]);

  useEffect(() => { fetchLeaves(); }, [fetchLeaves]);

  const onApply = async (data) => {
    try {
      setSubmitting(true);
      await leaveService.apply(data);
      toast.success('Leave request submitted');
      setModalOpen(false);
      reset();
      fetchLeaves();
    } catch (error) {
      console.error('Apply leave error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await leaveService.updateStatus(id, { status });
      toast.success(`Leave ${status}`);
      fetchLeaves();
    } catch (error) {
      console.error('Status update error:', error);
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  return (
    <div>
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Leaves' }]} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Leave Management</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <select className="form-input form-select" style={{ width: '140px' }} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          {!isAdminOrHR && (
            <button onClick={() => { reset(); setModalOpen(true); }} className="btn btn-primary btn-sm">
              <HiOutlinePlus size={16} /> Apply Leave
            </button>
          )}
        </div>
      </div>

      {loading ? <LoadingSpinner /> : leaves.length === 0 ? (
        <EmptyState icon={HiOutlineCalendar} title="No leave requests" message={isAdminOrHR ? 'No leave requests to review.' : 'Apply for leave to get started.'} />
      ) : (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  {isAdminOrHR && <th>Employee</th>}
                  <th>Type</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  {isAdminOrHR && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {leaves.map((leave) => (
                  <tr key={leave._id}>
                    {isAdminOrHR && <td>{leave.employee?.user?.name || leave.employee?.employeeCode || 'N/A'}</td>}
                    <td style={{ textTransform: 'capitalize' }}>{leave.type}</td>
                    <td>{formatDate(leave.startDate)}</td>
                    <td>{formatDate(leave.endDate)}</td>
                    <td>{leave.totalDays}</td>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{leave.reason}</td>
                    <td><StatusBadge status={leave.status} /></td>
                    {isAdminOrHR && (
                      <td>
                        {leave.status === 'pending' && (
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <button onClick={() => handleStatus(leave._id, 'approved')} className="btn btn-icon btn-success btn-sm" title="Approve"><HiOutlineCheck size={16} /></button>
                            <button onClick={() => handleStatus(leave._id, 'rejected')} className="btn btn-icon btn-danger btn-sm" title="Reject"><HiOutlineX size={16} /></button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination currentPage={pagination.page} totalPages={pagination.pages} onPageChange={setPage} />
        </>
      )}

      {/* Apply Leave Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Apply for Leave" size="md">
        <form onSubmit={handleSubmit(onApply)}>
          <div className="form-group">
            <label className="form-label">Leave Type *</label>
            <select className={`form-input form-select ${errors.type ? 'form-input-error' : ''}`} {...register('type', { required: 'Required' })}>
              <option value="">Select type</option>
              {LEAVE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            {errors.type && <p className="form-error">{errors.type.message}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Start Date *</label>
              <input type="date" className={`form-input ${errors.startDate ? 'form-input-error' : ''}`} {...register('startDate', { required: 'Required' })} />
              {errors.startDate && <p className="form-error">{errors.startDate.message}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">End Date *</label>
              <input type="date" className={`form-input ${errors.endDate ? 'form-input-error' : ''}`} {...register('endDate', { required: 'Required' })} />
              {errors.endDate && <p className="form-error">{errors.endDate.message}</p>}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Reason *</label>
            <textarea className={`form-input ${errors.reason ? 'form-input-error' : ''}`} rows={3} placeholder="Provide reason for leave..." {...register('reason', { required: 'Required' })} style={{ resize: 'vertical' }} />
            {errors.reason && <p className="form-error">{errors.reason.message}</p>}
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Request'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LeavesPage;

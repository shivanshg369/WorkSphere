import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { payrollService, employeeService } from '../services/dataService';
import { useForm } from 'react-hook-form';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import Breadcrumb from '../components/common/Breadcrumb';
import Pagination from '../components/common/Pagination';
import { formatCurrency } from '../utils/formatCurrency';
import { getMonthName } from '../utils/formatDate';
import { toast } from 'react-toastify';
import { HiOutlinePlus, HiOutlineCash, HiOutlineDownload } from 'react-icons/hi';

const PayrollPage = () => {
  const { isAdminOrHR } = useAuth();
  const [payroll, setPayroll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  const fetchPayroll = useCallback(async () => {
    try {
      setLoading(true);
      const res = isAdminOrHR
        ? await payrollService.getAll({ page, limit: 10 })
        : await payrollService.getMyPayroll({ page, limit: 12 });
      setPayroll(res.data.data);
      setPagination(res.data.pagination);
    } catch (error) {
      console.error('Payroll fetch error:', error);
      toast.error('Failed to load payroll');
    } finally {
      setLoading(false);
    }
  }, [isAdminOrHR, page]);

  const fetchEmployees = useCallback(async () => {
    try {
      const res = await employeeService.getAll({ limit: 100, status: 'active' });
      setEmployees(res.data.data);
    } catch (error) {
      console.error('Failed to load employees:', error);
    }
  }, []);

  useEffect(() => { fetchPayroll(); }, [fetchPayroll]);
  useEffect(() => { if (isAdminOrHR) fetchEmployees(); }, [isAdminOrHR, fetchEmployees]);

  const onGenerate = async (data) => {
    try {
      setSubmitting(true);
      await payrollService.generate({
        employeeId: data.employeeId,
        month: Number(data.month),
        year: Number(data.year),
        basicSalary: Number(data.basicSalary) || undefined,
        allowances: {
          hra: Number(data.hra) || 0,
          transport: Number(data.transport) || 0,
          medical: Number(data.medical) || 0,
        },
        deductions: {
          tax: Number(data.tax) || 0,
          pf: Number(data.pf) || 0,
          insurance: Number(data.insurance) || 0,
        },
        bonus: Number(data.bonus) || 0,
      });
      toast.success('Payroll generated');
      setModalOpen(false);
      reset();
      fetchPayroll();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPayslip = async (id) => {
    try {
      const res = await payrollService.downloadPayslip(id);
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `payslip-${id}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('Payslip downloaded');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download payslip');
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await payrollService.update(id, { status: 'paid' });
      toast.success('Marked as paid');
      fetchPayroll();
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to update');
    }
  };

  return (
    <div>
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: isAdminOrHR ? 'Payroll' : 'My Payroll' }]} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{isAdminOrHR ? 'Payroll Management' : 'My Payroll'}</h1>
        {isAdminOrHR && (
          <button onClick={() => { reset(); setModalOpen(true); }} className="btn btn-primary btn-sm">
            <HiOutlinePlus size={16} /> Generate Payroll
          </button>
        )}
      </div>

      {loading ? <LoadingSpinner /> : payroll.length === 0 ? (
        <EmptyState icon={HiOutlineCash} title="No payroll records" message={isAdminOrHR ? 'Generate payroll for employees.' : 'No payroll records found.'} />
      ) : (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  {isAdminOrHR && <th>Employee</th>}
                  <th>Period</th>
                  <th>Basic</th>
                  <th>Allowances</th>
                  <th>Deductions</th>
                  <th>Net Salary</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payroll.map((p) => {
                  const totalAllow = (p.allowances?.hra || 0) + (p.allowances?.transport || 0) + (p.allowances?.medical || 0) + (p.allowances?.other || 0);
                  const totalDeduct = (p.deductions?.tax || 0) + (p.deductions?.pf || 0) + (p.deductions?.insurance || 0) + (p.deductions?.other || 0);
                  return (
                    <tr key={p._id}>
                      {isAdminOrHR && <td>{p.employee?.user?.name || p.employee?.employeeCode || 'N/A'}</td>}
                      <td>{getMonthName(p.month)} {p.year}</td>
                      <td>{formatCurrency(p.basicSalary)}</td>
                      <td style={{ color: 'var(--color-success)' }}>+{formatCurrency(totalAllow)}</td>
                      <td style={{ color: 'var(--color-danger)' }}>-{formatCurrency(totalDeduct)}</td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(p.netSalary)}</td>
                      <td><StatusBadge status={p.status} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button onClick={() => handleDownloadPayslip(p._id)} className="btn btn-icon btn-secondary btn-sm" title="Download Payslip"><HiOutlineDownload size={16} /></button>
                          {isAdminOrHR && p.status === 'pending' && (
                            <button onClick={() => handleMarkPaid(p._id)} className="btn btn-success btn-sm">Pay</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination currentPage={pagination.page} totalPages={pagination.pages} onPageChange={setPage} />
        </>
      )}

      {/* Generate Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Generate Payroll" size="lg">
        <form onSubmit={handleSubmit(onGenerate)}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0 16px' }}>
            <div className="form-group">
              <label className="form-label">Employee *</label>
              <select className={`form-input form-select ${errors.employeeId ? 'form-input-error' : ''}`} {...register('employeeId', { required: 'Required' })}>
                <option value="">Select employee</option>
                {employees.map((e) => <option key={e._id} value={e._id}>{e.user?.name} ({e.employeeCode})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Month *</label>
              <select className="form-input form-select" {...register('month', { required: 'Required' })}>
                {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{getMonthName(i + 1)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Year *</label>
              <input type="number" className="form-input" defaultValue={new Date().getFullYear()} {...register('year', { required: 'Required' })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Basic Salary (leave blank to use employee's salary)</label>
            <input type="number" className="form-input" placeholder="Auto from employee record" {...register('basicSalary')} />
          </div>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-success)', marginBottom: '12px' }}>Allowances</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0 16px' }}>
            <div className="form-group"><label className="form-label">HRA</label><input type="number" className="form-input" defaultValue="0" {...register('hra')} /></div>
            <div className="form-group"><label className="form-label">Transport</label><input type="number" className="form-input" defaultValue="0" {...register('transport')} /></div>
            <div className="form-group"><label className="form-label">Medical</label><input type="number" className="form-input" defaultValue="0" {...register('medical')} /></div>
          </div>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-danger)', marginBottom: '12px' }}>Deductions</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0 16px' }}>
            <div className="form-group"><label className="form-label">Tax</label><input type="number" className="form-input" defaultValue="0" {...register('tax')} /></div>
            <div className="form-group"><label className="form-label">PF</label><input type="number" className="form-input" defaultValue="0" {...register('pf')} /></div>
            <div className="form-group"><label className="form-label">Insurance</label><input type="number" className="form-input" defaultValue="0" {...register('insurance')} /></div>
          </div>
          <div className="form-group">
            <label className="form-label">Bonus</label>
            <input type="number" className="form-input" defaultValue="0" {...register('bonus')} />
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Generating...' : 'Generate'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PayrollPage;

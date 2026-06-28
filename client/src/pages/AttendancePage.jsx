import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { attendanceService } from '../services/dataService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatusBadge from '../components/common/StatusBadge';
import Breadcrumb from '../components/common/Breadcrumb';
import Pagination from '../components/common/Pagination';
import { formatDate, formatTime } from '../utils/formatDate';
import { toast } from 'react-toastify';
import { HiOutlineLogin, HiOutlineLogout, HiOutlineClipboardCheck } from 'react-icons/hi';

const AttendancePage = () => {
  const { isAdminOrHR, isSuperAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [attendance, setAttendance] = useState([]);
  const [todayStatus, setTodayStatus] = useState(null);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [actionLoading, setActionLoading] = useState(false);

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  useEffect(() => { fetchData(); }, [month, year, page]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [attendanceRes, todayRes, statsRes] = await Promise.all([
        isAdminOrHR
          ? attendanceService.getAllAttendance({ page, limit: 15 })
          : attendanceService.getMyAttendance({ month, year, page, limit: 31 }),
        attendanceService.getToday().catch(() => ({ data: { data: null } })),
        attendanceService.getStats({ month, year }),
      ]);
      setAttendance(attendanceRes.data.data);
      setPagination(attendanceRes.data.pagination);
      setTodayStatus(todayRes.data.data);
      setStats(statsRes.data.data);
    } catch (error) {
      toast.error('Failed to load attendance data');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      setActionLoading(true);
      const res = await attendanceService.checkIn();
      toast.success(res.data.message);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Check-in failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setActionLoading(true);
      const res = await attendanceService.checkOut();
      toast.success(res.data.message);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Check-out failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Attendance' }]} />
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>Attendance</h1>

      {/* Check In/Out Card */}
      {!isSuperAdmin && (
        <div className="card" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '4px' }}>Today — {formatDate(new Date(), 'EEEE, MMMM dd, yyyy')}</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-gray-500)' }}>
              {todayStatus
                ? `Checked in at ${formatTime(todayStatus.checkIn)}${todayStatus.checkOut ? ` • Checked out at ${formatTime(todayStatus.checkOut)}` : ' • Not checked out yet'}`
                : 'You have not checked in today'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            {!todayStatus ? (
              <button onClick={handleCheckIn} className="btn btn-success" disabled={actionLoading}>
                <HiOutlineLogin size={18} /> {actionLoading ? 'Checking in...' : 'Check In'}
              </button>
            ) : !todayStatus.checkOut ? (
              <button onClick={handleCheckOut} className="btn btn-danger" disabled={actionLoading}>
                <HiOutlineLogout size={18} /> {actionLoading ? 'Checking out...' : 'Check Out'}
              </button>
            ) : (
              <span className="badge badge-success" style={{ padding: '8px 16px', fontSize: '0.875rem' }}>✓ Completed for today</span>
            )}
          </div>
        </div>
      )}

      {/* Stats */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
          {[
            { label: 'Present', value: stats.present, color: '#059669' },
            { label: 'Late', value: stats.late, color: '#D97706' },
            { label: 'Half Day', value: stats.halfDay, color: '#D97706' },
            { label: 'On Leave', value: stats.onLeave, color: '#2563EB' },
            { label: 'Attendance %', value: `${stats.attendancePercentage}%`, color: '#2563EB' },
          ].map((s) => (
            <div key={s.label} className="card" style={{ padding: '16px', textAlign: 'center' }}>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, color: s.color }}>{s.value}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Month/Year Filter */}
      {!isAdminOrHR && (
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
          <select className="form-input form-select" style={{ width: '140px' }} value={month} onChange={(e) => setMonth(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{new Date(2000, i).toLocaleString('default', { month: 'long' })}</option>)}
          </select>
          <select className="form-input form-select" style={{ width: '100px' }} value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {Array.from({ length: 5 }, (_, i) => <option key={i} value={now.getFullYear() - i}>{now.getFullYear() - i}</option>)}
          </select>
        </div>
      )}

      {/* Attendance Table */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              {isAdminOrHR && <th>Employee</th>}
              <th>Date</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Work Hours</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {attendance.length === 0 ? (
              <tr><td colSpan={isAdminOrHR ? 6 : 5} style={{ textAlign: 'center', padding: '40px', color: 'var(--color-gray-400)' }}>No attendance records found</td></tr>
            ) : (
              attendance.map((a) => (
                <tr key={a._id}>
                  {isAdminOrHR && <td>{a.employee?.user?.name || a.employee?.employeeCode || 'N/A'}</td>}
                  <td>{formatDate(a.date)}</td>
                  <td>{a.checkIn ? formatTime(a.checkIn) : '—'}</td>
                  <td>{a.checkOut ? formatTime(a.checkOut) : '—'}</td>
                  <td>{a.workHours ? `${a.workHours}h` : '—'}</td>
                  <td><StatusBadge status={a.status} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <Pagination currentPage={pagination.page} totalPages={pagination.pages} onPageChange={setPage} />
    </div>
  );
};

export default AttendancePage;

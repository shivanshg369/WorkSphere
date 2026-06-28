import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/dataService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import StatusBadge from '../components/common/StatusBadge';
import Breadcrumb from '../components/common/Breadcrumb';
import Pagination from '../components/common/Pagination';
import { formatDate } from '../utils/formatDate';
import { toast } from 'react-toastify';
import { HiOutlineTrash, HiOutlineShieldCheck, HiOutlineBan } from 'react-icons/hi';

const SettingsPage = () => {
  const { isSuperAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => { fetchUsers(); }, [page]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await userService.getAll({ page, limit: 10 });
      setUsers(res.data.data);
      setPagination(res.data.pagination);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const res = await userService.toggleStatus(id);
      toast.success(res.data.message);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await userService.deleteUser(deleteId);
      toast.success('User deleted');
      setDeleteId(null);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  if (!isSuperAdmin) return <div style={{ textAlign: 'center', padding: '60px', color: 'var(--color-gray-400)' }}>Access denied. Super Admin only.</div>;

  return (
    <div>
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Settings' }]} />
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>Settings — User Management</h1>

      {loading ? <LoadingSpinner /> : (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div>
                        <p style={{ fontWeight: 500, fontSize: '0.875rem' }}>{u.name}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)' }}>{u.email}</p>
                      </div>
                    </td>
                    <td><span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>{u.role === 'superadmin' ? 'Super Admin' : u.role}</span></td>
                    <td><StatusBadge status={u.isActive ? 'active' : 'inactive'} /></td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => handleToggleStatus(u._id)}
                          className="btn btn-icon btn-secondary btn-sm"
                          title={u.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {u.isActive ? <HiOutlineBan size={16} /> : <HiOutlineShieldCheck size={16} />}
                        </button>
                        <button onClick={() => setDeleteId(u._id)} className="btn btn-icon btn-secondary btn-sm" title="Delete" style={{ color: 'var(--color-danger)' }}>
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

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete User" message="This will permanently delete the user and all associated data." loading={deleting} />
    </div>
  );
};

export default SettingsPage;

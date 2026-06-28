import { useState, useEffect } from 'react';
import { departmentService } from '../services/dataService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Breadcrumb from '../components/common/Breadcrumb';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineOfficeBuilding, HiOutlineUsers } from 'react-icons/hi';

const DepartmentsPage = () => {
  const { isSuperAdmin } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editDept, setEditDept] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });

  useEffect(() => { fetchDepartments(); }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const res = await departmentService.getAll({ limit: 100 });
      setDepartments(res.data.data);
    } catch (error) {
      toast.error('Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditDept(null);
    setFormData({ name: '', description: '' });
    setModalOpen(true);
  };

  const openEdit = (dept) => {
    setEditDept(dept);
    setFormData({ name: dept.name, description: dept.description || '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) { toast.error('Department name is required'); return; }
    try {
      setSubmitting(true);
      if (editDept) {
        await departmentService.update(editDept._id, formData);
        toast.success('Department updated');
      } else {
        await departmentService.create(formData);
        toast.success('Department created');
      }
      setModalOpen(false);
      fetchDepartments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      setSubmitting(true);
      await departmentService.delete(deleteId);
      toast.success('Department deleted');
      setDeleteId(null);
      fetchDepartments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Departments' }]} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Departments</h1>
        <button onClick={openCreate} className="btn btn-primary btn-sm">
          <HiOutlinePlus size={16} /> Add Department
        </button>
      </div>

      {loading ? <LoadingSpinner /> : departments.length === 0 ? (
        <EmptyState icon={HiOutlineOfficeBuilding} title="No departments" message="Create your first department to organize employees." action={<button onClick={openCreate} className="btn btn-primary btn-sm"><HiOutlinePlus size={16} /> Add Department</button>} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {departments.map((dept) => (
            <div key={dept._id} className="card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <HiOutlineOfficeBuilding size={20} color="var(--color-primary)" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{dept.name}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-gray-400)', fontSize: '0.8125rem' }}>
                      <HiOutlineUsers size={14} />
                      <span>{dept.employeeCount || 0} employees</span>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button onClick={() => openEdit(dept)} className="btn btn-icon btn-secondary btn-sm" title="Edit"><HiOutlinePencil size={14} /></button>
                  {isSuperAdmin && <button onClick={() => setDeleteId(dept._id)} className="btn btn-icon btn-secondary btn-sm" title="Delete" style={{ color: 'var(--color-danger)' }}><HiOutlineTrash size={14} /></button>}
                </div>
              </div>
              {dept.description && <p style={{ fontSize: '0.8125rem', color: 'var(--color-gray-500)', lineHeight: 1.5 }}>{dept.description}</p>}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editDept ? 'Edit Department' : 'Add Department'} size="sm">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Department Name *</label>
            <input className="form-input" placeholder="e.g. Engineering" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-input" rows={3} placeholder="Brief description..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} style={{ resize: 'vertical' }} />
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Saving...' : editDept ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Department" message="This will permanently delete the department. Employees must be reassigned first." loading={submitting} />
    </div>
  );
};

export default DepartmentsPage;

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { announcementService } from '../services/dataService';
import { useForm } from 'react-hook-form';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Breadcrumb from '../components/common/Breadcrumb';
import Pagination from '../components/common/Pagination';
import StatusBadge from '../components/common/StatusBadge';
import { formatRelativeTime } from '../utils/formatDate';
import { PRIORITY_OPTIONS } from '../utils/constants';
import { toast } from 'react-toastify';
import { HiOutlinePlus, HiOutlineSpeakerphone, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';

const AnnouncementsPage = () => {
  const { isAdminOrHR } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editAnn, setEditAnn] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  const fetchAnnouncements = useCallback(async () => {
    try {
      setLoading(true);
      const res = await announcementService.getAll({ page, limit: 10 });
      setAnnouncements(res.data.data);
      setPagination(res.data.pagination);
    } catch (error) {
      console.error('Fetch announcements error:', error);
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchAnnouncements(); }, [fetchAnnouncements]);

  const openCreate = () => { setEditAnn(null); reset({ title: '', content: '', priority: 'medium' }); setModalOpen(true); };
  const openEdit = (ann) => {
    setEditAnn(ann);
    reset({ title: ann.title, content: ann.content, priority: ann.priority });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      if (editAnn) {
        await announcementService.update(editAnn._id, data);
        toast.success('Announcement updated');
      } else {
        await announcementService.create(data);
        toast.success('Announcement posted');
      }
      setModalOpen(false);
      fetchAnnouncements();
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(error.response?.data?.message || 'Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      setSubmitting(true);
      await announcementService.delete(deleteId);
      toast.success('Announcement deleted');
      setDeleteId(null);
      fetchAnnouncements();
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete');
    } finally {
      setSubmitting(false);
    }
  };

  const priorityColors = { low: '#6B7280', medium: '#2563EB', high: '#D97706', urgent: '#DC2626' };

  return (
    <div>
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Announcements' }]} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Announcements</h1>
        {isAdminOrHR && (
          <button onClick={openCreate} className="btn btn-primary btn-sm">
            <HiOutlinePlus size={16} /> Post Announcement
          </button>
        )}
      </div>

      {loading ? <LoadingSpinner /> : announcements.length === 0 ? (
        <EmptyState icon={HiOutlineSpeakerphone} title="No announcements" message="No announcements to display at this time." />
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {announcements.map((ann) => (
              <div key={ann._id} className="card" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '4px', height: '40px', borderRadius: '2px', backgroundColor: priorityColors[ann.priority] || '#6B7280' }} />
                    <div>
                      <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '2px' }}>{ann.title}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: 'var(--color-gray-400)' }}>
                        <span>by {ann.createdBy?.name || 'Admin'}</span>
                        <span>•</span>
                        <span>{formatRelativeTime(ann.createdAt)}</span>
                        <StatusBadge status={ann.priority} />
                      </div>
                    </div>
                  </div>
                  {isAdminOrHR && (
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button onClick={() => openEdit(ann)} className="btn btn-icon btn-secondary btn-sm"><HiOutlinePencil size={14} /></button>
                      <button onClick={() => setDeleteId(ann._id)} className="btn btn-icon btn-secondary btn-sm" style={{ color: 'var(--color-danger)' }}><HiOutlineTrash size={14} /></button>
                    </div>
                  )}
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-gray-600)', lineHeight: 1.6, marginLeft: '14px' }}>{ann.content}</p>
              </div>
            ))}
          </div>
          <Pagination currentPage={pagination.page} totalPages={pagination.pages} onPageChange={setPage} />
        </>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editAnn ? 'Edit Announcement' : 'Post Announcement'}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className={`form-input ${errors.title ? 'form-input-error' : ''}`} placeholder="Announcement title" {...register('title', { required: 'Required' })} />
            {errors.title && <p className="form-error">{errors.title.message}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Content *</label>
            <textarea className={`form-input ${errors.content ? 'form-input-error' : ''}`} rows={4} placeholder="Announcement content..." {...register('content', { required: 'Required' })} style={{ resize: 'vertical' }} />
            {errors.content && <p className="form-error">{errors.content.message}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select className="form-input form-select" {...register('priority')}>
              {PRIORITY_OPTIONS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Saving...' : editAnn ? 'Update' : 'Post'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Announcement" message="This will permanently delete this announcement." loading={submitting} />
    </div>
  );
};

export default AnnouncementsPage;

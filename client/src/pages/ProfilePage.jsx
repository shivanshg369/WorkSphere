import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService, employeeService, authService } from '../services/dataService';
import { useForm } from 'react-hook-form';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Breadcrumb from '../components/common/Breadcrumb';
import StatusBadge from '../components/common/StatusBadge';
import { formatDate } from '../utils/formatDate';
import { formatCurrency } from '../utils/formatCurrency';
import { toast } from 'react-toastify';
import { HiOutlineCamera, HiOutlineLockClosed } from 'react-icons/hi';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: profileErrors }, reset: resetProfile } = useForm();
  const { register: regPassword, handleSubmit: handlePassword, formState: { errors: passErrors }, reset: resetPassword, watch } = useForm();
  const newPassword = watch('newPassword');

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const empRes = await employeeService.getMyProfile();
      setEmployee(empRes.data.data);
      setProfile(empRes.data.data?.user);
      resetProfile({ name: empRes.data.data?.user?.name || '', email: empRes.data.data?.user?.email || '' });
    } catch (error) {
      // User might not have an employee profile (super admin)
      setProfile(user);
      resetProfile({ name: user?.name || '', email: user?.email || '' });
    } finally {
      setLoading(false);
    }
  };

  const onUpdateProfile = async (data) => {
    try {
      setSubmitting(true);
      const res = await userService.updateProfile(data);
      updateUser(res.data.data);
      toast.success('Profile updated');
      setEditing(false);
      fetchProfile();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setSubmitting(false);
    }
  };

  const onChangePassword = async (data) => {
    try {
      setSubmitting(true);
      await authService.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Password changed successfully');
      setChangingPassword(false);
      resetPassword();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Password change failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await userService.uploadAvatar(formData);
      updateUser({ avatar: res.data.data.avatar });
      toast.success('Avatar updated');
      fetchProfile();
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <Breadcrumb items={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Profile' }]} />
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>My Profile</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        {/* Profile Card */}
        <div className="card" style={{ textAlign: 'center', padding: '32px' }}>
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: '16px' }}>
            <div style={{
              width: '96px', height: '96px', borderRadius: '50%',
              backgroundColor: 'var(--color-primary-100)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--color-primary)', fontWeight: 700, fontSize: '2rem',
              overflow: 'hidden', margin: '0 auto',
            }}>
              {(profile?.avatar?.url || user?.avatar?.url) ? (
                <img src={profile?.avatar?.url || user?.avatar?.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                profile?.name?.charAt(0)?.toUpperCase() || 'U'
              )}
            </div>
            <label style={{
              position: 'absolute', bottom: 0, right: 0,
              width: '32px', height: '32px', borderRadius: '50%',
              backgroundColor: 'var(--color-primary)', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', border: '2px solid var(--color-white)',
            }}>
              <HiOutlineCamera size={14} />
              <input type="file" accept="image/*" onChange={handleAvatarUpload} style={{ display: 'none' }} />
            </label>
          </div>
          {uploading && <p style={{ fontSize: '0.75rem', color: 'var(--color-primary)' }}>Uploading...</p>}
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{profile?.name || user?.name}</h2>
          <p style={{ color: 'var(--color-gray-500)', fontSize: '0.875rem', marginBottom: '8px' }}>{profile?.email || user?.email}</p>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
            <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>{user?.role === 'superadmin' ? 'Super Admin' : user?.role}</span>
            {employee && <StatusBadge status={employee.status} />}
          </div>
          {employee && (
            <div style={{ marginTop: '20px', textAlign: 'left', borderTop: '1px solid var(--color-gray-200)', paddingTop: '16px' }}>
              {[
                ['Employee Code', employee.employeeCode],
                ['Department', employee.department?.name],
                ['Designation', employee.designation],
                ['Joining Date', formatDate(employee.joiningDate)],
                ['Salary', formatCurrency(employee.salary)],
              ].map(([label, value]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--color-gray-100)' }}>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--color-gray-500)' }}>{label}</span>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--color-gray-900)' }}>{value || 'N/A'}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Edit Profile / Change Password */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Edit Profile */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Personal Information</h3>
              {!editing && <button onClick={() => setEditing(true)} className="btn btn-secondary btn-sm">Edit</button>}
            </div>
            {editing ? (
              <form onSubmit={handleProfile(onUpdateProfile)}>
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input className={`form-input ${profileErrors.name ? 'form-input-error' : ''}`} {...regProfile('name', { required: 'Name is required' })} />
                  {profileErrors.name && <p className="form-error">{profileErrors.name.message}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className={`form-input ${profileErrors.email ? 'form-input-error' : ''}`} {...regProfile('email', { required: 'Email is required' })} />
                  {profileErrors.email && <p className="form-error">{profileErrors.email.message}</p>}
                </div>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => { setEditing(false); resetProfile(); }} className="btn btn-secondary btn-sm">Cancel</button>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>{submitting ? 'Saving...' : 'Save Changes'}</button>
                </div>
              </form>
            ) : (
              <div>
                <div style={{ padding: '8px 0', borderBottom: '1px solid var(--color-gray-100)' }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)' }}>Name</p>
                  <p style={{ fontSize: '0.875rem', fontWeight: 500 }}>{profile?.name || user?.name}</p>
                </div>
                <div style={{ padding: '8px 0' }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)' }}>Email</p>
                  <p style={{ fontSize: '0.875rem', fontWeight: 500 }}>{profile?.email || user?.email}</p>
                </div>
              </div>
            )}
          </div>

          {/* Change Password */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Change Password</h3>
              {!changingPassword && <button onClick={() => setChangingPassword(true)} className="btn btn-secondary btn-sm"><HiOutlineLockClosed size={14} /> Change</button>}
            </div>
            {changingPassword ? (
              <form onSubmit={handlePassword(onChangePassword)}>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input type="password" className={`form-input ${passErrors.currentPassword ? 'form-input-error' : ''}`} {...regPassword('currentPassword', { required: 'Required' })} />
                </div>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input type="password" className={`form-input ${passErrors.newPassword ? 'form-input-error' : ''}`} {...regPassword('newPassword', { required: 'Required', minLength: { value: 6, message: 'Min 6 characters' } })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input type="password" className={`form-input ${passErrors.confirmPassword ? 'form-input-error' : ''}`} {...regPassword('confirmPassword', { required: 'Required', validate: v => v === newPassword || 'Passwords do not match' })} />
                  {passErrors.confirmPassword && <p className="form-error">{passErrors.confirmPassword.message}</p>}
                </div>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => { setChangingPassword(false); resetPassword(); }} className="btn btn-secondary btn-sm">Cancel</button>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>{submitting ? 'Changing...' : 'Update Password'}</button>
                </div>
              </form>
            ) : (
              <p style={{ fontSize: '0.8125rem', color: 'var(--color-gray-500)' }}>
                Keep your account secure by using a strong password.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

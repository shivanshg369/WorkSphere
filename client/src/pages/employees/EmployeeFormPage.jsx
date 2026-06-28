import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { employeeService, departmentService } from '../../services/dataService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Breadcrumb from '../../components/common/Breadcrumb';
import { GENDER_OPTIONS } from '../../utils/constants';
import { toast } from 'react-toastify';

const EmployeeFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [departments, setDepartments] = useState([]);

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  const fetchDepartments = useCallback(async () => {
    try {
      const res = await departmentService.getAll({ limit: 100 });
      setDepartments(res.data.data);
    } catch (error) {
      console.error('Failed to load departments:', error);
    }
  }, []);

  const fetchEmployee = useCallback(async () => {
    try {
      const res = await employeeService.getById(id);
      const emp = res.data.data;
      reset({
        name: emp.user?.name || '',
        email: emp.user?.email || '',
        department: emp.department?._id || '',
        designation: emp.designation || '',
        phone: emp.phone || '',
        gender: emp.gender || '',
        dateOfBirth: emp.dateOfBirth ? new Date(emp.dateOfBirth).toISOString().split('T')[0] : '',
        joiningDate: emp.joiningDate ? new Date(emp.joiningDate).toISOString().split('T')[0] : '',
        salary: emp.salary || '',
        status: emp.status || 'active',
        'address.street': emp.address?.street || '',
        'address.city': emp.address?.city || '',
        'address.state': emp.address?.state || '',
        'address.zipCode': emp.address?.zipCode || '',
        'address.country': emp.address?.country || 'India',
        'emergencyContact.name': emp.emergencyContact?.name || '',
        'emergencyContact.relationship': emp.emergencyContact?.relationship || '',
        'emergencyContact.phone': emp.emergencyContact?.phone || '',
      });
    } catch (error) {
      console.error('Fetch employee error:', error);
      toast.error('Employee not found');
      navigate('/employees');
    } finally {
      setLoading(false);
    }
  }, [id, reset, navigate]);

  useEffect(() => {
    fetchDepartments();
    if (isEdit) fetchEmployee();
  }, [fetchDepartments, isEdit, fetchEmployee]);

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      const payload = {
        name: data.name,
        email: data.email,
        department: data.department,
        designation: data.designation,
        phone: data.phone,
        gender: data.gender,
        dateOfBirth: data.dateOfBirth || undefined,
        joiningDate: data.joiningDate,
        salary: Number(data.salary),
        status: data.status,
        address: {
          street: data['address.street'],
          city: data['address.city'],
          state: data['address.state'],
          zipCode: data['address.zipCode'],
          country: data['address.country'],
        },
        emergencyContact: {
          name: data['emergencyContact.name'],
          relationship: data['emergencyContact.relationship'],
          phone: data['emergencyContact.phone'],
        },
      };

      if (!isEdit) {
        payload.password = data.password || 'Employee@123';
      }

      if (isEdit) {
        await employeeService.update(id, payload);
        toast.success('Employee updated successfully');
      } else {
        await employeeService.create(payload);
        toast.success('Employee created successfully');
      }
      navigate('/employees');
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(error.response?.data?.message || `Failed to ${isEdit ? 'update' : 'create'} employee`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const InputField = ({ label, name, type = 'text', required = false, placeholder, options }) => (
    <div className="form-group">
      <label className="form-label" htmlFor={name}>{label} {required && <span style={{ color: 'var(--color-danger)' }}>*</span>}</label>
      {options ? (
        <select id={name} className={`form-input form-select ${errors[name] ? 'form-input-error' : ''}`} {...register(name, required ? { required: `${label} is required` } : {})}>
          <option value="">Select {label}</option>
          {options.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
      ) : (
        <input id={name} type={type} className={`form-input ${errors[name] ? 'form-input-error' : ''}`} placeholder={placeholder} {...register(name, required ? { required: `${label} is required` } : {})} />
      )}
      {errors[name] && <p className="form-error">{errors[name].message}</p>}
    </div>
  );

  return (
    <div>
      <Breadcrumb items={[
        { label: 'Dashboard', path: '/dashboard' },
        { label: 'Employees', path: '/employees' },
        { label: isEdit ? 'Edit Employee' : 'Add Employee' },
      ]} />

      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>
        {isEdit ? 'Edit Employee' : 'Add New Employee'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Basic Info */}
        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '20px', color: 'var(--color-primary)' }}>Basic Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0 20px' }}>
            <InputField label="Full Name" name="name" required placeholder="John Doe" />
            <InputField label="Email" name="email" type="email" required placeholder="john@company.com" />
            {!isEdit && <InputField label="Password" name="password" type="password" placeholder="Default: Employee@123" />}
            <InputField label="Phone" name="phone" placeholder="+91 9876543210" />
            <InputField label="Gender" name="gender" options={GENDER_OPTIONS} />
            <InputField label="Date of Birth" name="dateOfBirth" type="date" />
          </div>
        </div>

        {/* Employment Details */}
        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '20px', color: 'var(--color-primary)' }}>Employment Details</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0 20px' }}>
            <InputField label="Department" name="department" required options={departments.map((d) => ({ value: d._id, label: d.name }))} />
            <InputField label="Designation" name="designation" required placeholder="Software Engineer" />
            <InputField label="Joining Date" name="joiningDate" type="date" required />
            <InputField label="Salary (₹)" name="salary" type="number" required placeholder="50000" />
            {isEdit && (
              <InputField label="Status" name="status" options={[
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
                { value: 'terminated', label: 'Terminated' },
                { value: 'on-leave', label: 'On Leave' },
              ]} />
            )}
          </div>
        </div>

        {/* Address */}
        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '20px', color: 'var(--color-primary)' }}>Address</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0 20px' }}>
            <InputField label="Street" name="address.street" placeholder="123 Main St" />
            <InputField label="City" name="address.city" placeholder="Mumbai" />
            <InputField label="State" name="address.state" placeholder="Maharashtra" />
            <InputField label="Zip Code" name="address.zipCode" placeholder="400001" />
            <InputField label="Country" name="address.country" placeholder="India" />
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '20px', color: 'var(--color-primary)' }}>Emergency Contact</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0 20px' }}>
            <InputField label="Contact Name" name="emergencyContact.name" placeholder="Jane Doe" />
            <InputField label="Relationship" name="emergencyContact.relationship" placeholder="Spouse" />
            <InputField label="Contact Phone" name="emergencyContact.phone" placeholder="+91 9876543210" />
          </div>
        </div>

        {/* Submit */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => navigate('/employees')} className="btn btn-secondary">Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : isEdit ? 'Update Employee' : 'Create Employee'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmployeeFormPage;

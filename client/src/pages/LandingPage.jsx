import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiOutlineShieldCheck, HiOutlineUsers, HiOutlineChartBar, HiOutlineClipboardCheck, HiOutlineCash, HiOutlineArrowRight } from 'react-icons/hi';

const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  const features = [
    { icon: HiOutlineUsers, title: 'Employee Management', desc: 'Complete CRUD operations with search, filter, and pagination.' },
    { icon: HiOutlineClipboardCheck, title: 'Attendance Tracking', desc: 'Track check-in/out, monitor attendance, and view statistics.' },
    { icon: HiOutlineCash, title: 'Payroll System', desc: 'Generate salaries, manage allowances and deductions, download payslips.' },
    { icon: HiOutlineChartBar, title: 'Analytics Dashboard', desc: 'Visual charts and metrics for informed decision making.' },
    { icon: HiOutlineShieldCheck, title: 'Role-Based Access', desc: 'Super Admin, HR, and Employee roles with granular permissions.' },
    { icon: HiOutlineClipboardCheck, title: 'Leave Management', desc: 'Apply, approve, and track leave requests seamlessly.' },
  ];

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <header style={{
        padding: '16px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--color-gray-200)',
        backgroundColor: 'var(--color-white)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '8px',
            backgroundColor: '#2563EB', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, fontSize: '1rem',
          }}>W</div>
          <span style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-gray-900)' }}>WorkSphere</span>
        </div>
        <Link
          to={isAuthenticated ? '/dashboard' : '/login'}
          className="btn btn-primary"
        >
          {isAuthenticated ? 'Dashboard' : 'Sign In'}
          <HiOutlineArrowRight size={16} />
        </Link>
      </header>

      {/* Hero */}
      <section style={{
        padding: '80px 32px',
        textAlign: 'center',
        maxWidth: '800px',
        margin: '0 auto',
      }}>
        <span style={{
          display: 'inline-block',
          padding: '4px 14px',
          borderRadius: '9999px',
          backgroundColor: 'var(--color-primary-50)',
          color: 'var(--color-primary)',
          fontSize: '0.8125rem',
          fontWeight: 500,
          marginBottom: '24px',
          border: '1px solid var(--color-primary-200)',
        }}>
          Enterprise Employee Management
        </span>
        <h1 style={{
          fontSize: '3rem',
          fontWeight: 800,
          lineHeight: 1.15,
          marginBottom: '20px',
          color: 'var(--color-gray-900)',
        }}>
          Manage Your Workforce with
          <span style={{ color: '#2563EB' }}> WorkSphere</span>
        </h1>
        <p style={{
          fontSize: '1.125rem',
          color: 'var(--color-gray-500)',
          maxWidth: '600px',
          margin: '0 auto 32px',
          lineHeight: 1.6,
        }}>
          A comprehensive platform for employee management, attendance tracking,
          payroll processing, and HR operations — all in one place.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <Link to={isAuthenticated ? '/dashboard' : '/login'} className="btn btn-primary btn-lg">
            Get Started <HiOutlineArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Features */}
      <section style={{
        padding: '60px 32px 80px',
        backgroundColor: 'var(--color-white)',
        borderTop: '1px solid var(--color-gray-200)',
      }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, textAlign: 'center', marginBottom: '48px' }}>
            Everything You Need
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '24px',
          }}>
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} style={{
                  padding: '24px',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--color-gray-200)',
                  transition: 'box-shadow 0.2s ease, transform 0.2s ease',
                  cursor: 'default',
                }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <div style={{
                    width: '44px', height: '44px', borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--color-primary-50)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: '16px',
                  }}>
                    <Icon size={22} color="#2563EB" />
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '6px' }}>{f.title}</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-gray-500)', lineHeight: 1.5 }}>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '24px 32px',
        textAlign: 'center',
        borderTop: '1px solid var(--color-gray-200)',
        backgroundColor: 'var(--color-white)',
      }}>
        <p style={{ fontSize: '0.8125rem', color: 'var(--color-gray-400)' }}>
          © {new Date().getFullYear()} WorkSphere. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default LandingPage;

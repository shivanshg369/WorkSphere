import { Link } from 'react-router-dom';
import { HiOutlineHome } from 'react-icons/hi';

const NotFoundPage = () => {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: '32px',
      backgroundColor: 'var(--color-gray-50)',
    }}>
      <div>
        <p style={{
          fontSize: '8rem',
          fontWeight: 800,
          color: 'var(--color-primary)',
          lineHeight: 1,
          marginBottom: '8px',
        }}>
          404
        </p>
        <h1 style={{
          fontSize: '1.5rem',
          fontWeight: 700,
          marginBottom: '8px',
          color: 'var(--color-gray-900)',
        }}>
          Page Not Found
        </h1>
        <p style={{
          color: 'var(--color-gray-500)',
          fontSize: '0.875rem',
          marginBottom: '24px',
          maxWidth: '400px',
        }}>
          The page you're looking for doesn't exist or has been moved. Head back to the dashboard.
        </p>
        <Link to="/dashboard" className="btn btn-primary">
          <HiOutlineHome size={18} /> Go to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;

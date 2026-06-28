import { HiOutlineInbox } from 'react-icons/hi';

const EmptyState = ({ icon: Icon = HiOutlineInbox, title = 'No data found', message, action }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '60px 24px',
      textAlign: 'center',
    }}>
      <div style={{
        width: '64px',
        height: '64px',
        borderRadius: '50%',
        backgroundColor: 'var(--color-gray-100)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '16px',
      }}>
        <Icon size={28} color="var(--color-gray-400)" />
      </div>
      <h3 style={{
        fontSize: '1rem',
        fontWeight: 600,
        color: 'var(--color-gray-900)',
        marginBottom: '4px',
      }}>
        {title}
      </h3>
      {message && (
        <p style={{
          fontSize: '0.875rem',
          color: 'var(--color-gray-500)',
          maxWidth: '360px',
          marginBottom: action ? '20px' : '0',
        }}>
          {message}
        </p>
      )}
      {action && action}
    </div>
  );
};

export default EmptyState;

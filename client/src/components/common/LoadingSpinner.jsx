const LoadingSpinner = ({ size = 40, message = 'Loading...' }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '60px 20px',
      gap: '16px',
    }}>
      <div
        className="spinner"
        style={{ width: `${size}px`, height: `${size}px` }}
      />
      {message && (
        <p style={{
          fontSize: '0.875rem',
          color: 'var(--color-gray-500)',
        }}>
          {message}
        </p>
      )}
    </div>
  );
};

export default LoadingSpinner;

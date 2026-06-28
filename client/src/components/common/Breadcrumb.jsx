import { Link } from 'react-router-dom';
import { HiChevronRight } from 'react-icons/hi';

const Breadcrumb = ({ items }) => {
  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      marginBottom: '20px',
      fontSize: '0.8125rem',
    }}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <div
            key={index}
            style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            {index > 0 && (
              <HiChevronRight
                size={14}
                color="var(--color-gray-400)"
              />
            )}
            {isLast ? (
              <span style={{
                color: 'var(--color-gray-900)',
                fontWeight: 500,
              }}>
                {item.label}
              </span>
            ) : (
              <Link
                to={item.path}
                style={{
                  color: 'var(--color-gray-500)',
                  textDecoration: 'none',
                  transition: 'color 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--color-gray-500)';
                }}
              >
                {item.label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;

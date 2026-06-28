import { STATUS_COLORS } from '../../utils/constants';

const StatusBadge = ({ status }) => {
  if (!status) return null;

  const className = STATUS_COLORS[status] || 'badge-gray';
  const label = status.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

  return (
    <span className={`badge ${className}`}>
      {label}
    </span>
  );
};

export default StatusBadge;

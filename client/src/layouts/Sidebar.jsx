import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineHome,
  HiOutlineUsers,
  HiOutlineOfficeBuilding,
  HiOutlineClipboardCheck,
  HiOutlineCalendar,
  HiOutlineCash,
  HiOutlineSpeakerphone,
  HiOutlineUser,
  HiOutlineCog,
  HiOutlineX,
} from 'react-icons/hi';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, isSuperAdmin, isAdminOrHR } = useAuth();
  const location = useLocation();

  const navItems = [
    {
      label: 'Dashboard',
      path: '/dashboard',
      icon: HiOutlineHome,
      show: true,
    },
    {
      label: 'Employees',
      path: '/employees',
      icon: HiOutlineUsers,
      show: isAdminOrHR,
    },
    {
      label: 'Departments',
      path: '/departments',
      icon: HiOutlineOfficeBuilding,
      show: isAdminOrHR,
    },
    {
      label: 'Attendance',
      path: '/attendance',
      icon: HiOutlineClipboardCheck,
      show: true,
    },
    {
      label: 'Leaves',
      path: '/leaves',
      icon: HiOutlineCalendar,
      show: true,
    },
    {
      label: 'Payroll',
      path: '/payroll',
      icon: HiOutlineCash,
      show: isAdminOrHR,
    },
    {
      label: 'My Payroll',
      path: '/my-payroll',
      icon: HiOutlineCash,
      show: !isAdminOrHR,
    },
    {
      label: 'Announcements',
      path: '/announcements',
      icon: HiOutlineSpeakerphone,
      show: true,
    },
    {
      label: 'Profile',
      path: '/profile',
      icon: HiOutlineUser,
      show: true,
    },
    {
      label: 'Settings',
      path: '/settings',
      icon: HiOutlineCog,
      show: isSuperAdmin,
    },
  ];

  const filteredItems = navItems.filter((item) => item.show);

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 40,
            display: window.innerWidth >= 1024 ? 'none' : 'block',
          }}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: '260px',
          backgroundColor: 'var(--color-white)',
          borderRight: '1px solid var(--color-gray-200)',
          zIndex: 50,
          display: 'flex',
          flexDirection: 'column',
          transform: window.innerWidth >= 1024
            ? 'translateX(0)'
            : isOpen
              ? 'translateX(0)'
              : 'translateX(-100%)',
          transition: 'transform 0.3s ease',
        }}
      >
        {/* Logo */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--color-gray-200)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 700,
              fontSize: '1rem',
            }}>
              W
            </div>
            <div>
              <h1 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-gray-900)', lineHeight: 1.2 }}>
                WorkSphere
              </h1>
              <p style={{ fontSize: '0.6875rem', color: 'var(--color-gray-400)', lineHeight: 1 }}>
                Enterprise Platform
              </p>
            </div>
          </div>
          {window.innerWidth < 1024 && (
            <button
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--color-gray-400)',
                padding: '4px',
              }}
            >
              <HiOutlineX size={20} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav style={{
          flex: 1,
          padding: '12px',
          overflowY: 'auto',
        }}>
          <ul style={{ listStyle: 'none' }}>
            {filteredItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path ||
                location.pathname.startsWith(item.path + '/');

              return (
                <li key={item.path} style={{ marginBottom: '2px' }}>
                  <NavLink
                    to={item.path}
                    onClick={() => window.innerWidth < 1024 && onClose()}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.875rem',
                      fontWeight: isActive ? 600 : 400,
                      color: isActive ? 'var(--color-primary)' : 'var(--color-gray-600)',
                      backgroundColor: isActive ? 'var(--color-primary-50)' : 'transparent',
                      textDecoration: 'none',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = 'var(--color-gray-100)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }
                    }}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User info at bottom */}
        <div style={{
          padding: '16px 20px',
          borderTop: '1px solid var(--color-gray-200)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-primary-100)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-primary)',
            fontWeight: 600,
            fontSize: '0.875rem',
            overflow: 'hidden',
          }}>
            {user?.avatar?.url ? (
              <img
                src={user.avatar.url}
                alt={user.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              user?.name?.charAt(0)?.toUpperCase() || 'U'
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--color-gray-900)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {user?.name}
            </p>
            <p style={{
              fontSize: '0.6875rem',
              color: 'var(--color-gray-400)',
              textTransform: 'capitalize',
            }}>
              {user?.role === 'superadmin' ? 'Super Admin' : user?.role}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

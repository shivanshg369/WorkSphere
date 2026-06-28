import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardService, attendanceService } from '../services/dataService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatusBadge from '../components/common/StatusBadge';
import { formatCurrency } from '../utils/formatCurrency';
import { formatRelativeTime } from '../utils/formatDate';
import { toast } from 'react-toastify';
import {
  HiOutlineUsers,
  HiOutlineOfficeBuilding,
  HiOutlineClipboardCheck,
  HiOutlineClock,
  HiOutlineCalendar,
  HiOutlineCash,
  HiOutlineSpeakerphone,
} from 'react-icons/hi';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const DashboardPage = () => {
  const { user, isAdminOrHR } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [departmentData, setDepartmentData] = useState([]);
  const [monthlyJoinings, setMonthlyJoinings] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        if (isAdminOrHR) {
          const [statsRes, deptRes, joiningsRes, activitiesRes] = await Promise.all([
            dashboardService.getStats(),
            dashboardService.getDepartmentDistribution(),
            dashboardService.getMonthlyJoinings(),
            dashboardService.getRecentActivities(),
          ]);
          setStats(statsRes.data.data);
          setDepartmentData(deptRes.data.data);
          setMonthlyJoinings(joiningsRes.data.data);
          setRecentActivities(activitiesRes.data.data);
        } else {
          const [empStatsRes, todayRes] = await Promise.all([
            dashboardService.getEmployeeStats(),
            attendanceService.getToday(),
          ]);
          setStats(empStatsRes.data.data);
          setTodayAttendance(todayRes.data.data);
        }
      } catch (error) {
        console.error('Dashboard data error:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [isAdminOrHR]);

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;

  // Admin/HR dashboard
  if (isAdminOrHR) {
    const statCards = [
      { label: 'Total Employees', value: stats?.totalEmployees || 0, icon: HiOutlineUsers, color: '#2563EB' },
      { label: 'Departments', value: stats?.totalDepartments || 0, icon: HiOutlineOfficeBuilding, color: '#059669' },
      { label: "Today's Attendance", value: `${stats?.attendancePercentage || 0}%`, icon: HiOutlineClipboardCheck, color: '#D97706' },
      { label: 'Pending Leaves', value: stats?.pendingLeaves || 0, icon: HiOutlineClock, color: '#DC2626' },
    ];

    const deptChartData = {
      labels: departmentData.map((d) => d.name),
      datasets: [{
        data: departmentData.map((d) => d.count),
        backgroundColor: ['#2563EB', '#059669', '#D97706', '#DC2626', '#7C3AED', '#0891B2', '#DB2777'],
        borderWidth: 0,
      }],
    };

    const joiningsChartData = {
      labels: monthlyJoinings.map((m) => `${m.month} ${m.year}`),
      datasets: [{
        label: 'New Joinings',
        data: monthlyJoinings.map((m) => m.count),
        backgroundColor: 'rgba(37, 99, 235, 0.8)',
        borderRadius: 6,
        borderSkipped: false,
      }],
    };

    return (
      <div>
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Dashboard</h1>
          <p style={{ color: 'var(--color-gray-500)', fontSize: '0.875rem' }}>
            Welcome back, {user?.name}. Here's what's happening.
          </p>
        </div>

        {/* Stat Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '20px',
          marginBottom: '28px',
        }}>
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: `${card.color}12`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <Icon size={24} color={card.color} />
                </div>
                <div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--color-gray-500)', marginBottom: '2px' }}>
                    {card.label}
                  </p>
                  <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-gray-900)' }}>
                    {card.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Charts */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
          gap: '20px',
          marginBottom: '28px',
        }}>
          {/* Monthly Joinings Chart */}
          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '20px' }}>
              Monthly Joinings
            </h3>
            <div style={{ height: '280px' }}>
              <Bar
                data={joiningsChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1 } },
                    x: { grid: { display: false } },
                  },
                }}
              />
            </div>
          </div>

          {/* Department Distribution Chart */}
          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '20px' }}>
              Department Distribution
            </h3>
            <div style={{ height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {departmentData.length > 0 ? (
                <Doughnut
                  data={deptChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: 'right', labels: { boxWidth: 12, padding: 16, font: { size: 12 } } },
                    },
                    cutout: '65%',
                  }}
                />
              ) : (
                <p style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem' }}>No data available</p>
              )}
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '20px' }}>
            Recent Activities
          </h3>
          {recentActivities.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {recentActivities.slice(0, 8).map((activity, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 0',
                    borderBottom: index < recentActivities.length - 1 ? '1px solid var(--color-gray-100)' : 'none',
                  }}
                >
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: activity.type === 'leave' ? '#D97706' : activity.type === 'employee' ? '#059669' : '#2563EB',
                    flexShrink: 0,
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '0.875rem', color: 'var(--color-gray-700)' }}>
                      {activity.message}
                    </p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)' }}>
                      {formatRelativeTime(activity.date)}
                    </p>
                  </div>
                  {activity.status && <StatusBadge status={activity.status} />}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--color-gray-400)', fontSize: '0.875rem', textAlign: 'center', padding: '20px' }}>
              No recent activities
            </p>
          )}
        </div>
      </div>
    );
  }

  // Employee dashboard
  const empStatCards = [
    { label: 'Attendance This Month', value: `${stats?.attendancePercentage || 0}%`, icon: HiOutlineClipboardCheck, color: '#059669' },
    { label: 'Pending Leaves', value: stats?.pendingLeaves || 0, icon: HiOutlineCalendar, color: '#D97706' },
    { label: 'Announcements', value: stats?.announcementCount || 0, icon: HiOutlineSpeakerphone, color: '#2563EB' },
    { label: 'Latest Salary', value: stats?.latestPayroll ? formatCurrency(stats.latestPayroll.netSalary) : 'N/A', icon: HiOutlineCash, color: '#7C3AED' },
  ];

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Dashboard</h1>
        <p style={{ color: 'var(--color-gray-500)', fontSize: '0.875rem' }}>
          Welcome back, {user?.name}. Here's your overview.
        </p>
      </div>

      {/* Today's attendance card */}
      <div className="card" style={{
        padding: '20px',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        <div>
          <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-gray-900)' }}>
            Today's Attendance
          </p>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-gray-500)' }}>
            {todayAttendance
              ? `Checked in at ${new Date(todayAttendance.checkIn).toLocaleTimeString()}`
              : 'You have not checked in today'}
          </p>
        </div>
        {todayAttendance && <StatusBadge status={todayAttendance.status} />}
      </div>

      {/* Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '20px',
      }}>
        {empStatCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: `${card.color}12`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Icon size={24} color={card.color} />
              </div>
              <div>
                <p style={{ fontSize: '0.8125rem', color: 'var(--color-gray-500)', marginBottom: '2px' }}>{card.label}</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-gray-900)' }}>{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DashboardPage;

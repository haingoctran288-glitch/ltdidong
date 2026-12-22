export function getInitials(fullName) {
  if (!fullName) return 'SV';
  const parts = String(fullName).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getStatusLabel(status) {
  switch (status) {
    case 'active':
      return 'Đang hoạt động';
    case 'pending':
      return 'Chờ duyệt';
    case 'locked':
      return 'Đã tạm khóa';
    default:
      return status || 'Không xác định';
  }
}

export function getRoleLabel(role) {
  switch (role) {
    case 'STUDENT':
      return 'Sinh viên';
    case 'LECTURER':
      return 'Giảng viên';
    case 'ADMIN':
      return 'Quản trị viên';
    default:
      return role || 'Sinh viên';
  }
}

export function getScheduleTimeLabel(timeStatus) {
  switch (timeStatus) {
    case 'ongoing':
      return { text: 'Đang diễn ra', color: '#16A34A', bg: '#DCFCE7' };
    case 'today_upcoming':
      return { text: 'Sắp diễn ra hôm nay', color: '#2563EB', bg: '#DBEAFE' };
    case 'today_ended':
      return { text: 'Đã kết thúc hôm nay', color: '#64748B', bg: '#F1F5F9' };
    case 'past':
      return { text: 'Đã qua', color: '#64748B', bg: '#F1F5F9' };
    default:
      return { text: 'Sắp tới', color: '#D97706', bg: '#FEF3C7' };
  }
}

export function normalizeBuildingName(building) {
  if (!building) return '';
  const raw = String(building).trim();
  if (/^Khu\s+[A-D]$/i.test(raw)) {
    return 'Khu ' + raw.slice(-1).toUpperCase();
  }
  const map = {
    'nhà a': 'Khu A',
    'nhà b': 'Khu B',
    'nhà c': 'Khu C',
    'giảng đường d': 'Khu D',
    'nhà d': 'Khu D',
  };
  return map[raw.toLowerCase()] || raw;
}


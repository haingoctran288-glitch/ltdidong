// UniStudent Admin - Shared Data Store (localStorage-backed) & Common Helpers
(function (window) {
  'use strict';

  const STORAGE_KEY = 'unistudent_admin_store_v2';

  const DEFAULT_USERS = [
    {
      id: 'USR_000',
      code: 'AD00001',
      name: 'Ban Quản Trị Hệ Thống',
      phone: '0901 000 111',
      email: 'admin@school.edu.vn',
      role: 'ADMIN',
      studentClass: '',
      dept: 'Toàn hệ thống',
      status: 'active',
      avatarBg: 'bg-danger text-white'
    },
    {
      id: 'USR_001',
      code: '21050189',
      name: 'Nguyễn Văn An',
      phone: '0912 345 678',
      email: 'an.nv2105@student.edu.vn',
      role: 'STUDENT',
      studentClass: 'D19-CNTT01',
      dept: 'Khoa Công Nghệ Thông Tin',
      status: 'active',
      avatarBg: 'bg-primary text-white'
    },
    {
      id: 'USR_002',
      code: '21050234',
      name: 'Trần Thị Mai',
      phone: '0988 765 432',
      email: 'mai.tt2105@student.edu.vn',
      role: 'STUDENT',
      studentClass: 'CCQ2311E',
      dept: 'Khoa Công Nghệ Thông Tin',
      status: 'active',
      avatarBg: 'bg-success text-white'
    },
    {
      id: 'USR_005',
      code: 'GV00188',
      name: 'Nguyễn Văn A',
      phone: '0903 112 233',
      email: 'nguyenvana@school.edu.vn',
      role: 'TEACHER',
      studentClass: '',
      dept: 'Khoa Công Nghệ Thông Tin',
      status: 'active',
      avatarBg: 'bg-warning text-dark'
    },
    {
      id: 'USR_006',
      code: 'GV00012',
      name: 'Nguyễn Văn B',
      phone: '0908 666 999',
      email: 'truongkhoa.cntt@school.edu.vn',
      role: 'DEAN',
      studentClass: '',
      dept: 'Khoa Công Nghệ Thông Tin',
      status: 'active',
      avatarBg: 'bg-dark text-white'
    },
    {
      id: 'USR_017',
      code: 'GV00210',
      name: 'Nguyễn Văn C',
      phone: '0905 210 310',
      email: 'nguyenvanc@school.edu.vn',
      role: 'TEACHER',
      studentClass: '',
      dept: 'Khoa Công Nghệ Thông Tin',
      status: 'active',
      avatarBg: 'bg-warning text-dark'
    },
    {
      id: 'USR_018',
      code: 'GV00215',
      name: 'Nguyễn Văn D',
      phone: '0905 215 315',
      email: 'nguyenvand@school.edu.vn',
      role: 'TEACHER',
      studentClass: '',
      dept: 'Khoa Công Nghệ Thông Tin',
      status: 'active',
      avatarBg: 'bg-warning text-dark'
    },
    {
      id: 'USR_019',
      code: 'GV00220',
      name: 'Nguyễn Văn E',
      phone: '0905 220 320',
      email: 'nguyenvane@school.edu.vn',
      role: 'TEACHER',
      studentClass: '',
      dept: 'Khoa Công Nghệ Thông Tin',
      status: 'active',
      avatarBg: 'bg-warning text-dark'
    },
    {
      id: 'USR_007',
      code: '21050999',
      name: 'Hoàng Minh Đức',
      phone: '0977 111 222',
      email: 'duc.hm2105@student.edu.vn',
      role: 'STUDENT',
      studentClass: 'D19-KT01',
      dept: 'Khoa Kinh Tế & Quản Trị',
      status: 'locked',
      avatarBg: 'bg-secondary text-white'
    },
    {
      id: 'USR_008',
      code: '21050311',
      name: 'Vũ Thị Hương Giang',
      phone: '0918 223 344',
      email: 'giang.vth2105@student.edu.vn',
      role: 'STUDENT',
      studentClass: 'D20-CNTT01',
      dept: 'Khoa Công Nghệ Thông Tin',
      status: 'active',
      avatarBg: 'bg-info text-white'
    },
    {
      id: 'USR_009',
      code: '21050445',
      name: 'Bùi Tấn Phát',
      phone: '0936 778 899',
      email: 'phat.bt2105@student.edu.vn',
      role: 'STUDENT',
      studentClass: 'CCQ2311E',
      dept: 'Khoa Công Nghệ Thông Tin',
      status: 'active',
      avatarBg: 'bg-primary text-white'
    },
    {
      id: 'USR_010',
      code: '21050719',
      name: 'Nguyễn Ngọc Linh',
      phone: '0945 123 789',
      email: 'linh.nn2105@student.edu.vn',
      role: 'STUDENT',
      studentClass: 'D21-NN01',
      dept: 'Khoa Ngoại Ngữ',
      status: 'active',
      avatarBg: 'bg-success text-white'
    },
    {
      id: 'USR_011',
      code: 'GV00205',
      name: 'Lê Thị Thu Hà',
      phone: '0909 345 112',
      email: 'ha.ltt@school.edu.vn',
      role: 'TEACHER',
      studentClass: '',
      dept: 'Khoa Ngoại Ngữ',
      status: 'active',
      avatarBg: 'bg-warning text-dark'
    },
    {
      id: 'USR_012',
      code: 'GV00019',
      name: 'Phạm Hoàng Long',
      phone: '0902 888 777',
      email: 'truongkhoa.kt@school.edu.vn',
      role: 'DEAN',
      studentClass: '',
      dept: 'Khoa Kinh Tế & Quản Trị',
      status: 'active',
      avatarBg: 'bg-dark text-white'
    },
    {
      id: 'USR_013',
      code: '21050882',
      name: 'Trịnh Công Sơn',
      phone: '0966 445 221',
      email: 'son.tc2105@student.edu.vn',
      role: 'STUDENT',
      studentClass: 'D20-KT03',
      dept: 'Khoa Kinh Tế & Quản Trị',
      status: 'locked',
      avatarBg: 'bg-secondary text-white'
    },
    {
      id: 'USR_014',
      code: '21050934',
      name: 'Đặng Thị Thanh Trúc',
      phone: '0978 654 321',
      email: 'truc.dtt2105@student.edu.vn',
      role: 'STUDENT',
      studentClass: 'D21-CNTT03',
      dept: 'Khoa Công Nghệ Thông Tin',
      status: 'active',
      avatarBg: 'bg-info text-white'
    },
    {
      id: 'USR_003',
      code: '21050512',
      name: 'Lê Minh Khôi',
      phone: '0934 555 888',
      email: 'khoi.lm2105@student.edu.vn',
      role: 'STUDENT',
      studentClass: 'CCQ2311E',
      dept: 'Khoa Công Nghệ Thông Tin',
      status: 'pending',
      avatarBg: 'bg-info text-white'
    },
    {
      id: 'USR_004',
      code: '21050608',
      name: 'Phạm Thảo Vy',
      phone: '0971 222 444',
      email: 'vy.pt2105@student.edu.vn',
      role: 'STUDENT',
      studentClass: 'D21-KT02',
      dept: 'Khoa Kinh Tế & Quản Trị',
      status: 'pending',
      avatarBg: 'bg-primary text-white'
    },
    {
      id: 'USR_015',
      code: '21051120',
      name: 'Đỗ Gia Bảo',
      phone: '0932 901 234',
      email: 'bao.dg2105@student.edu.vn',
      role: 'STUDENT',
      studentClass: 'D21-CNTT02',
      dept: 'Khoa Công Nghệ Thông Tin',
      status: 'pending',
      avatarBg: 'bg-success text-white'
    },
    {
      id: 'USR_016',
      code: 'GV00291',
      name: 'Trần Quốc Hùng',
      phone: '0904 567 890',
      email: 'hung.tq@school.edu.vn',
      role: 'TEACHER',
      studentClass: '',
      dept: 'Khoa Kinh Tế & Quản Trị',
      status: 'pending',
      avatarBg: 'bg-warning text-dark'
    }
  ];

  const DEFAULT_DEPARTMENTS = [
    { id: 'cntt', code: 'CNTT', name: 'Khoa Công Nghệ Thông Tin', headTeacher: 'Nguyễn Văn B',    status: 'active' },
    { id: 'kt',   code: 'KTQT', name: 'Khoa Kinh Tế & Quản Trị',  headTeacher: 'Phạm Hoàng Long', status: 'active' },
    { id: 'nn',   code: 'NN',   name: 'Khoa Ngoại Ngữ',           headTeacher: 'Lê Thị Thu Hà',   status: 'active' }
  ];

  const DEFAULT_SUBJECTS = [
    { id: 'SUBJ_001', code: 'INT1401', name: 'Thực hành lập trình di động',          credits: 3, dept: 'Khoa Công Nghệ Thông Tin' },
    { id: 'SUBJ_002', code: 'INT1402', name: 'Lập trình Java nâng cao (Spring Boot)', credits: 3, dept: 'Khoa Công Nghệ Thông Tin' },
    { id: 'SUBJ_003', code: 'INT1403', name: 'Kiến trúc & Thiết kế Phần mềm',         credits: 3, dept: 'Khoa Công Nghệ Thông Tin' },
    { id: 'SUBJ_004', code: 'INT1101', name: 'Nhập môn lập trình',                   credits: 3, dept: 'Khoa Công Nghệ Thông Tin' },
    { id: 'SUBJ_005', code: 'INT1205', name: 'Cấu trúc dữ liệu & Giải thuật',        credits: 4, dept: 'Khoa Công Nghệ Thông Tin' },
    { id: 'SUBJ_006', code: 'ECO2101', name: 'Kinh tế vi mô',                        credits: 3, dept: 'Khoa Kinh Tế & Quản Trị' },
    { id: 'SUBJ_007', code: 'ENG1102', name: 'Tiếng Anh chuyên ngành CNTT',          credits: 2, dept: 'Khoa Ngoại Ngữ' }
  ];

  function generateBaseAttendanceStudents(count) {
    const ho = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương'];
    const dem = ['Văn', 'Thị', 'Hoàng', 'Minh', 'Ngọc', 'Quang', 'Thu', 'Thanh', 'Anh', 'Đức', 'Bảo', 'Gia'];
    const ten = ['An', 'Bích', 'Cường', 'Đức', 'Hân', 'Huy', 'Lan', 'Tùng', 'Hải', 'Linh', 'Khánh', 'Trang', 'Nam', 'Vy', 'Phúc', 'Nhi'];
    const classes = ['D21-CNTT01', 'D21-CNTT02', 'D21-CNTT03'];
    const list = [];
    for (let i = 1; i <= count; i++) {
      const mssv = `2105${String(100 + i).padStart(4, '0')}`;
      const fullName = `${ho[(i * 3) % ho.length]} ${dem[(i * 5) % dem.length]} ${ten[(i * 7) % ten.length]}`;
      const day = String(((i * 3) % 28) + 1).padStart(2, '0');
      const month = String(((i * 2) % 12) + 1).padStart(2, '0');
      list.push({
        stt: i,
        mssv,
        name: fullName,
        dob: `${day}/${month}/2003`,
        className: classes[(i - 1) % classes.length]
      });
    }
    return list;
  }

  const BASE_ATT_STUDENTS = generateBaseAttendanceStudents(100);

  const DEFAULT_COURSE_CLASSES = [
    {
      id: 'CC_001',
      code: 'CNTT-11',
      course: 'Thực hành lập trình di động',
      dept: 'Khoa Công Nghệ Thông Tin',
      teacher: 'Nguyễn Văn A',
      studentMssvs: BASE_ATT_STUDENTS.slice(0, 35).map(s => s.mssv)
    },
    {
      id: 'CC_002',
      code: 'CNTT-12',
      course: 'Lập trình Java nâng cao (Spring Boot)',
      dept: 'Khoa Công Nghệ Thông Tin',
      teacher: 'Nguyễn Văn B',
      studentMssvs: BASE_ATT_STUDENTS.slice(20, 50).map(s => s.mssv)
    },
    {
      id: 'CC_003',
      code: 'KTPM-01',
      course: 'Nhập môn lập trình',
      dept: 'Khoa Công Nghệ Thông Tin',
      teacher: 'Nguyễn Văn D',
      studentMssvs: BASE_ATT_STUDENTS.slice(50, 78).map(s => s.mssv)
    },
    {
      id: 'CC_004',
      code: 'KTPM-02',
      course: 'Kiến trúc & Thiết kế Phần mềm',
      dept: 'Khoa Công Nghệ Thông Tin',
      teacher: 'Nguyễn Văn C',
      studentMssvs: BASE_ATT_STUDENTS.slice(75, 100).map(s => s.mssv)
    }
  ];

  const DEFAULT_SCHEDULES = [
    {
      id: 'SCH_001',
      type: 'regular_class',
      course: 'Thực hành lập trình di động',
      classSection: 'CNTT-11',
      dept: 'Khoa Công Nghệ Thông Tin',
      teacher: 'Nguyễn Văn A',
      room: 'D207', building: 'Tòa Khu D',
      dayKey: 'th4',
      dayLabel: 'Thứ 4',
      dateStr: '2026-11-18',
      periods: '6 - 10',
      timeRange: '12:30 - 16:30',
      dateRange: '16-11-2026 đến 15-01-2027',
      status: 'Đang diễn ra'
    },
    {
      id: 'SCH_001_SANG_2511',
      type: 'makeup_class',
      course: 'Thực hành lập trình di động',
      classSection: 'CNTT-11',
      dept: 'Khoa Công Nghệ Thông Tin',
      teacher: 'Nguyễn Văn A',
      room: 'D207', building: 'Tòa Khu D',
      dayKey: 'th4',
      dayLabel: 'Thứ 4',
      dateStr: '2026-11-25',
      periods: '1 - 5',
      timeRange: '07:30 - 11:30',
      dateRange: '',
      status: 'Đang diễn ra'
    },
    {
      id: 'SCH_002',
      type: 'regular_class',
      course: 'Lập trình Java nâng cao (Spring Boot)',
      classSection: 'CNTT-12',
      dept: 'Khoa Công Nghệ Thông Tin',
      teacher: 'Nguyễn Văn B',
      room: 'A205', building: 'Tòa Khu A',
      dayKey: 'th4',
      dayLabel: 'Thứ 4',
      dateStr: '2026-11-18',
      periods: '1 - 4',
      timeRange: '07:30 - 11:30',
      dateRange: '16-11-2026 đến 15-01-2027',
      status: 'Sắp bắt đầu'
    },
    {
      id: 'SCH_003',
      type: 'regular_class',
      course: 'Kiến trúc & Thiết kế Phần mềm',
      classSection: 'KTPM-02',
      dept: 'Khoa Công Nghệ Thông Tin',
      teacher: 'Nguyễn Văn C',
      room: 'B204', building: 'Tòa Khu B',
      dayKey: 'th3',
      dayLabel: 'Thứ 3',
      dateStr: '2026-11-17',
      periods: '1 - 3',
      timeRange: '07:30 - 09:30',
      dateRange: '16-11-2026 đến 15-01-2027',
      status: 'Đã hoàn thành'
    },
    {
      id: 'SCH_004',
      type: 'exam',
      course: 'Nhập môn lập trình',
      classSection: 'KTPM-01',
      dept: 'Khoa Công Nghệ Thông Tin',
      teacher: 'Nguyễn Văn D',
      teacher2: 'Nguyễn Văn C',
      room: 'A404', building: 'Tòa Khu A',
      dayKey: 'th5',
      dayLabel: 'Thứ 5',
      dateStr: '2026-11-19',
      periods: 'Ca thi',
      timeRange: '12h30',
      examFormat: 'Tự luận',
      examDuration: '90 phút',
      examGroup: 'Nhóm 2 (Sĩ số: 39 - 76)',
      status: 'Sắp thi'
    },
    {
      id: 'SCH_005',
      type: 'canceled',
      course: 'Triết học Mác-Lênin',
      classSection: 'CT-01',
      dept: 'Khoa Lý Luận Chính Trị',
      teacher: 'Nguyễn Văn E',
      room: 'C102', building: 'Tòa Khu C',
      dayKey: 'th6',
      dayLabel: 'Thứ 6',
      dateStr: '2026-11-20',
      periods: '1 - 4',
      timeRange: '07:30 - 11:30',
      status: 'Tạm nghỉ (bù sau)',
      canceledReason: 'Giảng viên bận lịch công tác đào tạo. Lớp sẽ bố trí lịch học bù vào tuần 48.'
    }
  ];

  const DEFAULT_LOST_FOUND = [
    {
      id: 'LF_001',
      type: 'lost',
      title: 'Ví da màu nâu chứa CCCD & Thẻ SV',
      area: 'Căng-tin',
      locationText: 'Căng-tin Tòa B',
      description: 'Trong ví có CCCD, thẻ sinh viên mang tên Trần Văn Bình và một số giấy tờ xe. Ai nhặt được xin liên hệ hoặc gửi về phòng Công tác Sinh viên giúp mình nhé!',
      authorName: 'Trần Văn Bình',
      authorMssv: '21050412',
      timeLabel: 'Hôm nay, 10:15',
      image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=500&auto=format&fit=crop&q=80',
      approvalStatus: 'pending',
      isReturned: false
    },
    {
      id: 'LF_002',
      type: 'found',
      title: 'Cục sạc Laptop Asus Type-C',
      area: 'Thư viện',
      locationText: 'Bàn học Thư Viện Tầng 3',
      description: 'Mình nhặt được cục sạc Asus Type-C 65W ở dãy bàn gần cửa sổ tầng 3 lúc 16h. Đã gửi lại ở quầy thủ thư thư viện, bạn nào quên qua nhận nhé.',
      authorName: 'Nguyễn Thị Lan Anh',
      authorMssv: '21050288',
      timeLabel: 'Hôm qua, 16:30',
      image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&auto=format&fit=crop&q=80',
      approvalStatus: 'approved',
      isReturned: false
    },
    {
      id: 'LF_003',
      type: 'lost',
      title: 'Chùm chìa khóa xe máy có móc gấu bông',
      area: 'Nhà để xe',
      locationText: 'Bãi giữ xe Tòa A',
      description: 'Chùm có 3 chìa khóa Honda và 1 thẻ từ thang máy chung cư màu xanh dương, gắn móc khóa gấu bông nhỏ màu nâu.',
      authorName: 'Phạm Hoàng Minh',
      authorMssv: '22050195',
      timeLabel: '2 ngày trước',
      image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=500&auto=format&fit=crop&q=80',
      approvalStatus: 'pending',
      isReturned: false
    },
    {
      id: 'LF_004',
      type: 'found',
      title: 'Tai nghe Bluetooth AirPods Pro trắng',
      area: 'Tòa A',
      locationText: 'Phòng học A204 - Tòa A',
      description: 'Nhặt được hộp sạc AirPods Pro màu trắng ở bàn đầu dãy bên trái sau ca học sáng, đã bàn giao văn phòng khoa để trả lại chính chủ.',
      authorName: 'Lê Quốc Khánh',
      authorMssv: '20050831',
      timeLabel: '3 ngày trước',
      image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&auto=format&fit=crop&q=80',
      approvalStatus: 'approved',
      isReturned: true
    },
    {
      id: 'LF_005',
      type: 'lost',
      title: 'Bình giữ nhiệt Lock&Lock màu xanh navy',
      area: 'Tòa A',
      locationText: 'Phòng A305 - Tòa A',
      description: 'Mình để quên bình nước Lock&Lock 500ml dưới ngăn bàn dãy giữa sau giờ Thực hành lập trình. Bạn nào thấy cho mình xin lại nhé.',
      authorName: 'Võ Minh Thư',
      authorMssv: '21050764',
      timeLabel: 'Hôm qua, 11:45',
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&auto=format&fit=crop&q=80',
      approvalStatus: 'approved',
      isReturned: false
    },
    {
      id: 'LF_006',
      type: 'lost',
      title: 'Thẻ sinh viên & Áo khoác dù xanh đen',
      area: 'Nhà để xe',
      locationText: 'Cổng phụ Nhà để xe Khu B',
      description: 'Làm rơi khi lấy xe ra về chiều tuần trước. Đã liên hệ bảo vệ cổng B và nhận lại đầy đủ đồ.',
      authorName: 'Đặng Gia Huy',
      authorMssv: '22050340',
      timeLabel: '4 ngày trước',
      image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&auto=format&fit=crop&q=80',
      approvalStatus: 'approved',
      isReturned: true
    }
  ];

  const DEFAULT_MARKET = [
    {
      id: 'MK_001',
      category: 'Giáo trình',
      title: 'Bộ Giáo trình Lập trình Di Động & Web',
      priceText: '50.000 đ',
      oldPriceText: '180.000 đ',
      seller: 'Lê Minh (D18)',
      authorName: 'Lê Hoàng Minh',
      authorMssv: '20050118',
      description: 'Trọn bộ 3 cuốn giáo trình Lập trình Di động, Thiết kế Web và Cơ sở dữ liệu. Sách còn sạch đẹp, không rách trang, có ghi chú highlight phần ôn thi.',
      image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=80',
      approvalStatus: 'pending'
    },
    {
      id: 'MK_002',
      category: 'Thiết bị',
      title: 'Máy tính Casio FX-580 VNX còn mới 95%',
      priceText: '280.000 đ',
      oldPriceText: '',
      seller: 'Trần Thu (D19)',
      authorName: 'Trần Thị Minh Thu',
      authorMssv: '21050249',
      description: 'Máy tính chính hãng có tem chống giả, phím bấm nhạy, màn hình rõ nét. Mình học xong các môn toán đại cương nên pass lại cho các bạn khóa dưới.',
      image: 'https://images.unsplash.com/photo-1584679109597-c656b19974c9?w=500&auto=format&fit=crop&q=80',
      approvalStatus: 'approved'
    },
    {
      id: 'MK_003',
      category: 'Đồ phòng trọ',
      title: 'Đèn học chống cận Rạng Đông + Bóng LED',
      priceText: '70.000 đ',
      oldPriceText: '',
      seller: 'Huy Hoàng (D20)',
      authorName: 'Nguyễn Huy Hoàng',
      authorMssv: '21050633',
      description: 'Đèn bàn học Rạng Đông ánh sáng vàng dịu mắt, khớp xoay linh hoạt, kèm sẵn bóng LED 5W đang dùng tốt. Giao dịch trực tiếp tại cổng trường.',
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&auto=format&fit=crop&q=80',
      approvalStatus: 'pending'
    },
    {
      id: 'MK_004',
      category: 'Thiết bị',
      title: 'Bàn phím cơ DareU EK87 Blue Switch',
      priceText: '220.000 đ',
      oldPriceText: '',
      seller: 'Nam Phong (D19)',
      authorName: 'Vũ Nam Phong',
      authorMssv: '21050511',
      description: 'Bàn phím cơ TKL nhỏ gọn, đèn LED Rainbow hoạt động bình thường, không liệt phím nào. Tặng kèm keypuller vệ sinh phím.',
      image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=80',
      approvalStatus: 'approved'
    },
    {
      id: 'MK_005',
      category: 'Đồ phòng trọ',
      title: 'Kệ sách gỗ mini 3 tầng để bàn',
      priceText: '95.000 đ',
      oldPriceText: '160.000 đ',
      seller: 'Ngọc Anh (D21)',
      authorName: 'Phạm Ngọc Anh',
      authorMssv: '22050408',
      description: 'Kệ gỗ MDF phủ melamine chống ẩm, kích thước 40x20x45cm, để vừa sách giáo trình và laptop nhỏ gọn trên bàn học.',
      image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=500&auto=format&fit=crop&q=80',
      approvalStatus: 'pending'
    },
    {
      id: 'MK_006',
      category: 'Giáo trình',
      title: 'Giáo trình Mạng máy tính & An toàn thông tin',
      priceText: '40.000 đ',
      oldPriceText: '110.000 đ',
      seller: 'Quốc Bảo (D20)',
      authorName: 'Huỳnh Quốc Bảo',
      authorMssv: '21050890',
      description: 'Sách bản in chính thức của nhà xuất bản, còn mới 90%, phù hợp cho sinh viên ngành CNTT và An toàn thông tin.',
      image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500&auto=format&fit=crop&q=80',
      approvalStatus: 'approved'
    }
  ];

  const DEFAULT_NOTIFICATIONS = [
    {
      id: 'NTF_001',
      title: '12 sinh viên vừa quét QR môn Thực hành lập trình di động',
      time: '1 phút trước',
      icon: 'bi-qr-code-scan text-primary',
      route: 'attendance',
      query: '',
      read: false
    },
    {
      id: 'NTF_002',
      title: 'Có tin báo mất Ví da màu nâu tại Căng-tin Tòa B cần duyệt',
      time: '15 phút trước',
      icon: 'bi-search-heart-fill text-danger',
      route: 'lost-found',
      query: '?tab=pending',
      read: false
    },
    {
      id: 'NTF_003',
      title: 'Bài thanh lý Bộ Giáo trình Lập trình Di Động & Web đang đợi duyệt',
      time: '40 phút trước',
      icon: 'bi-shop text-info',
      route: 'market',
      query: '?tab=pending',
      read: false
    },
    {
      id: 'NTF_004',
      title: 'Có tài khoản sinh viên mới đăng ký đang chờ phê duyệt',
      time: '1 giờ trước',
      icon: 'bi-person-check-fill text-warning',
      route: 'students',
      query: '?tab=pending',
      read: false
    }
  ];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createDefaultState() {
    return {
      usersData: clone(DEFAULT_USERS),
      departmentsData: clone(DEFAULT_DEPARTMENTS),
      subjectsData: clone(DEFAULT_SUBJECTS),
      courseClassesData: clone(DEFAULT_COURSE_CLASSES),
      schedulesData: clone(DEFAULT_SCHEDULES),
      attendanceRecords: {},
      lostFoundData: clone(DEFAULT_LOST_FOUND),
      marketData: clone(DEFAULT_MARKET),
      notificationsData: clone(DEFAULT_NOTIFICATIONS)
    };
  }

  let _state = null;

  function loadState() {
    if (_state) return _state;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const def = createDefaultState();
        _state = {
          usersData: Array.isArray(parsed.usersData) ? parsed.usersData : def.usersData,
          departmentsData: Array.isArray(parsed.departmentsData) ? parsed.departmentsData : def.departmentsData,
          subjectsData: Array.isArray(parsed.subjectsData) ? parsed.subjectsData : def.subjectsData,
          courseClassesData: Array.isArray(parsed.courseClassesData) ? parsed.courseClassesData : def.courseClassesData,
          schedulesData: Array.isArray(parsed.schedulesData) ? parsed.schedulesData : def.schedulesData,
          attendanceRecords: parsed.attendanceRecords && typeof parsed.attendanceRecords === 'object' ? parsed.attendanceRecords : {},
          lostFoundData: Array.isArray(parsed.lostFoundData) ? parsed.lostFoundData : def.lostFoundData,
          marketData: Array.isArray(parsed.marketData) ? parsed.marketData : def.marketData,
          notificationsData: Array.isArray(parsed.notificationsData) ? parsed.notificationsData : def.notificationsData
        };
        return _state;
      }
    } catch (e) {
      console.warn('UniStore loadState fallback:', e);
    }
    _state = createDefaultState();
    saveState();
    return _state;
  }

  function saveState() {
    if (!_state) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(_state));
    } catch (e) {
      console.warn('UniStore saveState error:', e);
    }
  }

  function resetState() {
    _state = createDefaultState();
    saveState();
    return _state;
  }

  // Date & Time Helpers (local timezone, no UTC drift)
  function getRealTodayISO() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  function getRealTodayVN() {
    const now = new Date();
    return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
  }

  function getCurrentMinutesOfDay() {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  }

  function toISODate(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatVNDate(d) {
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  }

  function formatVNStandardDate(isoStr) {
    if (!isoStr || !isoStr.includes('-')) return '';
    const p = isoStr.split('-');
    if (p.length !== 3) return isoStr;
    return `${p[2]}-${p[1]}-${p[0]}`;
  }

  function formatShortDayMonth(isoDate) {
    const p = (isoDate || '').split('-');
    if (p.length !== 3) return isoDate;
    return `${p[2]}/${p[1]}`;
  }

  function formatShortDayLabel(d) {
    const dayNames = ['CN', 'Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7'];
    return `${dayNames[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function getDayKeyFromDate(d) {
    const map = ['cn', 'th2', 'th3', 'th4', 'th5', 'th6', 'th7'];
    return map[d.getDay()];
  }

  function parseVNDateToObj(dateStr) {
    if (!dateStr) return null;
    const trimmed = dateStr.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const p = trimmed.split('-');
      return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
    }
    const parts = trimmed.split(/[-/]/);
    if (parts.length !== 3) return null;
    return new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
  }

  function compactPeriodsLabel(periodsStr) {
    return (periodsStr || '').replace(/\s+/g, '');
  }

  function getStartPeriodNum(periodsStr) {
    const m = (periodsStr || '').match(/\d+/);
    return m ? parseInt(m[0], 10) : 1;
  }

  function getSessionTimeBoundsMinutes(timeRange, periodsStr) {
    if (timeRange) {
      const match = timeRange.match(/(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/);
      if (match) {
        return {
          startMin: parseInt(match[1], 10) * 60 + parseInt(match[2], 10),
          endMin: parseInt(match[3], 10) * 60 + parseInt(match[4], 10)
        };
      }
    }
    const periodMap = {
      1: [450, 495], 2: [495, 540], 3: [550, 595], 4: [600, 645], 5: [645, 690],
      6: [750, 795], 7: [795, 840], 8: [850, 895], 9: [900, 945], 10: [945, 990],
      11: [1050, 1095], 12: [1095, 1140], 13: [1140, 1185], 14: [1185, 1230], 15: [1230, 1275]
    };
    const nums = (periodsStr || '').match(/\d+/g);
    if (nums && nums.length > 0) {
      const firstP = parseInt(nums[0], 10);
      const lastP = parseInt(nums[nums.length - 1], 10);
      if (periodMap[firstP] && periodMap[lastP]) {
        return { startMin: periodMap[firstP][0], endMin: periodMap[lastP][1] };
      }
    }
    return null;
  }

  function getSessionTimeStatus(isoDate, timeRange = '', periodsStr = '') {
    const todayIso = getRealTodayISO();
    if (isoDate < todayIso) return 'past';
    if (isoDate > todayIso) return 'future';
    const bounds = getSessionTimeBoundsMinutes(timeRange, periodsStr);
    if (!bounds) return 'ongoing';
    const nowMin = getCurrentMinutesOfDay();
    if (nowMin < bounds.startMin) return 'today_upcoming';
    if (nowMin > bounds.endMin) return 'today_ended';
    return 'ongoing';
  }

  function getValidAttendanceSessions(courseName) {
    const st = loadState();
    const canceledSingleKeys = new Set();
    st.schedulesData.forEach(s => {
      if (s.course === courseName && s.type === 'canceled' && s.dateStr) {
        canceledSingleKeys.add(`${s.dateStr}__${compactPeriodsLabel(s.periods)}`);
      }
    });

    const sessionMap = new Map();
    st.schedulesData.forEach(s => {
      if (s.course !== courseName) return;
      const periodsText = s.periods || '1 - 5';
      const periodsCompact = compactPeriodsLabel(periodsText);

      if (s.type === 'regular_class') {
        const itemCanceledDates = new Set(Array.isArray(s.canceledDates) ? s.canceledDates : []);
        let startD = new Date(2026, 10, 16);
        let endD = new Date(2026, 11, 20);
        if (s.dateRange) {
          const delim = s.dateRange.includes('đến') ? 'đến' : ' - ';
          const parts = s.dateRange.split(delim).map(p => p.trim());
          if (parts.length === 2) {
            const pStart = parseVNDateToObj(parts[0]);
            const pEnd = parseVNDateToObj(parts[1]);
            if (pStart) startD = pStart;
            if (pEnd) {
              const capD = new Date(startD.getFullYear(), startD.getMonth(), startD.getDate() + 35);
              endD = pEnd < capD ? pEnd : capD;
            }
          }
        }
        let cursor = new Date(startD.getFullYear(), startD.getMonth(), startD.getDate());
        while (cursor <= endD) {
          const iso = toISODate(cursor);
          const singleKey = `${iso}__${periodsCompact}`;
          if (getDayKeyFromDate(cursor) === s.dayKey && !itemCanceledDates.has(iso) && !canceledSingleKeys.has(singleKey)) {
            if (!sessionMap.has(singleKey)) {
              sessionMap.set(singleKey, {
                sessionKey: singleKey,
                iso,
                label: formatShortDayMonth(iso),
                periods: periodsText,
                periodsCompact,
                timeRange: s.timeRange || '',
                room: s.room || '',
                teacher: s.teacher || '',
                classSection: s.classSection || '',
                scheduleId: s.id,
                isMakeup: false,
                status: getSessionTimeStatus(iso, s.timeRange || '', periodsText)
              });
            }
          }
          cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1);
        }
      } else if (s.type === 'makeup_class' && s.dateStr) {
        const singleKey = `${s.dateStr}__${periodsCompact}`;
        if (!canceledSingleKeys.has(singleKey)) {
          sessionMap.set(singleKey, {
            sessionKey: singleKey,
            iso: s.dateStr,
            label: formatShortDayMonth(s.dateStr),
            periods: periodsText,
            periodsCompact,
            timeRange: s.timeRange || '',
            room: s.room || '',
            teacher: s.teacher || '',
            classSection: s.classSection || '',
            scheduleId: s.id,
            isMakeup: true,
            status: getSessionTimeStatus(s.dateStr, s.timeRange || '', periodsText)
          });
        }
      }
    });

    return Array.from(sessionMap.values()).sort((a, b) => {
      const dateCmp = a.iso.localeCompare(b.iso);
      if (dateCmp !== 0) return dateCmp;
      return getStartPeriodNum(a.periods) - getStartPeriodNum(b.periods);
    });
  }

  function getAttendanceStudentsPool() {
    const st = loadState();
    const list = BASE_ATT_STUDENTS.map(s => ({
      ...s,
      records: st.attendanceRecords[s.mssv] || {}
    }));
    const byMssv = new Map(list.map(s => [s.mssv, s]));

    st.usersData.forEach(u => {
      if (u.role === 'STUDENT' && u.status === 'active' && u.code) {
        const existing = byMssv.get(u.code);
        if (existing) {
          existing.name = u.name;
          if (u.studentClass) existing.className = u.studentClass;
        } else {
          const entry = {
            stt: list.length + 1,
            mssv: u.code,
            name: u.name,
            dob: '15/08/2003',
            className: u.studentClass || 'D21-CNTT01',
            records: st.attendanceRecords[u.code] || {}
          };
          list.push(entry);
          byMssv.set(u.code, entry);
        }
      }
    });
    return list;
  }

  function getStudentAttendanceStatus(student, sessionKey) {
    if (student && student.records && Object.prototype.hasOwnProperty.call(student.records, sessionKey)) {
      return student.records[sessionKey];
    }
    const isoPart = (sessionKey || '').split('__')[0] || '';
    const periodPart = (sessionKey || '').split('__')[1] || '';
    const dateNum = parseInt(isoPart.replace(/-/g, ''), 10) || 1;
    let periodHash = 0;
    for (let i = 0; i < periodPart.length; i++) {
      periodHash += periodPart.charCodeAt(i);
    }
    const seed = ((student.stt || 1) * 7 + dateNum + periodHash * 3) % 20;
    return seed >= 3;
  }

  function setStudentAttendanceStatus(mssv, sessionKey, val) {
    const st = loadState();
    if (!st.attendanceRecords[mssv]) st.attendanceRecords[mssv] = {};
    st.attendanceRecords[mssv][sessionKey] = val;
    saveState();
  }

  function getEligibleCourseClassStudents() {
    const st = loadState();
    const pool = getAttendanceStudentsPool();
    const statusMap = new Map();
    st.usersData.forEach(u => {
      if (u.role === 'STUDENT' && u.code) {
        statusMap.set(u.code, u.status);
      }
    });
    return pool.filter(s => {
      const status = statusMap.get(s.mssv);
      return !status || status === 'active';
    });
  }

  function getSystemTeachersList() {
    const st = loadState();
    return [...new Set(
      st.usersData
        .filter(u => (u.role === 'TEACHER' || u.role === 'DEAN') && u.status === 'active')
        .map(u => u.name)
    )].filter(Boolean);
  }

  function assignDepartmentHead(deptName, newHeadName, targetUserId = null) {
    const st = loadState();
    const deptObj = st.departmentsData.find(d => d.name === deptName);

    st.usersData.forEach(u => {
      const isTarget = targetUserId ? (u.id === targetUserId) : (u.name === newHeadName);
      if (u.role === 'DEAN' && u.dept === deptName && !isTarget) {
        u.role = 'TEACHER';
      }
    });

    if (newHeadName) {
      const targetUser = targetUserId
        ? st.usersData.find(u => u.id === targetUserId)
        : st.usersData.find(u => u.name === newHeadName && (u.role === 'TEACHER' || u.role === 'DEAN'));
      if (targetUser && targetUser.status === 'active') {
        st.departmentsData.forEach(d => {
          if (d.name !== deptName && d.headTeacher === targetUser.name) {
            d.headTeacher = '';
          }
        });
        targetUser.role = 'DEAN';
        targetUser.dept = deptName;
      }
    }

    if (deptObj) {
      deptObj.headTeacher = newHeadName || '';
    }
    saveState();
  }

  function getUserInitials(name) {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[parts.length - 2].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  function getUserRoleBadge(role) {
    if (role === 'ADMIN') return '<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Quản trị viên</span>';
    if (role === 'DEAN') return '<span class="badge bg-primary-subtle text-primary border border-primary-subtle">Trưởng khoa</span>';
    if (role === 'TEACHER') return '<span class="badge bg-warning-subtle text-warning border border-warning-subtle">Giảng viên</span>';
    return '<span class="badge bg-info-subtle text-info border border-info-subtle">Sinh viên</span>';
  }

  function getUserRoleLabel(role) {
    if (role === 'ADMIN') return 'Quản trị viên';
    if (role === 'DEAN') return 'Trưởng khoa';
    if (role === 'TEACHER') return 'Giảng viên';
    return 'Sinh viên';
  }

  function getUserStatusBadge(status) {
    if (status === 'pending') return '<span class="badge bg-warning-subtle text-warning border border-warning-subtle">Chờ duyệt</span>';
    if (status === 'locked') return '<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Đã tạm khóa</span>';
    return '<span class="badge bg-success-subtle text-success border border-success-subtle">Đang hoạt động</span>';
  }

  function getDepartmentOptionsHTML(selectedName = '', includeAll = false, allLabel = 'Tất cả Khoa / Viện') {
    const st = loadState();
    let html = includeAll ? `<option value="all">${allLabel}</option>` : '';
    html += st.departmentsData.map(d => `<option value="${d.name}" ${d.name === selectedName ? 'selected' : ''}>${d.name}</option>`).join('');
    return html;
  }

  function getSwalBootstrap() {
    if (typeof Swal === 'undefined') return null;
    return Swal.mixin({
      customClass: { confirmButton: 'btn btn-success', cancelButton: 'btn btn-danger' },
      buttonsStyling: false
    });
  }

  function showToast(message, type = 'success', durationMs) {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;

    const normalized = String(type || 'success').toLowerCase();
    let iconCls = 'bi-check-circle-fill text-success';
    let borderCls = '';
    let timeout = typeof durationMs === 'number' ? durationMs : 4000;

    if (normalized === 'danger' || normalized === 'error') {
      iconCls = 'bi-exclamation-octagon-fill text-danger';
      borderCls = 'border-start border-danger border-4';
      timeout = typeof durationMs === 'number' ? durationMs : 8500;
    } else if (normalized === 'warning') {
      iconCls = 'bi-exclamation-triangle-fill text-warning';
      borderCls = 'border-start border-warning border-4';
      timeout = typeof durationMs === 'number' ? durationMs : 7500;
    } else if (normalized === 'info') {
      iconCls = 'bi-info-circle-fill text-info';
      borderCls = 'border-start border-info border-4';
      timeout = typeof durationMs === 'number' ? durationMs : 5000;
    }

    const toastEl = document.createElement('div');
    toastEl.className = `toast align-items-center text-white bg-dark border-0 show shadow-lg ${borderCls}`;
    toastEl.role = 'alert';
    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body d-flex align-items-start gap-2">
          <i class="bi ${iconCls} fs-5 flex-shrink-0"></i>
          <div style="white-space: pre-line;">${message}</div>
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto flex-shrink-0" aria-label="Đóng"></button>
      </div>
    `;
    toastEl.querySelector('.btn-close')?.addEventListener('click', () => toastEl.remove());
    toastContainer.appendChild(toastEl);
    if (timeout > 0) {
      setTimeout(() => {
        if (toastEl.isConnected) toastEl.remove();
      }, timeout);
    }
  }

  const MOCK_INFRA = {
    buildings: [
      { id: 'toa_a', name: 'Khu A' },
      { id: 'toa_b', name: 'Khu B' },
      { id: 'toa_c', name: 'Khu C' },
      { id: 'toa_d', name: 'Khu D' }
    ],
    rooms: {
      toa_a: ['A101', 'A102', 'A103', 'A201', 'A202', 'A203', 'A301', 'A302', 'A303'].map(name => ({ name })),
      toa_b: ['B101', 'B102', 'B103', 'B201', 'B202', 'B203', 'B301', 'B302', 'B303'].map(name => ({ name })),
      toa_c: ['C101', 'C102', 'C103', 'C201', 'C202', 'C203', 'C301', 'C302', 'C303'].map(name => ({ name })),
      toa_d: ['D101', 'D102', 'D103', 'D201', 'D202', 'D203', 'D301', 'D302', 'D303'].map(name => ({ name }))
    }
  };

  window.UniStore = {
    getState: loadState,
    saveState,
    resetState,
    getRealTodayISO,
    getRealTodayVN,
    getCurrentMinutesOfDay,
    toISODate,
    formatVNDate,
    formatVNStandardDate,
    formatShortDayMonth,
    formatShortDayLabel,
    getDayKeyFromDate,
    parseVNDateToObj,
    compactPeriodsLabel,
    getStartPeriodNum,
    getSessionTimeBoundsMinutes,
    getSessionTimeStatus,
    getValidAttendanceSessions,
    getAttendanceStudentsPool,
    getStudentAttendanceStatus,
    setStudentAttendanceStatus,
    getEligibleCourseClassStudents,
    getSystemTeachersList,
    assignDepartmentHead,
    getUserInitials,
    getUserRoleBadge,
    getUserRoleLabel,
    getUserStatusBadge,
    getDepartmentOptionsHTML,
    getSwalBootstrap,
    showToast,
    MOCK_INFRA
  };

  window.showToast = showToast;
})(window);

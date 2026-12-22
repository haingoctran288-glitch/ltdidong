-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th12 22, 2026 lúc 01:02 PM
-- Phiên bản máy phục vụ: 10.4.32-MariaDB
-- Phiên bản PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `unistudent_db`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `administrative_classes`
--

CREATE TABLE `administrative_classes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `code` varchar(30) NOT NULL COMMENT 'Mã lớp hành chính',
  `name` varchar(120) NOT NULL COMMENT 'Tên lớp hành chính',
  `academic_year` varchar(30) DEFAULT NULL COMMENT 'Niên khóa',
  `department_id` bigint(20) UNSIGNED NOT NULL,
  `advisor_lecturer_id` bigint(20) UNSIGNED DEFAULT NULL COMMENT 'Giảng viên cố vấn học tập',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `administrative_classes`
--

INSERT INTO `administrative_classes` (`id`, `code`, `name`, `academic_year`, `department_id`, `advisor_lecturer_id`, `created_at`) VALUES
(1, 'CK-01', 'Công nghệ kỹ thuật cơ khí', '2021-2025', 1, 8, '2026-12-10 11:55:43'),
(2, 'CK-02', 'Công nghệ chế tạo máy', '2021-2025', 1, 8, '2026-12-10 11:55:43'),
(3, 'CKDL-01', 'Công nghệ kỹ thuật ô tô', '2021-2025', 2, 9, '2026-12-10 11:55:43'),
(4, 'DDT-01', 'Công nghệ kỹ thuật điện – điện tử', '2021-2025', 3, 10, '2026-12-10 11:55:43'),
(5, 'DDT-02', 'Điện công nghiệp', '2021-2025', 3, 10, '2026-12-10 11:55:43'),
(6, 'DDT-03', 'Công nghệ kỹ thuật cơ điện tử', '2021-2025', 3, 10, '2026-12-10 11:55:43'),
(7, 'DDT-04', 'Công nghệ kỹ thuật điều khiển và tự động hóa', '2021-2025', 3, 10, '2026-12-10 11:55:43'),
(8, 'DDT-05', 'Công nghệ kỹ thuật điện tử, truyền thông', '2021-2025', 3, 10, '2026-12-10 11:55:43'),
(9, 'DDT-06', 'Công nghệ kỹ thuật nhiệt', '2021-2025', 3, 10, '2026-12-10 11:55:43'),
(10, 'DDT-07', 'Kỹ thuật máy lạnh và điều hòa không khí', '2021-2025', 3, 10, '2026-12-10 11:55:43'),
(11, 'CNTT-01', 'Công nghệ thông tin', '2021-2025', 4, 1, '2026-12-10 11:55:43'),
(12, 'CNTT-02', 'Truyền thông và mạng máy tính', '2021-2025', 4, 3, '2026-12-10 11:55:43'),
(13, 'CHHTP-01', 'Công nghệ thực phẩm', '2021-2025', 5, 11, '2026-12-10 11:55:43'),
(14, 'CNTT_TT-01', 'Công nghệ may', '2021-2025', 6, 12, '2026-12-10 11:55:43'),
(15, 'CNTT_TT-02', 'Công nghệ da giày', '2021-2025', 6, 12, '2026-12-10 11:55:43'),
(16, 'CNTT_TT-03', 'Thiết kế thời trang', '2021-2025', 6, 12, '2026-12-10 11:55:43'),
(17, 'CNTT_TT-04', 'Thiết kế đồ họa', '2021-2025', 6, 12, '2026-12-10 11:55:43'),
(18, 'KTTC-01', 'Kế toán', '2021-2025', 7, 7, '2026-12-10 11:55:43'),
(19, 'KTTC-02', 'Tài chính – Ngân hàng', '2021-2025', 7, 7, '2026-12-10 11:55:43'),
(20, 'QTKD-01', 'Quản trị kinh doanh', '2021-2025', 8, 13, '2026-12-10 11:55:43'),
(21, 'QTKD-02', 'Logistics', '2021-2025', 8, 13, '2026-12-10 11:55:43'),
(22, 'QTKD-03', 'Kinh doanh xuất nhập khẩu', '2021-2025', 8, 13, '2026-12-10 11:55:43'),
(23, 'QTKD-04', 'Thương mại điện tử', '2021-2025', 8, 13, '2026-12-10 11:55:43'),
(24, 'NN-01', 'Tiếng Anh thương mại', '2021-2025', 9, 6, '2026-12-10 11:55:43'),
(25, 'NN-02', 'Tiếng Hàn Quốc', '2021-2025', 9, 6, '2026-12-10 11:55:43'),
(26, 'NN-03', 'Tiếng Trung Quốc', '2021-2025', 9, 6, '2026-12-10 11:55:43'),
(27, 'DLDV-01', 'Quản trị khách sạn', '2021-2025', 10, 14, '2026-12-10 11:55:43'),
(28, 'DLDV-02', 'Quản trị nhà hàng và dịch vụ ăn uống', '2021-2025', 10, 14, '2026-12-10 11:55:43'),
(29, 'DLDV-03', 'Hướng dẫn du lịch', '2021-2025', 10, 14, '2026-12-10 11:55:43');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `attendance_records`
--

CREATE TABLE `attendance_records` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `session_id` bigint(20) UNSIGNED NOT NULL,
  `student_id` bigint(20) UNSIGNED NOT NULL,
  `status` enum('present','absent') NOT NULL DEFAULT 'present',
  `check_in_method` enum('QR','MANUAL') NOT NULL DEFAULT 'MANUAL',
  `checked_in_at` datetime DEFAULT NULL,
  `note` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `attendance_records`
--

INSERT INTO `attendance_records` (`id`, `session_id`, `student_id`, `status`, `check_in_method`, `checked_in_at`, `note`) VALUES
(1, 1, 1, 'present', 'MANUAL', '2026-12-15 18:32:40', NULL),
(2, 1, 2, 'present', 'QR', '2026-12-10 18:55:43', NULL),
(3, 1, 4, 'absent', 'MANUAL', NULL, NULL),
(4, 1, 5, 'present', 'QR', '2026-12-10 18:55:43', NULL),
(5, 1, 8, 'present', 'MANUAL', '2026-12-10 18:55:43', NULL),
(6, 2, 1, 'present', 'QR', '2026-12-10 18:55:43', NULL),
(7, 2, 2, 'present', 'QR', '2026-12-10 18:55:43', NULL),
(8, 4, 1, 'present', 'MANUAL', '2026-12-15 18:33:51', NULL),
(10, 6, 1, 'present', 'QR', '2026-12-22 15:02:16', NULL),
(11, 7, 1, 'present', 'QR', '2026-12-22 15:03:02', NULL),
(12, 8, 194, 'present', 'QR', '2026-12-22 17:24:01', NULL),
(13, 8, 195, 'present', 'QR', '2026-12-22 17:25:13', NULL),
(14, 8, 197, 'present', 'MANUAL', '2026-12-22 17:27:40', NULL);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `attendance_sessions`
--

CREATE TABLE `attendance_sessions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `course_class_id` bigint(20) UNSIGNED NOT NULL,
  `schedule_id` bigint(20) UNSIGNED DEFAULT NULL,
  `session_date` date NOT NULL,
  `from_period` tinyint(3) UNSIGNED NOT NULL,
  `to_period` tinyint(3) UNSIGNED NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `is_makeup` tinyint(1) NOT NULL DEFAULT 0,
  `qr_token` varchar(120) DEFAULT NULL,
  `qr_active` tinyint(1) NOT NULL DEFAULT 0,
  `qr_expires_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `attendance_sessions`
--

INSERT INTO `attendance_sessions` (`id`, `course_class_id`, `schedule_id`, `session_date`, `from_period`, `to_period`, `start_time`, `end_time`, `is_makeup`, `qr_token`, `qr_active`, `qr_expires_at`, `created_at`, `updated_at`) VALUES
(1, 1, 1, '2026-12-03', 1, 5, '07:30:00', '11:30:00', 0, 'QR-PAST-001', 0, NULL, '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(2, 1, 1, '2026-12-10', 1, 5, '07:30:00', '11:30:00', 0, 'QR-TODAY-CA1', 0, NULL, '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(3, 1, 2, '2026-12-10', 6, 10, '12:30:00', '16:30:00', 0, 'QR-TODAY-CA2', 0, NULL, '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(4, 1, 2, '2026-12-15', 6, 10, '12:30:00', '16:30:00', 0, NULL, 0, NULL, '2026-12-15 04:33:51', '2026-12-15 04:33:51'),
(6, 1, 2, '2026-12-22', 6, 10, '12:30:00', '16:30:00', 0, 'UNI-CNTT-11-2026-12-22-394EED03', 0, '2026-12-22 15:02:25', '2026-12-22 01:02:05', '2026-12-22 01:02:19'),
(7, 15, 11, '2026-12-22', 6, 10, '12:30:00', '16:30:00', 0, 'UNI-TEST-003-2026-12-22-F7026D79', 0, '2026-12-22 15:03:26', '2026-12-22 01:03:01', '2026-12-22 01:03:20'),
(8, 9, 12, '2026-12-22', 10, 15, '15:45:00', '21:15:00', 0, 'UNI-KTTC-101-2026-12-22-768BF728', 1, '2026-12-22 17:27:42', '2026-12-22 03:24:00', '2026-12-22 03:27:32');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `course_classes`
--

CREATE TABLE `course_classes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `code` varchar(40) NOT NULL,
  `subject_id` bigint(20) UNSIGNED NOT NULL,
  `department_id` bigint(20) UNSIGNED NOT NULL,
  `lecturer_id` bigint(20) UNSIGNED DEFAULT NULL,
  `semester` varchar(30) NOT NULL DEFAULT 'HK1-2026',
  `status` enum('active','closed') NOT NULL DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `course_classes`
--

INSERT INTO `course_classes` (`id`, `code`, `subject_id`, `department_id`, `lecturer_id`, `semester`, `status`, `created_at`, `updated_at`) VALUES
(1, 'CNTT-11', 1, 4, 1, 'HK1-2026', 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(2, 'CNTT-12', 2, 4, 2, 'HK1-2026', 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(3, 'KTPM-01', 3, 4, 3, 'HK1-2026', 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(4, 'KTPM-02', 4, 4, 4, 'HK1-2026', 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(5, 'CK-101', 6, 1, 8, 'HK1-2026', 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(6, 'CKDL-101', 7, 2, 9, 'HK1-2026', 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(7, 'DDT-101', 8, 3, 10, 'HK1-2026', 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(8, 'CHTP-101', 9, 5, 11, 'HK1-2026', 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(9, 'KTTC-101', 11, 7, 7, 'HK1-2026', 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(10, 'NN-101', 12, 9, 6, 'HK1-2026', 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(15, 'TEST-003', 12, 9, 6, 'HK1-2026', 'active', '2026-12-21 23:43:13', '2026-12-21 23:43:13');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `course_class_students`
--

CREATE TABLE `course_class_students` (
  `course_class_id` bigint(20) UNSIGNED NOT NULL,
  `student_id` bigint(20) UNSIGNED NOT NULL,
  `enrolled_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `course_class_students`
--

INSERT INTO `course_class_students` (`course_class_id`, `student_id`, `enrolled_at`) VALUES
(1, 1, '2026-12-10 11:55:44'),
(1, 2, '2026-12-10 11:55:44'),
(1, 4, '2026-12-10 11:55:44'),
(1, 5, '2026-12-10 11:55:44'),
(1, 8, '2026-12-10 11:55:44'),
(1, 129, '2026-12-10 11:55:44'),
(1, 130, '2026-12-10 11:55:44'),
(1, 131, '2026-12-10 11:55:44'),
(2, 1, '2026-12-10 11:55:44'),
(2, 2, '2026-12-10 11:55:44'),
(2, 4, '2026-12-10 11:55:44'),
(2, 5, '2026-12-10 11:55:44'),
(2, 8, '2026-12-10 11:55:44'),
(2, 129, '2026-12-10 11:55:44'),
(2, 130, '2026-12-10 11:55:44'),
(3, 1, '2026-12-10 11:55:44'),
(3, 2, '2026-12-10 11:55:44'),
(3, 4, '2026-12-10 11:55:44'),
(3, 5, '2026-12-10 11:55:44'),
(3, 8, '2026-12-10 11:55:44'),
(3, 129, '2026-12-10 11:55:44'),
(3, 130, '2026-12-10 11:55:44'),
(3, 131, '2026-12-10 11:55:44'),
(3, 132, '2026-12-10 11:55:44'),
(3, 133, '2026-12-10 11:55:44'),
(4, 1, '2026-12-10 11:55:44'),
(4, 2, '2026-12-10 11:55:44'),
(4, 4, '2026-12-10 11:55:44'),
(4, 5, '2026-12-10 11:55:44'),
(4, 8, '2026-12-10 11:55:44'),
(4, 129, '2026-12-10 11:55:44'),
(5, 9, '2026-12-10 11:55:44'),
(5, 31, '2026-12-10 11:55:44'),
(5, 32, '2026-12-10 11:55:44'),
(5, 33, '2026-12-10 11:55:44'),
(5, 34, '2026-12-10 11:55:44'),
(5, 35, '2026-12-10 11:55:44'),
(5, 36, '2026-12-10 11:55:44'),
(5, 37, '2026-12-10 11:55:44'),
(6, 50, '2026-12-10 11:55:44'),
(6, 51, '2026-12-10 11:55:44'),
(6, 52, '2026-12-10 11:55:44'),
(6, 53, '2026-12-10 11:55:44'),
(6, 54, '2026-12-10 11:55:44'),
(7, 10, '2026-12-10 11:55:44'),
(7, 60, '2026-12-10 11:55:44'),
(7, 61, '2026-12-10 11:55:44'),
(7, 62, '2026-12-10 11:55:44'),
(7, 63, '2026-12-10 11:55:44'),
(7, 64, '2026-12-10 11:55:44'),
(7, 65, '2026-12-10 11:55:44'),
(7, 66, '2026-12-10 11:55:44'),
(7, 67, '2026-12-10 11:55:44'),
(8, 144, '2026-12-10 11:55:44'),
(8, 145, '2026-12-10 11:55:44'),
(8, 146, '2026-12-10 11:55:44'),
(8, 147, '2026-12-10 11:55:44'),
(8, 148, '2026-12-10 11:55:44'),
(8, 149, '2026-12-10 11:55:44'),
(9, 194, '2026-12-10 11:55:44'),
(9, 195, '2026-12-10 11:55:44'),
(9, 196, '2026-12-10 11:55:44'),
(9, 197, '2026-12-10 11:55:44'),
(9, 198, '2026-12-10 11:55:44'),
(9, 199, '2026-12-10 11:55:44'),
(9, 200, '2026-12-10 11:55:44'),
(10, 6, '2026-12-10 11:55:44'),
(10, 254, '2026-12-10 11:55:44'),
(10, 255, '2026-12-10 11:55:44'),
(10, 256, '2026-12-10 11:55:44'),
(10, 257, '2026-12-10 11:55:44'),
(10, 258, '2026-12-10 11:55:44'),
(10, 259, '2026-12-10 11:55:44'),
(10, 260, '2026-12-10 11:55:44'),
(15, 1, '2026-12-22 06:43:13'),
(15, 2, '2026-12-22 06:43:13'),
(15, 4, '2026-12-22 06:43:13');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `departments`
--

CREATE TABLE `departments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `code` varchar(20) NOT NULL COMMENT 'Mã khoa',
  `name` varchar(150) NOT NULL COMMENT 'Tên khoa / viện',
  `head_lecturer_id` bigint(20) UNSIGNED DEFAULT NULL COMMENT 'Trưởng khoa phụ trách (tối đa 1 người / khoa)',
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `departments`
--

INSERT INTO `departments` (`id`, `code`, `name`, `head_lecturer_id`, `status`, `created_at`, `updated_at`) VALUES
(1, 'CK', 'Khoa Cơ khí', 8, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(2, 'CKDL', 'Khoa Cơ khí động lực', 9, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(3, 'DDT', 'Khoa Điện – Điện tử', 10, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(4, 'CNTT', 'Khoa Công nghệ thông tin', 2, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(5, 'CHHTP', 'Khoa Công nghệ hóa học và Thực phẩm', 11, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(6, 'CNTT_TT', 'Khoa Công nghệ thời trang', 12, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(7, 'KTTC', 'Khoa Kinh tế – Tài chính', 7, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(8, 'QTKD', 'Khoa Quản trị kinh doanh', 13, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(9, 'NN', 'Khoa Ngoại ngữ', 6, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(10, 'DLDV', 'Khoa Du lịch – Dịch vụ', 14, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `lecturers`
--

CREATE TABLE `lecturers` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `department_id` bigint(20) UNSIGNED DEFAULT NULL,
  `position` enum('Giảng viên','Trưởng khoa') NOT NULL DEFAULT 'Giảng viên'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `lecturers`
--

INSERT INTO `lecturers` (`id`, `user_id`, `department_id`, `position`) VALUES
(1, 2, 4, 'Giảng viên'),
(2, 3, 4, 'Trưởng khoa'),
(3, 4, 4, 'Giảng viên'),
(4, 5, 4, 'Giảng viên'),
(5, 6, 4, 'Giảng viên'),
(6, 7, 9, 'Trưởng khoa'),
(7, 8, 7, 'Trưởng khoa'),
(8, 9, 1, 'Trưởng khoa'),
(9, 10, 2, 'Trưởng khoa'),
(10, 11, 3, 'Trưởng khoa'),
(11, 12, 5, 'Trưởng khoa'),
(12, 13, 6, 'Trưởng khoa'),
(13, 14, 8, 'Trưởng khoa'),
(14, 15, 10, 'Trưởng khoa'),
(15, 16, 1, 'Giảng viên'),
(16, 17, 1, 'Giảng viên'),
(17, 18, 2, 'Giảng viên'),
(18, 19, 2, 'Giảng viên'),
(19, 20, 3, 'Giảng viên'),
(20, 21, 3, 'Giảng viên'),
(21, 22, 4, 'Giảng viên'),
(22, 23, 4, 'Giảng viên'),
(23, 24, 5, 'Giảng viên'),
(24, 25, 5, 'Giảng viên'),
(25, 26, 6, 'Giảng viên'),
(26, 27, 6, 'Giảng viên'),
(27, 28, 7, 'Giảng viên'),
(28, 29, 7, 'Giảng viên'),
(29, 30, 8, 'Giảng viên'),
(30, 31, 8, 'Giảng viên'),
(31, 32, 9, 'Giảng viên'),
(32, 33, 9, 'Giảng viên'),
(33, 34, 10, 'Giảng viên'),
(34, 35, 10, 'Giảng viên');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `lost_found_claims`
--

CREATE TABLE `lost_found_claims` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `post_id` bigint(20) UNSIGNED NOT NULL,
  `claimant_student_id` bigint(20) UNSIGNED NOT NULL,
  `verification_note` text NOT NULL,
  `contact_phone` varchar(20) NOT NULL,
  `status` enum('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  `verify_code` varchar(10) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `resolved_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `lost_found_claim_messages`
--

CREATE TABLE `lost_found_claim_messages` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `claim_id` bigint(20) UNSIGNED NOT NULL,
  `sender_user_id` bigint(20) UNSIGNED NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `lost_found_posts`
--

CREATE TABLE `lost_found_posts` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `author_user_id` bigint(20) UNSIGNED NOT NULL,
  `post_type` enum('lost','found') NOT NULL,
  `title` varchar(180) NOT NULL,
  `area` varchar(80) NOT NULL,
  `item_category` varchar(80) DEFAULT NULL,
  `event_time_text` varchar(80) DEFAULT NULL,
  `description` text NOT NULL,
  `contact_phone` varchar(20) DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `handover_mode` enum('SELF_HOLD','OFFICE_HOLD') NOT NULL DEFAULT 'SELF_HOLD',
  `dispute_status` enum('NONE','OPEN','RESOLVED') NOT NULL DEFAULT 'NONE',
  `dispute_reason` text DEFAULT NULL,
  `dispute_reported_by_user_id` bigint(20) DEFAULT NULL,
  `dispute_resolution_note` text DEFAULT NULL,
  `moderation_status` enum('pending','approved','returned','hidden') NOT NULL DEFAULT 'pending',
  `claimed_by_student_id` bigint(20) UNSIGNED DEFAULT NULL,
  `returned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `lost_found_posts`
--

INSERT INTO `lost_found_posts` (`id`, `author_user_id`, `post_type`, `title`, `area`, `item_category`, `event_time_text`, `description`, `contact_phone`, `image_url`, `handover_mode`, `dispute_status`, `dispute_reason`, `dispute_reported_by_user_id`, `dispute_resolution_note`, `moderation_status`, `claimed_by_student_id`, `returned_at`, `created_at`, `updated_at`) VALUES
(1, 36, 'lost', 'Ví da màu nâu có thẻ sinh viên', 'Căng-tin', 'Ví / Thẻ SV', 'Hôm nay, 10:15', 'Trong ví có CCCD, thẻ sinh viên và một số giấy tờ xe. Ai nhặt được xin liên hệ hoặc gửi về phòng Công tác Sinh viên.', NULL, 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=500&auto=format&fit=crop&q=80', 'SELF_HOLD', 'NONE', NULL, NULL, NULL, 'pending', NULL, NULL, '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(2, 37, 'found', 'Cục sạc Laptop Asus Type-C', 'Thư viện', 'Điện thoại / Laptop', 'Hôm qua, 16:30', 'Nhặt được cục sạc Asus Type-C 65W ở dãy bàn gần cửa sổ tầng 3. Đã gửi lại ở quầy thủ thư thư viện.', NULL, 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&auto=format&fit=crop&q=80', 'SELF_HOLD', 'NONE', NULL, NULL, NULL, 'approved', NULL, NULL, '2026-12-10 11:55:43', '2026-12-22 11:43:25'),
(3, 39, 'lost', 'Chùm chìa khóa xe máy có móc gấu bông', 'Bãi xe', 'Chìa khóa / Xe', '2 ngày trước', 'Chùm có 3 chìa khóa Honda và 1 thẻ từ thang máy màu xanh dương, gắn móc khóa gấu bông nhỏ màu nâu.', NULL, 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=500&auto=format&fit=crop&q=80', 'SELF_HOLD', 'NONE', NULL, NULL, NULL, 'pending', NULL, NULL, '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(4, 40, 'found', 'Tai nghe Bluetooth AirPods Pro trắng', 'Nhà B', 'Điện thoại / Laptop', '3 ngày trước', 'Nhặt được hộp sạc AirPods Pro màu trắng ở bàn đầu dãy bên trái sau ca học sáng, đã bàn giao văn phòng khoa.', NULL, 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&auto=format&fit=crop&q=80', 'SELF_HOLD', 'NONE', NULL, NULL, NULL, 'returned', NULL, NULL, '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(5, 41, 'lost', 'Bình giữ nhiệt Lock&Lock màu xanh navy', 'Nhà B', 'Đồ cá nhân khác', 'Hôm qua, 11:45', 'Để quên bình nước Lock&Lock 500ml dưới ngăn bàn dãy giữa sau giờ Thực hành lập trình.', NULL, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&auto=format&fit=crop&q=80', 'SELF_HOLD', 'NONE', NULL, NULL, NULL, 'approved', NULL, NULL, '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(6, 43, 'lost', 'Thẻ sinh viên & Áo khoác dù xanh đen', 'Bãi xe', 'Đồ cá nhân khác', '4 ngày trước', 'Làm rơi khi lấy xe ra về chiều tuần trước. Đã liên hệ bảo vệ cổng B và nhận lại đầy đủ đồ.', NULL, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&auto=format&fit=crop&q=80', 'SELF_HOLD', 'NONE', NULL, NULL, NULL, 'returned', NULL, NULL, '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(9, 231, 'lost', 'hello', 'Khu A', NULL, NULL, 'đẹp', '0928 818 211', '/uploads/e104a170-868c-49ec-bda8-0235cafb5721.jpg', 'SELF_HOLD', 'NONE', NULL, NULL, NULL, 'approved', NULL, NULL, '2026-12-22 05:01:09', '2026-12-22 05:01:31');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `market_posts`
--

CREATE TABLE `market_posts` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `author_user_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(180) NOT NULL,
  `category` varchar(80) NOT NULL,
  `price_vnd` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `price_label` varchar(60) DEFAULT NULL,
  `item_condition` varchar(60) DEFAULT NULL,
  `description` text NOT NULL,
  `contact_phone` varchar(20) DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `moderation_status` enum('pending','approved','sold') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `market_posts`
--

INSERT INTO `market_posts` (`id`, `author_user_id`, `title`, `category`, `price_vnd`, `price_label`, `item_condition`, `description`, `contact_phone`, `image_url`, `moderation_status`, `created_at`, `updated_at`) VALUES
(1, 36, 'Bộ Giáo trình Lập trình Di Động & Web', 'Giáo trình', 50000, '50.000 đ', NULL, 'Trọn bộ 3 cuốn giáo trình Lập trình Di động, Thiết kế Web và Cơ sở dữ liệu. Sách còn sạch đẹp.', NULL, 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=80', 'pending', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(2, 37, 'Máy tính Casio FX-580 VNX còn mới 95%', 'Đồ điện tử', 280000, '280.000 đ', NULL, 'Máy tính chính hãng có tem chống giả, phím bấm nhạy, màn hình rõ nét.', NULL, 'https://images.unsplash.com/photo-1584679109597-c656b19974c9?w=500&auto=format&fit=crop&q=80', 'approved', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(3, 39, 'Đèn học chống cận Rạng Đông + Bóng LED', 'Đồ gia dụng', 70000, '70.000 đ', NULL, 'Đèn bàn học ánh sáng vàng dịu mắt, khớp xoay linh hoạt, kèm sẵn bóng LED 5W.', NULL, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&auto=format&fit=crop&q=80', 'pending', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(4, 40, 'Bàn phím cơ DareU EK87 Blue Switch', 'Đồ điện tử', 220000, '220.000 đ', NULL, 'Bàn phím cơ TKL nhỏ gọn, đèn LED Rainbow hoạt động bình thường, không liệt phím nào.', NULL, 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=80', 'approved', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(5, 41, 'Kệ sách gỗ mini 3 tầng để bàn', 'Đồ gia dụng', 95000, '95.000 đ', NULL, 'Kệ gỗ MDF phủ melamine chống ẩm, kích thước 40x20x45cm, để vừa sách giáo trình.', NULL, 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=500&auto=format&fit=crop&q=80', 'sold', '2026-12-10 11:55:43', '2026-12-22 08:43:43'),
(6, 43, 'Giáo trình Mạng máy tính & An toàn thông tin', 'Giáo trình', 40000, '40.000 đ', NULL, 'Sách bản in chính thức của nhà xuất bản, còn mới 90%, phù hợp cho sinh viên ngành CNTT.', NULL, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500&auto=format&fit=crop&q=80', 'sold', '2026-12-10 11:55:43', '2026-12-22 08:43:43');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `notifications`
--

CREATE TABLE `notifications` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `target_role` enum('ADMIN','LECTURER','STUDENT') NOT NULL DEFAULT 'ADMIN',
  `title` varchar(255) NOT NULL,
  `target_route` varchar(120) DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `notifications`
--

INSERT INTO `notifications` (`id`, `target_role`, `title`, `target_route`, `is_read`, `created_at`) VALUES
(1, 'ADMIN', '12 sinh viên vừa quét QR môn Thực hành lập trình di động', '/admin/attendance', 0, '2026-12-10 11:55:43'),
(2, 'ADMIN', 'Có tin báo mất Ví da màu nâu tại Căng-tin Tòa B cần duyệt', '/admin/lost-found?tab=pending', 0, '2026-12-10 11:55:43'),
(3, 'ADMIN', 'Bài thanh lý Bộ Giáo trình Lập trình Di Động & Web đang đợi duyệt', '/admin/market?tab=pending', 0, '2026-12-10 11:55:43'),
(4, 'ADMIN', 'Có 20 tài khoản sinh viên & 20 giảng viên mới đang chờ phê duyệt', '/admin/students?tab=pending', 0, '2026-12-10 11:55:43');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `schedules`
--

CREATE TABLE `schedules` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `course_class_id` bigint(20) UNSIGNED DEFAULT NULL,
  `subject_id` bigint(20) UNSIGNED NOT NULL,
  `department_id` bigint(20) UNSIGNED NOT NULL,
  `lecturer_id` bigint(20) UNSIGNED DEFAULT NULL,
  `proctor2_lecturer_id` bigint(20) UNSIGNED DEFAULT NULL,
  `schedule_type` enum('regular_class','makeup_class','exam') NOT NULL,
  `building` varchar(80) NOT NULL,
  `room` varchar(40) NOT NULL,
  `day_of_week` tinyint(3) UNSIGNED DEFAULT NULL,
  `from_period` tinyint(3) UNSIGNED DEFAULT NULL,
  `to_period` tinyint(3) UNSIGNED DEFAULT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `exam_format` varchar(60) DEFAULT NULL,
  `exam_duration_minutes` smallint(5) UNSIGNED DEFAULT NULL,
  `status` enum('active','canceled') NOT NULL DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `schedules`
--

INSERT INTO `schedules` (`id`, `course_class_id`, `subject_id`, `department_id`, `lecturer_id`, `proctor2_lecturer_id`, `schedule_type`, `building`, `room`, `day_of_week`, `from_period`, `to_period`, `start_time`, `end_time`, `start_date`, `end_date`, `exam_format`, `exam_duration_minutes`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 4, 1, NULL, 'regular_class', 'Nhà A', 'A205', 3, 1, 5, '07:30:00', '11:30:00', '2026-12-10', '2027-02-08', NULL, NULL, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(2, 1, 1, 4, 1, NULL, 'regular_class', 'Nhà A', 'A205', 3, 6, 10, '12:30:00', '16:30:00', '2026-12-10', '2027-02-08', NULL, NULL, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(3, 2, 2, 4, 2, NULL, 'regular_class', 'Nhà B', 'B302', 5, 1, 4, '07:30:00', '10:45:00', '2026-12-10', '2027-02-08', NULL, NULL, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(4, 3, 3, 4, 3, NULL, 'regular_class', 'Nhà B', 'B204', 3, 1, 3, '07:30:00', '09:30:00', '2026-12-10', '2027-02-08', NULL, NULL, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(5, 4, 4, 4, 4, 3, 'exam', 'Nhà C', 'C101', NULL, NULL, NULL, '09:00:00', '10:30:00', '2026-12-24', '2026-12-24', 'Thực hành máy', 90, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(11, 15, 12, 9, 6, NULL, 'regular_class', 'Khu A', 'A101', 3, 6, 10, '12:30:00', '16:30:00', '2026-12-22', '2027-01-05', NULL, NULL, 'active', '2026-12-21 23:57:46', '2026-12-21 23:57:46'),
(12, 9, 11, 7, 7, NULL, 'regular_class', 'Khu A', 'A202', 3, 10, 15, '15:45:00', '21:15:00', '2026-12-22', '2027-01-05', NULL, NULL, 'active', '2026-12-22 03:23:46', '2026-12-22 03:23:46');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `schedule_cancellations`
--

CREATE TABLE `schedule_cancellations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `schedule_id` bigint(20) UNSIGNED NOT NULL,
  `canceled_date` date NOT NULL,
  `reason` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `students`
--

CREATE TABLE `students` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `department_id` bigint(20) UNSIGNED DEFAULT NULL,
  `administrative_class_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `students`
--

INSERT INTO `students` (`id`, `user_id`, `department_id`, `administrative_class_id`) VALUES
(1, 36, 4, 11),
(2, 37, 4, 11),
(3, 38, 7, NULL),
(4, 39, 4, 12),
(5, 40, 4, 11),
(6, 41, 9, 24),
(7, 42, 8, NULL),
(8, 43, 4, 12),
(9, 44, 1, 1),
(10, 45, 3, 4),
(11, 46, 1, NULL),
(12, 47, 1, NULL),
(13, 48, 2, NULL),
(14, 49, 2, NULL),
(15, 50, 3, NULL),
(16, 51, 3, NULL),
(17, 52, 4, NULL),
(18, 53, 4, NULL),
(19, 54, 5, NULL),
(20, 55, 5, NULL),
(21, 56, 6, NULL),
(22, 57, 6, NULL),
(23, 58, 7, NULL),
(24, 59, 7, NULL),
(25, 60, 8, NULL),
(26, 61, 8, NULL),
(27, 62, 9, NULL),
(28, 63, 9, NULL),
(29, 64, 10, NULL),
(30, 65, 10, NULL),
(31, 66, 1, 1),
(32, 67, 1, 1),
(33, 68, 1, 1),
(34, 69, 1, 1),
(35, 70, 1, 1),
(36, 71, 1, 1),
(37, 72, 1, 1),
(38, 73, 1, 1),
(39, 74, 1, 1),
(40, 75, 1, 2),
(41, 76, 1, 2),
(42, 77, 1, 2),
(43, 78, 1, 2),
(44, 79, 1, 2),
(45, 80, 1, 2),
(46, 81, 1, 2),
(47, 82, 1, 2),
(48, 83, 1, 2),
(49, 84, 1, 2),
(50, 85, 2, 3),
(51, 86, 2, 3),
(52, 87, 2, 3),
(53, 88, 2, 3),
(54, 89, 2, 3),
(55, 90, 2, 3),
(56, 91, 2, 3),
(57, 92, 2, 3),
(58, 93, 2, 3),
(59, 94, 2, 3),
(60, 95, 3, 4),
(61, 96, 3, 4),
(62, 97, 3, 4),
(63, 98, 3, 4),
(64, 99, 3, 4),
(65, 100, 3, 4),
(66, 101, 3, 4),
(67, 102, 3, 4),
(68, 103, 3, 4),
(69, 104, 3, 5),
(70, 105, 3, 5),
(71, 106, 3, 5),
(72, 107, 3, 5),
(73, 108, 3, 5),
(74, 109, 3, 5),
(75, 110, 3, 5),
(76, 111, 3, 5),
(77, 112, 3, 5),
(78, 113, 3, 5),
(79, 114, 3, 6),
(80, 115, 3, 6),
(81, 116, 3, 6),
(82, 117, 3, 6),
(83, 118, 3, 6),
(84, 119, 3, 6),
(85, 120, 3, 6),
(86, 121, 3, 6),
(87, 122, 3, 6),
(88, 123, 3, 6),
(89, 124, 3, 7),
(90, 125, 3, 7),
(91, 126, 3, 7),
(92, 127, 3, 7),
(93, 128, 3, 7),
(94, 129, 3, 7),
(95, 130, 3, 7),
(96, 131, 3, 7),
(97, 132, 3, 7),
(98, 133, 3, 7),
(99, 134, 3, 8),
(100, 135, 3, 8),
(101, 136, 3, 8),
(102, 137, 3, 8),
(103, 138, 3, 8),
(104, 139, 3, 8),
(105, 140, 3, 8),
(106, 141, 3, 8),
(107, 142, 3, 8),
(108, 143, 3, 8),
(109, 144, 3, 9),
(110, 145, 3, 9),
(111, 146, 3, 9),
(112, 147, 3, 9),
(113, 148, 3, 9),
(114, 149, 3, 9),
(115, 150, 3, 9),
(116, 151, 3, 9),
(117, 152, 3, 9),
(118, 153, 3, 9),
(119, 154, 3, 10),
(120, 155, 3, 10),
(121, 156, 3, 10),
(122, 157, 3, 10),
(123, 158, 3, 10),
(124, 159, 3, 10),
(125, 160, 3, 10),
(126, 161, 3, 10),
(127, 162, 3, 10),
(128, 163, 3, 10),
(129, 164, 4, 11),
(130, 165, 4, 11),
(131, 166, 4, 11),
(132, 167, 4, 11),
(133, 168, 4, 11),
(134, 169, 4, 11),
(135, 170, 4, 11),
(136, 171, 4, 12),
(137, 172, 4, 12),
(138, 173, 4, 12),
(139, 174, 4, 12),
(140, 175, 4, 12),
(141, 176, 4, 12),
(142, 177, 4, 12),
(143, 178, 4, 12),
(144, 179, 5, 13),
(145, 180, 5, 13),
(146, 181, 5, 13),
(147, 182, 5, 13),
(148, 183, 5, 13),
(149, 184, 5, 13),
(150, 185, 5, 13),
(151, 186, 5, 13),
(152, 187, 5, 13),
(153, 188, 5, 13),
(154, 189, 6, 14),
(155, 190, 6, 14),
(156, 191, 6, 14),
(157, 192, 6, 14),
(158, 193, 6, 14),
(159, 194, 6, 14),
(160, 195, 6, 14),
(161, 196, 6, 14),
(162, 197, 6, 14),
(163, 198, 6, 14),
(164, 199, 6, 15),
(165, 200, 6, 15),
(166, 201, 6, 15),
(167, 202, 6, 15),
(168, 203, 6, 15),
(169, 204, 6, 15),
(170, 205, 6, 15),
(171, 206, 6, 15),
(172, 207, 6, 15),
(173, 208, 6, 15),
(174, 209, 6, 16),
(175, 210, 6, 16),
(176, 211, 6, 16),
(177, 212, 6, 16),
(178, 213, 6, 16),
(179, 214, 6, 16),
(180, 215, 6, 16),
(181, 216, 6, 16),
(182, 217, 6, 16),
(183, 218, 6, 16),
(184, 219, 6, 17),
(185, 220, 6, 17),
(186, 221, 6, 17),
(187, 222, 6, 17),
(188, 223, 6, 17),
(189, 224, 6, 17),
(190, 225, 6, 17),
(191, 226, 6, 17),
(192, 227, 6, 17),
(193, 228, 6, 17),
(194, 229, 7, 18),
(195, 230, 7, 18),
(196, 231, 7, 18),
(197, 232, 7, 18),
(198, 233, 7, 18),
(199, 234, 7, 18),
(200, 235, 7, 18),
(201, 236, 7, 18),
(202, 237, 7, 18),
(203, 238, 7, 18),
(204, 239, 7, 19),
(205, 240, 7, 19),
(206, 241, 7, 19),
(207, 242, 7, 19),
(208, 243, 7, 19),
(209, 244, 7, 19),
(210, 245, 7, 19),
(211, 246, 7, 19),
(212, 247, 7, 19),
(213, 248, 7, 19),
(214, 249, 8, 20),
(215, 250, 8, 20),
(216, 251, 8, 20),
(217, 252, 8, 20),
(218, 253, 8, 20),
(219, 254, 8, 20),
(220, 255, 8, 20),
(221, 256, 8, 20),
(222, 257, 8, 20),
(223, 258, 8, 20),
(224, 259, 8, 21),
(225, 260, 8, 21),
(226, 261, 8, 21),
(227, 262, 8, 21),
(228, 263, 8, 21),
(229, 264, 8, 21),
(230, 265, 8, 21),
(231, 266, 8, 21),
(232, 267, 8, 21),
(233, 268, 8, 21),
(234, 269, 8, 22),
(235, 270, 8, 22),
(236, 271, 8, 22),
(237, 272, 8, 22),
(238, 273, 8, 22),
(239, 274, 8, 22),
(240, 275, 8, 22),
(241, 276, 8, 22),
(242, 277, 8, 22),
(243, 278, 8, 22),
(244, 279, 8, 23),
(245, 280, 8, 23),
(246, 281, 8, 23),
(247, 282, 8, 23),
(248, 283, 8, 23),
(249, 284, 8, 23),
(250, 285, 8, 23),
(251, 286, 8, 23),
(252, 287, 8, 23),
(253, 288, 8, 23),
(254, 289, 9, 24),
(255, 290, 9, 24),
(256, 291, 9, 24),
(257, 292, 9, 24),
(258, 293, 9, 24),
(259, 294, 9, 24),
(260, 295, 9, 24),
(261, 296, 9, 24),
(262, 297, 9, 24),
(263, 298, 9, 25),
(264, 299, 9, 25),
(265, 300, 9, 25),
(266, 301, 9, 25),
(267, 302, 9, 25),
(268, 303, 9, 25),
(269, 304, 9, 25),
(270, 305, 9, 25),
(271, 306, 9, 25),
(272, 307, 9, 25),
(273, 308, 9, 26),
(274, 309, 9, 26),
(275, 310, 9, 26),
(276, 311, 9, 26),
(277, 312, 9, 26),
(278, 313, 9, 26),
(279, 314, 9, 26),
(280, 315, 9, 26),
(281, 316, 9, 26),
(282, 317, 9, 26),
(283, 318, 10, 27),
(284, 319, 10, 27),
(285, 320, 10, 27),
(286, 321, 10, 27),
(287, 322, 10, 27),
(288, 323, 10, 27),
(289, 324, 10, 27),
(290, 325, 10, 27),
(291, 326, 10, 27),
(292, 327, 10, 27),
(293, 328, 10, 28),
(294, 329, 10, 28),
(295, 330, 10, 28),
(296, 331, 10, 28),
(297, 332, 10, 28),
(298, 333, 10, 28),
(299, 334, 10, 28),
(300, 335, 10, 28),
(301, 336, 10, 28),
(302, 337, 10, 28),
(303, 338, 10, 29),
(304, 339, 10, 29),
(305, 340, 10, 29),
(306, 341, 10, 29),
(307, 342, 10, 29),
(308, 343, 10, 29),
(309, 344, 10, 29),
(310, 345, 10, 29),
(311, 346, 10, 29),
(312, 347, 10, 29),
(314, 349, 4, 11);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `subjects`
--

CREATE TABLE `subjects` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `code` varchar(30) NOT NULL,
  `name` varchar(150) NOT NULL,
  `credits` tinyint(3) UNSIGNED NOT NULL DEFAULT 3,
  `department_id` bigint(20) UNSIGNED NOT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `subjects`
--

INSERT INTO `subjects` (`id`, `code`, `name`, `credits`, `department_id`, `status`, `created_at`, `updated_at`) VALUES
(1, 'INT1401', 'Thực hành lập trình di động', 3, 4, 'active', '2026-12-10 11:55:43', '2026-12-15 05:20:50'),
(2, 'INT1402', 'Lập trình Java nâng cao (Spring Boot)', 3, 4, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(3, 'INT1403', 'Kiến trúc & Thiết kế Phần mềm', 3, 4, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(4, 'INT1101', 'Nhập môn lập trình', 3, 4, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(5, 'INT1205', 'Cấu trúc dữ liệu & Giải thuật', 4, 4, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(6, 'MEC1101', 'Cơ kỹ thuật & Nguyên lý máy', 3, 1, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(7, 'AUT2101', 'Kết cấu & Động lực học ô tô', 3, 2, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(8, 'ELE1102', 'Kỹ thuật điện tử & Vi điều khiển', 3, 3, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(9, 'FOD1101', 'Công nghệ chế biến thực phẩm', 3, 5, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(10, 'FAS1101', 'Thiết kế rập & Công nghệ may', 3, 6, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(11, 'ECO2101', 'Kinh tế vi mô & Tài chính doanh nghiệp', 3, 7, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(12, 'ENG1102', 'Tiếng Anh thương mại quốc tế', 2, 9, 'active', '2026-12-10 11:55:43', '2026-12-10 11:55:43');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `code` varchar(30) NOT NULL COMMENT 'Mã đăng nhập / MSSV / Mã GV / Mã Admin',
  `full_name` varchar(120) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL COMMENT 'BCrypt hash cho Spring Security',
  `phone` varchar(20) DEFAULT NULL,
  `role` enum('ADMIN','LECTURER','STUDENT') NOT NULL,
  `status` enum('active','pending','locked') NOT NULL DEFAULT 'pending',
  `avatar_color` varchar(20) NOT NULL DEFAULT '#4f46e5',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `users`
--

INSERT INTO `users` (`id`, `code`, `full_name`, `email`, `password_hash`, `phone`, `role`, `status`, `avatar_color`, `created_at`, `updated_at`) VALUES
(1, 'AD00001', 'Ban Quản Trị Hệ Thống', 'admin@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0901 000 111', 'ADMIN', 'active', '#dc2626', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(2, 'GV00188', 'Nguyễn Văn A', 'nguyenvana@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0903 112 233', 'LECTURER', 'active', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(3, 'GV00012', 'Nguyễn Văn B', 'truongkhoa.cntt@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0908 666 999', 'LECTURER', 'active', '#1e293b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(4, 'GV00210', 'Nguyễn Văn C', 'nguyenvanc@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0905 210 310', 'LECTURER', 'active', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(5, 'GV00215', 'Nguyễn Văn D', 'nguyenvand@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0905 215 315', 'LECTURER', 'active', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(6, 'GV00220', 'Nguyễn Văn E', 'nguyenvane@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0905 220 320', 'LECTURER', 'active', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(7, 'GV00205', 'Lê Thị Thu Hà', 'truongkhoa.nn@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0909 345 112', 'LECTURER', 'active', '#1e293b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(8, 'GV00019', 'Phạm Hoàng Long', 'truongkhoa.kttc@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0902 888 777', 'LECTURER', 'active', '#1e293b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(9, 'GV00301', 'Trần Minh Tuấn', 'truongkhoa.ck@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0903 301 001', 'LECTURER', 'active', '#1e293b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(10, 'GV00302', 'Võ Thành Công', 'truongkhoa.ckdl@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0903 302 002', 'LECTURER', 'active', '#1e293b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(11, 'GV00303', 'Huỳnh Tấn Lực', 'truongkhoa.ddt@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0903 303 003', 'LECTURER', 'active', '#1e293b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(12, 'GV00304', 'Đoàn Thị Mai Anh', 'truongkhoa.chhtp@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0903 304 004', 'LECTURER', 'active', '#1e293b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(13, 'GV00305', 'Nguyễn Ngọc Bảo Trâm', 'truongkhoa.cntttt@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0903 305 005', 'LECTURER', 'active', '#1e293b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(14, 'GV00306', 'Lý Quang Huy', 'truongkhoa.qtkd@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0903 306 006', 'LECTURER', 'active', '#1e293b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(15, 'GV00307', 'Phan Thị Kim Ngân', 'truongkhoa.dldv@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0903 307 007', 'LECTURER', 'active', '#1e293b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(16, 'GV00401', 'Trần Quốc Hùng', 'gv.pending01@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 401 001', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(17, 'GV00402', 'Lê Hoàng Phúc', 'gv.pending02@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 402 002', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(18, 'GV00403', 'Phạm Đức Tài', 'gv.pending03@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 403 003', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(19, 'GV00404', 'Nguyễn Hải Đăng', 'gv.pending04@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 404 004', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(20, 'GV00405', 'Vũ Minh Trí', 'gv.pending05@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 405 005', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(21, 'GV00406', 'Đặng Quốc Khánh', 'gv.pending06@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 406 006', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(22, 'GV00407', 'Hoàng Anh Tuấn', 'gv.pending07@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 407 007', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(23, 'GV00408', 'Bùi Thị Thanh Xuân', 'gv.pending08@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 408 008', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(24, 'GV00409', 'Đỗ Thị Bích Ngọc', 'gv.pending09@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 409 009', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(25, 'GV00410', 'Ngô Quang Vinh', 'gv.pending10@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 410 010', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(26, 'GV00411', 'Trịnh Thị Kim Chi', 'gv.pending11@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 411 011', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(27, 'GV00412', 'Dương Ngọc Diệp', 'gv.pending12@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 412 012', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(28, 'GV00413', 'Cao Minh Hiếu', 'gv.pending13@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 413 013', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(29, 'GV00414', 'Lương Thị Hồng Nhung', 'gv.pending14@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 414 014', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(30, 'GV00415', 'Tạ Đức Mạnh', 'gv.pending15@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 415 015', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(31, 'GV00416', 'Mai Phương Thảo', 'gv.pending16@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 416 016', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(32, 'GV00417', 'Nguyễn Thị Lan Hương', 'gv.pending17@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 417 017', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(33, 'GV00418', 'Trần Gia Huy', 'gv.pending18@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 418 018', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(34, 'GV00419', 'Lê Ngọc Minh Anh', 'gv.pending19@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 419 019', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(35, 'GV00420', 'Võ Hoàng Nam', 'gv.pending20@school.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0904 420 020', 'LECTURER', 'pending', '#f59e0b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(36, '21050189', 'Nguyễn Văn An', 'an.nv2105@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0912 345 678', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(37, '21050234', 'Trần Thị Mai', 'mai.tt2105@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0988 765 432', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(38, '21050999', 'Hoàng Minh Đức', 'duc.hm2105@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0977 111 222', 'STUDENT', 'active', '#64748b', '2026-12-10 11:55:43', '2026-12-15 05:20:12'),
(39, '21050311', 'Vũ Thị Hương Giang', 'giang.vth2105@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0918 223 344', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(40, '21050445', 'Bùi Tấn Phát', 'phat.bt2105@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0936 778 899', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(41, '21050719', 'Nguyễn Ngọc Linh', 'linh.nn2105@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0945 123 789', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(42, '21050882', 'Trịnh Công Sơn', 'son.tc2105@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0966 445 221', 'STUDENT', 'locked', '#64748b', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(43, '21050934', 'Đặng Thị Thanh Trúc', 'truc.dtt2105@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0978 654 321', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(44, '21051001', 'Lê Quốc Khánh', 'khanh.lq2105@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0911 223 344', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(45, '21051002', 'Phạm Minh Quân', 'quan.pm2105@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0911 334 455', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(46, '22050001', 'Nguyễn Hữu Phước', 'sv.pending01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 001', 'STUDENT', 'pending', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(47, '22050002', 'Trần Trọng Nghĩa', 'sv.pending02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 002', 'STUDENT', 'pending', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(48, '22050003', 'Lê Thành Đạt', 'sv.pending03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 003', 'STUDENT', 'pending', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(49, '22050004', 'Phạm Gia Thịnh', 'sv.pending04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 004', 'STUDENT', 'pending', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(50, '22050005', 'Hoàng Tuấn Kiệt', 'sv.pending05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 005', 'STUDENT', 'pending', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(51, '22050006', 'Vũ Nhật Minh', 'sv.pending06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 006', 'STUDENT', 'pending', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(52, '22050007', 'Lê Minh Khôi', 'sv.pending07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 007', 'STUDENT', 'pending', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(53, '22050008', 'Đỗ Gia Bảo', 'sv.pending08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 008', 'STUDENT', 'pending', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(54, '22050009', 'Bùi Thảo Nhi', 'sv.pending09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 009', 'STUDENT', 'pending', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(55, '22050010', 'Ngô Thanh Tâm', 'sv.pending10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 010', 'STUDENT', 'pending', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(56, '22050011', 'Đặng Bảo Ngọc', 'sv.pending11@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 011', 'STUDENT', 'pending', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(57, '22050012', 'Huỳnh Tường Vy', 'sv.pending12@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 012', 'STUDENT', 'pending', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(58, '22050013', 'Phạm Thảo Vy', 'sv.pending13@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 013', 'STUDENT', 'pending', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(59, '22050014', 'Trần Minh Thư', 'sv.pending14@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 014', 'STUDENT', 'pending', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(60, '22050015', 'Nguyễn Khắc Duy', 'sv.pending15@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 015', 'STUDENT', 'pending', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(61, '22050016', 'Lý Hoàng Yến', 'sv.pending16@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 016', 'STUDENT', 'pending', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(62, '22050017', 'Phan Ngọc Trâm', 'sv.pending17@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 017', 'STUDENT', 'pending', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(63, '22050018', 'Đinh Quang Vinh', 'sv.pending18@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 018', 'STUDENT', 'pending', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(64, '22050019', 'Tô Khánh Linh', 'sv.pending19@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 019', 'STUDENT', 'pending', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(65, '22050020', 'Cao Thùy Dương', 'sv.pending20@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 000 020', 'STUDENT', 'pending', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(66, '2301002', 'Đặng Thanh Ngọc', 'sv.l01.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0911 562 174', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(67, '2301003', 'Hồ Hữu Trí', 'sv.l01.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0911 569 211', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(68, '2301004', 'Nguyễn Ngọc An', 'sv.l01.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0911 576 248', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(69, '2301005', 'Phạm Gia Huy', 'sv.l01.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0911 583 285', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(70, '2301006', 'Đặng Minh Phát', 'sv.l01.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0911 590 322', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(71, '2301007', 'Hồ Anh Tú', 'sv.l01.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0911 597 359', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(72, '2301008', 'Nguyễn Văn Chi', 'sv.l01.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0911 604 396', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(73, '2301009', 'Phạm Quang Linh', 'sv.l01.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0911 611 433', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(74, '2301010', 'Đặng Bảo Quân', 'sv.l01.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0911 618 470', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(75, '2302001', 'Hồ Hoàng Phát', 'sv.l02.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0912 625 137', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(76, '2302002', 'Nguyễn Đức Tú', 'sv.l02.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0912 632 174', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(77, '2302003', 'Phạm Thị Chi', 'sv.l02.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0912 639 211', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(78, '2302004', 'Đặng Thanh Linh', 'sv.l02.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0912 646 248', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(79, '2302005', 'Hồ Hữu Quân', 'sv.l02.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0912 653 285', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(80, '2302006', 'Nguyễn Ngọc Vinh', 'sv.l02.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0912 660 322', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(81, '2302007', 'Phạm Gia Giang', 'sv.l02.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0912 667 359', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(82, '2302008', 'Đặng Minh Mai', 'sv.l02.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0912 674 396', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(83, '2302009', 'Hồ Anh Thảo', 'sv.l02.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0912 681 433', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(84, '2302010', 'Nguyễn Văn Yến', 'sv.l02.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0912 688 470', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(85, '2303001', 'Phạm Quang Vinh', 'sv.l03.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0913 695 137', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(86, '2303002', 'Đặng Bảo Giang', 'sv.l03.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0913 702 174', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(87, '2303003', 'Hồ Hoàng Mai', 'sv.l03.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0913 709 211', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(88, '2303004', 'Nguyễn Đức Thảo', 'sv.l03.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0913 716 248', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(89, '2303005', 'Phạm Thị Yến', 'sv.l03.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0913 723 285', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(90, '2303006', 'Đặng Thanh Hải', 'sv.l03.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0913 730 322', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(91, '2303007', 'Hồ Hữu Ngọc', 'sv.l03.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0913 737 359', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(92, '2303008', 'Nguyễn Ngọc Trí', 'sv.l03.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0913 744 396', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(93, '2303009', 'Phạm Gia An', 'sv.l03.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0913 751 433', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(94, '2303010', 'Đặng Minh Huy', 'sv.l03.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0913 758 470', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(95, '2304002', 'Hồ Anh Hân', 'sv.l04.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0914 765 174', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(96, '2304003', 'Nguyễn Văn Nhi', 'sv.l04.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0914 772 211', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(97, '2304004', 'Phạm Quang Trúc', 'sv.l04.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0914 779 248', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(98, '2304005', 'Đặng Bảo Bình', 'sv.l04.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0914 786 285', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(99, '2304006', 'Hồ Hoàng Khánh', 'sv.l04.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0914 793 322', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(100, '2304007', 'Nguyễn Đức Phúc', 'sv.l04.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0914 800 359', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(101, '2304008', 'Phạm Thị Tùng', 'sv.l04.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0914 807 396', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(102, '2304009', 'Đặng Thanh Dũng', 'sv.l04.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0914 814 433', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(103, '2304010', 'Hồ Hữu Long', 'sv.l04.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0914 821 470', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(104, '2305001', 'Nguyễn Ngọc Khánh', 'sv.l05.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0915 828 137', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(105, '2305002', 'Phạm Gia Phúc', 'sv.l05.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0915 835 174', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(106, '2305003', 'Đặng Minh Tùng', 'sv.l05.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0915 842 211', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(107, '2305004', 'Hồ Anh Dũng', 'sv.l05.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0915 849 248', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(108, '2305005', 'Nguyễn Văn Long', 'sv.l05.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0915 856 285', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(109, '2305006', 'Phạm Quang Tâm', 'sv.l05.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0915 863 322', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(110, '2305007', 'Đặng Bảo Vy', 'sv.l05.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0915 870 359', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(111, '2305008', 'Hồ Hoàng Hà', 'sv.l05.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0915 877 396', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(112, '2305009', 'Nguyễn Đức Nam', 'sv.l05.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0915 884 433', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(113, '2305010', 'Phạm Thị Trang', 'sv.l05.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0915 891 470', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(114, '2306001', 'Đặng Thanh Tâm', 'sv.l06.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0916 898 137', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(115, '2306002', 'Hồ Hữu Vy', 'sv.l06.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0916 905 174', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(116, '2306003', 'Nguyễn Ngọc Hà', 'sv.l06.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0916 912 211', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(117, '2306004', 'Phạm Gia Nam', 'sv.l06.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0916 919 248', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(118, '2306005', 'Đặng Minh Trang', 'sv.l06.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0916 926 285', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(119, '2306006', 'Hồ Anh Kiệt', 'sv.l06.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0916 933 322', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(120, '2306007', 'Nguyễn Văn Hân', 'sv.l06.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0916 940 359', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(121, '2306008', 'Phạm Quang Nhi', 'sv.l06.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0916 947 396', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(122, '2306009', 'Đặng Bảo Trúc', 'sv.l06.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0916 954 433', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(123, '2306010', 'Hồ Hoàng Bình', 'sv.l06.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0916 961 470', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(124, '2307001', 'Nguyễn Đức Kiệt', 'sv.l07.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0917 968 137', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(125, '2307002', 'Phạm Thị Hân', 'sv.l07.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0917 975 174', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(126, '2307003', 'Đặng Thanh Nhi', 'sv.l07.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0917 982 211', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(127, '2307004', 'Hồ Hữu Trúc', 'sv.l07.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0917 989 248', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(128, '2307005', 'Nguyễn Ngọc Bình', 'sv.l07.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0917 996 285', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(129, '2307006', 'Phạm Gia Khánh', 'sv.l07.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0917 104 322', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(130, '2307007', 'Đặng Minh Phúc', 'sv.l07.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0917 111 359', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(131, '2307008', 'Hồ Anh Tùng', 'sv.l07.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0917 118 396', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(132, '2307009', 'Nguyễn Văn Dũng', 'sv.l07.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0917 125 433', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(133, '2307010', 'Phạm Quang Long', 'sv.l07.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0917 132 470', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(134, '2308001', 'Đặng Bảo Khánh', 'sv.l08.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0918 139 137', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(135, '2308002', 'Hồ Hoàng Phúc', 'sv.l08.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0918 146 174', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(136, '2308003', 'Nguyễn Đức Tùng', 'sv.l08.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0918 153 211', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(137, '2308004', 'Phạm Thị Dũng', 'sv.l08.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0918 160 248', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(138, '2308005', 'Đặng Thanh Long', 'sv.l08.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0918 167 285', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(139, '2308006', 'Hồ Hữu Tâm', 'sv.l08.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0918 174 322', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(140, '2308007', 'Nguyễn Ngọc Vy', 'sv.l08.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0918 181 359', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(141, '2308008', 'Phạm Gia Hà', 'sv.l08.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0918 188 396', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(142, '2308009', 'Đặng Minh Nam', 'sv.l08.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0918 195 433', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(143, '2308010', 'Hồ Anh Trang', 'sv.l08.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0918 202 470', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(144, '2309001', 'Nguyễn Văn Tâm', 'sv.l09.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0919 209 137', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(145, '2309002', 'Phạm Quang Vy', 'sv.l09.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0919 216 174', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(146, '2309003', 'Đặng Bảo Hà', 'sv.l09.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0919 223 211', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(147, '2309004', 'Hồ Hoàng Nam', 'sv.l09.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0919 230 248', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(148, '2309005', 'Nguyễn Đức Trang', 'sv.l09.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0919 237 285', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(149, '2309006', 'Phạm Thị Kiệt', 'sv.l09.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0919 244 322', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(150, '2309007', 'Đặng Thanh Hân', 'sv.l09.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0919 251 359', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(151, '2309008', 'Hồ Hữu Nhi', 'sv.l09.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0919 258 396', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(152, '2309009', 'Nguyễn Ngọc Trúc', 'sv.l09.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0919 265 433', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(153, '2309010', 'Phạm Gia Bình', 'sv.l09.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0919 272 470', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(154, '2310001', 'Đặng Minh Kiệt', 'sv.l10.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0920 279 137', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(155, '2310002', 'Hồ Anh Hân', 'sv.l10.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0920 286 174', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(156, '2310003', 'Nguyễn Văn Nhi', 'sv.l10.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0920 293 211', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(157, '2310004', 'Phạm Quang Trúc', 'sv.l10.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0920 300 248', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(158, '2310005', 'Đặng Bảo Bình', 'sv.l10.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0920 307 285', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(159, '2310006', 'Hồ Hoàng Khánh', 'sv.l10.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0920 314 322', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(160, '2310007', 'Nguyễn Đức Phúc', 'sv.l10.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0920 321 359', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(161, '2310008', 'Phạm Thị Tùng', 'sv.l10.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0920 328 396', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(162, '2310009', 'Đặng Thanh Dũng', 'sv.l10.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0920 335 433', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(163, '2310010', 'Hồ Hữu Long', 'sv.l10.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0920 342 470', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(164, '2311004', 'Nguyễn Ngọc Mai', 'sv.l11.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0921 349 248', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(165, '2311005', 'Phạm Gia Thảo', 'sv.l11.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0921 356 285', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(166, '2311006', 'Đặng Minh Yến', 'sv.l11.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0921 363 322', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(167, '2311007', 'Hồ Anh Hải', 'sv.l11.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0921 370 359', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(168, '2311008', 'Nguyễn Văn Ngọc', 'sv.l11.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0921 377 396', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(169, '2311009', 'Phạm Quang Trí', 'sv.l11.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0921 384 433', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(170, '2311010', 'Đặng Bảo An', 'sv.l11.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0921 391 470', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(171, '2312003', 'Hồ Hoàng An', 'sv.l12.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0922 398 211', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(172, '2312004', 'Nguyễn Đức Huy', 'sv.l12.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0922 405 248', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(173, '2312005', 'Phạm Thị Phát', 'sv.l12.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0922 412 285', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(174, '2312006', 'Đặng Thanh Tú', 'sv.l12.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0922 419 322', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(175, '2312007', 'Hồ Hữu Chi', 'sv.l12.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0922 426 359', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(176, '2312008', 'Nguyễn Ngọc Linh', 'sv.l12.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0922 433 396', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(177, '2312009', 'Phạm Gia Quân', 'sv.l12.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0922 440 433', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(178, '2312010', 'Đặng Minh Vinh', 'sv.l12.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0922 447 470', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(179, '2313001', 'Hồ Anh Tú', 'sv.l13.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0923 454 137', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(180, '2313002', 'Nguyễn Văn Chi', 'sv.l13.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0923 461 174', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(181, '2313003', 'Phạm Quang Linh', 'sv.l13.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0923 468 211', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(182, '2313004', 'Đặng Bảo Quân', 'sv.l13.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0923 475 248', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(183, '2313005', 'Hồ Hoàng Vinh', 'sv.l13.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0923 482 285', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(184, '2313006', 'Nguyễn Đức Giang', 'sv.l13.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0923 489 322', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(185, '2313007', 'Phạm Thị Mai', 'sv.l13.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0923 496 359', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(186, '2313008', 'Đặng Thanh Thảo', 'sv.l13.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0923 503 396', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(187, '2313009', 'Hồ Hữu Yến', 'sv.l13.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0923 510 433', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(188, '2313010', 'Nguyễn Ngọc Hải', 'sv.l13.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0923 517 470', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(189, '2314001', 'Phạm Gia Giang', 'sv.l14.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0924 524 137', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(190, '2314002', 'Đặng Minh Mai', 'sv.l14.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0924 531 174', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(191, '2314003', 'Hồ Anh Thảo', 'sv.l14.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0924 538 211', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(192, '2314004', 'Nguyễn Văn Yến', 'sv.l14.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0924 545 248', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(193, '2314005', 'Phạm Quang Hải', 'sv.l14.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0924 552 285', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(194, '2314006', 'Đặng Bảo Ngọc', 'sv.l14.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0924 559 322', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(195, '2314007', 'Hồ Hoàng Trí', 'sv.l14.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0924 566 359', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(196, '2314008', 'Nguyễn Đức An', 'sv.l14.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0924 573 396', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(197, '2314009', 'Phạm Thị Huy', 'sv.l14.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0924 580 433', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(198, '2314010', 'Đặng Thanh Phát', 'sv.l14.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0924 587 470', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(199, '2315001', 'Hồ Hữu Ngọc', 'sv.l15.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0925 594 137', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(200, '2315002', 'Nguyễn Ngọc Trí', 'sv.l15.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0925 601 174', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(201, '2315003', 'Phạm Gia An', 'sv.l15.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0925 608 211', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(202, '2315004', 'Đặng Minh Huy', 'sv.l15.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0925 615 248', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(203, '2315005', 'Hồ Anh Phát', 'sv.l15.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0925 622 285', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(204, '2315006', 'Nguyễn Văn Tú', 'sv.l15.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0925 629 322', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(205, '2315007', 'Phạm Quang Chi', 'sv.l15.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0925 636 359', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(206, '2315008', 'Đặng Bảo Linh', 'sv.l15.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0925 643 396', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(207, '2315009', 'Hồ Hoàng Quân', 'sv.l15.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0925 650 433', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(208, '2315010', 'Nguyễn Đức Vinh', 'sv.l15.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0925 657 470', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(209, '2316001', 'Phạm Thị Tú', 'sv.l16.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0926 664 137', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(210, '2316002', 'Đặng Thanh Chi', 'sv.l16.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0926 671 174', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(211, '2316003', 'Hồ Hữu Linh', 'sv.l16.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0926 678 211', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(212, '2316004', 'Nguyễn Ngọc Quân', 'sv.l16.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0926 685 248', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(213, '2316005', 'Phạm Gia Vinh', 'sv.l16.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0926 692 285', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(214, '2316006', 'Đặng Minh Giang', 'sv.l16.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0926 699 322', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(215, '2316007', 'Hồ Anh Mai', 'sv.l16.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0926 706 359', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(216, '2316008', 'Nguyễn Văn Thảo', 'sv.l16.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0926 713 396', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(217, '2316009', 'Phạm Quang Yến', 'sv.l16.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0926 720 433', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(218, '2316010', 'Đặng Bảo Hải', 'sv.l16.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0926 727 470', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(219, '2317001', 'Hồ Hoàng Giang', 'sv.l17.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0927 734 137', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(220, '2317002', 'Nguyễn Đức Mai', 'sv.l17.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0927 741 174', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(221, '2317003', 'Phạm Thị Thảo', 'sv.l17.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0927 748 211', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(222, '2317004', 'Đặng Thanh Yến', 'sv.l17.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0927 755 248', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(223, '2317005', 'Hồ Hữu Hải', 'sv.l17.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0927 762 285', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(224, '2317006', 'Nguyễn Ngọc Ngọc', 'sv.l17.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0927 769 322', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(225, '2317007', 'Phạm Gia Trí', 'sv.l17.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0927 776 359', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(226, '2317008', 'Đặng Minh An', 'sv.l17.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0927 783 396', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43');
INSERT INTO `users` (`id`, `code`, `full_name`, `email`, `password_hash`, `phone`, `role`, `status`, `avatar_color`, `created_at`, `updated_at`) VALUES
(227, '2317009', 'Hồ Anh Huy', 'sv.l17.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0927 790 433', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(228, '2317010', 'Nguyễn Văn Phát', 'sv.l17.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0927 797 470', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(229, '2318001', 'Phạm Quang Ngọc', 'sv.l18.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0928 804 137', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(230, '2318002', 'Đặng Bảo Trí', 'sv.l18.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0928 811 174', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(231, '2318003', 'Hồ Hoàng An', 'sv.l18.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0928 818 211', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(232, '2318004', 'Nguyễn Đức Huy', 'sv.l18.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0928 825 248', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(233, '2318005', 'Phạm Thị Phát', 'sv.l18.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0928 832 285', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(234, '2318006', 'Đặng Thanh Tú', 'sv.l18.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0928 839 322', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(235, '2318007', 'Hồ Hữu Chi', 'sv.l18.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0928 846 359', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(236, '2318008', 'Nguyễn Ngọc Linh', 'sv.l18.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0928 853 396', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(237, '2318009', 'Phạm Gia Quân', 'sv.l18.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0928 860 433', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(238, '2318010', 'Đặng Minh Vinh', 'sv.l18.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0928 867 470', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(239, '2319001', 'Hồ Anh Tú', 'sv.l19.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0929 874 137', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(240, '2319002', 'Nguyễn Văn Chi', 'sv.l19.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0929 881 174', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(241, '2319003', 'Phạm Quang Linh', 'sv.l19.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0929 888 211', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(242, '2319004', 'Đặng Bảo Quân', 'sv.l19.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0929 895 248', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(243, '2319005', 'Hồ Hoàng Vinh', 'sv.l19.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0929 902 285', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(244, '2319006', 'Nguyễn Đức Giang', 'sv.l19.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0929 909 322', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(245, '2319007', 'Phạm Thị Mai', 'sv.l19.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0929 916 359', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(246, '2319008', 'Đặng Thanh Thảo', 'sv.l19.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0929 923 396', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(247, '2319009', 'Hồ Hữu Yến', 'sv.l19.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0929 930 433', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(248, '2319010', 'Nguyễn Ngọc Hải', 'sv.l19.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0929 937 470', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(249, '2320001', 'Phạm Gia Giang', 'sv.l20.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0930 944 137', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(250, '2320002', 'Đặng Minh Mai', 'sv.l20.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0930 951 174', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(251, '2320003', 'Hồ Anh Thảo', 'sv.l20.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0930 958 211', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(252, '2320004', 'Nguyễn Văn Yến', 'sv.l20.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0930 965 248', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(253, '2320005', 'Phạm Quang Hải', 'sv.l20.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0930 972 285', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(254, '2320006', 'Đặng Bảo Ngọc', 'sv.l20.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0930 979 322', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(255, '2320007', 'Hồ Hoàng Trí', 'sv.l20.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0930 986 359', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(256, '2320008', 'Nguyễn Đức An', 'sv.l20.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0930 993 396', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(257, '2320009', 'Phạm Thị Huy', 'sv.l20.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0930 101 433', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(258, '2320010', 'Đặng Thanh Phát', 'sv.l20.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0930 108 470', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(259, '2321001', 'Hồ Hữu Ngọc', 'sv.l21.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 115 137', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(260, '2321002', 'Nguyễn Ngọc Trí', 'sv.l21.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 122 174', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(261, '2321003', 'Phạm Gia An', 'sv.l21.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 129 211', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(262, '2321004', 'Đặng Minh Huy', 'sv.l21.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 136 248', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(263, '2321005', 'Hồ Anh Phát', 'sv.l21.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 143 285', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(264, '2321006', 'Nguyễn Văn Tú', 'sv.l21.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 150 322', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(265, '2321007', 'Phạm Quang Chi', 'sv.l21.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 157 359', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(266, '2321008', 'Đặng Bảo Linh', 'sv.l21.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 164 396', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(267, '2321009', 'Hồ Hoàng Quân', 'sv.l21.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 171 433', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(268, '2321010', 'Nguyễn Đức Vinh', 'sv.l21.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0931 178 470', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(269, '2322001', 'Phạm Thị Tú', 'sv.l22.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0932 185 137', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(270, '2322002', 'Đặng Thanh Chi', 'sv.l22.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0932 192 174', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(271, '2322003', 'Hồ Hữu Linh', 'sv.l22.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0932 199 211', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(272, '2322004', 'Nguyễn Ngọc Quân', 'sv.l22.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0932 206 248', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(273, '2322005', 'Phạm Gia Vinh', 'sv.l22.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0932 213 285', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(274, '2322006', 'Đặng Minh Giang', 'sv.l22.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0932 220 322', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(275, '2322007', 'Hồ Anh Mai', 'sv.l22.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0932 227 359', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(276, '2322008', 'Nguyễn Văn Thảo', 'sv.l22.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0932 234 396', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(277, '2322009', 'Phạm Quang Yến', 'sv.l22.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0932 241 433', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(278, '2322010', 'Đặng Bảo Hải', 'sv.l22.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0932 248 470', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(279, '2323001', 'Hồ Hoàng Giang', 'sv.l23.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0933 255 137', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(280, '2323002', 'Nguyễn Đức Mai', 'sv.l23.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0933 262 174', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(281, '2323003', 'Phạm Thị Thảo', 'sv.l23.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0933 269 211', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(282, '2323004', 'Đặng Thanh Yến', 'sv.l23.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0933 276 248', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(283, '2323005', 'Hồ Hữu Hải', 'sv.l23.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0933 283 285', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(284, '2323006', 'Nguyễn Ngọc Ngọc', 'sv.l23.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0933 290 322', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(285, '2323007', 'Phạm Gia Trí', 'sv.l23.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0933 297 359', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(286, '2323008', 'Đặng Minh An', 'sv.l23.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0933 304 396', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(287, '2323009', 'Hồ Anh Huy', 'sv.l23.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0933 311 433', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(288, '2323010', 'Nguyễn Văn Phát', 'sv.l23.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0933 318 470', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(289, '2324002', 'Phạm Quang Nhi', 'sv.l24.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0934 325 174', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(290, '2324003', 'Đặng Bảo Trúc', 'sv.l24.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0934 332 211', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(291, '2324004', 'Hồ Hoàng Bình', 'sv.l24.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0934 339 248', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(292, '2324005', 'Nguyễn Đức Khánh', 'sv.l24.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0934 346 285', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(293, '2324006', 'Phạm Thị Phúc', 'sv.l24.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0934 353 322', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(294, '2324007', 'Đặng Thanh Tùng', 'sv.l24.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0934 360 359', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(295, '2324008', 'Hồ Hữu Dũng', 'sv.l24.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0934 367 396', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(296, '2324009', 'Nguyễn Ngọc Long', 'sv.l24.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0934 374 433', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(297, '2324010', 'Phạm Gia Tâm', 'sv.l24.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0934 381 470', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(298, '2325001', 'Đặng Minh Phúc', 'sv.l25.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0935 388 137', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(299, '2325002', 'Hồ Anh Tùng', 'sv.l25.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0935 395 174', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(300, '2325003', 'Nguyễn Văn Dũng', 'sv.l25.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0935 402 211', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(301, '2325004', 'Phạm Quang Long', 'sv.l25.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0935 409 248', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(302, '2325005', 'Đặng Bảo Tâm', 'sv.l25.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0935 416 285', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(303, '2325006', 'Hồ Hoàng Vy', 'sv.l25.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0935 423 322', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(304, '2325007', 'Nguyễn Đức Hà', 'sv.l25.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0935 430 359', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(305, '2325008', 'Phạm Thị Nam', 'sv.l25.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0935 437 396', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(306, '2325009', 'Đặng Thanh Trang', 'sv.l25.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0935 444 433', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(307, '2325010', 'Hồ Hữu Kiệt', 'sv.l25.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0935 451 470', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(308, '2326001', 'Nguyễn Ngọc Vy', 'sv.l26.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0936 458 137', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(309, '2326002', 'Phạm Gia Hà', 'sv.l26.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0936 465 174', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(310, '2326003', 'Đặng Minh Nam', 'sv.l26.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0936 472 211', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(311, '2326004', 'Hồ Anh Trang', 'sv.l26.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0936 479 248', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(312, '2326005', 'Nguyễn Văn Kiệt', 'sv.l26.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0936 486 285', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(313, '2326006', 'Phạm Quang Hân', 'sv.l26.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0936 493 322', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(314, '2326007', 'Đặng Bảo Nhi', 'sv.l26.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0936 500 359', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(315, '2326008', 'Hồ Hoàng Trúc', 'sv.l26.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0936 507 396', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(316, '2326009', 'Nguyễn Đức Bình', 'sv.l26.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0936 514 433', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(317, '2326010', 'Phạm Thị Khánh', 'sv.l26.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0936 521 470', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(318, '2327001', 'Đặng Thanh Hân', 'sv.l27.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0937 528 137', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(319, '2327002', 'Hồ Hữu Nhi', 'sv.l27.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0937 535 174', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(320, '2327003', 'Nguyễn Ngọc Trúc', 'sv.l27.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0937 542 211', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(321, '2327004', 'Phạm Gia Bình', 'sv.l27.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0937 549 248', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(322, '2327005', 'Đặng Minh Khánh', 'sv.l27.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0937 556 285', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(323, '2327006', 'Hồ Anh Phúc', 'sv.l27.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0937 563 322', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(324, '2327007', 'Nguyễn Văn Tùng', 'sv.l27.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0937 570 359', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(325, '2327008', 'Phạm Quang Dũng', 'sv.l27.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0937 577 396', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(326, '2327009', 'Đặng Bảo Long', 'sv.l27.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0937 584 433', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(327, '2327010', 'Hồ Hoàng Tâm', 'sv.l27.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0937 591 470', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(328, '2328001', 'Nguyễn Đức Phúc', 'sv.l28.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0938 598 137', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(329, '2328002', 'Phạm Thị Tùng', 'sv.l28.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0938 605 174', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(330, '2328003', 'Đặng Thanh Dũng', 'sv.l28.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0938 612 211', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(331, '2328004', 'Hồ Hữu Long', 'sv.l28.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0938 619 248', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(332, '2328005', 'Nguyễn Ngọc Tâm', 'sv.l28.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0938 626 285', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(333, '2328006', 'Phạm Gia Vy', 'sv.l28.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0938 633 322', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(334, '2328007', 'Đặng Minh Hà', 'sv.l28.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0938 640 359', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(335, '2328008', 'Hồ Anh Nam', 'sv.l28.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0938 647 396', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(336, '2328009', 'Nguyễn Văn Trang', 'sv.l28.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0938 654 433', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(337, '2328010', 'Phạm Quang Kiệt', 'sv.l28.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0938 661 470', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(338, '2329001', 'Đặng Bảo Vy', 'sv.l29.01@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0939 668 137', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(339, '2329002', 'Hồ Hoàng Hà', 'sv.l29.02@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0939 675 174', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(340, '2329003', 'Nguyễn Đức Nam', 'sv.l29.03@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0939 682 211', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(341, '2329004', 'Phạm Thị Trang', 'sv.l29.04@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0939 689 248', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(342, '2329005', 'Đặng Thanh Kiệt', 'sv.l29.05@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0939 696 285', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(343, '2329006', 'Hồ Hữu Hân', 'sv.l29.06@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0939 703 322', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(344, '2329007', 'Nguyễn Ngọc Nhi', 'sv.l29.07@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0939 710 359', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(345, '2329008', 'Phạm Gia Trúc', 'sv.l29.08@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0939 717 396', 'STUDENT', 'active', '#4f46e5', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(346, '2329009', 'Đặng Minh Bình', 'sv.l29.09@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0939 724 433', 'STUDENT', 'active', '#10b981', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(347, '2329010', 'Hồ Anh Khánh', 'sv.l29.10@student.edu.vn', '$2a$10$J4nPzGlrFmUJJr/csS1TF.XrRnnjTi/rC3NfZWDYooD/aOvFgZ2Vm', '0939 731 470', 'STUDENT', 'active', '#0ea5e9', '2026-12-10 11:55:43', '2026-12-10 11:55:43'),
(349, '26123455', 'TEST DANGKY', 'testdk@student.vn', '$2a$10$mMWH.TlXe6iFlRGDcVaU6.37BZiVLWyjLEYYqsDmw2qZw8gm6hxsi', '0901234567', 'STUDENT', 'active', '#2563eb', '2026-12-22 01:25:46', '2026-12-22 01:28:50');

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `administrative_classes`
--
ALTER TABLE `administrative_classes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_admin_classes_code` (`code`),
  ADD KEY `idx_ac_department` (`department_id`),
  ADD KEY `idx_ac_advisor` (`advisor_lecturer_id`);

--
-- Chỉ mục cho bảng `attendance_records`
--
ALTER TABLE `attendance_records`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_att_record` (`session_id`,`student_id`),
  ADD KEY `idx_ar_student` (`student_id`);

--
-- Chỉ mục cho bảng `attendance_sessions`
--
ALTER TABLE `attendance_sessions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_att_session_slot` (`course_class_id`,`session_date`,`from_period`,`to_period`),
  ADD KEY `idx_att_session_date` (`session_date`),
  ADD KEY `fk_as_schedule` (`schedule_id`);

--
-- Chỉ mục cho bảng `course_classes`
--
ALTER TABLE `course_classes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_course_classes_code` (`code`),
  ADD KEY `idx_cc_subject` (`subject_id`),
  ADD KEY `idx_cc_department` (`department_id`),
  ADD KEY `idx_cc_lecturer` (`lecturer_id`);

--
-- Chỉ mục cho bảng `course_class_students`
--
ALTER TABLE `course_class_students`
  ADD PRIMARY KEY (`course_class_id`,`student_id`),
  ADD KEY `idx_ccs_student` (`student_id`);

--
-- Chỉ mục cho bảng `departments`
--
ALTER TABLE `departments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_departments_code` (`code`),
  ADD UNIQUE KEY `uq_departments_head_lecturer` (`head_lecturer_id`);

--
-- Chỉ mục cho bảng `lecturers`
--
ALTER TABLE `lecturers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_lecturers_user` (`user_id`),
  ADD KEY `idx_lecturers_department` (`department_id`),
  ADD KEY `idx_lecturers_position` (`position`);

--
-- Chỉ mục cho bảng `lost_found_claims`
--
ALTER TABLE `lost_found_claims`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_lfc_post` (`post_id`),
  ADD KEY `fk_lfc_student` (`claimant_student_id`);

--
-- Chỉ mục cho bảng `lost_found_claim_messages`
--
ALTER TABLE `lost_found_claim_messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_lf_claim_msg_claim` (`claim_id`,`created_at`),
  ADD KEY `fk_lf_claim_msg_sender` (`sender_user_id`);

--
-- Chỉ mục cho bảng `lost_found_posts`
--
ALTER TABLE `lost_found_posts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_lf_status` (`moderation_status`),
  ADD KEY `idx_lf_area` (`area`),
  ADD KEY `fk_lf_author` (`author_user_id`);

--
-- Chỉ mục cho bảng `market_posts`
--
ALTER TABLE `market_posts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_mk_status` (`moderation_status`),
  ADD KEY `idx_mk_category` (`category`),
  ADD KEY `fk_mk_author` (`author_user_id`);

--
-- Chỉ mục cho bảng `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_notif_role_read` (`target_role`,`is_read`);

--
-- Chỉ mục cho bảng `schedules`
--
ALTER TABLE `schedules`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_schedules_date_range` (`start_date`,`end_date`),
  ADD KEY `idx_schedules_course_class` (`course_class_id`),
  ADD KEY `fk_sch_subject` (`subject_id`),
  ADD KEY `fk_sch_department` (`department_id`),
  ADD KEY `fk_sch_lecturer` (`lecturer_id`),
  ADD KEY `fk_sch_proctor2` (`proctor2_lecturer_id`);

--
-- Chỉ mục cho bảng `schedule_cancellations`
--
ALTER TABLE `schedule_cancellations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_schedule_cancel_date` (`schedule_id`,`canceled_date`);

--
-- Chỉ mục cho bảng `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_students_user` (`user_id`),
  ADD KEY `idx_students_department` (`department_id`),
  ADD KEY `idx_students_admin_class` (`administrative_class_id`);

--
-- Chỉ mục cho bảng `subjects`
--
ALTER TABLE `subjects`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_subjects_code` (`code`),
  ADD KEY `idx_subjects_department` (`department_id`);

--
-- Chỉ mục cho bảng `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_users_code` (`code`),
  ADD UNIQUE KEY `uq_users_email` (`email`),
  ADD KEY `idx_users_role_status` (`role`,`status`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `administrative_classes`
--
ALTER TABLE `administrative_classes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT cho bảng `attendance_records`
--
ALTER TABLE `attendance_records`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT cho bảng `attendance_sessions`
--
ALTER TABLE `attendance_sessions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT cho bảng `course_classes`
--
ALTER TABLE `course_classes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT cho bảng `departments`
--
ALTER TABLE `departments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT cho bảng `lecturers`
--
ALTER TABLE `lecturers`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT cho bảng `lost_found_claims`
--
ALTER TABLE `lost_found_claims`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT cho bảng `lost_found_claim_messages`
--
ALTER TABLE `lost_found_claim_messages`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT cho bảng `lost_found_posts`
--
ALTER TABLE `lost_found_posts`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT cho bảng `market_posts`
--
ALTER TABLE `market_posts`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT cho bảng `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT cho bảng `schedules`
--
ALTER TABLE `schedules`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT cho bảng `schedule_cancellations`
--
ALTER TABLE `schedule_cancellations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `students`
--
ALTER TABLE `students`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=316;

--
-- AUTO_INCREMENT cho bảng `subjects`
--
ALTER TABLE `subjects`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT cho bảng `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=351;

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `administrative_classes`
--
ALTER TABLE `administrative_classes`
  ADD CONSTRAINT `fk_ac_advisor` FOREIGN KEY (`advisor_lecturer_id`) REFERENCES `lecturers` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_ac_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`);

--
-- Các ràng buộc cho bảng `attendance_records`
--
ALTER TABLE `attendance_records`
  ADD CONSTRAINT `fk_ar_session` FOREIGN KEY (`session_id`) REFERENCES `attendance_sessions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_ar_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `attendance_sessions`
--
ALTER TABLE `attendance_sessions`
  ADD CONSTRAINT `fk_as_course_class` FOREIGN KEY (`course_class_id`) REFERENCES `course_classes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_as_schedule` FOREIGN KEY (`schedule_id`) REFERENCES `schedules` (`id`) ON DELETE SET NULL;

--
-- Các ràng buộc cho bảng `course_classes`
--
ALTER TABLE `course_classes`
  ADD CONSTRAINT `fk_cc_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  ADD CONSTRAINT `fk_cc_lecturer` FOREIGN KEY (`lecturer_id`) REFERENCES `lecturers` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_cc_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`);

--
-- Các ràng buộc cho bảng `course_class_students`
--
ALTER TABLE `course_class_students`
  ADD CONSTRAINT `fk_ccs_course_class` FOREIGN KEY (`course_class_id`) REFERENCES `course_classes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_ccs_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `departments`
--
ALTER TABLE `departments`
  ADD CONSTRAINT `fk_departments_head_lecturer` FOREIGN KEY (`head_lecturer_id`) REFERENCES `lecturers` (`id`) ON DELETE SET NULL;

--
-- Các ràng buộc cho bảng `lecturers`
--
ALTER TABLE `lecturers`
  ADD CONSTRAINT `fk_lecturers_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_lecturers_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `lost_found_claims`
--
ALTER TABLE `lost_found_claims`
  ADD CONSTRAINT `fk_lfc_post` FOREIGN KEY (`post_id`) REFERENCES `lost_found_posts` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_lfc_student` FOREIGN KEY (`claimant_student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `lost_found_claim_messages`
--
ALTER TABLE `lost_found_claim_messages`
  ADD CONSTRAINT `fk_lf_claim_msg_claim` FOREIGN KEY (`claim_id`) REFERENCES `lost_found_claims` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_lf_claim_msg_sender` FOREIGN KEY (`sender_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `lost_found_posts`
--
ALTER TABLE `lost_found_posts`
  ADD CONSTRAINT `fk_lf_author` FOREIGN KEY (`author_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `market_posts`
--
ALTER TABLE `market_posts`
  ADD CONSTRAINT `fk_mk_author` FOREIGN KEY (`author_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `schedules`
--
ALTER TABLE `schedules`
  ADD CONSTRAINT `fk_sch_course_class` FOREIGN KEY (`course_class_id`) REFERENCES `course_classes` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_sch_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  ADD CONSTRAINT `fk_sch_lecturer` FOREIGN KEY (`lecturer_id`) REFERENCES `lecturers` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_sch_proctor2` FOREIGN KEY (`proctor2_lecturer_id`) REFERENCES `lecturers` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_sch_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`);

--
-- Các ràng buộc cho bảng `schedule_cancellations`
--
ALTER TABLE `schedule_cancellations`
  ADD CONSTRAINT `fk_sc_schedule` FOREIGN KEY (`schedule_id`) REFERENCES `schedules` (`id`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `students`
--
ALTER TABLE `students`
  ADD CONSTRAINT `fk_students_admin_class` FOREIGN KEY (`administrative_class_id`) REFERENCES `administrative_classes` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_students_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_students_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `subjects`
--
ALTER TABLE `subjects`
  ADD CONSTRAINT `fk_subjects_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

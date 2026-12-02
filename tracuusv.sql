-- phpMyAdmin SQL Dump
-- version 5.0.2
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1:3306
-- Thời gian đã tạo: Th12 02, 2026 lúc 09:35 AM
-- Phiên bản máy phục vụ: 5.7.31
-- Phiên bản PHP: 7.3.21

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `tracuusv`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `giang_vien`
--

DROP TABLE IF EXISTS `giang_vien`;
CREATE TABLE IF NOT EXISTS `giang_vien` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ma_gv` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ho_ten` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `so_dien_thoai` varchar(15) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `khoa_id` int(11) DEFAULT NULL,
  `dang_hoat_dong` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `ma_gv` (`ma_gv`),
  KEY `khoa_id` (`khoa_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `khoa`
--

DROP TABLE IF EXISTS `khoa`;
CREATE TABLE IF NOT EXISTS `khoa` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ma_khoa` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ten_khoa` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `dang_hoat_dong` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `ma_khoa` (`ma_khoa`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `khoa`
--

INSERT INTO `khoa` (`id`, `ma_khoa`, `ten_khoa`, `dang_hoat_dong`) VALUES
(3, 'CNTT', 'Khoa Công nghệ Thông tin', 1),
(5, 'KT', 'Khoa Kinh tế và Quản trị', 1),
(6, 'NN', 'Khoa Ngoại ngữ', 1),
(7, 'DTVT', 'Khoa Điện tử Viễn thông', 1);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `lop`
--

DROP TABLE IF EXISTS `lop`;
CREATE TABLE IF NOT EXISTS `lop` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ma_lop` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ten_lop` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nganh_id` int(11) NOT NULL,
  `khoa_hoc` smallint(6) NOT NULL,
  `co_van_id` int(11) DEFAULT NULL,
  `dang_hoat_dong` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `ma_lop` (`ma_lop`),
  KEY `nganh_id` (`nganh_id`),
  KEY `co_van_id` (`co_van_id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `lop`
--

INSERT INTO `lop` (`id`, `ma_lop`, `ten_lop`, `nganh_id`, `khoa_hoc`, `co_van_id`, `dang_hoat_dong`) VALUES
(3, 'D26KTPM01', 'Đại học Kỹ thuật Phần mềm 01', 3, 2026, NULL, 1),
(5, 'D26KTPM02', 'Đại học Kỹ thuật Phần mềm 02', 3, 2026, NULL, 1),
(6, 'D25KHMT01', 'Đại học Khoa học Máy tính 01', 7, 2025, NULL, 1),
(7, 'D25HTTT01', 'Đại học Hệ thống Thông tin 01', 8, 2025, NULL, 1),
(8, 'D24KTPM01', 'Đại học Kỹ thuật Phần mềm K24', 3, 2024, NULL, 1),
(9, 'D26QTKD01', 'Đại học Quản trị Kinh doanh 01', 9, 2026, NULL, 1),
(10, 'D25QTKD02', 'Đại học Quản trị Kinh doanh 02', 9, 2025, NULL, 1),
(11, 'D24TCNH01', 'Đại học Tài chính Ngân hàng 01', 10, 2024, NULL, 1),
(12, 'D26NNA01', 'Đại học Ngôn ngữ Anh 01', 11, 2026, NULL, 1),
(13, 'D25NNNB01', 'Đại học Ngôn ngữ Nhật 01', 12, 2025, NULL, 1),
(14, 'D24KTDC01', 'Đại học Điện tử Viễn thông 01', 13, 2024, NULL, 1),
(15, 'D23KTPM01', 'Đại học Kỹ thuật Phần mềm K23', 3, 2023, NULL, 1);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `nganh`
--

DROP TABLE IF EXISTS `nganh`;
CREATE TABLE IF NOT EXISTS `nganh` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ma_nganh` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ten_nganh` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `khoa_id` int(11) NOT NULL,
  `dang_hoat_dong` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `ma_nganh` (`ma_nganh`),
  KEY `khoa_id` (`khoa_id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `nganh`
--

INSERT INTO `nganh` (`id`, `ma_nganh`, `ten_nganh`, `khoa_id`, `dang_hoat_dong`) VALUES
(3, 'KTPM', 'Kỹ thuật Phần mềm', 3, 1),
(5, 'KTPM2', 'Kỹ thuật', 3, 1),
(7, 'KHMT', 'Khoa học Máy tính', 3, 1),
(8, 'HTTT', 'Hệ thống Thông tin', 3, 1),
(9, 'QTKD', 'Quản trị Kinh doanh', 5, 1),
(10, 'TCNH', 'Tài chính Ngân hàng', 5, 1),
(11, 'NNA', 'Ngôn ngữ Anh', 6, 1),
(12, 'NNNB', 'Ngôn ngữ Nhật', 6, 1),
(13, 'KTDC', 'Kỹ thuật Điện tử Viễn thông', 7, 1);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `phien_dang_nhap`
--

DROP TABLE IF EXISTS `phien_dang_nhap`;
CREATE TABLE IF NOT EXISTS `phien_dang_nhap` (
  `token_hash` binary(32) NOT NULL,
  `tai_khoan_id` int(11) NOT NULL,
  `csrf_token` char(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `het_han_luc` datetime(6) NOT NULL,
  PRIMARY KEY (`token_hash`),
  KEY `ix_phien_het_han` (`het_han_luc`),
  KEY `tai_khoan_id` (`tai_khoan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `phien_dang_nhap`
--

INSERT INTO `phien_dang_nhap` (`token_hash`, `tai_khoan_id`, `csrf_token`, `het_han_luc`) VALUES
(0x305b20cd9b53483f3d178c037cde621088e46b5085ddebee5fdeeba8f0751029, 8, '632fa8bc1bc28e15ce3b8f32c51297df6e658fa88ffc47fa1e88a3209c156c1c', '2026-12-03 00:34:28.000000');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `sinh_vien`
--

DROP TABLE IF EXISTS `sinh_vien`;
CREATE TABLE IF NOT EXISTS `sinh_vien` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `mssv` varchar(15) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ho_ten` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ngay_sinh` date NOT NULL,
  `gioi_tinh` enum('Nam','Nữ','Khác') COLLATE utf8mb4_unicode_ci NOT NULL,
  `noi_sinh` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dan_toc` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ton_giao` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cccd` varchar(12) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ngay_cap_cccd` date DEFAULT NULL,
  `noi_cap_cccd` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_truong` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_ca_nhan` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `so_dien_thoai` varchar(15) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dia_chi_thuong_tru` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dia_chi_tam_tru` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ho_ten_cha` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ho_ten_me` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sdt_phu_huynh` varchar(15) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `anh_dai_dien` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `lop_id` int(11) NOT NULL,
  `he_dao_tao` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Chính quy',
  `ngay_nhap_hoc` date DEFAULT NULL,
  `trang_thai` enum('Đang học','Bảo lưu','Thôi học','Đã tốt nghiệp') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Đang học',
  `tao_luc` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `cap_nhat_luc` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `mssv` (`mssv`),
  UNIQUE KEY `cccd` (`cccd`),
  UNIQUE KEY `email_truong` (`email_truong`),
  KEY `ix_sinh_vien_ho_ten` (`ho_ten`),
  KEY `lop_id` (`lop_id`)
) ENGINE=InnoDB AUTO_INCREMENT=67 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `sinh_vien`
--

INSERT INTO `sinh_vien` (`id`, `mssv`, `ho_ten`, `ngay_sinh`, `gioi_tinh`, `noi_sinh`, `dan_toc`, `ton_giao`, `cccd`, `ngay_cap_cccd`, `noi_cap_cccd`, `email_truong`, `email_ca_nhan`, `so_dien_thoai`, `dia_chi_thuong_tru`, `dia_chi_tam_tru`, `ho_ten_cha`, `ho_ten_me`, `sdt_phu_huynh`, `anh_dai_dien`, `lop_id`, `he_dao_tao`, `ngay_nhap_hoc`, `trang_thai`, `tao_luc`, `cap_nhat_luc`) VALUES
(6, 'SV20260001', 'Nguyễn Minh An', '2005-08-15', 'Nam', 'TP. Hồ Chí Minh', 'Kinh', 'Không', '079205012345', '2021-05-10', 'Cục Cảnh sát QLHC về TTXH', 'sv20260001@truong.edu.vn', 'nguyenminhan.demo@gmail.com', '0901234567', '123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh', '45 Đường Nguyễn Văn Cừ, Quận 5, TP. Hồ Chí Minh', 'Nguyễn Văn Bình', 'Trần Thị Hoa', '0912345678', NULL, 3, 'Chính quy', '2026-09-05', 'Đang học', '2026-12-02 15:47:24.456753', NULL),
(7, 'SV20260002', 'Lê Gia Khang', '2007-03-11', 'Nam', 'Đà Nẵng', 'Kinh', 'Không', '079202100274', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260002@truong.edu.vn', 'sv0002.demo@gmail.com', '0910246914', '6 Đường Trần Hưng Đạo, Đà Nẵng', '14 Đường Nguyễn Văn Cừ, TP. Hồ Chí Minh', 'Lê Văn Hải', 'Phan Thị Linh', '0979802470', NULL, 6, 'Chính quy', '2025-09-05', 'Đang học', '2026-12-02 16:33:32.554522', NULL),
(8, 'SV20260003', 'Phạm Thùy My', '2006-04-16', 'Nữ', 'Cần Thơ', 'Kinh', 'Không', '079203100411', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260003@truong.edu.vn', 'sv0003.demo@gmail.com', '0910370371', '9 Đường Hai Bà Trưng, Cần Thơ', '16 Đường Điện Biên Phủ, TP. Hồ Chí Minh', 'Phạm Văn Huy', 'Vũ Thị Mai', '0979703705', NULL, 7, 'Chính quy', '2025-09-05', 'Đang học', '2026-12-02 16:33:32.559143', NULL),
(9, 'SV20260004', 'Hoàng Hoàng Sơn', '2006-05-21', 'Nam', 'Hải Phòng', 'Kinh', 'Không', '079204100548', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260004@truong.edu.vn', 'sv0004.demo@gmail.com', '0910493828', '12 Đường Lý Thường Kiệt, Hải Phòng', '18 Đường Võ Văn Tần, TP. Hồ Chí Minh', 'Hoàng Văn Khang', 'Võ Thị My', '0979604940', NULL, 8, 'Chính quy', '2024-09-05', 'Đang học', '2026-12-02 16:33:32.561650', NULL),
(10, 'SV20260005', 'Huỳnh Phương Vy', '2007-06-26', 'Nữ', 'Huế', 'Kinh', 'Không', '079205100685', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260005@truong.edu.vn', 'sv0005.demo@gmail.com', '0910617285', '15 Đường Nguyễn Văn Cừ, Huế', '20 Đường Cách Mạng Tháng 8, TP. Hồ Chí Minh', 'Huỳnh Văn Khoa', 'Đặng Thị Ngân', '0979506175', NULL, 9, 'Chính quy', '2026-09-05', 'Đang học', '2026-12-02 16:33:32.567565', NULL),
(11, 'SV20260006', 'Phan Quang Cường', '2007-07-03', 'Nam', 'Đồng Nai', 'Kinh', 'Không', '079206100822', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260006@truong.edu.vn', 'sv0006.demo@gmail.com', '0910740742', '18 Đường Điện Biên Phủ, Đồng Nai', '22 Đường Phan Đình Phùng, TP. Hồ Chí Minh', 'Phan Văn Long', 'Bùi Thị Nhi', '0979407410', NULL, 10, 'Chính quy', '2025-09-05', 'Đang học', '2026-12-02 16:33:32.569559', NULL),
(12, 'SV20260007', 'Vũ Minh Hương', '2005-08-08', 'Nữ', 'Bình Dương', 'Kinh', 'Không', '079200100959', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260007@truong.edu.vn', 'sv0007.demo@gmail.com', '0910864199', '21 Đường Võ Văn Tần, Bình Dương', '24 Đường Lê Lợi, TP. Hồ Chí Minh', 'Vũ Văn Nam', 'Đỗ Thị Oanh', '0979308645', NULL, 11, 'Chất lượng cao', '2024-09-05', 'Bảo lưu', '2026-12-02 16:33:32.571306', NULL),
(13, 'SV20260008', 'Võ Anh Long', '2008-09-13', 'Nam', 'Long An', 'Kinh', 'Không', '079201101096', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260008@truong.edu.vn', 'sv0008.demo@gmail.com', '0910987656', '24 Đường Cách Mạng Tháng 8, Long An', '26 Đường Nguyễn Huệ, TP. Hồ Chí Minh', 'Võ Văn Phúc', 'Hồ Thị Thảo', '0979209880', NULL, 12, 'Chính quy', '2026-09-05', 'Đã tốt nghiệp', '2026-12-02 16:33:32.572863', NULL),
(14, 'SV20260009', 'Đặng Hoài Nhi', '2006-10-18', 'Nữ', 'Nghệ An', 'Kinh', 'Không', '079202101233', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260009@truong.edu.vn', 'sv0009.demo@gmail.com', '0911111113', '27 Đường Phan Đình Phùng, Nghệ An', '28 Đường Trần Hưng Đạo, TP. Hồ Chí Minh', 'Đặng Văn Quân', 'Ngô Thị Trang', '0979111115', NULL, 13, 'Chính quy', '2025-09-05', 'Thôi học', '2026-12-02 16:33:32.574547', NULL),
(15, 'SV20260010', 'Bùi Minh Trung', '2006-11-23', 'Nam', 'Khánh Hòa', 'Kinh', 'Không', '079203101370', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260010@truong.edu.vn', 'sv0010.demo@gmail.com', '0911234570', '30 Đường Lê Lợi, Khánh Hòa', '30 Đường Hai Bà Trưng, TP. Hồ Chí Minh', 'Bùi Văn Sơn', 'Dương Thị Vy', '0979012350', NULL, 14, 'Chính quy', '2024-09-05', 'Đang học', '2026-12-02 16:33:32.576040', NULL),
(16, 'SV20260011', 'Đỗ Ngọc Châu', '2004-12-28', 'Nữ', 'Lâm Đồng', 'Kinh', 'Không', '079204101507', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260011@truong.edu.vn', 'sv0011.demo@gmail.com', '0911358027', '33 Đường Nguyễn Huệ, Lâm Đồng', '32 Đường Lý Thường Kiệt, TP. Hồ Chí Minh', 'Đỗ Văn Thành', 'Nguyễn Thị Anh', '0978913585', NULL, 15, 'Chính quy', '2023-09-05', 'Đang học', '2026-12-02 16:33:32.578551', NULL),
(17, 'SV20260012', 'Hồ Gia Hải', '2008-01-05', 'Nam', 'TP. Hồ Chí Minh', 'Kinh', 'Không', '079205101644', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260012@truong.edu.vn', 'sv0012.demo@gmail.com', '0911481484', '36 Đường Trần Hưng Đạo, TP. Hồ Chí Minh', '34 Đường Nguyễn Văn Cừ, TP. Hồ Chí Minh', 'Hồ Văn Trung', 'Trần Thị Châu', '0978814820', NULL, 3, 'Chính quy', '2026-09-05', 'Đang học', '2026-12-02 16:33:32.580731', NULL),
(18, 'SV20260013', 'Ngô Thùy Linh', '2007-02-10', 'Nữ', 'Hà Nội', 'Kinh', 'Không', '079206101781', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260013@truong.edu.vn', 'sv0013.demo@gmail.com', '0911604941', '39 Đường Hai Bà Trưng, Hà Nội', '36 Đường Điện Biên Phủ, TP. Hồ Chí Minh', 'Ngô Văn Việt', 'Lê Thị Dung', '0978716055', NULL, 5, 'Chính quy', '2026-09-05', 'Đang học', '2026-12-02 16:33:32.582627', NULL),
(19, 'SV20260014', 'Dương Hoàng Phúc', '2007-03-15', 'Nam', 'Đà Nẵng', 'Kinh', 'Không', '079200101918', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260014@truong.edu.vn', 'sv0014.demo@gmail.com', '0911728398', '42 Đường Lý Thường Kiệt, Đà Nẵng', '38 Đường Võ Văn Tần, TP. Hồ Chí Minh', 'Dương Văn An', 'Phạm Thị Hà', '0978617290', NULL, 6, 'Chất lượng cao', '2025-09-05', 'Đang học', '2026-12-02 16:33:32.584298', NULL),
(20, 'SV20260015', 'Nguyễn Phương Thảo', '2006-04-20', 'Nữ', 'Cần Thơ', 'Kinh', 'Không', '079201102055', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260015@truong.edu.vn', 'sv0015.demo@gmail.com', '0911851855', '45 Đường Nguyễn Văn Cừ, Cần Thơ', '40 Đường Cách Mạng Tháng 8, TP. Hồ Chí Minh', 'Nguyễn Văn Bảo', 'Hoàng Thị Hân', '0978518525', NULL, 7, 'Chính quy', '2025-09-05', 'Đang học', '2026-12-02 16:33:32.586004', NULL),
(21, 'SV20260016', 'Trần Quang An', '2006-05-25', 'Nam', 'Hải Phòng', 'Kinh', 'Không', '079202102192', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260016@truong.edu.vn', 'sv0016.demo@gmail.com', '0911975312', '48 Đường Điện Biên Phủ, Hải Phòng', '42 Đường Phan Đình Phùng, TP. Hồ Chí Minh', 'Trần Văn Cường', 'Huỳnh Thị Hương', '0978419760', NULL, 8, 'Chính quy', '2024-09-05', 'Đang học', '2026-12-02 16:33:32.587500', NULL),
(22, 'SV20260017', 'Lê Minh Hà', '2007-06-02', 'Nữ', 'Huế', 'Kinh', 'Không', '079203102329', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260017@truong.edu.vn', 'sv0017.demo@gmail.com', '0912098769', '51 Đường Võ Văn Tần, Huế', '44 Đường Lê Lợi, TP. Hồ Chí Minh', 'Lê Văn Dũng', 'Phan Thị Lan', '0978320995', NULL, 9, 'Chính quy', '2026-09-05', 'Bảo lưu', '2026-12-02 16:33:32.589353', NULL),
(23, 'SV20260018', 'Phạm Anh Khang', '2007-07-07', 'Nam', 'Đồng Nai', 'Kinh', 'Không', '079204102466', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260018@truong.edu.vn', 'sv0018.demo@gmail.com', '0912222226', '54 Đường Cách Mạng Tháng 8, Đồng Nai', '46 Đường Nguyễn Huệ, TP. Hồ Chí Minh', 'Phạm Văn Hải', 'Vũ Thị Linh', '0978222230', NULL, 10, 'Chính quy', '2025-09-05', 'Đã tốt nghiệp', '2026-12-02 16:33:32.591347', NULL),
(24, 'SV20260019', 'Hoàng Hoài My', '2005-08-12', 'Nữ', 'Bình Dương', 'Kinh', 'Không', '079205102603', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260019@truong.edu.vn', 'sv0019.demo@gmail.com', '0912345683', '57 Đường Phan Đình Phùng, Bình Dương', '48 Đường Trần Hưng Đạo, TP. Hồ Chí Minh', 'Hoàng Văn Huy', 'Võ Thị Mai', '0978123465', NULL, 11, 'Chính quy', '2024-09-05', 'Thôi học', '2026-12-02 16:33:32.593251', NULL),
(25, 'SV20260020', 'Huỳnh Minh Sơn', '2008-09-17', 'Nam', 'Long An', 'Kinh', 'Không', '079206102740', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260020@truong.edu.vn', 'sv0020.demo@gmail.com', '0912469140', '60 Đường Lê Lợi, Long An', '50 Đường Hai Bà Trưng, TP. Hồ Chí Minh', 'Huỳnh Văn Khang', 'Đặng Thị My', '0978024700', NULL, 12, 'Chính quy', '2026-09-05', 'Đang học', '2026-12-02 16:33:32.595345', NULL),
(26, 'SV20260021', 'Phan Ngọc Vy', '2006-10-22', 'Nữ', 'Nghệ An', 'Kinh', 'Không', '079200102877', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260021@truong.edu.vn', 'sv0021.demo@gmail.com', '0912592597', '63 Đường Nguyễn Huệ, Nghệ An', '52 Đường Lý Thường Kiệt, TP. Hồ Chí Minh', 'Phan Văn Khoa', 'Bùi Thị Ngân', '0977925935', NULL, 13, 'Chất lượng cao', '2025-09-05', 'Đang học', '2026-12-02 16:33:32.597304', NULL),
(27, 'SV20260022', 'Vũ Gia Cường', '2006-11-27', 'Nam', 'Khánh Hòa', 'Kinh', 'Không', '079201103014', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260022@truong.edu.vn', 'sv0022.demo@gmail.com', '0912716054', '66 Đường Trần Hưng Đạo, Khánh Hòa', '54 Đường Nguyễn Văn Cừ, TP. Hồ Chí Minh', 'Vũ Văn Long', 'Đỗ Thị Nhi', '0977827170', NULL, 14, 'Chính quy', '2024-09-05', 'Đang học', '2026-12-02 16:33:32.599097', NULL),
(28, 'SV20260023', 'Võ Thùy Hương', '2004-12-04', 'Nữ', 'Lâm Đồng', 'Kinh', 'Không', '079202103151', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260023@truong.edu.vn', 'sv0023.demo@gmail.com', '0912839511', '69 Đường Hai Bà Trưng, Lâm Đồng', '56 Đường Điện Biên Phủ, TP. Hồ Chí Minh', 'Võ Văn Nam', 'Hồ Thị Oanh', '0977728405', NULL, 15, 'Chính quy', '2023-09-05', 'Đang học', '2026-12-02 16:33:32.600690', NULL),
(29, 'SV20260024', 'Đặng Hoàng Long', '2008-01-09', 'Nam', 'TP. Hồ Chí Minh', 'Kinh', 'Không', '079203103288', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260024@truong.edu.vn', 'sv0024.demo@gmail.com', '0912962968', '72 Đường Lý Thường Kiệt, TP. Hồ Chí Minh', '58 Đường Võ Văn Tần, TP. Hồ Chí Minh', 'Đặng Văn Phúc', 'Ngô Thị Thảo', '0977629640', NULL, 3, 'Chính quy', '2026-09-05', 'Đang học', '2026-12-02 16:33:32.602218', NULL),
(30, 'SV20260025', 'Bùi Phương Nhi', '2007-02-14', 'Nữ', 'Hà Nội', 'Kinh', 'Không', '079204103425', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260025@truong.edu.vn', 'sv0025.demo@gmail.com', '0913086425', '75 Đường Nguyễn Văn Cừ, Hà Nội', '60 Đường Cách Mạng Tháng 8, TP. Hồ Chí Minh', 'Bùi Văn Quân', 'Dương Thị Trang', '0977530875', NULL, 5, 'Chính quy', '2026-09-05', 'Đang học', '2026-12-02 16:33:32.603784', NULL),
(31, 'SV20260026', 'Đỗ Quang Trung', '2007-03-19', 'Nam', 'Đà Nẵng', 'Kinh', 'Không', '079205103562', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260026@truong.edu.vn', 'sv0026.demo@gmail.com', '0913209882', '78 Đường Điện Biên Phủ, Đà Nẵng', '62 Đường Phan Đình Phùng, TP. Hồ Chí Minh', 'Đỗ Văn Sơn', 'Nguyễn Thị Vy', '0977432110', NULL, 6, 'Chính quy', '2025-09-05', 'Đang học', '2026-12-02 16:33:32.605127', NULL),
(32, 'SV20260027', 'Hồ Minh Châu', '2006-04-24', 'Nữ', 'Cần Thơ', 'Kinh', 'Không', '079206103699', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260027@truong.edu.vn', 'sv0027.demo@gmail.com', '0913333339', '81 Đường Võ Văn Tần, Cần Thơ', '64 Đường Lê Lợi, TP. Hồ Chí Minh', 'Hồ Văn Thành', 'Trần Thị Anh', '0977333345', NULL, 7, 'Chính quy', '2025-09-05', 'Bảo lưu', '2026-12-02 16:33:32.606676', NULL),
(33, 'SV20260028', 'Ngô Anh Hải', '2006-05-01', 'Nam', 'Hải Phòng', 'Kinh', 'Không', '079200103836', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260028@truong.edu.vn', 'sv0028.demo@gmail.com', '0913456796', '84 Đường Cách Mạng Tháng 8, Hải Phòng', '66 Đường Nguyễn Huệ, TP. Hồ Chí Minh', 'Ngô Văn Trung', 'Lê Thị Châu', '0977234580', NULL, 8, 'Chất lượng cao', '2024-09-05', 'Đã tốt nghiệp', '2026-12-02 16:33:32.609588', NULL),
(34, 'SV20260029', 'Dương Hoài Linh', '2007-06-06', 'Nữ', 'Huế', 'Kinh', 'Không', '079201103973', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260029@truong.edu.vn', 'sv0029.demo@gmail.com', '0913580253', '87 Đường Phan Đình Phùng, Huế', '68 Đường Trần Hưng Đạo, TP. Hồ Chí Minh', 'Dương Văn Việt', 'Phạm Thị Dung', '0977135815', NULL, 9, 'Chính quy', '2026-09-05', 'Thôi học', '2026-12-02 16:33:32.611299', NULL),
(35, 'SV20260030', 'Nguyễn Minh Phúc', '2007-07-11', 'Khác', 'Đồng Nai', 'Kinh', 'Không', '079202104110', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260030@truong.edu.vn', 'sv0030.demo@gmail.com', '0913703710', '90 Đường Lê Lợi, Đồng Nai', '70 Đường Hai Bà Trưng, TP. Hồ Chí Minh', 'Nguyễn Văn An', 'Hoàng Thị Hà', '0977037050', NULL, 10, 'Chính quy', '2025-09-05', 'Đang học', '2026-12-02 16:33:32.613007', NULL),
(36, 'SV20260031', 'Trần Ngọc Thảo', '2005-08-16', 'Nữ', 'Bình Dương', 'Kinh', 'Không', '079203104247', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260031@truong.edu.vn', 'sv0031.demo@gmail.com', '0913827167', '93 Đường Nguyễn Huệ, Bình Dương', '72 Đường Lý Thường Kiệt, TP. Hồ Chí Minh', 'Trần Văn Bảo', 'Huỳnh Thị Hân', '0976938285', NULL, 11, 'Chính quy', '2024-09-05', 'Đang học', '2026-12-02 16:33:32.614552', NULL),
(37, 'SV20260032', 'Lê Gia An', '2008-09-21', 'Nam', 'Long An', 'Kinh', 'Không', '079204104384', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260032@truong.edu.vn', 'sv0032.demo@gmail.com', '0913950624', '96 Đường Trần Hưng Đạo, Long An', '74 Đường Nguyễn Văn Cừ, TP. Hồ Chí Minh', 'Lê Văn Cường', 'Phan Thị Hương', '0976839520', NULL, 12, 'Chính quy', '2026-09-05', 'Đang học', '2026-12-02 16:33:32.616027', NULL),
(38, 'SV20260033', 'Phạm Thùy Hà', '2006-10-26', 'Nữ', 'Nghệ An', 'Kinh', 'Không', '079205104521', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260033@truong.edu.vn', 'sv0033.demo@gmail.com', '0914074081', '99 Đường Hai Bà Trưng, Nghệ An', '76 Đường Điện Biên Phủ, TP. Hồ Chí Minh', 'Phạm Văn Dũng', 'Vũ Thị Lan', '0976740755', NULL, 13, 'Chính quy', '2025-09-05', 'Đang học', '2026-12-02 16:33:32.617787', NULL),
(39, 'SV20260034', 'Hoàng Hoàng Khang', '2006-11-03', 'Nam', 'Khánh Hòa', 'Kinh', 'Không', '079206104658', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260034@truong.edu.vn', 'sv0034.demo@gmail.com', '0914197538', '102 Đường Lý Thường Kiệt, Khánh Hòa', '78 Đường Võ Văn Tần, TP. Hồ Chí Minh', 'Hoàng Văn Hải', 'Võ Thị Linh', '0976641990', NULL, 14, 'Chính quy', '2024-09-05', 'Đang học', '2026-12-02 16:33:32.619105', NULL),
(40, 'SV20260035', 'Huỳnh Phương My', '2004-12-08', 'Nữ', 'Lâm Đồng', 'Kinh', 'Không', '079200104795', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260035@truong.edu.vn', 'sv0035.demo@gmail.com', '0914320995', '105 Đường Nguyễn Văn Cừ, Lâm Đồng', '80 Đường Cách Mạng Tháng 8, TP. Hồ Chí Minh', 'Huỳnh Văn Huy', 'Đặng Thị Mai', '0976543225', NULL, 15, 'Chất lượng cao', '2023-09-05', 'Đang học', '2026-12-02 16:33:32.620739', NULL),
(41, 'SV20260036', 'Phan Quang Sơn', '2008-01-13', 'Nam', 'TP. Hồ Chí Minh', 'Kinh', 'Không', '079201104932', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260036@truong.edu.vn', 'sv0036.demo@gmail.com', '0914444452', '108 Đường Điện Biên Phủ, TP. Hồ Chí Minh', '82 Đường Phan Đình Phùng, TP. Hồ Chí Minh', 'Phan Văn Khang', 'Bùi Thị My', '0976444460', NULL, 3, 'Chính quy', '2026-09-05', 'Đang học', '2026-12-02 16:33:32.622450', NULL),
(42, 'SV20260037', 'Vũ Minh Vy', '2007-02-18', 'Nữ', 'Hà Nội', 'Kinh', 'Không', '079202105069', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260037@truong.edu.vn', 'sv0037.demo@gmail.com', '0914567909', '111 Đường Võ Văn Tần, Hà Nội', '84 Đường Lê Lợi, TP. Hồ Chí Minh', 'Vũ Văn Khoa', 'Đỗ Thị Ngân', '0976345695', NULL, 5, 'Chính quy', '2026-09-05', 'Bảo lưu', '2026-12-02 16:33:32.625058', NULL),
(43, 'SV20260038', 'Võ Anh Cường', '2007-03-23', 'Nam', 'Đà Nẵng', 'Kinh', 'Không', '079203105206', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260038@truong.edu.vn', 'sv0038.demo@gmail.com', '0914691366', '114 Đường Cách Mạng Tháng 8, Đà Nẵng', '86 Đường Nguyễn Huệ, TP. Hồ Chí Minh', 'Võ Văn Long', 'Hồ Thị Nhi', '0976246930', NULL, 6, 'Chính quy', '2025-09-05', 'Đã tốt nghiệp', '2026-12-02 16:33:32.626924', NULL),
(44, 'SV20260039', 'Đặng Hoài Hương', '2006-04-28', 'Nữ', 'Cần Thơ', 'Kinh', 'Không', '079204105343', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260039@truong.edu.vn', 'sv0039.demo@gmail.com', '0914814823', '117 Đường Phan Đình Phùng, Cần Thơ', '88 Đường Trần Hưng Đạo, TP. Hồ Chí Minh', 'Đặng Văn Nam', 'Ngô Thị Oanh', '0976148165', NULL, 7, 'Chính quy', '2025-09-05', 'Thôi học', '2026-12-02 16:33:32.628356', NULL),
(45, 'SV20260040', 'Bùi Minh Long', '2006-05-05', 'Nam', 'Hải Phòng', 'Kinh', 'Không', '079205105480', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260040@truong.edu.vn', 'sv0040.demo@gmail.com', '0914938280', '120 Đường Lê Lợi, Hải Phòng', '90 Đường Hai Bà Trưng, TP. Hồ Chí Minh', 'Bùi Văn Phúc', 'Dương Thị Thảo', '0976049400', NULL, 8, 'Chính quy', '2024-09-05', 'Đang học', '2026-12-02 16:33:32.629827', NULL),
(46, 'SV20260041', 'Đỗ Ngọc Nhi', '2007-06-10', 'Nữ', 'Huế', 'Kinh', 'Không', '079206105617', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260041@truong.edu.vn', 'sv0041.demo@gmail.com', '0915061737', '123 Đường Nguyễn Huệ, Huế', '92 Đường Lý Thường Kiệt, TP. Hồ Chí Minh', 'Đỗ Văn Quân', 'Nguyễn Thị Trang', '0975950635', NULL, 9, 'Chính quy', '2026-09-05', 'Đang học', '2026-12-02 16:33:32.631298', NULL),
(47, 'SV20260042', 'Hồ Gia Trung', '2007-07-15', 'Nam', 'Đồng Nai', 'Kinh', 'Không', '079200105754', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260042@truong.edu.vn', 'sv0042.demo@gmail.com', '0915185194', '126 Đường Trần Hưng Đạo, Đồng Nai', '94 Đường Nguyễn Văn Cừ, TP. Hồ Chí Minh', 'Hồ Văn Sơn', 'Trần Thị Vy', '0975851870', NULL, 10, 'Chất lượng cao', '2025-09-05', 'Đang học', '2026-12-02 16:33:32.632859', NULL),
(48, 'SV20260043', 'Ngô Thùy Châu', '2005-08-20', 'Nữ', 'Bình Dương', 'Kinh', 'Không', '079201105891', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260043@truong.edu.vn', 'sv0043.demo@gmail.com', '0915308651', '129 Đường Hai Bà Trưng, Bình Dương', '96 Đường Điện Biên Phủ, TP. Hồ Chí Minh', 'Ngô Văn Thành', 'Lê Thị Anh', '0975753105', NULL, 11, 'Chính quy', '2024-09-05', 'Đang học', '2026-12-02 16:33:32.634016', NULL),
(49, 'SV20260044', 'Dương Hoàng Hải', '2008-09-25', 'Nam', 'Long An', 'Kinh', 'Không', '079202106028', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260044@truong.edu.vn', 'sv0044.demo@gmail.com', '0915432108', '132 Đường Lý Thường Kiệt, Long An', '98 Đường Võ Văn Tần, TP. Hồ Chí Minh', 'Dương Văn Trung', 'Phạm Thị Châu', '0975654340', NULL, 12, 'Chính quy', '2026-09-05', 'Đang học', '2026-12-02 16:33:32.635435', NULL),
(50, 'SV20260045', 'Nguyễn Phương Linh', '2006-10-02', 'Nữ', 'Nghệ An', 'Kinh', 'Không', '079203106165', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260045@truong.edu.vn', 'sv0045.demo@gmail.com', '0915555565', '135 Đường Nguyễn Văn Cừ, Nghệ An', '100 Đường Cách Mạng Tháng 8, TP. Hồ Chí Minh', 'Nguyễn Văn Việt', 'Hoàng Thị Dung', '0975555575', NULL, 13, 'Chính quy', '2025-09-05', 'Đang học', '2026-12-02 16:33:32.637009', NULL),
(51, 'SV20260046', 'Trần Quang Phúc', '2006-11-07', 'Nam', 'Khánh Hòa', 'Kinh', 'Không', '079204106302', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260046@truong.edu.vn', 'sv0046.demo@gmail.com', '0915679022', '138 Đường Điện Biên Phủ, Khánh Hòa', '102 Đường Phan Đình Phùng, TP. Hồ Chí Minh', 'Trần Văn An', 'Huỳnh Thị Hà', '0975456810', NULL, 14, 'Chính quy', '2024-09-05', 'Đang học', '2026-12-02 16:33:32.638618', NULL),
(52, 'SV20260047', 'Lê Minh Thảo', '2004-12-12', 'Nữ', 'Lâm Đồng', 'Kinh', 'Không', '079205106439', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260047@truong.edu.vn', 'sv0047.demo@gmail.com', '0915802479', '141 Đường Võ Văn Tần, Lâm Đồng', '104 Đường Lê Lợi, TP. Hồ Chí Minh', 'Lê Văn Bảo', 'Phan Thị Hân', '0975358045', NULL, 15, 'Chính quy', '2023-09-05', 'Bảo lưu', '2026-12-02 16:33:32.640006', NULL),
(53, 'SV20260048', 'Phạm Anh An', '2008-01-17', 'Nam', 'TP. Hồ Chí Minh', 'Kinh', 'Không', '079206106576', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260048@truong.edu.vn', 'sv0048.demo@gmail.com', '0915925936', '144 Đường Cách Mạng Tháng 8, TP. Hồ Chí Minh', '106 Đường Nguyễn Huệ, TP. Hồ Chí Minh', 'Phạm Văn Cường', 'Vũ Thị Hương', '0975259280', NULL, 3, 'Chính quy', '2026-09-05', 'Đã tốt nghiệp', '2026-12-02 16:33:32.641624', NULL),
(54, 'SV20260049', 'Hoàng Hoài Hà', '2007-02-22', 'Nữ', 'Hà Nội', 'Kinh', 'Không', '079200106713', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260049@truong.edu.vn', 'sv0049.demo@gmail.com', '0916049393', '147 Đường Phan Đình Phùng, Hà Nội', '108 Đường Trần Hưng Đạo, TP. Hồ Chí Minh', 'Hoàng Văn Dũng', 'Võ Thị Lan', '0975160515', NULL, 5, 'Chất lượng cao', '2026-09-05', 'Thôi học', '2026-12-02 16:33:32.643018', NULL),
(55, 'SV20260050', 'Huỳnh Minh Khang', '2007-03-27', 'Nam', 'Đà Nẵng', 'Kinh', 'Không', '079201106850', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260050@truong.edu.vn', 'sv0050.demo@gmail.com', '0916172850', '150 Đường Lê Lợi, Đà Nẵng', '110 Đường Hai Bà Trưng, TP. Hồ Chí Minh', 'Huỳnh Văn Hải', 'Đặng Thị Linh', '0975061750', NULL, 6, 'Chính quy', '2025-09-05', 'Đang học', '2026-12-02 16:33:32.644888', NULL),
(56, 'SV20260051', 'Phan Ngọc My', '2006-04-04', 'Nữ', 'Cần Thơ', 'Kinh', 'Không', '079202106987', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260051@truong.edu.vn', 'sv0051.demo@gmail.com', '0916296307', '153 Đường Nguyễn Huệ, Cần Thơ', '112 Đường Lý Thường Kiệt, TP. Hồ Chí Minh', 'Phan Văn Huy', 'Bùi Thị Mai', '0974962985', NULL, 7, 'Chính quy', '2025-09-05', 'Đang học', '2026-12-02 16:33:32.646466', NULL),
(57, 'SV20260052', 'Vũ Gia Sơn', '2006-05-09', 'Nam', 'Hải Phòng', 'Kinh', 'Không', '079203107124', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260052@truong.edu.vn', 'sv0052.demo@gmail.com', '0916419764', '156 Đường Trần Hưng Đạo, Hải Phòng', '114 Đường Nguyễn Văn Cừ, TP. Hồ Chí Minh', 'Vũ Văn Khang', 'Đỗ Thị My', '0974864220', NULL, 8, 'Chính quy', '2024-09-05', 'Đang học', '2026-12-02 16:33:32.647822', NULL),
(58, 'SV20260053', 'Võ Thùy Vy', '2007-06-14', 'Nữ', 'Huế', 'Kinh', 'Không', '079204107261', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260053@truong.edu.vn', 'sv0053.demo@gmail.com', '0916543221', '159 Đường Hai Bà Trưng, Huế', '116 Đường Điện Biên Phủ, TP. Hồ Chí Minh', 'Võ Văn Khoa', 'Hồ Thị Ngân', '0974765455', NULL, 9, 'Chính quy', '2026-09-05', 'Đang học', '2026-12-02 16:33:32.649127', NULL),
(59, 'SV20260054', 'Đặng Hoàng Cường', '2007-07-19', 'Nam', 'Đồng Nai', 'Kinh', 'Không', '079205107398', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260054@truong.edu.vn', 'sv0054.demo@gmail.com', '0916666678', '162 Đường Lý Thường Kiệt, Đồng Nai', '118 Đường Võ Văn Tần, TP. Hồ Chí Minh', 'Đặng Văn Long', 'Ngô Thị Nhi', '0974666690', NULL, 10, 'Chính quy', '2025-09-05', 'Đang học', '2026-12-02 16:33:32.650593', NULL),
(60, 'SV20260055', 'Bùi Phương Hương', '2005-08-24', 'Khác', 'Bình Dương', 'Kinh', 'Không', '079206107535', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260055@truong.edu.vn', 'sv0055.demo@gmail.com', '0916790135', '165 Đường Nguyễn Văn Cừ, Bình Dương', '120 Đường Cách Mạng Tháng 8, TP. Hồ Chí Minh', 'Bùi Văn Nam', 'Dương Thị Oanh', '0974567925', NULL, 11, 'Chính quy', '2024-09-05', 'Đang học', '2026-12-02 16:33:32.652206', NULL),
(61, 'SV20260056', 'Đỗ Quang Long', '2008-09-01', 'Nam', 'Long An', 'Kinh', 'Không', '079200107672', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260056@truong.edu.vn', 'sv0056.demo@gmail.com', '0916913592', '168 Đường Điện Biên Phủ, Long An', '122 Đường Phan Đình Phùng, TP. Hồ Chí Minh', 'Đỗ Văn Phúc', 'Nguyễn Thị Thảo', '0974469160', NULL, 12, 'Chất lượng cao', '2026-09-05', 'Đang học', '2026-12-02 16:33:32.653711', NULL),
(62, 'SV20260057', 'Hồ Minh Nhi', '2006-10-06', 'Nữ', 'Nghệ An', 'Kinh', 'Không', '079201107809', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260057@truong.edu.vn', 'sv0057.demo@gmail.com', '0917037049', '171 Đường Võ Văn Tần, Nghệ An', '124 Đường Lê Lợi, TP. Hồ Chí Minh', 'Hồ Văn Quân', 'Trần Thị Trang', '0974370395', NULL, 13, 'Chính quy', '2025-09-05', 'Bảo lưu', '2026-12-02 16:33:32.655555', NULL),
(63, 'SV20260058', 'Ngô Anh Trung', '2006-11-11', 'Nam', 'Khánh Hòa', 'Kinh', 'Không', '079202107946', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260058@truong.edu.vn', 'sv0058.demo@gmail.com', '0917160506', '174 Đường Cách Mạng Tháng 8, Khánh Hòa', '126 Đường Nguyễn Huệ, TP. Hồ Chí Minh', 'Ngô Văn Sơn', 'Lê Thị Vy', '0974271630', NULL, 14, 'Chính quy', '2024-09-05', 'Đã tốt nghiệp', '2026-12-02 16:33:32.657379', NULL),
(64, 'SV20260059', 'Dương Hoài Châu', '2004-12-16', 'Nữ', 'Lâm Đồng', 'Kinh', 'Không', '079203108083', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260059@truong.edu.vn', 'sv0059.demo@gmail.com', '0917283963', '177 Đường Phan Đình Phùng, Lâm Đồng', '128 Đường Trần Hưng Đạo, TP. Hồ Chí Minh', 'Dương Văn Thành', 'Phạm Thị Anh', '0974172865', NULL, 15, 'Chính quy', '2023-09-05', 'Thôi học', '2026-12-02 16:33:32.659075', NULL),
(65, 'SV20260060', 'Nguyễn Minh Hải', '2008-01-21', 'Nam', 'TP. Hồ Chí Minh', 'Kinh', 'Không', '079204108220', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260060@truong.edu.vn', 'sv0060.demo@gmail.com', '0917407420', '180 Đường Lê Lợi, TP. Hồ Chí Minh', '130 Đường Hai Bà Trưng, TP. Hồ Chí Minh', 'Nguyễn Văn Trung', 'Hoàng Thị Châu', '0974074100', NULL, 3, 'Chính quy', '2026-09-05', 'Đang học', '2026-12-02 16:33:32.660550', NULL),
(66, 'SV20260061', 'Trần Ngọc Linh', '2007-02-26', 'Nữ', 'Hà Nội', 'Kinh', 'Không', '079205108357', '2021-06-15', 'Cục Cảnh sát QLHC về TTXH', 'sv20260061@truong.edu.vn', 'sv0061.demo@gmail.com', '0917530877', '183 Đường Nguyễn Huệ, Hà Nội', '132 Đường Lý Thường Kiệt, TP. Hồ Chí Minh', 'Trần Văn Việt', 'Huỳnh Thị Dung', '0973975335', NULL, 5, 'Chính quy', '2026-09-05', 'Đang học', '2026-12-02 16:33:32.662123', NULL);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `tai_khoan`
--

DROP TABLE IF EXISTS `tai_khoan`;
CREATE TABLE IF NOT EXISTS `tai_khoan` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `ten_dang_nhap` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mat_khau_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `vai_tro` enum('Admin','SinhVien') COLLATE utf8mb4_unicode_ci NOT NULL,
  `sinh_vien_id` int(11) DEFAULT NULL,
  `ho_ten_hien_thi` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dang_hoat_dong` tinyint(1) NOT NULL DEFAULT '1',
  `so_lan_sai` int(11) NOT NULL DEFAULT '0',
  `khoa_den` datetime(6) DEFAULT NULL,
  `bat_buoc_doi_mat_khau` tinyint(1) NOT NULL DEFAULT '0',
  `mat_khau_doi_luc` datetime(6) DEFAULT NULL,
  `dang_nhap_cuoi` datetime(6) DEFAULT NULL,
  `tao_luc` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `ten_dang_nhap` (`ten_dang_nhap`),
  UNIQUE KEY `sinh_vien_id` (`sinh_vien_id`)
) ENGINE=InnoDB AUTO_INCREMENT=70 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `tai_khoan`
--

INSERT INTO `tai_khoan` (`id`, `ten_dang_nhap`, `mat_khau_hash`, `vai_tro`, `sinh_vien_id`, `ho_ten_hien_thi`, `email`, `dang_hoat_dong`, `so_lan_sai`, `khoa_den`, `bat_buoc_doi_mat_khau`, `mat_khau_doi_luc`, `dang_nhap_cuoi`, `tao_luc`) VALUES
(3, 'admin', 'scrypt$32768$8$3$366a004cf3b2325259520f5acb0c2100$8d060635c03f4284fc16ad8410a1bfb120871b257eeaf2f7fb50c635353fc519d03d220a762acef9e32add302d78eda55c0c8a8cce07e5140eaa76a77c0306d8', 'Admin', NULL, NULL, NULL, 1, 0, NULL, 1, NULL, '2026-12-02 15:27:38.000000', '2026-12-02 15:24:54.378522'),
(8, 'admin_demo', 'scrypt$32768$8$3$c4640eab8d39e2c2e838de2cb9232aad$df2f21e2e8d00e29a0f2e65ee149e0e9ab1f33cb2595f5ff9ccbd254517afb71d3949f3d0db08c055dce37bd2328305cd1b2273e01d230cc998a43f462973f21', 'Admin', NULL, NULL, NULL, 1, 0, NULL, 0, '2026-12-02 15:47:24.000000', '2026-12-02 16:34:28.000000', '2026-12-02 15:47:24.253740'),
(9, 'SV20260001', 'scrypt$32768$8$3$424e968d5ab5493811ba1b198fe0cc05$6a69d1f23d277eb24ca30903895bd071de5f56e7705df0577855bc9c33ce149e51468555c2feb79097cf420c44b453dcf46493d57b98e489cf8607eff7738dd5', 'SinhVien', 6, NULL, NULL, 1, 0, NULL, 0, NULL, '2026-12-02 16:32:40.000000', '2026-12-02 15:47:24.457633'),
(10, 'SV20260002', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 7, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.556576'),
(11, 'SV20260003', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 8, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.559457'),
(12, 'SV20260004', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 9, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.565680'),
(13, 'SV20260005', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 10, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.567896'),
(14, 'SV20260006', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 11, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.569786'),
(15, 'SV20260007', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 12, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.571481'),
(16, 'SV20260008', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 13, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.573109'),
(17, 'SV20260009', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 14, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.574735'),
(18, 'SV20260010', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 15, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.576243'),
(19, 'SV20260011', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 16, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.578947'),
(20, 'SV20260012', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 17, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.580954'),
(21, 'SV20260013', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 18, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.582863'),
(22, 'SV20260014', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 19, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.584540'),
(23, 'SV20260015', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 20, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.586162'),
(24, 'SV20260016', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 21, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.587742'),
(25, 'SV20260017', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 22, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.589612'),
(26, 'SV20260018', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 23, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.591537'),
(27, 'SV20260019', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 24, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.593736'),
(28, 'SV20260020', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 25, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.595657'),
(29, 'SV20260021', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 26, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.597519'),
(30, 'SV20260022', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 27, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.599284'),
(31, 'SV20260023', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 28, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.600856'),
(32, 'SV20260024', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 29, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.602408'),
(33, 'SV20260025', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 30, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.603981'),
(34, 'SV20260026', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 31, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.605345'),
(35, 'SV20260027', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 32, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.606879'),
(36, 'SV20260028', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 33, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.609885'),
(37, 'SV20260029', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 34, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.611495'),
(38, 'SV20260030', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 35, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.613244'),
(39, 'SV20260031', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 36, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.614704'),
(40, 'SV20260032', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 37, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.616219'),
(41, 'SV20260033', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 38, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.617993'),
(42, 'SV20260034', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 39, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.619262'),
(43, 'SV20260035', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 40, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.620933'),
(44, 'SV20260036', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 41, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.623109'),
(45, 'SV20260037', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 42, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.625298'),
(46, 'SV20260038', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 43, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.627092'),
(47, 'SV20260039', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 44, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.628502'),
(48, 'SV20260040', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 45, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.630047'),
(49, 'SV20260041', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 46, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.631562'),
(50, 'SV20260042', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 47, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.633000'),
(51, 'SV20260043', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 48, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.634260'),
(52, 'SV20260044', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 49, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.635565'),
(53, 'SV20260045', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 50, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.637259'),
(54, 'SV20260046', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 51, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.638778'),
(55, 'SV20260047', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 52, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.640275'),
(56, 'SV20260048', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 53, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.641774'),
(57, 'SV20260049', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 54, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.643201'),
(58, 'SV20260050', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 55, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.645121'),
(59, 'SV20260051', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 56, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.646601'),
(60, 'SV20260052', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 57, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.647941'),
(61, 'SV20260053', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 58, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.649306'),
(62, 'SV20260054', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 59, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.650812'),
(63, 'SV20260055', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 60, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.652426'),
(64, 'SV20260056', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 61, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.653958'),
(65, 'SV20260057', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 62, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.655857'),
(66, 'SV20260058', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 63, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.657609'),
(67, 'SV20260059', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 64, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.659326'),
(68, 'SV20260060', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 65, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.660710'),
(69, 'SV20260061', 'scrypt$32768$8$3$d968892cd36785610a6f58947dceaf23$965db1d68265a8d014d880b9bf34d6c6236242dab25af42471f1298bc7a1f234293b04b7bd5d122d8d4118bc9cb734494b49cac23212866f0d392999f636590b', 'SinhVien', 66, NULL, NULL, 1, 0, NULL, 0, NULL, NULL, '2026-12-02 16:33:32.662274');

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `giang_vien`
--
ALTER TABLE `giang_vien`
  ADD CONSTRAINT `giang_vien_ibfk_1` FOREIGN KEY (`khoa_id`) REFERENCES `khoa` (`id`);

--
-- Các ràng buộc cho bảng `lop`
--
ALTER TABLE `lop`
  ADD CONSTRAINT `lop_ibfk_1` FOREIGN KEY (`nganh_id`) REFERENCES `nganh` (`id`),
  ADD CONSTRAINT `lop_ibfk_2` FOREIGN KEY (`co_van_id`) REFERENCES `giang_vien` (`id`);

--
-- Các ràng buộc cho bảng `nganh`
--
ALTER TABLE `nganh`
  ADD CONSTRAINT `nganh_ibfk_1` FOREIGN KEY (`khoa_id`) REFERENCES `khoa` (`id`);

--
-- Các ràng buộc cho bảng `phien_dang_nhap`
--
ALTER TABLE `phien_dang_nhap`
  ADD CONSTRAINT `phien_dang_nhap_ibfk_1` FOREIGN KEY (`tai_khoan_id`) REFERENCES `tai_khoan` (`id`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `sinh_vien`
--
ALTER TABLE `sinh_vien`
  ADD CONSTRAINT `sinh_vien_ibfk_1` FOREIGN KEY (`lop_id`) REFERENCES `lop` (`id`);

--
-- Các ràng buộc cho bảng `tai_khoan`
--
ALTER TABLE `tai_khoan`
  ADD CONSTRAINT `tai_khoan_ibfk_1` FOREIGN KEY (`sinh_vien_id`) REFERENCES `sinh_vien` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

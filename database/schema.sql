-- Bảng của cổng tra cứu, chuyển từ dbtracuumssv.sql sang InnoDB.
-- Chạy trong database đã chọn. Mã sinh viên là chuỗi để giữ các số 0 đầu.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS khoa (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    ma_khoa VARCHAR(20) NOT NULL UNIQUE,
    ten_khoa VARCHAR(150) NOT NULL,
    dang_hoat_dong TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS nganh (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    ma_nganh VARCHAR(20) NOT NULL UNIQUE,
    ten_nganh VARCHAR(150) NOT NULL,
    khoa_id INT NOT NULL,
    dang_hoat_dong TINYINT(1) NOT NULL DEFAULT 1,
    FOREIGN KEY (khoa_id) REFERENCES khoa (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS giang_vien (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    ma_gv VARCHAR(20) NOT NULL UNIQUE,
    ho_ten VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    so_dien_thoai VARCHAR(15),
    khoa_id INT,
    dang_hoat_dong TINYINT(1) NOT NULL DEFAULT 1,
    FOREIGN KEY (khoa_id) REFERENCES khoa (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lop (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    ma_lop VARCHAR(20) NOT NULL UNIQUE,
    ten_lop VARCHAR(150) NOT NULL,
    nganh_id INT NOT NULL,
    khoa_hoc SMALLINT NOT NULL,
    co_van_id INT,
    dang_hoat_dong TINYINT(1) NOT NULL DEFAULT 1,
    FOREIGN KEY (nganh_id) REFERENCES nganh (id),
    FOREIGN KEY (co_van_id) REFERENCES giang_vien (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sinh_vien (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    mssv VARCHAR(15) NOT NULL UNIQUE,
    ho_ten VARCHAR(100) NOT NULL,
    ngay_sinh DATE NOT NULL,
    gioi_tinh ENUM('Nam', 'Nữ', 'Khác') NOT NULL,
    noi_sinh VARCHAR(100),
    dan_toc VARCHAR(30),
    ton_giao VARCHAR(30),
    cccd VARCHAR(12) UNIQUE,
    ngay_cap_cccd DATE,
    noi_cap_cccd VARCHAR(100),
    email_truong VARCHAR(100) UNIQUE,
    email_ca_nhan VARCHAR(100),
    so_dien_thoai VARCHAR(15),
    dia_chi_thuong_tru VARCHAR(255),
    dia_chi_tam_tru VARCHAR(255),
    ho_ten_cha VARCHAR(100),
    ho_ten_me VARCHAR(100),
    sdt_phu_huynh VARCHAR(15),
    anh_dai_dien VARCHAR(255),
    lop_id INT NOT NULL,
    he_dao_tao VARCHAR(30) NOT NULL DEFAULT 'Chính quy',
    ngay_nhap_hoc DATE,
    trang_thai ENUM('Đang học', 'Bảo lưu', 'Thôi học', 'Đã tốt nghiệp') NOT NULL DEFAULT 'Đang học',
    tao_luc DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    cap_nhat_luc DATETIME(6),
    INDEX ix_sinh_vien_ho_ten (ho_ten),
    FOREIGN KEY (lop_id) REFERENCES lop (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tai_khoan (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    ten_dang_nhap VARCHAR(50) NOT NULL UNIQUE,
    mat_khau_hash VARCHAR(255) NOT NULL,
    vai_tro ENUM('Admin', 'SinhVien') NOT NULL,
    sinh_vien_id INT UNIQUE,
    ho_ten_hien_thi VARCHAR(100),
    email VARCHAR(100),
    dang_hoat_dong TINYINT(1) NOT NULL DEFAULT 1,
    so_lan_sai INT NOT NULL DEFAULT 0,
    khoa_den DATETIME(6),
    bat_buoc_doi_mat_khau TINYINT(1) NOT NULL DEFAULT 0,
    mat_khau_doi_luc DATETIME(6),
    dang_nhap_cuoi DATETIME(6),
    tao_luc DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    FOREIGN KEY (sinh_vien_id) REFERENCES sinh_vien (id) ON DELETE CASCADE,
    CHECK ((vai_tro = 'SinhVien' AND sinh_vien_id IS NOT NULL) OR
           (vai_tro = 'Admin' AND sinh_vien_id IS NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS phien_dang_nhap (
    token_hash BINARY(32) NOT NULL PRIMARY KEY,
    tai_khoan_id INT NOT NULL,
    csrf_token CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    het_han_luc DATETIME(6) NOT NULL,
    INDEX ix_phien_het_han (het_han_luc),
    FOREIGN KEY (tai_khoan_id) REFERENCES tai_khoan (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

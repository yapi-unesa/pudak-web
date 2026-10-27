-- =============================================================================
-- SQL SCHEMA FOR PUDAK (Pusat Administrasi Komunitas & Lembaga)
-- Relational Database Schema for MySQL / PostgreSQL
-- Supporting corporate communication, community assistance proposal, and community administration.
-- =============================================================================

-- 1. Users Table
-- Stores credentials and user profiles for administrators and verifiers.
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'Staff Verifikator', -- 'Admin', 'Staff Verifikator', 'Pimpinan'
    academic_year VARCHAR(10) NOT NULL DEFAULT 'TA 2026',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Community Institutions (Data KL) Table
-- Stores profiles, monography, and track records of partnered community organizations.
CREATE TABLE IF NOT EXISTS community_institutions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(100) NOT NULL, -- 'Yayasan', 'Pesantren', 'Karang Taruna', 'Koperasi', etc.
    leader VARCHAR(100) NOT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    email VARCHAR(100) DEFAULT NULL,
    address TEXT NOT NULL,
    region VARCHAR(100) NOT NULL, -- 'Banyuwangi', 'Surabaya', 'Sidoarjo', 'Malang', etc.
    ring_zone VARCHAR(10) NOT NULL DEFAULT 'Ring 1', -- 'Ring 1', 'Ring 2', 'Ring 3', 'Luar Ring'
    legal_number VARCHAR(150) DEFAULT NULL, -- SK Kemenkumham or similar
    established_date DATE DEFAULT NULL,
    status VARCHAR(50) DEFAULT 'Aktif', -- 'Aktif', 'Inaktif', 'Evaluasi'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. Budgets (Info Anggaran) Table
-- Manages financial allocations, current remaining limits, and general accounts.
CREATE TABLE IF NOT EXISTS budgets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    account_code VARCHAR(50) UNIQUE NOT NULL, -- e.g., '5.1.02.01.01.0052'
    account_name VARCHAR(200) NOT NULL,
    allocated_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    remaining_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    academic_year VARCHAR(10) NOT NULL DEFAULT '2026',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 4. Proposals (Manajemen Proposal) Table
-- Stores proposal data, values, category, and flow status.
CREATE TABLE IF NOT EXISTS proposals (
    id VARCHAR(50) PRIMARY KEY, -- e.g., 'PR-2026/BW-090'
    date_received DATE NOT NULL,
    institution_id INT NOT NULL,
    institution_name VARCHAR(200) NOT NULL, -- Cached or for direct custom input
    region VARCHAR(100) NOT NULL,
    proposed_value DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    category VARCHAR(100) NOT NULL, -- 'Pendidikan', 'Kesehatan', 'Sosial', 'Pemberdayaan'
    recommendation_status VARCHAR(50) DEFAULT 'Menunggu', -- 'Disetujui', 'Evaluasi', 'Ditolak', 'Menunggu'
    flow_status VARCHAR(50) DEFAULT 'Berkas', -- 'Berkas', 'Evaluasi', 'Realisasi', 'Selesai', 'Ditolak'
    budget_account_code VARCHAR(50) DEFAULT NULL,
    description TEXT,
    portions_count INT DEFAULT NULL, -- Specially for consumption proposals
    menu_preferences TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (institution_id) REFERENCES community_institutions(id) ON DELETE RESTRICT,
    FOREIGN KEY (budget_account_code) REFERENCES budgets(account_code) ON DELETE SET NULL
);

-- 5. Realizations (Realisasi & Detail Proposal) Table
-- Tracks execution of approved proposals, SPK details, and disbursement.
CREATE TABLE IF NOT EXISTS realizations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    proposal_id VARCHAR(50) UNIQUE NOT NULL,
    spk_number VARCHAR(100) DEFAULT NULL,
    spk_date DATE DEFAULT NULL,
    receipt_number VARCHAR(100) DEFAULT NULL,
    disbursed_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    realization_date DATE DEFAULT NULL,
    status VARCHAR(50) DEFAULT 'Proses', -- 'Proses', 'Teralokasi', 'Cair', 'Selesai'
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (proposal_id) REFERENCES proposals(id) ON DELETE CASCADE
);

-- 6. Industry Visits (Kunjungan Industri) Table
-- Manages industrial tours, daily visitor quotas, and approvals.
CREATE TABLE IF NOT EXISTS industry_visits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    institution_name VARCHAR(200) NOT NULL,
    visit_date DATE NOT NULL,
    visitor_count INT NOT NULL DEFAULT 0,
    contact_person VARCHAR(100) NOT NULL,
    contact_phone VARCHAR(20) NOT NULL,
    purpose TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'Diajukan', -- 'Diajukan', 'Disetujui', 'Selesai', 'Ditolak'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 7. Complaints (Laporan Keluhan) Table
-- Logs citizen grievances, environmental issues, and response status.
CREATE TABLE IF NOT EXISTS complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reporter_name VARCHAR(150) NOT NULL,
    reporter_phone VARCHAR(20) DEFAULT NULL,
    complaint_date DATE NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    impact_zone VARCHAR(100) DEFAULT NULL, -- Area of impact
    status VARCHAR(50) DEFAULT 'Baru', -- 'Baru', 'Investigasi', 'Selesai', 'Ditolak'
    resolution TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 8. Digital Documents (Dokumen KL & Berkas Proposal) Table
-- Stores metadata of uploaded documents linked directly to proposals, institutions, or regulations.
CREATE TABLE IF NOT EXISTS documents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(255) NOT NULL, -- Storage path or URL
    file_size INT NOT NULL, -- in bytes
    mime_type VARCHAR(100) NOT NULL,
    document_type VARCHAR(100) NOT NULL, -- 'Proposal Asli', 'RAB', 'Legalitas', 'Foto', 'SOP', 'SK', 'Regulasi'
    linked_type VARCHAR(50) NOT NULL, -- 'Proposal', 'Institution', 'Regulation', 'Complaint'
    linked_id VARCHAR(50) NOT NULL, -- Matches ID of proposals, institutions, etc.
    uploaded_by VARCHAR(150) DEFAULT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by) REFERENCES users(email) ON DELETE SET NULL
);

-- =============================================================================
-- SEED INITIAL DATA (MOCK DATA FOR TESTING)
-- =============================================================================

-- Seed Users
INSERT INTO users (name, email, password_hash, role) VALUES 
('Haidar Ali Yafi', 'haidar.ali@pudak.id', '$2b$10$xyz', 'Staff Verifikator');
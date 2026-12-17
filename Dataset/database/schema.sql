-- ============================================================
-- AI SMART COMPLAINT & MAINTENANCE SYSTEM
-- PostgreSQL Database Schema
-- ============================================================


-- ============================================================
-- 1. DEPARTMENTS
-- ============================================================

CREATE TABLE departments (
    id SERIAL PRIMARY KEY,

    name VARCHAR(100) NOT NULL UNIQUE,

    description TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================
-- 2. USERS
-- ============================================================

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(255) NOT NULL UNIQUE,

    password_hash TEXT NOT NULL,

    role VARCHAR(30) NOT NULL DEFAULT 'STUDENT',

    department_id INTEGER REFERENCES departments(id)
        ON DELETE SET NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT users_role_check
        CHECK (
            role IN (
                'STUDENT',
                'STAFF',
                'ADMIN',
                'AUTHORITY'
            )
        )
);


-- ============================================================
-- 3. COMPLAINTS
-- ============================================================

CREATE TABLE complaints (
    id BIGSERIAL PRIMARY KEY,

    user_id BIGINT NOT NULL
        REFERENCES users(id)
        ON DELETE CASCADE,

    title VARCHAR(200) NOT NULL,

    description TEXT NOT NULL,

    -- AI classification
    category VARCHAR(100),

    severity VARCHAR(20),

    -- Used for queue ordering
    priority_score NUMERIC(10,2),

    -- Current workflow state
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',

    -- Department selected by AI / system
    assigned_department_id INTEGER
        REFERENCES departments(id)
        ON DELETE SET NULL,

    -- SLA tracking
    sla_deadline TIMESTAMP,

    resolved_at TIMESTAMP,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT complaints_severity_check
        CHECK (
            severity IS NULL
            OR severity IN (
                'LOW',
                'MEDIUM',
                'HIGH',
                'CRITICAL'
            )
        ),

    CONSTRAINT complaints_status_check
        CHECK (
            status IN (
                'OPEN',
                'AI_CLASSIFIED',
                'QUEUED',
                'ASSIGNED',
                'IN_PROGRESS',
                'RESOLVED',
                'REJECTED',
                'ESCALATED'
            )
        )
);


-- ============================================================
-- 4. COMPLAINT ISSUES
-- ============================================================

CREATE TABLE complaint_issues (
    id BIGSERIAL PRIMARY KEY,

    complaint_id BIGINT NOT NULL
        REFERENCES complaints(id)
        ON DELETE CASCADE,

    category VARCHAR(100) NOT NULL,

    issue_type VARCHAR(255),

    location VARCHAR(100),

    severity VARCHAR(20),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT complaint_issues_severity_check
        CHECK (
            severity IS NULL
            OR severity IN (
                'LOW',
                'MEDIUM',
                'HIGH',
                'CRITICAL'
            )
        )
);


-- ============================================================
-- 5. ASSIGNMENTS
-- ============================================================

CREATE TABLE assignments (
    id BIGSERIAL PRIMARY KEY,

    complaint_id BIGINT NOT NULL
        REFERENCES complaints(id)
        ON DELETE CASCADE,

    staff_id BIGINT NOT NULL
        REFERENCES users(id)
        ON DELETE RESTRICT,

    assignment_status VARCHAR(30) NOT NULL DEFAULT 'ASSIGNED',

    assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    accepted_at TIMESTAMP,

    completed_at TIMESTAMP,

    CONSTRAINT assignments_status_check
        CHECK (
            assignment_status IN (
                'ASSIGNED',
                'ACCEPTED',
                'IN_PROGRESS',
                'COMPLETED',
                'REJECTED'
            )
        )
);


-- ============================================================
-- 6. COMPLAINT STATUS HISTORY
-- ============================================================

CREATE TABLE complaint_status_history (
    id BIGSERIAL PRIMARY KEY,

    complaint_id BIGINT NOT NULL
        REFERENCES complaints(id)
        ON DELETE CASCADE,

    status VARCHAR(30) NOT NULL,

    changed_by BIGINT
        REFERENCES users(id)
        ON DELETE SET NULL,

    comment TEXT,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================
-- 7. INDEXES
-- ============================================================

-- Users
CREATE INDEX idx_users_department
ON users(department_id);

CREATE INDEX idx_users_role
ON users(role);


-- Complaints
CREATE INDEX idx_complaints_user
ON complaints(user_id);

CREATE INDEX idx_complaints_status
ON complaints(status);

CREATE INDEX idx_complaints_category
ON complaints(category);

CREATE INDEX idx_complaints_severity
ON complaints(severity);

CREATE INDEX idx_complaints_department
ON complaints(assigned_department_id);

CREATE INDEX idx_complaints_priority
ON complaints(priority_score DESC);

CREATE INDEX idx_complaints_created_at
ON complaints(created_at DESC);


-- Complaint issues
CREATE INDEX idx_complaint_issues_complaint
ON complaint_issues(complaint_id);

CREATE INDEX idx_complaint_issues_category
ON complaint_issues(category);


-- Assignments
CREATE INDEX idx_assignments_complaint
ON assignments(complaint_id);

CREATE INDEX idx_assignments_staff
ON assignments(staff_id);

CREATE INDEX idx_assignments_status
ON assignments(assignment_status);


-- Status history
CREATE INDEX idx_status_history_complaint
ON complaint_status_history(complaint_id);

CREATE INDEX idx_status_history_created_at
ON complaint_status_history(created_at DESC);


-- ============================================================
-- 8. INITIAL DEPARTMENTS
-- ============================================================

INSERT INTO departments (name, description)
VALUES
    ('IT', 'Information Technology and network related issues'),

    ('Plumbing', 'Water supply, leakage and plumbing issues'),

    ('Electrical', 'Electrical systems and equipment'),

    ('HVAC', 'Heating, ventilation and air conditioning'),

    ('Maintenance', 'General infrastructure and maintenance'),

    ('Pest Control', 'Pest and infestation related issues'),

    ('Carpentry', 'Doors, furniture and wooden infrastructure'),

    ('Security', 'Access control and security related issues'),

    ('Housekeeping', 'Cleaning and cleanliness related issues'),

    ('Student Welfare', 'Student welfare related issues'),

    ('Transport & Parking', 'Transport and parking related issues'),

    ('Library', 'Library related issues'),

    ('Department Head', 'Department level administrative escalation')

ON CONFLICT (name) DO NOTHING;
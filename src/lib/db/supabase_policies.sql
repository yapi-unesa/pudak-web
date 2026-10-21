-- =============================================================================
-- BUKA IZIN AKSES (Row Level Security Policy untuk Role Anon)
-- =============================================================================

-- 1. Izin hak akses schema publik
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- 2. Policy untuk tabel proposals
ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_all_proposals" ON proposals;
CREATE POLICY "anon_all_proposals" ON proposals FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 3. Policy untuk tabel realizations
ALTER TABLE realizations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_all_realizations" ON realizations;
CREATE POLICY "anon_all_realizations" ON realizations FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 4. Policy untuk tabel industry_visits
ALTER TABLE industry_visits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_all_visits" ON industry_visits;
CREATE POLICY "anon_all_visits" ON industry_visits FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 5. Policy untuk tabel complaints
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_all_complaints" ON complaints;
CREATE POLICY "anon_all_complaints" ON complaints FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 6. Policy untuk tabel community_institutions
ALTER TABLE community_institutions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_all_institutions" ON community_institutions;
CREATE POLICY "anon_all_institutions" ON community_institutions FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 7. Policy untuk tabel inisiasi
ALTER TABLE inisiasi ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_all_inisiasi" ON inisiasi;
CREATE POLICY "anon_all_inisiasi" ON inisiasi FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 8. Policy untuk tabel documents
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_all_documents" ON documents;
CREATE POLICY "anon_all_documents" ON documents FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 9. Policy untuk tabel internal_events
ALTER TABLE internal_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_all_events" ON internal_events;
CREATE POLICY "anon_all_events" ON internal_events FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- 10. Policy untuk tabel budgets
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_all_budgets" ON budgets;
CREATE POLICY "anon_all_budgets" ON budgets FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

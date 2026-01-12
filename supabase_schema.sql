-- 1. Create Tables

-- USERS (Core user mapping from Firebase/Auth)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, -- Matches Firebase UID string
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  role TEXT CHECK (role IN ('freelancer', 'client')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- FREELANCERS (Freelancer profile)
CREATE TABLE IF NOT EXISTS freelancers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  brand_name TEXT NOT NULL,
  logo_url TEXT,
  settings_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- CLIENTS (Clients managed by freelancers)
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  freelancer_id UUID REFERENCES freelancers(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL, -- Null until they accept invite
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'archived')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INVITES (One-time invite tokens)
CREATE TABLE IF NOT EXISTS invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  freelancer_id UUID REFERENCES freelancers(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- FILES (Shared documents)
CREATE TABLE IF NOT EXISTS files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  freelancer_id UUID REFERENCES freelancers(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  url TEXT NOT NULL,
  mime TEXT,
  size BIGINT,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- INVOICES (Billing)
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  freelancer_id UUID REFERENCES freelancers(id) ON DELETE CASCADE,
  stripe_invoice_id TEXT, -- Or dodo_invoice_id
  amount_cents INTEGER NOT NULL,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled')),
  due_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PAYMENTS (Transaction logs)
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
  provider TEXT NOT NULL, -- 'dodo', 'stripe', 'razorpay'
  provider_payment_id TEXT UNIQUE,
  amount_cents INTEGER NOT NULL,
  status TEXT NOT NULL,
  paid_at TIMESTAMPTZ DEFAULT NOW()
);

-- REMINDERS (Notification logs)
CREATE TABLE IF NOT EXISTS reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  reminder_day INTEGER, -- e.g., -3 (3 days before due), 7 (7 days after)
  channel TEXT DEFAULT 'email'
);

-- IDEMPOTENCY (Webhook tracking)
CREATE TABLE IF NOT EXISTS processed_webhooks (
  provider_event_id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  processed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Row Level Security (RLS) policies
-- NOTE: We are using Firebase for Auth. For RLS to work, you must integrate Firebase JWTs.
-- For now, we will keep RLS disabled to ensure functionality.

-- ALTER TABLE users DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE freelancers DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE clients DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE invites DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE files DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE invoices DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE payments DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE reminders DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE processed_webhooks DISABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can read their own profile" ON users FOR SELECT USING (auth.uid() = id);

-- Freelancers policies
CREATE POLICY "Freelancers can manage their own profile" ON freelancers ALL USING (auth.uid() = user_id);

-- Clients policies
CREATE POLICY "Freelancers can manage their clients" ON clients ALL USING (
  freelancer_id IN (SELECT id FROM freelancers WHERE user_id = auth.uid())
);
CREATE POLICY "Clients can view their own record" ON clients FOR SELECT USING (user_id = auth.uid());

-- Files policies
CREATE POLICY "Freelancers can manage their files" ON files ALL USING (
  freelancer_id IN (SELECT id FROM freelancers WHERE user_id = auth.uid())
);
CREATE POLICY "Clients can view files shared with them" ON files FOR SELECT USING (
  client_id IN (SELECT id FROM clients WHERE user_id = auth.uid())
);

-- Invoices policies
CREATE POLICY "Freelancers can manage their invoices" ON invoices ALL USING (
  freelancer_id IN (SELECT id FROM freelancers WHERE user_id = auth.uid())
);
CREATE POLICY "Clients can view their invoices" ON invoices FOR SELECT USING (
  client_id IN (SELECT id FROM clients WHERE user_id = auth.uid())
);

-- Payments policies
CREATE POLICY "Freelancers can view their payments" ON payments FOR SELECT USING (
  invoice_id IN (SELECT id FROM invoices WHERE freelancer_id IN (SELECT id FROM freelancers WHERE user_id = auth.uid()))
);
CREATE POLICY "Clients can view their payments" ON payments FOR SELECT USING (
  invoice_id IN (SELECT id FROM invoices WHERE client_id IN (SELECT id FROM clients WHERE user_id = auth.uid()))
);

-- Reminders policies
CREATE POLICY "Freelancers can view reminders" ON reminders FOR SELECT USING (
  invoice_id IN (SELECT id FROM invoices WHERE freelancer_id IN (SELECT id FROM freelancers WHERE user_id = auth.uid()))
);

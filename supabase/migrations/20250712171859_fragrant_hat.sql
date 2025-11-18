
-- Create custom types
CREATE TYPE user_role AS ENUM ('citizen', 'department_admin', 'super_admin');
CREATE TYPE grievance_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE grievance_status AS ENUM ('submitted', 'under_review', 'in_progress', 'resolved', 'closed');

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name text NOT NULL,
  role user_role NOT NULL DEFAULT 'citizen',
  department text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create grievances table
CREATE TABLE IF NOT EXISTS grievances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  priority grievance_priority NOT NULL DEFAULT 'medium',
  status grievance_status NOT NULL DEFAULT 'submitted',
  submitted_by uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  assigned_to uuid REFERENCES profiles(id) ON DELETE SET NULL,
  department text NOT NULL,
  attachments text[],
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create grievance_comments table
CREATE TABLE IF NOT EXISTS grievance_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  grievance_id uuid REFERENCES grievances(id) ON DELETE CASCADE NOT NULL,
  author_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  text text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE grievances ENABLE ROW LEVEL SECURITY;
ALTER TABLE grievance_comments ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Grievances policies
CREATE POLICY "Citizens can view own grievances"
  ON grievances
  FOR SELECT
  TO authenticated
  USING (
    submitted_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND (
        profiles.role = 'super_admin' OR
        (profiles.role = 'department_admin' AND profiles.department = grievances.department)
      )
    )
  );

CREATE POLICY "Citizens can insert grievances"
  ON grievances
  FOR INSERT
  TO authenticated
  WITH CHECK (submitted_by = auth.uid());

CREATE POLICY "Admins can update grievances"
  ON grievances
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND (
        profiles.role = 'super_admin' OR
        (profiles.role = 'department_admin' AND profiles.department = grievances.department)
      )
    )
  );

-- Grievance comments policies
CREATE POLICY "Users can view comments on accessible grievances"
  ON grievance_comments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM grievances 
      WHERE grievances.id = grievance_comments.grievance_id
      AND (
        grievances.submitted_by = auth.uid() OR
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE profiles.id = auth.uid() 
          AND (
            profiles.role = 'super_admin' OR
            (profiles.role = 'department_admin' AND profiles.department = grievances.department)
          )
        )
      )
    )
  );

CREATE POLICY "Users can insert comments on accessible grievances"
  ON grievance_comments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    author_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM grievances 
      WHERE grievances.id = grievance_comments.grievance_id
      AND (
        grievances.submitted_by = auth.uid() OR
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE profiles.id = auth.uid() 
          AND (
            profiles.role = 'super_admin' OR
            (profiles.role = 'department_admin' AND profiles.department = grievances.department)
          )
        )
      )
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_grievances_submitted_by ON grievances(submitted_by);
CREATE INDEX IF NOT EXISTS idx_grievances_department ON grievances(department);
CREATE INDEX IF NOT EXISTS idx_grievances_status ON grievances(status);
CREATE INDEX IF NOT EXISTS idx_grievances_created_at ON grievances(created_at);
CREATE INDEX IF NOT EXISTS idx_grievance_comments_grievance_id ON grievance_comments(grievance_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_grievances_updated_at
  BEFORE UPDATE ON grievances
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
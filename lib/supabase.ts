import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mfnznktngzwbxzsstlil.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1mbnpua3RuZ3p3Ynh6c3N0bGlsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4MDM0MDQsImV4cCI6MjExMjM3OTQwNH0.YwC3B1SHdxpfqlDkJFnvsnj3eWCRv6-39cyyMXu_Wmg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface QuestionPaper {
  id: string;
  branch: string;
  regulation: string;
  semester: number;
  subject_code: string;
  subject_name: string;
  exam_year: number;
  exam_type: string;
  file_url: string;
  status: 'pending' | 'approved';
  created_at: string;
}


import { createClient } from '@supabase/supabase-js';
import * as env from '$env/static/public';

const DEFAULT_URL = 'https://fkmwvuzmnkaarnxdowlf.supabase.co';
const DEFAULT_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZrbXd2dXptbmthYXJueGRvd2xmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI1ODIzMzgsImV4cCI6MjEwODE1ODMzOH0.MmCKmthZvihvz16QxL6SzjkhceCO2o0qj8mzFBeFR3U';

const supabaseUrl = env.PUBLIC_SUPABASE_URL || DEFAULT_URL;
const supabaseKey = env.PUBLIC_SUPABASE_ANON_KEY || DEFAULT_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

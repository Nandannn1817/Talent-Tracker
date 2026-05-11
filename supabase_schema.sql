-- Run this in your Supabase SQL Editor

-- 1. Create the Athletes Table
CREATE TABLE public.athletes (
    id text PRIMARY KEY,
    user_id uuid REFERENCES auth.users NOT NULL,
    name text NOT NULL,
    grade text NOT NULL,
    age integer NOT NULL,
    sport text DEFAULT 'General',
    score numeric DEFAULT 0,
    badges text[] DEFAULT '{}',
    last_score text DEFAULT '--',
    biography text DEFAULT '',
    student_email text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Turn on Row Level Security for athletes
ALTER TABLE public.athletes ENABLE ROW LEVEL SECURITY;

-- Allow users to see only their own athletes as a coach, and students to see their own profile. Also let scouts (or any authenticated user) search them.
CREATE POLICY "Users can view own athletes" ON public.athletes FOR SELECT USING (
  (auth.uid() = user_id) OR 
  (auth.email() = student_email) OR
  (auth.role() = 'authenticated') 
);
-- Allow users to insert their own athletes
CREATE POLICY "Users can insert own athletes" ON public.athletes FOR INSERT WITH CHECK (auth.uid() = user_id);
-- Allow users to update their own athletes
CREATE POLICY "Users can update own athletes" ON public.athletes FOR UPDATE USING (
  (auth.uid() = user_id) OR
  (auth.email() = student_email)
);


-- 2. Create the Trials Table
CREATE TABLE public.trials (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users NOT NULL,
    athlete_id text REFERENCES public.athletes(id) ON DELETE CASCADE,
    category text NOT NULL,
    test_name text NOT NULL,
    score_value numeric NOT NULL,
    score_formatted text NOT NULL,
    starred boolean DEFAULT false,
    absent boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Turn on Row Level Security for trials
ALTER TABLE public.trials ENABLE ROW LEVEL SECURITY;

-- Allow users to see only their own trials
CREATE POLICY "Users can view own trials" ON public.trials FOR SELECT USING (
    (auth.uid() = user_id) OR 
    (auth.email() IN (SELECT student_email FROM public.athletes WHERE id = athlete_id))
);
-- Allow users to insert their own trials
CREATE POLICY "Users can insert own trials" ON public.trials FOR INSERT WITH CHECK (auth.uid() = user_id);
-- Allow users to update their own trials
CREATE POLICY "Users can update own trials" ON public.trials FOR UPDATE USING (auth.uid() = user_id);


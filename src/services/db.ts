import { supabase } from '../lib/supabase';

export interface Athlete {
  id: string; // Storing as string to support both UUIDs and CSV integers
  name: string;
  grade: string;
  age: number;
  sport: string;
  score: number;
  badges: string[];
  last_score: string;
  biography?: string;
  student_email?: string;
}

export interface Trial {
  id?: string;
  athlete_id: string;
  category: string;
  test_name: string;
  score_value: number;
  score_formatted: string;
  starred: boolean;
  absent: boolean;
  created_at?: string;
}

// 4. Fetch trials for a specific athlete
export const fetchTrialsForAthlete = async (athleteId: string): Promise<Trial[]> => {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) return [];

  const { data, error } = await supabase
    .from('trials')
    .select('*')
    .eq('user_id', userData.user.id)
    .eq('athlete_id', athleteId)
    .order('created_at', { ascending: true }); // Chronological for graph

  if (error) {
    console.error('Error fetching trials:', error);
    throw error;
  }
  return data || [];
};

// 5. Fetch leaderboard (athletes)
export const fetchLeaderboard = async (): Promise<any[]> => {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) return [];

  const { data, error } = await supabase
    .from('athletes')
    .select('*')
    .eq('user_id', userData.user.id)
    .order('score', { ascending: false })
    .limit(50); // Get top 50

  if (error) {
    console.error('Error fetching leaderboard:', error);
    throw error;
  }
  return (data || []).map(a => ({ ...a, lastScore: a.last_score }));
};

export const fetchAthletes = async (): Promise<any[]> => {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) return [];

  const { data, error } = await supabase
    .from('athletes')
    .select('*')
    .eq('user_id', userData.user.id)
    .order('score', { ascending: false })
    .limit(5000);

  if (error) {
    console.error('Error fetching athletes:', error);
    throw error;
  }
  return (data || []).map(a => ({ ...a, lastScore: a.last_score }));
};

export const updateAthleteBiography = async (athleteId: string, biography: string) => {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) throw new Error('User not logged in');

  const { data, error } = await supabase
    .from('athletes')
    .update({ biography })
    .eq('id', athleteId)
    .select();

  if (error) {
    console.error('Error updating biography:', error);
    throw error;
  }
  return data;
};

export const updateAthleteEmail = async (athleteId: string, student_email: string) => {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) throw new Error('User not logged in');

  const { data, error } = await supabase
    .from('athletes')
    .update({ student_email })
    .eq('id', athleteId)
    .eq('user_id', userData.user.id)
    .select();

  if (error) {
    console.error('Error updating student email:', error);
    throw error;
  }
  return data;
};

// 2. Upsert athletes (from CSV import or single add)
export const upsertAthletes = async (athletes: Partial<any>[]) => {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) throw new Error('User not logged in');

  const athletesToUpsert = athletes.map(a => {
    const copy = { ...a, user_id: userData.user.id } as any;
    if (copy.lastScore !== undefined) {
      copy.last_score = copy.lastScore;
      delete copy.lastScore;
    }
    return copy;
  });

  const { data, error } = await supabase
    .from('athletes')
    .upsert(athletesToUpsert, { onConflict: 'id' })
    .select();

  if (error) {
    console.error('Error upserting athletes:', error);
    throw error;
  }
  return data;
};

export const clearDatabase = async () => {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) throw new Error('User not logged in');

  const { error: trialsError } = await supabase
    .from('trials')
    .delete()
    .eq('user_id', userData.user.id);

  if (trialsError) {
    console.error('Error clearing trials:', trialsError);
    throw trialsError;
  }

  const { error: athletesError } = await supabase
    .from('athletes')
    .delete()
    .eq('user_id', userData.user.id);

  if (athletesError) {
    console.error('Error clearing athletes:', athletesError);
    throw athletesError;
  }

  return true;
};

// 3. Sync trials (batch insertion) and update athlete stats
export const syncTrials = async (trials: Trial[]) => {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) throw new Error('User not logged in');

  const trialsToInsert = trials.map(t => ({
    ...t,
    user_id: userData.user.id,
  }));

  // Insert the trials
  const { error: trialError } = await supabase
    .from('trials')
    .insert(trialsToInsert);

  if (trialError) {
    console.error('Error syncing trials:', trialError);
    throw trialError;
  }

  // Then update the athletes' last_score and sport/badges based on the successful trials
  // (In a highly robust production app, we would use a Supabase Database Function / RPC for atomicity here)
  for (const trial of trials) {
    if (trial.absent) continue;
    
    // We update the athlete record
    // We append 'Starred' to badges if starred
    const { data: currentAthleteData } = await supabase
      .from('athletes')
      .select('badges, score')
      .eq('id', trial.athlete_id)
      .single();
      
    let newBadges = currentAthleteData?.badges || [];
    if (trial.starred && !newBadges.includes("Starred")) {
        newBadges.push("Starred");
    }

    const newScore = (currentAthleteData?.score || 0) + trial.score_value;

    await supabase
      .from('athletes')
      .update({
        sport: trial.category,
        last_score: trial.score_formatted,
        score: newScore,
        badges: newBadges
      })
      .eq('id', trial.athlete_id)
      .eq('user_id', userData.user.id);
  }

  return true;
};

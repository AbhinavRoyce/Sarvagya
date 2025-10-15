
const supabaseUrl = 'https://olwsxbbwwghgbvlyivqf.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9sd3N4YmJ3d2doZ2J2bHlpdnFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4NjY0MzksImV4cCI6MjA3NDQ0MjQzOX0.ggANoL8pZ08doQAfEjOII5_JbwWqhuAFcbu3UbCIht4';
const supabase = supabase.createClient(supabaseUrl, supabaseKey);
const { data, error } = await supabase
  .from('messages')
  .select('*');

if (error) {
  console.error(error);
} else {
  console.log(data);
}


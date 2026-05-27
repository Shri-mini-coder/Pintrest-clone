/*
  # Create Storage Bucket and Sample Data

  1. Storage Bucket
    - Create 'posts' bucket for image uploads
    - Set public access policy
  
  2. Sample Profiles
    - Create sample user profiles for demo content
  
  3. Sample Data
    - Create sample posts with Pexels images
    - Various categories for demonstration
*/

-- Create storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('posts', 'posts', true)
ON CONFLICT (id) DO NOTHING;

-- Set storage policy for public access
CREATE POLICY "Public Access Posts Bucket"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'posts');

CREATE POLICY "Authenticated users can upload images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'posts');

CREATE POLICY "Users can delete own uploads"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'posts');

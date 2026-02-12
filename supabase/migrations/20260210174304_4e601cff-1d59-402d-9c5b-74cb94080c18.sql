
-- Create storage bucket for media uploads
INSERT INTO storage.buckets (id, name, public) VALUES ('media-uploads', 'media-uploads', true);

-- Allow authenticated users to upload to their own folder
CREATE POLICY "Users can upload media" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'media-uploads' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Allow authenticated users to read their own uploads
CREATE POLICY "Users can read own media" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'media-uploads' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Allow admins to read all media
CREATE POLICY "Admins can read all media" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'media-uploads' AND public.has_role(auth.uid(), 'admin'));

-- Allow public read for media (since bucket is public)
CREATE POLICY "Public read media" ON storage.objects FOR SELECT TO anon
  USING (bucket_id = 'media-uploads');

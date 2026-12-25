CREATE POLICY "Anyone can view review photos" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'review-photos');
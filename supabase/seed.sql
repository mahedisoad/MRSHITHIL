-- seed.sql
-- Minimal structural defaults only. No fake projects, clients, or testimonials.

INSERT INTO public.site_settings (
  id,
  site_name,
  owner_name,
  hero_heading,
  experience_text,
  headline,
  location,
  availability,
  homepage_sections,
  theme_colors
)
VALUES (
  1,
  'আর্কিটেকচার পোর্টফোলিও',
  'MR. shithel',
  'আর্কিটেকচারাল ডিজাইন ও ৩ডি ভিজ্যুয়ালাইজেশন',
  '৫+ বছরের অভিজ্ঞতা',
  'ARCHITECT, VISUALIZER, AND RENDER EXPERT',
  'বাংলাদেশ',
  'ফ্রিল্যান্স ও ফুল-টাইম',
  '[
    {"key":"hero","enabled":true},
    {"key":"projects","enabled":true},
    {"key":"services","enabled":true},
    {"key":"pricing","enabled":true},
    {"key":"about","enabled":true},
    {"key":"testimonials","enabled":true},
    {"key":"contact_cta","enabled":true}
  ]'::jsonb,
  '{
    "primary":"#284b63",
    "accent":"#3c6e71",
    "dark":"#353535",
    "muted":"#d9d9d9"
  }'::jsonb
)
ON CONFLICT (id) DO NOTHING;

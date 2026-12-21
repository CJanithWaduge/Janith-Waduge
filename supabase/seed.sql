-- Idempotent seed data — safe to run more than once.

insert into public.global_settings (
  id, profile_image_url, profile_image_alt,
  completed_projects_meter, meter_auto_sync, social_links
)
values (
  1, '', 'Portrait profile photo', 0, false,
  '{"x":"","github":"","linkedin":"","extra":[]}'::jsonb
)
on conflict (id) do nothing;

insert into public.categories (division, name, sort_order, is_visible)
values
  ('web', 'Online Business', 1, true),
  ('web', 'Tech-related', 2, true),
  ('web', 'Travel Agencies', 3, true),
  ('web', 'Transport Agencies', 4, true),
  ('web', 'Hotel-related', 5, true),
  ('erp_pos', 'Manufacturing & Inventory', 1, true),
  ('erp_pos', 'Retail POS', 2, true)
on conflict (division, name) do nothing;

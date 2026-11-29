-- Defence in depth: on top of row security, the public (anon) role may only read prices and settings.
revoke all on public.orders, public.coupons, public.admins from anon;
revoke insert, update, delete, truncate, references, trigger on public.product_settings, public.store_settings from anon;
revoke truncate, references, trigger on public.orders, public.coupons, public.admins, public.product_settings, public.store_settings from authenticated;
revoke insert, update, delete on public.admins from authenticated;
revoke insert, delete on public.store_settings from authenticated;

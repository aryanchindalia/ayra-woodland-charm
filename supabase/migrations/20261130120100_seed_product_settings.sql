-- Starting prices (₹, incl. GST) for every catalogue product; edit them later in Admin → Products.
insert into public.product_settings (product_id, price, variant_prices) values
  ('k1', 549, null), -- Rectangular Wooden Chopper Board
  ('k2', 599, null), -- Oval Wooden Chopper Board
  ('k3', 439, null), -- Wooden Rolling Pin & Board Set
  ('k4', null, null), -- Wooden Storage Jars
  ('k5', null, null), -- Wooden Cups & Tray Set
  ('k6', null, null), -- Blue Pottery Trivet
  ('t1', null, $${"small": 349, "large": 449}$$::jsonb), -- Exquisite Wooden Tray Set
  ('t2', null, null), -- Blue Pottery Wooden Tray
  ('t3', 799, null), -- Classic Wooden Tray
  ('t4', null, $${"small": 625, "medium": 900, "large": 1050}$$::jsonb), -- Elegant Wooden Tray
  ('t5', 599, null), -- Oval Wooden Tray / Platter
  ('t6', 439, null), -- Apple Tray / Platter
  ('d1', null, null), -- Wooden Candle Stand Set
  ('d2', null, $${"dhoop": 269, "tall": 279}$$::jsonb), -- Wooden Incense & Dhoop Holder
  ('o1', 429, null), -- Dining Table Organizer
  ('o2', 429, null), -- Wooden Table Organizer
  ('o3', 1299, null), -- Office Organizer with Drawer
  ('o4', 649, null), -- Office Organizer with Slots
  ('o5', 449, null), -- Cup Plate Stand
  ('o6', 399, null), -- Wooden Pen Stand
  ('o7', 349, null), -- Minimal Wooden Pen Stand
  ('u1', 449, null), -- Wooden Tissue Paper Box
  ('u2', 399, null), -- Wooden Tissue Paper Stand
  ('u3', 549, null), -- Round Lid Storage Box
  ('b1', 499, null), -- Wooden Shot Glass Stand
  ('tr1', 620, null), -- Camel Print Tray
  ('tr2', 549, null), -- Bandhej Print Tray
  ('tr3', 620, null), -- Traditional Wedding Print Tray
  ('p1', 999, null), -- Golden Floral Print Tray
  ('p2', 899, null), -- Dark Sea Green Print Tray
  ('p3', 699, null), -- White Multicolor Print Tray
  ('p4', 499, null), -- Purple Print Tray
  ('l1', 699, null), -- The Ember Arch
  ('l2', 675, null), -- The Luminous Lattice
  ('l3', 1275, null), -- The Woven Weaver
  ('l4', 749, null), -- The Jute Junction
  ('l5', 1399, null), -- The Jaali Jewel
  ('l6', 1050, null), -- The Glow Weave
  ('l7', 1249, null), -- The Azure Prism
  ('l8', 929, null), -- The Timber Tesla
  ('l9', 975, null); -- The Rattan Radiance

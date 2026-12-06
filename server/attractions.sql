-- Reference pages:
-- https://www.pasigcityguide.com/2022/06/pasig-rave-rainforest-adventure.html
-- https://www.pasigcityguide.com/2019/07/pasig-city-museum.html
-- These are secondary sources. Hours, fees, contact details, and current operating
-- status were not independently verified; keep them unlisted until confirmed.

INSERT INTO tourist_spots
  (name, barangay, address, category, entrance_fee, operating_hours, description, status,
   image_url, closed_reason, contact_phone, facebook_url, contact_email)
SELECT
  'Rainforest Adventure Experience (RAVE)',
  'Maybunga',
  'Francisco Legaspi Street, Barangay Maybunga, Pasig City',
  'Nature & Parks',
  NULL,
  '',
  'Pasig recreation park in Maybunga. A June 2022 local guide describes water-park, adventure, zoo, botanical-garden, and lagoon attractions. Current operating status, opening hours, activity availability, and fees have not been independently verified; confirm with Pasig City before visiting.',
  'Unverified',
  NULL,
  NULL,
  NULL,
  NULL,
  NULL
FROM DUAL
WHERE NOT EXISTS (
  SELECT 1 FROM tourist_spots
  WHERE name = 'Rainforest Adventure Experience (RAVE)'
);

INSERT INTO tourist_spots
  (name, barangay, address, category, entrance_fee, operating_hours, description, status,
   image_url, closed_reason, contact_phone, facebook_url, contact_email)
SELECT
  'Pasig City Museum',
  'San Jose',
  'P. Burgos Street corner Plaza Rizal, Barangay San Jose, Pasig City',
  'Heritage & Culture',
  NULL,
  '',
  'Museum preserving and presenting Pasig local history. A July 2019 local guide identifies its address as P. Burgos Street corner Plaza Rizal, Barangay San Jose. Current visitor access, opening hours, and fees have not been independently verified; confirm with Pasig City before visiting.',
  'Unverified',
  NULL,
  NULL,
  NULL,
  NULL,
  NULL
FROM DUAL
WHERE NOT EXISTS (
  SELECT 1 FROM tourist_spots
  WHERE name = 'Pasig City Museum'
);

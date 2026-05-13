-- Run once if events.image_url is missing (fixes INSERT ... image_url failures).
ALTER TABLE events ADD COLUMN IF NOT EXISTS image_url TEXT;

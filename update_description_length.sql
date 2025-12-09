-- Update default description_length from 650 to 750
ALTER TABLE dealers ALTER COLUMN description_length SET DEFAULT 750;

-- Update existing dealers to 750 (optional, only if you want to update existing data)
UPDATE dealers SET description_length = 750 WHERE description_length = 650;

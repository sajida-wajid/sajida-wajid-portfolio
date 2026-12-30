-- OPTIONAL example rows so you can see the /admin inbox working.
-- Run in the Neon SQL Editor only if you want test data.
-- Delete them later from /admin (trash button) or with:
--   DELETE FROM inquiries WHERE email LIKE '%@example.com';

INSERT INTO inquiries (name, email, project_type, budget, message)
VALUES
  ('Example Client', 'client@example.com', 'Business website', '$300 – $800',
   'Example inquiry: I need a business website with a contact form. Please delete this test row.'),
  ('Example Store Owner', 'store@example.com', 'E-commerce / online store', 'Not sure yet',
   'Example inquiry: I want an online store for my products. Please delete this test row.');

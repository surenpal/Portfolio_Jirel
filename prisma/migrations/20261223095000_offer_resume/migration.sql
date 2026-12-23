-- The résumé is back as public/resume.pdf, so the profile page offers it again.
-- It can still be hidden under Profile in the admin area.
UPDATE "Profile" SET "showResume" = true WHERE "id" = 1;

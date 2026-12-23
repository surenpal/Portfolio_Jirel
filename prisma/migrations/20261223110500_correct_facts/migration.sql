-- Corrections confirmed by the owner. Each one applies only to a text that
-- has not been edited in the admin area since.
UPDATE "Project" SET "year" = '2025' WHERE "slug" = 'mela-shopping' AND "year" = '2024';
UPDATE "CareerEntry" SET "titleJa" = '店舗責任者（小売業界）' WHERE "titleJa" = '店舗マネージャー（小売業界）';
UPDATE "CareerEntry" SET "titleEn" = 'Store supervisor (retail)' WHERE "titleEn" = 'Store manager (retail)';
UPDATE "CareerEntry" SET "descriptionJa" = '売上と在庫の管理、発注、スタッフの教育とシフト管理を担当。販売数をもとに発注の量と時期を見直し、廃棄を減らす工夫をしました。' WHERE "descriptionJa" = '売上と在庫の管理、発注、スタッフの教育とシフト管理を担当。販売データをもとに在庫を見直し、売上を約10%伸ばしました。';
UPDATE "CareerEntry" SET "descriptionEn" = 'I managed sales, stock, ordering, training and shifts. I used sales figures to adjust when and how much we ordered, to reduce waste.' WHERE "descriptionEn" = 'I managed sales, stock, ordering, training and shifts. Adjusting stock from sales data raised sales by about 10%.';

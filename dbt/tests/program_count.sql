-- The Dec 2026 source lists 29 programs: the 22 Sigma programs plus 7 new ones.
select count(*) as n from {{ ref('mart_programs') }} having count(*) <> 29

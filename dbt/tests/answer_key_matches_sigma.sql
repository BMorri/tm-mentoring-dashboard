-- Fails on any field that differs from the Sigma "TM Mentoring 2026" table
-- unless the difference is a documented source change in seeds/known_source_changes.csv.
select * from {{ ref('answer_key_comparison') }}
where not matches and known_change is null

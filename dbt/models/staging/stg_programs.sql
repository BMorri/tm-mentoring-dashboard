-- One row per program, exactly as entered in the source workbook.
-- Only leading/trailing whitespace is trimmed; spelling and values are left as-is for the mirror.
select
    p.source_row,
    trim(p.program_provider)       as program_provider,
    trim(p.description)            as description,
    trim(p.geographic_reach)       as geographic_reach,
    trim(p.target_audience)        as target_audience,
    trim(p.duration)               as duration,
    trim(p.how_offered)            as how_offered,
    trim(p.specialty_areas)        as specialty_areas,
    trim(p.mentee_compensation)    as mentee_compensation,
    trim(p.mentor_compensation)    as mentor_compensation,
    trim(p.application_required)   as application_required,
    trim(p.application_timeline)   as application_timeline,
    -- Displayed link text, as Sigma shows it; fall back to the hyperlink target when the text is blank
    -- Confirmed fixes to the source live in seeds/source_corrections.csv
    coalesce(c.corrected_value, trim(coalesce(nullif(trim(p.link), ''), p.link_target))) as link
from read_parquet('{{ var("staged_dir") }}/programs.parquet') p
left join {{ ref('source_corrections') }} c
    on c.program_provider = trim(p.program_provider) and c.field = 'link'

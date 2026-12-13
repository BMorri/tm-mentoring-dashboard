-- The directory table: the 12 Sigma columns plus helper fields for filters.
-- Helper fields are additive; the 12 source columns are unchanged.
select
    source_row,
    program_provider,
    description,
    geographic_reach,
    target_audience,
    duration,
    how_offered,
    specialty_areas,
    mentee_compensation,
    mentor_compensation,
    application_required,
    application_timeline,
    link,
    -- State named in parentheses, e.g. "CMEA (California)" -> California
    -- (a few state organizations name the state without parentheses; see seeds/provider_states.csv)
    coalesce(nullif(trim(regexp_extract(p.program_provider, '\(([^)]*)\)?', 1)), ''), ps.state_name) as state_name,
    case when geographic_reach = 'National' then 'National' else 'State' end as reach_type,
    link like 'mailto:%' as link_is_email
from {{ ref('stg_programs') }} p
left join {{ ref('provider_states') }} ps using (program_provider)
order by source_row

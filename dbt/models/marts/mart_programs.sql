-- The dashboard table: cleaned program details plus fields that drive the filters.
with p as (select * from {{ ref('int_programs_clean') }})
select
    p.*,
    -- State named in parentheses, e.g. "CMEA (California)" -> California
    -- (a few state organizations name the state without parentheses; see seeds/provider_states.csv)
    coalesce(nullif(trim(regexp_extract(p.program_provider, '\(([^)]*)\)?', 1)), ''), ps.state_name) as state_name,
    -- Programs with no identifiable state (e.g. Education Through Music) are treated like national
    -- programs for the state filter, so they show up for every state.
    case when p.geographic_reach = 'National'
           or coalesce(nullif(trim(regexp_extract(p.program_provider, '\(([^)]*)\)?', 1)), ''), ps.state_name) is null
         then 'National' else 'State' end as reach_type,
    -- Multi-value fields as tag lists
    list_transform(string_split(p.target_audience, ','), lambda x: trim(x)) as audience_tags,
    list_transform(string_split(p.duration, ','), lambda x: trim(x))        as duration_tags,
    list_transform(string_split(p.specialty_areas, ','), lambda x: trim(x)) as specialty_tags,
    -- Filter flags
    p.target_audience ilike '%First%'          as early_career_focus,
    p.how_offered in ('Virtual', 'Hybrid')     as virtual_option,
    p.application_required = 'No'              as no_application
from p
left join {{ ref('provider_states') }} ps on ps.program_provider = p.source_program_provider
order by p.source_row

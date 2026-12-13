-- Revise pass: display-ready values. stg_programs keeps the source text as entered
-- (and is what the Sigma answer key checks); every cleanup lives here.
with base as (select * from {{ ref('stg_programs') }})
select
    source_row,
    program_provider as source_program_provider,
    -- Provider names: fix a missing parenthesis and a double space
    case program_provider
        when 'PMEA (Pennsylvania' then 'PMEA (Pennsylvania)'
        else regexp_replace(program_provider, '\s+', ' ', 'g')
    end as program_provider,
    -- Description typos
    replace(replace(replace(replace(description,
        'iprovides', 'provides'),
        'discipine', 'discipline'),
        'opportunites', 'opportunities'),
        'clincians', 'clinicians') as description,
    geographic_reach,
    target_audience,
    replace(duration, 'Muli-year', 'Multi-year') as duration,
    how_offered,
    specialty_areas,
    mentee_compensation,
    mentor_compensation,
    application_required,
    -- Timelines: one wording per meaning
    case
        when lower(application_timeline) in ('none', 'n/a', '') or application_timeline is null then 'None listed'
        when application_timeline = 'Due Sept 15th' then 'Due September 15'
        when application_timeline = 'August 15th' then 'Due August 15'
        else application_timeline
    end as application_timeline,
    link
from base

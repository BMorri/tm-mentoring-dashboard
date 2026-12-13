-- Field-by-field comparison of the staged (uncleaned) source with the Sigma "TM Mentoring 2026" table
-- (22 programs from the 08.12.25 CSV). Values compared after trimming whitespace.
with sigma as (select * from {{ ref('sigma_answer_key') }}),
     ours  as (select * from {{ ref('stg_programs') }}),
     pairs as (
        select trim(s.program_provider) as program_provider, f.field, trim(f.sigma_value) as sigma_value, trim(f.our_value) as our_value
        from sigma s
        left join ours o on o.program_provider = trim(s.program_provider)
        cross join lateral (values
            ('present', 'yes', case when o.program_provider is null then 'no' else 'yes' end),
            ('geographic_reach', s.geographic_reach, o.geographic_reach),
            ('target_audience', s.target_audience, o.target_audience),
            ('duration', s.duration, o.duration),
            ('how_offered', s.how_offered, o.how_offered),
            ('specialty_areas', s.specialty_areas, o.specialty_areas),
            ('mentee_compensation', s.mentee_compensation, o.mentee_compensation),
            ('mentor_compensation', s.mentor_compensation, o.mentor_compensation),
            ('application_required', s.application_required, o.application_required),
            ('application_timeline', s.application_timeline, o.application_timeline),
            ('link', s.link, o.link),
            ('description_length', cast(s.description_length as varchar), cast(length(o.description) as varchar))
        ) as f(field, sigma_value, our_value)
     )
select p.*,
       case when p.field = 'description_length'
            -- Sigma kept the untrimmed text, so allow a few characters of whitespace
            then abs(cast(p.sigma_value as int) - cast(p.our_value as int)) <= 3
            else p.sigma_value is not distinct from p.our_value end as matches, c.reason as known_change
from pairs p
left join {{ ref('known_source_changes') }} c using (program_provider, field)

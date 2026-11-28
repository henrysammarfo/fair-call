-- Repairs JSON columns that were saved as a quoted string by the first Supabase writes (double encoded).
update markets set sources = (sources #>> '{}')::jsonb where jsonb_typeof(sources) = 'string';
update verdicts set evidence = (evidence #>> '{}')::jsonb where jsonb_typeof(evidence) = 'string';
update verdicts set votes = (votes #>> '{}')::jsonb where jsonb_typeof(votes) = 'string'

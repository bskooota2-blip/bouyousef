-- Haobainian: register public market and seed the owner-requested recommendation.
BEGIN;
INSERT INTO public.by43_public_catalog(city_slug,place_id) VALUES ('guangzhou','gz-20270102-haobainian-wedding') ON CONFLICT DO NOTHING;
INSERT INTO public.by43_editorial(city_slug,place_id,recommended) VALUES ('guangzhou','gz-20270102-haobainian-wedding',true) ON CONFLICT DO NOTHING;
-- Keep an explicit false override visible for this seeded public place only.
CREATE OR REPLACE FUNCTION public.by43_public_editorial() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT coalesce(jsonb_agg(jsonb_build_object('city_slug',e.city_slug,'place_id',e.place_id,'recommended',e.recommended,'note',e.note) ORDER BY e.city_slug,e.place_id),'[]'::jsonb)
 FROM public.by43_editorial e JOIN public.by43_public_catalog c USING(city_slug,place_id)
 WHERE e.recommended OR e.note<>'' OR (e.city_slug='guangzhou' AND e.place_id='gz-20270102-haobainian-wedding');
$$;
REVOKE ALL ON FUNCTION public.by43_public_editorial() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.by43_public_editorial() TO anon, authenticated;
COMMIT;

-- DropSet | Migration 13: gym ratings without reading raw reviews.
-- Migration 12 limited direct reads of gym_reviews to your own rows, and search_gyms (security invoker)
-- computed card ratings from that table, so every card lost its rating. gym_ratings() returns only the
-- average and count per gym (what the gym page already shows), never review rows or authors.
-- Same rule as gym_reviews_for(): member reviews, plus samples while a gym has fewer than 3 member reviews.

create function public.gym_ratings(p_gym_ids uuid[])
returns table (gym_id uuid, rating_avg double precision, rating_count int)
language sql
stable
security definer
set search_path = ''
as $$
  select r.gym_id, avg(r.rating)::double precision, count(*)::int
    from public.gym_reviews r
   where r.gym_id = any (p_gym_ids)
     and (not r.is_sample
          or (select count(*) from public.gym_reviews m where m.gym_id = r.gym_id and not m.is_sample) < 3)
   group by r.gym_id;
$$;

revoke all on function public.gym_ratings(uuid[]) from public;
grant execute on function public.gym_ratings(uuid[]) to anon, authenticated;

-- Same signature and columns as migration 9; only the rating source changes.
create or replace function public.search_gyms(
  p_lat             double precision default null,
  p_lng             double precision default null,
  p_radius_m        double precision default 25000,
  p_city            text             default null,
  p_style_slugs     text[]           default null,
  p_max_price_cents int              default null
)
returns table (
  gym_id               uuid,
  slug                 text,
  name                 text,
  address_line1        text,
  city                 text,
  state                text,
  lat                  double precision,
  lng                  double precision,
  distance_m           double precision,
  min_price_cents      int,
  min_price_pass_type  public.pass_type,
  min_price_confidence public.price_confidence,
  style_slugs          text[],
  amenity_slugs        text[],
  cover_photo_url      text,
  is_partner           boolean,
  rating_avg           double precision,
  rating_count         int
)
language sql
stable
set search_path = ''
as $$
  with pt as (
    select case when p_lat is not null and p_lng is not null
                then extensions.st_setsrid(extensions.st_makepoint(p_lng, p_lat), 4326)::extensions.geography
           end as p
  )
  select
    g.id, g.slug, g.name, g.address_line1, g.city, g.state, g.lat, g.lng,
    case when pt.p is not null and g.location is not null
         then extensions.st_distance(g.location, pt.p) end as distance_m,
    cheapest.price_cents, cheapest.pass_type, cheapest.price_confidence,
    coalesce((select array_agg(ts.slug order by ts.slug)
                from public.gym_training_styles gts
                join public.training_styles ts on ts.id = gts.style_id
               where gts.gym_id = g.id), '{}'),
    coalesce((select array_agg(a.slug order by a.slug)
                from public.gym_amenities ga
                join public.amenities a on a.id = ga.amenity_id
               where ga.gym_id = g.id), '{}'),
    (select ph.url from public.gym_photos ph where ph.gym_id = g.id order by ph.sort_order limit 1),
    g.is_partner,
    rv.rating_avg,
    rv.rating_count
  from public.gyms g
  cross join pt
  left join lateral public.gym_ratings(array[g.id]) rv on true
  left join lateral (
    select po.price_cents, po.pass_type, po.price_confidence
      from public.pass_options po
     where po.gym_id = g.id and po.is_active
     order by po.price_cents
     limit 1
  ) cheapest on true
  where g.is_active
    and (p_city is null or lower(g.city) = lower(p_city))
    and (
      pt.p is null
      or (g.location is not null and extensions.st_dwithin(g.location, pt.p, p_radius_m))
      or (g.location is null and p_city is not null)
    )
    and (p_style_slugs is null or exists (
          select 1 from public.gym_training_styles gts
          join public.training_styles ts on ts.id = gts.style_id
          where gts.gym_id = g.id and ts.slug = any (p_style_slugs)))
    and (p_max_price_cents is null or exists (
          select 1 from public.pass_options po
          where po.gym_id = g.id and po.is_active and po.price_cents <= p_max_price_cents))
  order by distance_m nulls last, g.name;
$$;

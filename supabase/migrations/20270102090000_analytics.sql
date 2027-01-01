-- Visitor statistics for /admin → Analytics. No cookies, and no IP addresses are stored: a visitor
-- is a code made from the address and browser with a secret that is replaced every day, so the same
-- person cannot be recognised the next day. Only signed-in admins can read anything here.
CREATE TABLE IF NOT EXISTS public.analytics_views (
  id uuid PRIMARY KEY,
  visit uuid NOT NULL,
  visitor text NOT NULL,
  path text NOT NULL,
  -- Where the visit came from: the campaign link's utm_source, else the referring site, else ''.
  source text NOT NULL DEFAULT '',
  medium text NOT NULL DEFAULT '',
  campaign text NOT NULL DEFAULT '',
  device text NOT NULL DEFAULT '',
  timezone text NOT NULL DEFAULT '',
  -- Time the page was in view, taps inside a game, and whether the game was played to its end.
  seconds integer NOT NULL DEFAULT 0,
  taps integer NOT NULL DEFAULT 0,
  finished boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  seen_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS analytics_views_created ON public.analytics_views (created_at);
CREATE INDEX IF NOT EXISTS analytics_views_visitor ON public.analytics_views (visitor, seen_at);
REVOKE ALL ON public.analytics_views FROM anon, authenticated;
GRANT SELECT ON public.analytics_views TO authenticated;
GRANT ALL ON public.analytics_views TO service_role;
ALTER TABLE public.analytics_views ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "admin read analytics" ON public.analytics_views;
CREATE POLICY "admin read analytics" ON public.analytics_views
  FOR SELECT TO authenticated USING ((SELECT public.has_role(auth.uid(), 'admin')));

-- Today's secret and the number of page views so far. Nobody can read it through the API.
CREATE TABLE IF NOT EXISTS public.analytics_days (
  day date PRIMARY KEY,
  secret text NOT NULL DEFAULT gen_random_uuid()::text || gen_random_uuid()::text,
  views integer NOT NULL DEFAULT 1
);
REVOKE ALL ON public.analytics_days FROM anon, authenticated;
GRANT ALL ON public.analytics_days TO service_role;
ALTER TABLE public.analytics_days ENABLE ROW LEVEL SECURITY;

-- Saves a page view, and after that its time and taps each time the same id comes in again.
CREATE OR REPLACE FUNCTION public.analytics_track(view jsonb, ip text, agent text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  view_id uuid := (view->>'id')::uuid;
  in_view integer := least(greatest(coalesce((view->>'seconds')::numeric, 0), 0), 14400)::integer;
  tapped integer := least(greatest(coalesce((view->>'taps')::numeric, 0), 0), 10000)::integer;
  ended boolean := coalesce((view->>'finished')::boolean, false);
  today date := (now() AT TIME ZONE 'utc')::date;
  today_secret text;
  today_views integer;
  who text;
  earlier public.analytics_views;
BEGIN
  IF view_id IS NULL OR coalesce(view->>'path', '') !~ '^/' THEN
    RETURN;
  END IF;
  UPDATE public.analytics_views v
  SET seconds = greatest(v.seconds, in_view), taps = greatest(v.taps, tapped),
      finished = v.finished OR ended, seen_at = now()
  WHERE v.id = view_id AND v.created_at > now() - interval '1 day';
  IF FOUND THEN
    RETURN;
  END IF;

  INSERT INTO public.analytics_days AS d (day) VALUES (today)
  ON CONFLICT (day) DO UPDATE SET views = d.views + 1
  RETURNING d.secret, d.views INTO today_secret, today_views;
  IF today_views = 1 THEN
    DELETE FROM public.analytics_days WHERE day < today;
    DELETE FROM public.analytics_views WHERE created_at < now() - interval '25 months';
  END IF;
  -- Anyone can call this function, so a flood must not fill the database.
  IF today_views > 100000 THEN
    RETURN;
  END IF;

  who := left(encode(sha256(convert_to(
    today_secret || coalesce(ip, '') || '|' || coalesce(agent, ''), 'UTF8')), 'hex'), 32);
  -- Like Google Analytics: a visit ends after 30 minutes without activity.
  SELECT * INTO earlier FROM public.analytics_views v
  WHERE v.visitor = who AND v.seen_at > now() - interval '30 minutes'
  ORDER BY v.seen_at DESC LIMIT 1;

  INSERT INTO public.analytics_views
    (id, visit, visitor, path, source, medium, campaign, device, timezone, seconds, taps, finished)
  VALUES (
    view_id,
    coalesce(earlier.visit, gen_random_uuid()),
    who,
    left(view->>'path', 200),
    CASE WHEN earlier.id IS NULL THEN lower(left(coalesce(view->>'source', ''), 100)) ELSE earlier.source END,
    CASE WHEN earlier.id IS NULL THEN lower(left(coalesce(view->>'medium', ''), 100)) ELSE earlier.medium END,
    CASE WHEN earlier.id IS NULL THEN lower(left(coalesce(view->>'campaign', ''), 100)) ELSE earlier.campaign END,
    left(coalesce(view->>'device', ''), 20),
    left(coalesce(view->>'timezone', ''), 60),
    in_view, tapped, ended)
  ON CONFLICT (id) DO NOTHING;
END;
$$;
REVOKE ALL ON FUNCTION public.analytics_track(jsonb, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.analytics_track(jsonb, text, text) TO anon, authenticated;

-- Everything the Analytics page shows for one period. With only_path or only_sources it covers
-- just the visits that included that page or came from those sources.
CREATE OR REPLACE FUNCTION public.analytics_report(
  from_time timestamptz, to_time timestamptz, zone text, unit text,
  only_path text DEFAULT NULL, only_sources text[] DEFAULT NULL)
RETURNS jsonb
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
WITH kept AS (
  SELECT visit FROM public.analytics_views
  WHERE created_at >= from_time AND created_at < to_time
  GROUP BY visit
  HAVING (only_path IS NULL OR bool_or(path = only_path))
    AND (only_sources IS NULL OR bool_or(source = ANY (only_sources)))
),
v AS MATERIALIZED (
  SELECT a.*,
    row_number() OVER w AS n,
    lead(a.path) OVER w AS next_path,
    count(*) OVER (PARTITION BY a.visit) AS visit_views,
    sum(a.seconds) OVER (PARTITION BY a.visit) AS visit_seconds,
    bool_or(a.taps > 0) OVER (PARTITION BY a.visit) AS played,
    -- Did the visitor play a game on a later page of the same visit?
    coalesce(bool_or(a.taps > 0) OVER (w ROWS BETWEEN 1 FOLLOWING AND UNBOUNDED FOLLOWING), false)
      AS played_later,
    (sum(a.seconds) OVER (PARTITION BY a.visit) >= 10
      OR count(*) OVER (PARTITION BY a.visit) > 1
      OR bool_or(a.taps > 0) OVER (PARTITION BY a.visit)) AS engaged
  FROM public.analytics_views a JOIN kept USING (visit)
  WHERE a.created_at >= from_time AND a.created_at < to_time
  WINDOW w AS (PARTITION BY a.visit ORDER BY a.created_at, a.id)
),
s AS MATERIALIZED (
  SELECT visitor, source, medium, campaign, device, timezone, engaged, played,
    visit_views AS views, visit_seconds AS seconds, created_at AS started
  FROM v WHERE n = 1
)
SELECT jsonb_build_object(
  'totals', (SELECT jsonb_build_object(
      'visitors', count(DISTINCT visitor), 'visits', count(*), 'views', coalesce(sum(views), 0),
      'engaged', count(*) FILTER (WHERE engaged), 'seconds', coalesce(sum(seconds), 0),
      'played', count(*) FILTER (WHERE played)) FROM s),
  'series', (SELECT coalesce(jsonb_agg(t), '[]') FROM (
      SELECT to_char(date_trunc(unit, started AT TIME ZONE zone), 'YYYY-MM-DD"T"HH24:00') AS at,
        count(DISTINCT visitor) AS visitors, count(*) AS visits, sum(views) AS views,
        count(*) FILTER (WHERE engaged) AS engaged, sum(seconds) AS seconds,
        count(*) FILTER (WHERE played) AS played
      FROM s GROUP BY 1 ORDER BY 1) t),
  'pages', (SELECT coalesce(jsonb_agg(t), '[]') FROM (
      SELECT path, count(*) AS views, count(DISTINCT visitor) AS visitors, sum(seconds) AS seconds,
        count(*) FILTER (WHERE n = 1) AS entries,
        count(*) FILTER (WHERE n = 1 AND NOT engaged) AS bounces,
        count(*) FILTER (WHERE next_path IS NULL) AS exits,
        count(*) FILTER (WHERE taps > 0) AS starts,
        count(*) FILTER (WHERE finished) AS finishes,
        coalesce(sum(taps), 0) AS taps,
        count(DISTINCT visit) AS visits,
        count(DISTINCT visit) FILTER (WHERE played_later) AS played_later
      FROM v GROUP BY path ORDER BY views DESC, path LIMIT 500) t),
  'sources', (SELECT coalesce(jsonb_agg(t), '[]') FROM (
      SELECT source, medium, count(*) AS visits, count(*) FILTER (WHERE engaged) AS engaged,
        sum(seconds) AS seconds, count(*) FILTER (WHERE played) AS played
      FROM s GROUP BY source, medium ORDER BY visits DESC, source LIMIT 500) t),
  'campaigns', (SELECT coalesce(jsonb_agg(t), '[]') FROM (
      SELECT campaign, source, medium, count(*) AS visits,
        count(*) FILTER (WHERE engaged) AS engaged, count(*) FILTER (WHERE played) AS played
      FROM s WHERE campaign <> '' GROUP BY campaign, source, medium
      ORDER BY visits DESC, campaign LIMIT 100) t),
  'devices', (SELECT coalesce(jsonb_agg(t), '[]') FROM (
      SELECT device AS name, count(*) AS visits FROM s GROUP BY 1 ORDER BY 2 DESC) t),
  'zones', (SELECT coalesce(jsonb_agg(t), '[]') FROM (
      SELECT timezone AS name, count(*) AS visits FROM s GROUP BY 1 ORDER BY 2 DESC LIMIT 500) t),
  -- Where people go from the chosen page; null is the end of the visit.
  'next', (SELECT coalesce(jsonb_agg(t), '[]') FROM (
      SELECT next_path AS path, count(*) AS views FROM v WHERE path = only_path
      GROUP BY 1 ORDER BY 2 DESC LIMIT 20) t)
)
$$;
REVOKE ALL ON FUNCTION public.analytics_report(timestamptz, timestamptz, text, text, text, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.analytics_report(timestamptz, timestamptz, text, text, text, text[]) TO authenticated;

NOTIFY pgrst, 'reload schema';

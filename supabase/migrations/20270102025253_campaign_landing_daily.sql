begin;

create table if not exists public.campaign_landing_daily (
  campaign text not null check (campaign in ('vibecrew_2027_01', 'vibecrew_2027_01_test')),
  landing_date date not null,
  landing_count bigint not null default 0 check (landing_count >= 0),
  first_recorded_at timestamptz not null default now(),
  last_recorded_at timestamptz not null default now(),
  primary key (campaign, landing_date)
);

alter table public.campaign_landing_daily enable row level security;
revoke all on table public.campaign_landing_daily from public, anon, authenticated;
grant select, insert, update on table public.campaign_landing_daily to service_role;

create or replace function public.rankball_record_campaign_landing(p_campaign text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_campaign is null or p_campaign not in ('vibecrew_2027_01', 'vibecrew_2027_01_test') then
    raise exception 'campaign_invalid_label' using errcode = '22023';
  end if;

  insert into public.campaign_landing_daily (campaign, landing_date, landing_count)
  values (p_campaign, (now() at time zone 'Asia/Seoul')::date, 1)
  on conflict (campaign, landing_date) do update
    set landing_count = campaign_landing_daily.landing_count + 1,
        last_recorded_at = now();
end;
$$;

revoke all on function public.rankball_record_campaign_landing(text) from public, anon, authenticated;
grant execute on function public.rankball_record_campaign_landing(text) to service_role;

commit;

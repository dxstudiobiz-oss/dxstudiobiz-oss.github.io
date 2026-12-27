-- DX STUDIO — /account/ 뉴스레터 '구독 중' 상태 자동 표시용 RPC (2026-12-27)
-- Supabase 프로젝트 czloroteotthrhzhgzuj (launchdesk, ap-northeast-2 서울).
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 실행한다(재실행해도 안전).
--
-- get_my_newsletter_status()
--   - 호출자 본인의 auth.jwt()->>'email' 이 public.newsletter_subscribers 에 있는지 boolean 으로만 반환한다.
--   - 파라미터가 없다 → 다른 사람의 이메일을 넘겨 조회하거나 구독 여부를 알아낼 수 없다.
--   - 비로그인(anon) 또는 auth.uid() 가 없는 토큰은 항상 false.
--   - SECURITY DEFINER 이며, newsletter_subscribers 는 RLS ON + anon/authenticated 권한 회수 상태를 그대로 유지한다.
--   - /account/account.js 가 로그인·세션 복원 시 이 RPC를 호출해 '✓ 주간 뉴스레터 구독 중' 상태 바로 전환한다.

create or replace function public.get_my_newsletter_status()
returns boolean
language plpgsql
stable
security definer
set search_path = public, auth
as $fn$
declare
  v_email text := lower(btrim(coalesce(auth.jwt() ->> 'email', '')));
begin
  if auth.uid() is null or v_email = '' then
    return false;
  end if;

  return exists (
    select 1
      from public.newsletter_subscribers ns
     where ns.email = v_email
  );
end;
$fn$;

revoke all on function public.get_my_newsletter_status() from public;
grant execute on function public.get_my_newsletter_status() to anon, authenticated;

-- 적용 확인
select
  p.proname as fn,
  p.prosecdef as security_definer,
  coalesce(array_to_string(p.proacl, ' '), '(default)') as acl,
  pg_get_function_result(p.oid) as returns
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname = 'get_my_newsletter_status';

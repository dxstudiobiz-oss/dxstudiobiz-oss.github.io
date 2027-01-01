/* DX STUDIO — unified account hub (/account/)
   Auth UX standard ported from /launchdesk/partners/:
   sign in / sign up (with password confirm + optional "partner" purpose) / forgot password /
   password recovery / resend verification / 429 rate-limit notices / KO·EN auto + manual toggle.
   Signed in: tabs — 내 계정·주문 (member) and LaunchDesk 20% 파트너 (code issue form + dashboard).
   RPCs used: my_orders, get_my_partner_dashboard, check_partner_code,
   register_launchdesk_partner, update_launchdesk_partner_payout, get_my_newsletter_status. AppConnect link: DXAuth.bridge. */
(() => {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var params = new URLSearchParams(location.search);
var LANDING = 'https://dxstudio.dev/launchdesk/';
var LANG_KEY = 'acct.lang';
var RESET_PENDING_KEY = 'acct.pwReset.pending';
var PURPOSE_KEY = 'acct.purpose';
var NEXT_MAP = { orders: '/launchdesk/mypage.html', apps: '/app-exchange/', profile: '/app-exchange/mypage/', prompts: '/prompts/' };
var NEXT_PATHS = ['/prompts/', '/app-exchange/', '/app-exchange/mypage/', '/launchdesk/mypage.html', '/launchdesk/', '/launchdesk/partners/'];
/* Top newsletter bar — same public Supabase RPC (subscribe_newsletter) as /assets/dx-newsletter.js. No login needed. */
var NEWS_ENDPOINT = 'https://czloroteotthrhzhgzuj.supabase.co/rest/v1/rpc/subscribe_newsletter';
var NEWS_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6bG9yb3Rlb3R0aHJoemhnenVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2MzcwNTAsImV4cCI6MjExMjIxMzA1MH0.nlctQfxay0oI9eipzNQr23FgON-WngoHC428mChxdOs';

/* ---------------------------------------------------------------- i18n */
var I18N = {
  ko: {
    'title': '계정 | DX STUDIO',
    'desc': 'DX STUDIO 통합 계정 — 이메일 하나로 로그인·회원가입하고 LaunchDesk 주문 내역과 LaunchDesk 20% 파트너 추천 코드·수익 대시보드를 이용합니다.',
    'h1': '계정',
    'crumb.account': '계정',
    'lead': '이메일 하나로 전체 서비스를 이용합니다.',
    'boot': '로그인 상태를 확인하고 있어요.',
    'theme': '테마 전환',
    'legacyText': '기존 AppConnect 계정으로 로그인되어 있습니다: {name}',
    'legacyOpen': 'AppConnect 내 활동',
    'signOut': '로그아웃',
    'tabIn': '로그인', 'tabUp': '회원가입',
    'subIn': '같은 이메일 계정 하나로 로그인합니다.',
    'subUp': '이메일 인증 후 로그인하면 바로 이용할 수 있습니다.',
    'switchNote': '이미 계정이 있으면 위 ‘로그인’ 탭으로 전환하십시오.',
    'email': '이메일', 'pw': '비밀번호', 'pwHint': '6자 이상',
    'pw2': '비밀번호 확인', 'pw2Hint': '같은 비밀번호를 한 번 더 입력하십시오.',
    'purpose': '이용 목적 <em>(선택)</em>',
    'optMember': '일반 회원', 'optPartner': 'LaunchDesk 20% 파트너도 시작',
    'hintMember': '일반 회원으로 가입해도 ‘내 계정’ 탭에서 언제든 파트너를 시작할 수 있습니다.',
    'hintPartner': '가입·인증 후 LaunchDesk 20% 파트너의 추천 코드 발급 화면으로 바로 이동합니다.',
    'magic': '이메일 로그인 링크 받기', 'forgot': '비밀번호를 잊으셨나요?', 'resend': '인증 메일 다시 보내기',
    'signIn': '로그인', 'signUp': '가입하고 인증 메일 받기',
    'fine': '계속하면 <a href="/terms.html">이용약관</a>과 <a href="/privacy.html">개인정보처리방침</a>에 동의한 것으로 봅니다. LaunchDesk 일반 주문은 계정 없이도 접수됩니다.',
    'err.badEmail': '이메일 주소를 확인하십시오.', 'err.badPw': '비밀번호는 6자 이상이어야 합니다.',
    'err.needPw': '비밀번호를 입력하십시오.', 'err.needEmail': '이메일을 먼저 입력한 뒤 다시 눌러 주십시오.',
    'err.pwMismatch': '비밀번호가 일치하지 않습니다. 두 칸에 같은 비밀번호를 입력하십시오.',
    'err.login': '이메일 또는 비밀번호가 맞지 않습니다. (방금 가입하셨다면 메일함의 인증 링크를 먼저 눌러 주세요.)',
    'err.signupExists': '이미 가입된 이메일입니다. 로그인으로 전환하십시오.',
    'err.confirm': '가입되었습니다. 받은편지함에서 인증 메일의 링크를 누른 뒤 로그인하십시오.',
    'err.magic': '로그인 링크를 보냈습니다. 이 기기에서 메일의 링크를 여십시오.',
    'err.magicFail': '지금은 링크를 보낼 수 없습니다. 비밀번호로 로그인하십시오.',
    'err.authOff': '로그인 서비스에 연결할 수 없습니다. 잠시 후 다시 시도하십시오.',
    'err.generic': '문제가 발생했습니다. 잠시 후 다시 시도하십시오.',
    'err.notConfirmed': '이메일 인증이 아직 완료되지 않았습니다. 받은편지함의 인증 링크를 먼저 눌러 주세요.',
    'err.rateLimit': '요청이 너무 잦습니다. 잠시 후 다시 시도하십시오.',
    'err.emailRate': '메일 발송 요청이 많습니다. 잠시 후 다시 시도해 주십시오.',
    'err.weakPw': '비밀번호가 너무 짧거나 단순합니다. 6자 이상의 다른 비밀번호를 쓰십시오.',
    'err.samePw': '이전과 다른 새 비밀번호를 입력하십시오.',
    'err.resetFail': '지금은 재설정 메일을 보낼 수 없습니다. 잠시 후 다시 시도하십시오.',
    'err.resendFail': '인증 메일을 보내지 못했습니다. 잠시 후 다시 시도하십시오.',
    'err.linkExpired': '링크가 만료되었거나 이미 사용되었습니다. 비밀번호 재설정 링크는 요청한 기기·브라우저에서 열어 주십시오. 다시 필요하면 ‘비밀번호를 잊으셨나요?’를 누르십시오.',
    'err.nick': '닉네임은 2~24자로 입력하십시오.', 'err.legacyPw': '기존 AppConnect 비밀번호를 확인하세요.',
    'msg.resetSent': '재설정 메일을 보냈습니다. 받은편지함의 링크를 누르면 새 비밀번호를 입력할 수 있습니다. (메일이 보이지 않으면 스팸함도 확인하십시오.)',
    'msg.resent': '인증 메일을 다시 보냈습니다. 받은편지함에서 인증 링크를 눌러 주십시오.',
    'rec.title': '새 비밀번호 설정', 'rec.sub': '재설정 링크가 확인되었습니다. 새로 사용할 비밀번호를 입력하십시오.',
    'rec.pw': '새 비밀번호', 'rec.pwHint': '6자 이상', 'rec.submit': '비밀번호 변경', 'rec.cancel': '취소',
    'rec.mismatch': '비밀번호가 일치하지 않습니다. 두 칸에 같은 비밀번호를 입력하십시오.', 'rec.short': '비밀번호는 6자 이상이어야 합니다.',
    'rec.done': '비밀번호가 변경되었습니다. 잠시 후 이동합니다.',
    'rec.fail': '비밀번호를 변경하지 못했습니다. 링크가 만료되었을 수 있습니다. ‘비밀번호를 잊으셨나요?’로 새 링크를 받으십시오.',
    'signedAs': '로그인 계정', 'admin': '운영 대시보드',
    'mtabMember': '내 계정 · 주문', 'mtabPartner': '파트너',
    'm.info': '내 정보', 'm.email': '이메일', 'm.joined': '가입일', 'm.confirm': '이메일 인증',
    'm.verifiedYes': '인증 완료', 'm.verifiedNo': '미인증',
    'm.pwNote': '',
    'm.acOpen': 'AppConnect 내 활동 보기 →',
    'm.acChecking': 'AppConnect 프로필을 확인하고 있어요.',
    'm.acErr': 'AppConnect 연결을 확인하지 못했습니다.',
    'm.acReady': 'AppConnect 프로필: {name}',
    'm.acPoints': '이번 달 {a}점 · 누적 {b}점',
    'm.acVerifyTitle': '{name} · 기존 AppConnect 비밀번호',
    'm.acVerifyBtn': '기존 계정 연결',
    'm.acVerifySub': '기존 활동을 연결하려면 처음 한 번만 비밀번호를 확인해 주세요.',
    'm.acNickTitle': 'AppConnect 공개 닉네임',
    'm.acNickBtn': '프로필 만들기',
    'm.acNickSub': '커뮤니티에서 사용할 닉네임을 설정하세요.',
    'm.acTaken': '사용 중인 닉네임입니다. 다른 이름을 입력하세요.',
    'm.acNeedPw': '비밀번호를 입력하십시오.',
    'm.orders': 'LaunchDesk 주문', 'm.ordersNone': '아직 LaunchDesk 주문이 없습니다.',
    'm.ordersErr': '주문 내역을 불러오지 못했습니다. 잠시 후 다시 열어 보십시오.',
    'm.ordersNote': '',
    'm.games': '내 웹게임', 'm.gamesNone': '아직 등록 신청한 웹게임이 없습니다.', 'm.gamesErr': '내 웹게임을 불러오지 못했습니다.', 'm.gamesNew': '웹게임 등록 신청 →',
    'gs.new': '접수', 'gs.reviewing': '검토 중', 'gs.published': '게시', 'gs.rejected': '반려', 'gs.spam': '스팸',
    'm.ordersOpen': '주문 상세 · 진행 상황 보기 →', 'm.ordersCount': '주문 {n}건', 'm.progress': '{d}/{t}곳',
    'g.orders': 'LaunchDesk 주문', 'g.games': '내 웹게임', 'g.saved': '저장함', 'g.acReady': '연결됨', 'g.acNeed': '프로필 필요', 'g.acOff': '확인 불가',
    'g.gamesVal': '{n}건', 'g.gamesSub': '게시 {p} · 검토 {r}',
    'g.ordersSub': '진행 중 {n}건', 'g.savedVal': '{n}개', 'g.savedSub': '저장한 영상 {n}개',
    'm.mpLoading': '저장함을 불러오는 중…', 'm.mpSaved': '저장한 영상 {n}개', 'm.mpSavedNone': '저장한 영상이 없습니다.',
    'm.mpErr': '저장함을 불러오지 못했습니다.', 'm.mpOpen': '저장함 열기 →',
    'm.recent': '최근 본 프롬프트', 'm.recentSub': '',
    'm.recentNone': '최근 본 프롬프트가 없습니다.', 'm.clear': '기록 지우기', 'm.browse': '프롬프트 탐색',
    'st.pending': '접수 대기', 'st.awaiting_payment': '결제 대기', 'st.in_progress': '진행 중',
    'st.completed': '완료', 'st.on_hold': '보류', 'st.refunded': '환불',
    'pk.starter': 'Starter · 30곳', 'pk.growth': 'Growth · 60곳', 'pk.full': 'Everything · 100곳',
    'pk.scale': 'Scale · 150곳', 'pk.max': 'Max · 200곳', 'pk.monthly': 'Monthly Drip · 100곳',
    'p.title': 'LaunchDesk 20% 파트너',
    'p.about': 'LaunchDesk는 AI·SaaS 제품을 전 세계 검증 디렉터리에 홍보해 주는 서비스입니다. ($39~$159, 고객 별도 가입·인증 없음)',
    'p.sub': 'LaunchDesk를 소개하고 유료 주문의 20%를 받으십시오. 신청 후 승인되면 활성화됩니다. 가입비는 없습니다.',
    'p.termsTitle': '파트너 조건 9가지',
    'p.more': '전체 안내는 <a href="/launchdesk/partners/">LaunchDesk 파트너 프로그램 페이지</a>에서 볼 수 있습니다.',
    'p.loading': '파트너 정보를 불러오는 중…',
    't1.b': '유료 결제 20% 수익', 't1.s': '추천 코드로 유입된 유료 결제 금액의 20% (환불·차지백 제외)',
    't2.b': 'Wise · Payoneer · PayPal (USD)', 't2.s': '확정 수익 $30 이상부터 등록 · USD 지급',
    't3.b': 'Net-30 · 최소 $30', 't3.s': '결제 확인 후 Net-30 기준 · 누적 수수료 $30 이상 지급',
    't4.b': '선불·가입비 0원', 't4.s': '가입비·선불 결제 없이 시작',
    't5.b': '고객 별도 가입·인증 없음', 't5.s': '고객 별도 가입·인증 절차 없이 LaunchDesk가 전부 처리',
    't6.b': '24시간 내 제출', 't6.s': '결제 확인 후 24시간 이내 제출 (승인·게시 시점은 플랫폼 심사에 따라 다름)',
    't7.b': '디렉터리 리스트 비공개', 't7.s': '전체 디렉터리 목록은 비공개 (파트너에게도 미공유)',
    't8.b': '셀프 추천 제외', 't8.s': '파트너 본인 이메일 주문은 정산 자동 제외',
    't9.b': '첫 정산 시 세무·본인확인', 't9.s': '첫 정산 시 본인·세무 정보 제출 (국내 개인 3.3% 원천징수 · 국내 사업자 세금계산서 · 해외 인보이스)',
    'reg.title': '추천 코드 신청', 'reg.sub': '희망 코드와 홍보 채널로 신청합니다. 승인되면 코드가 활성화되고, 정산 수단은 확정 수익 $30 이상부터 등록·신청할 수 있습니다.',
    'reg.codeLabel': '희망 추천 코드 <span>(영문 대문자·숫자 3~20자)</span>',
    'reg.method': '정산 수단', 'reg.email': '정산 이메일', 'reg.noteLabel': '홍보 채널 <span>(필수 · 채널 URL·계정)</span>',
    'reg.submit': '추천 코드 신청',
    'reg.fine': '',
    'ph.code': '예: DXSTUDIO', 'ph.email': 'payout@example.com', 'ph.note': '예: X @myhandle · 뉴스레터 주소',
    'code.checking': '코드 확인 중…', 'code.ok': '사용 가능한 코드입니다.', 'code.taken': '이미 사용 중인 코드입니다.',
    'code.invalid': '영문 대문자·숫자 3~20자로 입력하십시오.', 'code.reserved': '사용할 수 없는 예약어입니다.',
    'err.invalid_code': '코드는 영문 대문자·숫자 3~20자로 입력하십시오.',
    'err.reserved_code': '사용할 수 없는 예약어입니다. 다른 코드를 입력하십시오.',
    'err.code_taken': '이미 사용 중인 코드입니다. 다른 코드를 입력하십시오.',
    'err.invalid_payout_method': '정산 수단을 선택하십시오.',
    'err.invalid_payout_email': '정산 이메일 형식을 확인하십시오.',
    'err.payout_locked': '확정 수익 $30 이상부터 정산 수단을 등록할 수 있습니다.',
    'err.channel_note_too_long': '홍보 채널 설명은 200자 이내로 입력하십시오.',
    'err.channel_note_required': '홍보 채널을 입력하십시오. 어디서 홍보하는지 채널 URL이나 계정을 적어 주십시오.',
    'err.already_registered': '이미 파트너로 등록된 계정입니다.',
    'ps.pending': '승인 대기', 'ps.active': '승인 완료', 'ps.rejected': '반려', 'ps.suspended': '정지',
    'dash.title': '파트너 대시보드', 'dash.codeLabel': '내 추천 코드',
    'dash.linkPending': '승인 후 활성화',
    'dash.pendingNote': '승인 대기 중입니다. 승인되면 추천 링크가 활성화됩니다.',
    'dash.rejectedNote': '신청이 반려되었습니다. 홍보 채널을 수정해 다시 신청하거나 kslee@dxstudio.dev로 문의해 주십시오.',
    'dash.suspendedNote': '현재 파트너 활동이 정지된 상태입니다. kslee@dxstudio.dev로 문의해 주십시오.',
    'dash.linkLabel': '전용 추천 링크',
    'dash.copy': '복사', 'dash.copied': '복사됨',
    'dash.s1k': '클릭 수', 'dash.s1s': '추천 링크 유입',
    'dash.s2k': '유료 주문', 'dash.s3k': '확정 20% 수익', 'dash.s4k': '지급 완료',
    'dash.s2s': '접수 {n}건', 'dash.s3s': '수수료 {r}% · 결제 확인 기준', 'dash.s4s': '정산 대기 {paid}',
    'dash.recentTitle': '최근 추천 건',
    'dash.recentSub': '',
    'dash.colDate': '날짜', 'dash.colPkg': '패키지', 'dash.colStatus': '상태', 'dash.colComm': '수수료',
    'dash.empty': '아직 추천 주문이 없습니다.',
    'dash.payoutTitle': '정산 수단', 'dash.payoutSub': '',
    'dash.lockMsg': '확정 수익(누적) $30.00 이상부터 정산 수단 등록·신청 가능', 'dash.lockNow': '현재 {now} / $30.00',
    'dash.taxNote': '첫 정산 시 본인·세무 정보 제출 (국내 개인 3.3% 원천징수 · 국내 사업자 세금계산서 · 해외 인보이스)',
    'dash.saveChannel': '홍보 채널 저장',
    'dash.save': '정산 정보 저장', 'dash.saved': '저장되었습니다.',
    'dash.fine': 'Net-30 · 누적 확정 수익 $30 이상 지급 · 환불·차지백·셀프 추천 제외',
    'promo.title': '홍보 문구 복사 키트', 'promo.sub': '5종 · 내 추천 링크 자동 삽입',
    'promo.copy': '복사', 'promo.copied': '복사됨',
    'promo.k1': 'X · 짧은 버전 (KO)', 'promo.k2': 'X · 설명 버전 (KO)', 'promo.k3': '커뮤니티·카페·단톡방용 (KO)',
    'promo.k4': '1:1 DM 추천용 (KO)', 'promo.k5': 'X / Reddit 영문 (EN)',
    'cm.pending': '결제 대기', 'cm.excluded': '제외 (셀프 추천)', 'cm.eligible': '정산 대상',
    'cm.paidout': '지급 완료', 'cm.unpaid': '정산 대기',
    'news.copy': '매주 인기 AI 프롬프트 · 신규 도구·소식 받아보기', 'news.btn': '받아보기', 'news.ph': '이메일 주소',
    'news.subscribed': '구독 완료', 'news.already': '이미 구독 중', 'news.on': '✓ 주간 뉴스레터 구독 중',
    'news.invalid': '이메일 주소를 확인해 주세요.', 'news.error': '잠시 후 다시 시도해 주세요.',
    'newsOpt.label': '주간 뉴스레터도 함께 받아보기 (선택)',
    'newsOpt.hint': '매주 인기 AI 프롬프트와 신규 도구·소식을 보내드립니다. 언제든 해지할 수 있습니다.',
    'perks.title': '가입하면 이런 걸 할 수 있어요',
    'perks.p1b': '저장함', 'perks.p1s': '저장한 프롬프트 모아보기',
    'perks.p2b': 'AppConnect', 'perks.p2s': '내 활동 기록·프로필 관리',
    'perks.p3b': 'LaunchDesk', 'perks.p3s': '주문 진행 상황 확인',
    'perks.p4b': '내 웹게임', 'perks.p4s': '등록 신청 현황',
    'perks.p5b': '파트너', 'perks.p5s': '추천 코드·수익 대시보드'
  },
  en: {
    'title': 'Account | DX STUDIO',
    'desc': 'DX STUDIO unified account — sign in or create an account with one email, see your LaunchDesk orders and the LaunchDesk 20% partner referral code & earnings dashboard.',
    'h1': 'Account',
    'crumb.account': 'Account',
    'lead': 'One email for all DX STUDIO services.',
    'boot': 'Checking your session…',
    'theme': 'Theme',
    'legacyText': 'Signed in with a legacy AppConnect account: {name}',
    'legacyOpen': 'AppConnect activity',
    'signOut': 'Sign out',
    'tabIn': 'Sign in', 'tabUp': 'Create account',
    'subIn': 'Sign in with your email account.',
    'subUp': 'Confirm your email and sign in to get started.',
    'switchNote': 'Already have an account? Switch to the Sign in tab above.',
    'email': 'Email', 'pw': 'Password', 'pwHint': 'At least 6 characters',
    'pw2': 'Confirm password', 'pw2Hint': 'Type the same password once more.',
    'purpose': 'How you will use it <em>(optional)</em>',
    'optMember': 'Regular member', 'optPartner': 'Also start as a LaunchDesk 20% partner',
    'hintMember': 'As a regular member you can still start the partner program anytime from the Account tab.',
    'hintPartner': 'After sign-up and email confirmation you land directly on the LaunchDesk 20% partner referral code form.',
    'magic': 'Email me a sign-in link', 'forgot': 'Forgot your password?', 'resend': 'Resend verification email',
    'signIn': 'Sign in', 'signUp': 'Create account & send verification email',
    'fine': 'By continuing you agree to the <a href="/terms.html">Terms of Service</a> and <a href="/privacy.html">Privacy Policy</a>. Regular LaunchDesk orders still need no account.',
    'err.badEmail': 'Check the email address.', 'err.badPw': 'Password must be at least 6 characters.',
    'err.needPw': 'Enter your password.', 'err.needEmail': 'Type your email first, then tap the button again.',
    'err.pwMismatch': 'Passwords do not match. Type the same password in both fields.',
    'err.login': 'Email or password is not right. (If you just signed up, click the verification link in your inbox first.)',
    'err.signupExists': 'That email already has an account — switch to sign in.',
    'err.confirm': 'Account created. Click the link in your inbox to confirm, then sign in.',
    'err.magic': 'Sign-in link sent. Open it on this device to sign in.',
    'err.magicFail': 'Could not send the link right now. Try signing in with a password.',
    'err.authOff': 'Sign-in service is not reachable right now. Try again in a moment.',
    'err.generic': 'Something went wrong. Try again in a moment.',
    'err.notConfirmed': 'Your email is not verified yet. Click the verification link in your inbox first.',
    'err.rateLimit': 'Too many requests. Try again in a moment.',
    'err.emailRate': 'Too many email requests. Please try again in a moment.',
    'err.weakPw': 'That password is too short or too simple. Use a different password of at least 6 characters.',
    'err.samePw': 'Enter a new password that differs from your old one.',
    'err.resetFail': 'Could not send the reset email right now. Try again in a moment.',
    'err.resendFail': 'Could not send the verification email. Try again in a moment.',
    'err.linkExpired': 'This link has expired, was already used, or was opened in a different browser. Reset links work only in the browser that requested them — tap “Forgot your password?” to request a new one.',
    'err.nick': 'Use 2–24 characters for the nickname.', 'err.legacyPw': 'Check your existing AppConnect password.',
    'msg.resetSent': 'Reset email sent. Click the link in your inbox to set a new password. (Check your spam folder if you do not see it.)',
    'msg.resent': 'Verification email sent again. Click the link in your inbox.',
    'rec.title': 'Set a new password', 'rec.sub': 'Your reset link is confirmed. Enter the new password you want to use.',
    'rec.pw': 'New password', 'rec.pwHint': 'At least 6 characters', 'rec.submit': 'Change password', 'rec.cancel': 'Cancel',
    'rec.mismatch': 'Passwords do not match. Type the same password in both fields.', 'rec.short': 'Password must be at least 6 characters.',
    'rec.done': 'Password changed. Taking you in…',
    'rec.fail': 'Could not change the password. The link may have expired — tap “Forgot your password?” to get a new one.',
    'signedAs': 'Signed in as', 'admin': 'Operator dashboard',
    'mtabMember': 'Account & orders', 'mtabPartner': 'Partners',
    'm.info': 'Your details', 'm.email': 'Email', 'm.joined': 'Joined', 'm.confirm': 'Email status',
    'm.verifiedYes': 'Verified', 'm.verifiedNo': 'Not verified',
    'm.pwNote': '',
    'm.acOpen': 'Open AppConnect activity →',
    'm.acChecking': 'Checking your AppConnect profile…',
    'm.acErr': 'Could not check the AppConnect link.',
    'm.acReady': 'AppConnect profile: {name}',
    'm.acPoints': '{a} pts this month · {b} total',
    'm.acVerifyTitle': '{name} · existing AppConnect password',
    'm.acVerifyBtn': 'Link existing account',
    'm.acVerifySub': 'To link your past activity, confirm your password once.',
    'm.acNickTitle': 'Public AppConnect nickname',
    'm.acNickBtn': 'Create profile',
    'm.acNickSub': 'Choose the nickname you will use in the community.',
    'm.acTaken': 'That nickname is taken. Pick another one.',
    'm.acNeedPw': 'Enter your password.',
    'm.orders': 'LaunchDesk orders', 'm.ordersNone': 'No LaunchDesk orders yet.',
    'm.ordersErr': 'Could not load your orders. Try again in a moment.',
    'm.ordersNote': '',
    'm.games': 'My web games', 'm.gamesNone': 'No web game submissions yet.', 'm.gamesErr': 'Could not load your web games.', 'm.gamesNew': 'Submit a web game →',
    'gs.new': 'Received', 'gs.reviewing': 'In review', 'gs.published': 'Published', 'gs.rejected': 'Declined', 'gs.spam': 'Spam',
    'm.ordersOpen': 'Order details & progress →', 'm.ordersCount': '{n} orders', 'm.progress': '{d}/{t} done',
    'g.orders': 'LaunchDesk orders', 'g.games': 'My games', 'g.saved': 'Saved', 'g.acReady': 'Linked', 'g.acNeed': 'Profile needed', 'g.acOff': 'Unavailable',
    'g.gamesVal': '{n}', 'g.gamesSub': '{p} live · {r} in review',
    'g.ordersSub': '{n} in progress', 'g.savedVal': '{n} saved', 'g.savedSub': '{n} saved videos',
    'm.mpLoading': 'Loading your saved prompts…', 'm.mpSaved': '{n} saved videos', 'm.mpSavedNone': 'No saved videos yet.',
    'm.mpErr': 'Could not load your saved prompts.', 'm.mpOpen': 'Open saved prompts →',
    'm.recent': 'Recently viewed prompts', 'm.recentSub': '',
    'm.recentNone': 'No recently viewed prompts.', 'm.clear': 'Clear history', 'm.browse': 'Browse prompts',
    'st.pending': 'Received', 'st.awaiting_payment': 'Awaiting payment', 'st.in_progress': 'In progress',
    'st.completed': 'Completed', 'st.on_hold': 'On hold', 'st.refunded': 'Refunded',
    'pk.starter': 'Starter · 30 dirs', 'pk.growth': 'Growth · 60 dirs', 'pk.full': 'Everything · 100 dirs',
    'pk.scale': 'Scale · 150 dirs', 'pk.max': 'Max · 200 dirs', 'pk.monthly': 'Monthly Drip · 100 dirs',
    'p.title': 'LaunchDesk 20% partner',
    'p.about': 'LaunchDesk promotes AI & SaaS products across verified global directories ($39–$159, no customer sign-ups or verification needed).',
    'p.sub': 'Share LaunchDesk and earn 20% of every paid order you bring in. No sign-up fee.',
    'p.termsTitle': 'Nine partner terms',
    'p.more': 'The full guide is on the <a href="/launchdesk/partners/">LaunchDesk partner program page</a>.',
    'p.loading': 'Loading partner details…',
    't1.b': '20% of paid orders', 't1.s': '20% of paid order amount from your code (refunds and chargebacks excluded)',
    't2.b': 'Wise · Payoneer · PayPal (USD)', 't2.s': 'Register from $30 confirmed earnings · paid in USD',
    't3.b': 'Net-30 · $30 minimum', 't3.s': 'Net-30 after payment confirmation · paid from $30 cumulative',
    't4.b': 'No upfront cost', 't4.s': 'No sign-up fee, no upfront payment',
    't5.b': 'No customer sign-up or verification needed', 't5.s': 'LaunchDesk handles all customer account creation and verification steps',
    't6.b': 'Submitted within 24 hours', 't6.s': 'Submitted within 24 hours of payment confirmation (live timing varies by platform review)',
    't7.b': 'Private directory list', 't7.s': 'Full directory list stays private (not shared with partners)',
    't8.b': 'Self-referrals excluded', 't8.s': 'Orders with your own partner email are excluded automatically',
    't9.b': 'Tax & ID check at first payout', 't9.s': 'ID and tax details at first payout (3.3% withholding for Korean individuals · tax invoice for Korean businesses · overseas invoice)',
    'reg.title': 'Apply for a referral code', 'reg.sub': 'Apply with your preferred code and promo channel. Once approved your code activates; payout details unlock at $30 confirmed earnings.',
    'reg.codeLabel': 'Preferred referral code <span>(A–Z, 0–9, 3–20 characters)</span>',
    'reg.method': 'Payout method', 'reg.email': 'Payout email', 'reg.noteLabel': 'Promo channel <span>(required · channel URL or account)</span>',
    'reg.submit': 'Submit partner application',
    'reg.fine': '',
    'ph.code': 'e.g. DXSTUDIO', 'ph.email': 'payout@example.com', 'ph.note': 'e.g. X @myhandle · newsletter URL',
    'code.checking': 'Checking…', 'code.ok': 'This code is available.', 'code.taken': 'This code is already taken.',
    'code.invalid': 'Use 3–20 uppercase letters or digits.', 'code.reserved': 'This code is reserved.',
    'err.invalid_code': 'Use 3–20 uppercase letters or digits.',
    'err.reserved_code': 'That code is reserved. Choose another.',
    'err.code_taken': 'That code is already taken. Choose another.',
    'err.invalid_payout_method': 'Pick a payout method.',
    'err.invalid_payout_email': 'Check the payout email address.',
    'err.payout_locked': 'Payout details unlock at $30 in confirmed earnings.',
    'err.channel_note_too_long': 'Keep the channel note within 200 characters.',
    'err.channel_note_required': 'Enter your promo channel — where you promote, with the channel URL or account.',
    'err.already_registered': 'This account is already a partner.',
    'ps.pending': 'Under review', 'ps.active': 'Approved', 'ps.rejected': 'Declined', 'ps.suspended': 'Suspended',
    'dash.title': 'Partner dashboard', 'dash.codeLabel': 'Your referral code',
    'dash.linkPending': 'Active after approval',
    'dash.pendingNote': 'Under review. Your referral link activates once approved.',
    'dash.rejectedNote': 'Application declined. Update your promo channel to reapply, or contact kslee@dxstudio.dev.',
    'dash.suspendedNote': 'Partner activity is currently suspended. Contact kslee@dxstudio.dev.',
    'dash.linkLabel': 'Your referral link',
    'dash.copy': 'Copy', 'dash.copied': 'Copied',
    'dash.s1k': 'Clicks', 'dash.s1s': 'Referral link visits',
    'dash.s2k': 'Paid orders', 'dash.s3k': 'Confirmed 20% earnings', 'dash.s4k': 'Paid out',
    'dash.s2s': '{n} orders received', 'dash.s3s': '{r}% rate · on payment confirmed', 'dash.s4s': 'Pending {paid}',
    'dash.recentTitle': 'Recent referrals',
    'dash.recentSub': '',
    'dash.colDate': 'Date', 'dash.colPkg': 'Package', 'dash.colStatus': 'Status', 'dash.colComm': 'Commission',
    'dash.empty': 'No referred orders yet.',
    'dash.payoutTitle': 'Payout method', 'dash.payoutSub': '',
    'dash.lockMsg': 'Payout details unlock at $30.00 in confirmed earnings (cumulative)', 'dash.lockNow': 'Current {now} / $30.00',
    'dash.taxNote': 'ID and tax details at first payout (3.3% withholding for Korean individuals · tax invoice for Korean businesses · overseas invoice)',
    'dash.saveChannel': 'Save promo channel',
    'dash.save': 'Save payout settings', 'dash.saved': 'Saved.',
    'dash.fine': 'Net-30 · paid from $30 cumulative confirmed earnings · refunds, chargebacks and self-referrals excluded',
    'promo.title': 'Ready-to-copy promo kit', 'promo.sub': '5 templates · your referral link inserted',
    'promo.copy': 'Copy', 'promo.copied': 'Copied',
    'promo.k1': 'X · Short (KO)', 'promo.k2': 'X · Detailed (KO)', 'promo.k3': 'Community · Cafe · Group chat (KO)',
    'promo.k4': '1:1 DM recommendation (KO)', 'promo.k5': 'X / Reddit (EN)',
    'cm.pending': 'Awaiting payment', 'cm.excluded': 'Excluded (self-referral)', 'cm.eligible': 'Eligible',
    'cm.paidout': 'Paid out', 'cm.unpaid': 'Pending payout',
    'news.copy': 'Weekly AI prompts, new tools & updates', 'news.btn': 'Subscribe', 'news.ph': 'Email address',
    'news.subscribed': 'Subscribed', 'news.already': 'Already subscribed', 'news.on': '✓ Subscribed to DX STUDIO WEEKLY',
    'news.invalid': 'Please check your email address.', 'news.error': 'Something went wrong. Please try again.',
    'newsOpt.label': 'Also send me the weekly newsletter (optional)',
    'newsOpt.hint': 'Weekly picks of popular AI prompts and new tools. Unsubscribe anytime.',
    'perks.title': 'What you can do with an account',
    'perks.p1b': 'Saved', 'perks.p1s': 'Keep your saved prompts in one place',
    'perks.p2b': 'AppConnect', 'perks.p2s': 'Activity history & profile settings',
    'perks.p3b': 'LaunchDesk', 'perks.p3s': 'Check order progress',
    'perks.p4b': 'My web games', 'perks.p4s': 'Submission status',
    'perks.p5b': 'Partner', 'perks.p5s': 'Referral code & earnings dashboard'
  }
};

var lang = 'ko';
function t(k) { var d = I18N[lang] || I18N.en; return d[k] != null ? d[k] : (I18N.en[k] != null ? I18N.en[k] : k); }

/* ---------------------------------------------------------------- state */
var state = {
  sb: null, session: null, email: '', joined: '', confirmed: false,
  view: 'boot', authMode: 'in', purpose: 'member', tab: 'member',
  bridge: null, bridgeErr: '', admin: false, points: null,
  orders: undefined, ordersErr: false, mpSaved: undefined, games: undefined, gamesErr: false,
  dash: null, dashLoaded: false, dashErr: false,
  authMsg: null, recMsg: null, regMsg: null, payoutMsg: null, actMsg: null,
  showResend: false, codeState: null, codeText: '', checking: false,
  recovery: false, enteredSig: '', redirecting: false,
  nextKey: '', nextDest: null,
  newsState: '', newsBusy: false, newsPrefill: '', newsSubscribed: false
};

/* ---------------------------------------------------------------- helpers */
var MSG_KEYS = {
  invalid_code: 'err.invalid_code', reserved_code: 'err.reserved_code', code_taken: 'err.code_taken',
  invalid_payout_method: 'err.invalid_payout_method', invalid_payout_email: 'err.invalid_payout_email', payout_locked: 'err.payout_locked',
  channel_note_too_long: 'err.channel_note_too_long', channel_note_required: 'err.channel_note_required', already_registered: 'err.already_registered',
  not_authenticated: 'err.generic', not_registered: 'err.generic'
};
function renderMsgs() {
  setMsg($('authMsg'), state.authMsg);
  setMsg($('recMsg'), state.recMsg);
  setMsg($('regMsg'), state.regMsg);
  setMsg($('payoutMsg'), state.payoutMsg);
  setMsg($('actMsg'), state.actMsg);
}
function setMsg(el, msg) {
  if (!el) return;
  if (!msg) { el.textContent = ''; el.className = 'ac-msg'; return; }
  el.textContent = msg.text != null ? msg.text : t(msg.key);
  el.className = 'ac-msg' + (msg.type ? ' ' + msg.type : '');
}
function errText(err) { var m = String((err && err.message) || err || ''); var k = MSG_KEYS[m]; return k ? t(k) : null; }
function authErrKey(err) {
  var code = String((err && (err.code || err.error_code)) || '');
  var m = String((err && (err.message || err.msg)) || (typeof err === 'string' ? err : ''));
  if (/email_not_confirmed/i.test(code) || /Email not confirmed/i.test(m)) return 'err.notConfirmed';
  if (/invalid_credentials/i.test(code) || /Invalid login credentials/i.test(m)) return 'err.login';
  if (/user_already_exists|email_exists/i.test(code) || /already registered|already exists/i.test(m)) return 'err.signupExists';
  if (/over_email_send_rate_limit/i.test(code) || /email rate limit/i.test(m)) return 'err.emailRate';
  if (/over_request_rate_limit|rate_limit/i.test(code) || /rate limit|too many/i.test(m)) return 'err.rateLimit';
  if (/weak_password/i.test(code) || /Password should be|weak.?password/i.test(m)) return 'err.weakPw';
  if (/same_password/i.test(code) || /should be different from the old/i.test(m)) return 'err.samePw';
  if (/email_address_invalid/i.test(code) || /Unable to validate email|invalid format/i.test(m)) return 'err.badEmail';
  if (/signup_disabled|email_provider_disabled/i.test(code)) return 'err.authOff';
  return 'err.generic';
}
function legacyMsgKey(m) {
  if (/AppConnect 비밀번호/.test(m)) return 'err.legacyPw';
  if (/이메일 인증/.test(m)) return 'err.notConfirmed';
  if (/잠시 (후|뒤) 다시|시도가 너무/.test(m)) return 'err.rateLimit';
  if (/닉네임/.test(m)) return 'err.nick';
  return '';
}
function fmtCents(c) { c = Number(c) || 0; return '$' + (c / 100).toFixed(2); }
function fmtDate(iso) {
  try {
    var d = new Date(iso); if (isNaN(d.getTime())) return String(iso || '').slice(0, 10);
    return d.toISOString().slice(0, 10);
  } catch (e) { return String(iso || '').slice(0, 10); }
}
function fmtLongDate(iso) {
  try { var d = new Date(iso); if (isNaN(d.getTime())) return '—'; return d.toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' }); }
  catch (e) { return '—'; }
}
function cleanCode(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20); }
function validEmail(v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); }
function validNewsEmail(v) { return /^[a-z0-9._%+\-]+@[a-z0-9\-]+(\.[a-z0-9\-]+)*\.[a-z]{2,}$/i.test(v); }
/* ---------------------------------------------------------------- top newsletter bar */
function renderNewsMsg() {
  var el = $('newsMsg'); if (!el) return;
  if (!state.newsState) { el.hidden = true; el.textContent = ''; el.className = 'ac-news-msg'; return; }
  var good = state.newsState === 'subscribed' || state.newsState === 'already';
  el.textContent = t('news.' + state.newsState);
  el.className = 'ac-news-msg' + (good ? ' ok' : ' err');
  el.hidden = false;
}
function setNewsMsg(st) { state.newsState = st || ''; renderNewsMsg(); }
function renderNewsPrefill() {
  var inp = $('newsEmail'); if (!inp) return;
  if (state.session && state.email) {
    if (!inp.value || inp.value === state.newsPrefill) { inp.value = state.email; state.newsPrefill = state.email; }
  } else if (inp.value === state.newsPrefill) { inp.value = ''; state.newsPrefill = ''; }
}
/* subscribed state: hide the form and show the single-line '✓ 주간 뉴스레터 구독 중' bar */
function renderNewsBar() {
  var bar = $('newsBar'), form = $('newsForm'), sub = $('newsSub');
  if (!bar || !form || !sub) return;
  var on = !!state.newsSubscribed;
  bar.classList.toggle('is-sub', on);
  form.hidden = on;
  sub.hidden = !on;
}
function setNewsSubscribed(on) {
  var next = !!on;
  var changed = !!state.newsSubscribed !== next;
  state.newsSubscribed = next;
  if (changed) { state.newsState = ''; renderNewsMsg(); }
  renderNewsBar();
}
var newsStatusSeq = 0;
async function loadNewsStatus() {
  var seq = ++newsStatusSeq;
  if (!state.session || !state.sb) { setNewsSubscribed(false); return; }
  var uid = state.session.user && state.session.user.id;
  try {
    var r = await state.sb.rpc('get_my_newsletter_status');
    if (r && r.error) throw r.error;
    if (seq !== newsStatusSeq) return;
    if (!state.session || (state.session.user && state.session.user.id) !== uid) return;
    setNewsSubscribed(!!(r && r.data === true));
  } catch (e) {
    console.warn('newsletter status', e);
    if (seq === newsStatusSeq && state.session && state.session.user && state.session.user.id === uid) setNewsSubscribed(false);
  }
}
/* signup newsletter opt-in — same public RPC + payload as the top newsletter bar (#newsForm) */
var NEWS_OPTIN_KEY = 'acct.newsOptIn';
var NEWS_OPTIN_DONE_KEY = 'acct.newsOptDone';
var newsSignupInflight = {};
function setPendingNewsOptIn(email) {
  try { localStorage.setItem(NEWS_OPTIN_KEY, JSON.stringify({ email: String(email || '').trim().toLowerCase(), t: Date.now() })); } catch (e) {}
}
function newsOptDone(email) {
  try { return (localStorage.getItem(NEWS_OPTIN_DONE_KEY) || '') === String(email || '').trim().toLowerCase(); } catch (e) { return false; }
}
function setNewsOptDone(email) {
  try { localStorage.setItem(NEWS_OPTIN_DONE_KEY, String(email || '').trim().toLowerCase()); } catch (e) {}
}
function takePendingNewsOptIn(email) {
  try {
    var raw = localStorage.getItem(NEWS_OPTIN_KEY); if (!raw) return false;
    var o = JSON.parse(raw);
    if (!o || !o.email) { localStorage.removeItem(NEWS_OPTIN_KEY); return false; }
    if (o.email !== String(email || '').trim().toLowerCase()) return false;
    if (Date.now() - (Number(o.t) || 0) > 30 * 24 * 3600 * 1000) { localStorage.removeItem(NEWS_OPTIN_KEY); return false; }
    localStorage.removeItem(NEWS_OPTIN_KEY); return true;
  } catch (e) { return false; }
}
function newsMetaOptIn(session) {
  try { return !!(session && session.user && session.user.user_metadata && session.user.user_metadata.dx_newsletter === '1'); } catch (e) { return false; }
}
function clearNewsMetaOptIn() {
  try {
    if (!state.sb || !newsMetaOptIn(state.session)) return;
    Promise.resolve(state.sb.auth.updateUser({ data: { dx_newsletter: '' } })).then(function (r) {
      if (r && r.data && r.data.user && state.session) state.session = Object.assign({}, state.session, { user: r.data.user });
    }).catch(function () {});
  } catch (e) {}
}
function newsletterSubscribe(email) {
  return fetch(NEWS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: NEWS_ANON, Authorization: 'Bearer ' + NEWS_ANON },
    body: JSON.stringify({ p_email: email, p_locale: lang, p_source: 'account' })
  })
    .then(function (res) { return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, data: data }; }); })
    .then(function (res) {
      if (!(res.ok && res.data && res.data.ok)) throw Error('subscribe_newsletter failed: ' + String((res.data && (res.data.message || res.data.code)) || res.ok));
      return res.data;
    });
}
/* fire-and-forget after signup — a newsletter failure must never fail the signup itself */
function subscribeOnSignup(email) {
  var addr = String(email || '').trim();
  var key = addr.toLowerCase();
  if (!validNewsEmail(addr)) return Promise.resolve();
  if (newsOptDone(addr)) { clearNewsMetaOptIn(); return Promise.resolve(); }
  if (newsSignupInflight[key]) return newsSignupInflight[key];
  newsSignupInflight[key] = newsletterSubscribe(addr)
    .then(function (data) {
      var already = data && data.status === 'already';
      setNewsOptDone(addr);
      try { localStorage.setItem('dx-newsletter-sub', '1'); } catch (ex) {}
      try { if (typeof window.gtag === 'function') window.gtag('event', 'newsletter_signup', { source: 'account', status: already ? 'already' : 'subscribed' }); } catch (ex) {}
      if (state.session && state.email && key === state.email.toLowerCase()) { setNewsSubscribed(true); loadNewsStatus(); }
      clearNewsMetaOptIn();
      return data;
    })
    .catch(function (err) {
      console.warn('signup newsletter', err);
      try { if (typeof window.gtag === 'function') window.gtag('event', 'newsletter_signup', { source: 'account', status: 'error' }); } catch (ex) {}
    })
    .then(function (r) { delete newsSignupInflight[key]; return r; });
  return newsSignupInflight[key];
}
function validNick(x) {
  var v = String(x || '').trim();
  if (!/^[\p{L}\p{N}_-][\p{L}\p{N} _-]{1,23}$/u.test(v)) throw Error(t('err.nick'));
  return v;
}
function getRef() { try { return localStorage.getItem('dx-ref') || ''; } catch (e) { return ''; } }
function hasPendingReset() { try { return !!localStorage.getItem(RESET_PENDING_KEY); } catch (e) { return false; } }
function setPendingReset(on, email) { try { if (on) localStorage.setItem(RESET_PENDING_KEY, email || '1'); else localStorage.removeItem(RESET_PENDING_KEY); } catch (e) {} }
function pkgLabel(p) { var k = 'pk.' + p; return I18N[lang][k] || I18N.en[k] || p || '—'; }
function statusKey(s) { return (I18N[lang]['st.' + s] != null || I18N.en['st.' + s] != null) ? ('st.' + s) : 'st.pending'; }
function resolveNext(raw) {
  if (!raw) return null;
  if (Object.prototype.hasOwnProperty.call(NEXT_MAP, raw)) return NEXT_MAP[raw];
  if (typeof raw === 'string' && raw.charAt(0) === '/' && raw.charAt(1) !== '/' && !/[\s\\]/.test(raw)) {
    var path = raw.split('?')[0].split('#')[0];
    if (NEXT_PATHS.indexOf(path) >= 0) return raw;
  }
  return null;
}
function redirectTo() {
  return location.origin + '/account/' + (state.nextKey ? '?next=' + encodeURIComponent(state.nextKey) : '');
}

/* ---------------------------------------------------------------- language */
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.setAttribute('data-lang', lang);
  document.title = t('title');
  var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', t('desc'));
  document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
  var ph = { 'r_code': 'ph.code', 'r_email': 'ph.email', 'p_email': 'ph.email', 'r_note': 'ph.note', 'p_note': 'ph.note', 'newsEmail': 'news.ph' };
  Object.keys(ph).forEach(function (id) { var el = $(id); if (el) el.placeholder = t(ph[id]); });
  var nInp = $('newsEmail'); if (nInp) nInp.setAttribute('aria-label', t('news.ph'));
  document.querySelectorAll('.dx-lang button[data-lang]').forEach(function (b) {
    var on = b.getAttribute('data-lang') === lang;
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  document.querySelectorAll('.dx-mobile a[data-en],.dx-footer a[data-en]').forEach(function (a) {
    if (a.dataset.ko == null) a.dataset.ko = a.textContent;
    a.textContent = lang === 'en' ? a.dataset.en : a.dataset.ko;
  });
  if (state.authMode) setAuthMode(state.authMode, true);
  setPurpose(state.purpose);
  renderResend();
  renderMsgs();
  renderNewsMsg();
  renderNewsBar();
  renderRecent();
  if (state.legacyName) $('legacyText').textContent = t('legacyText').replace('{name}', state.legacyName);
  if (state.session) { renderWho(); renderMemberStatic(); renderBridge(); renderOrders(); renderMotion(); renderGlance(); renderGames(); renderPartner(); }
}
document.querySelectorAll('.dx-lang button[data-lang]').forEach(function (b) {
  b.addEventListener('click', function () {
    lang = b.getAttribute('data-lang') === 'en' ? 'en' : 'ko';
    try { localStorage.setItem(LANG_KEY, lang); localStorage.setItem('dxstudio.lang', lang); } catch (e) {}
    applyLang();
  });
});

/* ---------------------------------------------------------------- views */
function showView(v) {
  state.view = v;
  $('notice').hidden = v !== 'boot';
  $('viewGuest').hidden = v !== 'guest';
  $('viewRecovery').hidden = v !== 'recovery';
  $('viewAccount').hidden = v !== 'account';
  var perks = $('acPerks'); if (perks) perks.hidden = v !== 'guest';
  var sga = $('sideGroupAccount'); if (sga) sga.hidden = v !== 'account';
  if (v !== 'guest') $('legacyCard').hidden = true;
}
function showGuest() {
  state.recovery = false;
  showView('guest');
  renderResend(); renderMsgs();
  if (!state.session) checkLegacy();
}
function showRecovery() {
  state.recovery = true;
  showView('recovery');
  try { $('rec_pw').focus({ preventScroll: true }); } catch (e) {}
}

/* ---------------------------------------------------------------- guest auth UI */
function renderResend() { var row = $('resendRow'); if (row) row.hidden = !state.showResend; }
function setAuthMode(mode, keepMsg) {
  state.authMode = mode === 'up' ? 'up' : 'in';
  var up = state.authMode === 'up';
  $('tabIn').classList.toggle('on', !up); $('tabIn').setAttribute('aria-selected', String(!up));
  $('tabUp').classList.toggle('on', up); $('tabUp').setAttribute('aria-selected', String(up));
  $('authSubmit').textContent = up ? t('signUp') : t('signIn');
  $('authSub').textContent = up ? t('subUp') : t('subIn');
  $('a_pw').setAttribute('autocomplete', up ? 'new-password' : 'current-password');
  $('a_pw').setAttribute('minlength', up ? '6' : '1');
  $('pwHint').hidden = !up;
  $('pw2Field').hidden = !up; if (!up) $('a_pw2').value = '';
  $('purposeField').hidden = !up;
  if ($('newsOptField')) $('newsOptField').hidden = !up;
  if ($('authSwitch')) $('authSwitch').hidden = !up;
  $('forgotRow').hidden = up;
  if (!keepMsg && state.authMsg && state.authMsg.type === 'err') { state.authMsg = null; renderMsgs(); }
  renderResend();
}
function setPurpose(p) {
  state.purpose = p === 'partner' ? 'partner' : 'member';
  $('purposeMember').classList.toggle('on', state.purpose === 'member');
  $('purposePartner').classList.toggle('on', state.purpose === 'partner');
  $('purposeMember').setAttribute('aria-pressed', String(state.purpose === 'member'));
  $('purposePartner').setAttribute('aria-pressed', String(state.purpose === 'partner'));
  $('purposeHint').textContent = t(state.purpose === 'partner' ? 'hintPartner' : 'hintMember');
}
$('tabIn').addEventListener('click', function () { setAuthMode('in'); });
$('tabUp').addEventListener('click', function () { setAuthMode('up'); });
$('purposeMember').addEventListener('click', function () { setPurpose('member'); });
$('purposePartner').addEventListener('click', function () { setPurpose('partner'); });

$('authForm').addEventListener('submit', async function (e) {
  e.preventDefault();
  if (!state.sb) { state.authMsg = { type: 'err', key: 'err.authOff' }; renderMsgs(); return; }
  var up = state.authMode === 'up';
  var email = $('a_email').value.trim(), pw = $('a_pw').value;
  if (!validEmail(email)) { state.authMsg = { type: 'err', key: 'err.badEmail' }; renderMsgs(); $('a_email').focus(); return; }
  if (up) {
    if (pw.length < 6) { state.authMsg = { type: 'err', key: 'err.badPw' }; renderMsgs(); $('a_pw').focus(); return; }
    if (pw !== $('a_pw2').value) { state.authMsg = { type: 'err', key: 'err.pwMismatch' }; renderMsgs(); $('a_pw2').focus(); return; }
  } else if (!pw) { state.authMsg = { type: 'err', key: 'err.needPw' }; renderMsgs(); $('a_pw').focus(); return; }
  var btn = $('authSubmit'); btn.disabled = true;
  state.authMsg = null; state.showResend = false; renderResend(); renderMsgs();
  try {
    if (up) {
      var partner = state.purpose === 'partner';
      var optIn = !!($('newsOptIn') && $('newsOptIn').checked);
      try { if (partner) localStorage.setItem(PURPOSE_KEY, 'partner'); else localStorage.removeItem(PURPOSE_KEY); } catch (e) {}
      var r = await state.sb.auth.signUp({ email: email, password: pw, options: { emailRedirectTo: redirectTo(), data: { dx_purpose: partner ? 'partner' : '', dx_ref: getRef(), dx_newsletter: optIn ? '1' : '' } } });
      if (r.error) throw r.error;
      var du = r.data && r.data.user;
      var dup = !!(du && Array.isArray(du.identities) && du.identities.length === 0);
      if (optIn && !dup) { setPendingNewsOptIn(email); subscribeOnSignup(email); }
      if (r.data && r.data.session) { await onSignedIn(r.data.session); }
      else { state.authMsg = { type: 'ok', key: 'err.confirm' }; state.showResend = true; renderResend(); renderMsgs(); }
      if ($('newsOptIn')) $('newsOptIn').checked = false;
    } else {
      var r2 = await state.sb.auth.signInWithPassword({ email: email, password: pw });
      if (r2.error) throw r2.error;
      await onSignedIn(r2.data.session);
    }
  } catch (err) {
    console.warn('auth', err);
    var key = authErrKey(err);
    state.authMsg = { type: 'err', key: key }; renderMsgs();
    if (key === 'err.notConfirmed') { state.showResend = true; renderResend(); }
  } finally { btn.disabled = false; $('a_pw').value = ''; $('a_pw2').value = ''; }
});

$('forgotBtn').addEventListener('click', async function () {
  if (!state.sb) { state.authMsg = { type: 'err', key: 'err.authOff' }; renderMsgs(); return; }
  var email = $('a_email').value.trim();
  if (!email) { state.authMsg = { type: 'err', key: 'err.needEmail' }; renderMsgs(); $('a_email').focus(); return; }
  if (!validEmail(email)) { state.authMsg = { type: 'err', key: 'err.badEmail' }; renderMsgs(); $('a_email').focus(); return; }
  var btn = this; btn.disabled = true;
  try {
    var r = await state.sb.auth.resetPasswordForEmail(email, { redirectTo: redirectTo() });
    if (r.error) throw r.error;
    setPendingReset(true, email);
    state.authMsg = { type: 'ok', key: 'msg.resetSent' }; renderMsgs();
  } catch (err) {
    console.warn('reset', err);
    var k = authErrKey(err); if (k === 'err.generic') k = 'err.resetFail';
    state.authMsg = { type: 'err', key: k }; renderMsgs();
  } finally { btn.disabled = false; }
});

$('resendBtn').addEventListener('click', async function () {
  if (!state.sb) { state.authMsg = { type: 'err', key: 'err.authOff' }; renderMsgs(); return; }
  var email = $('a_email').value.trim();
  if (!validEmail(email)) { state.authMsg = { type: 'err', key: 'err.badEmail' }; renderMsgs(); $('a_email').focus(); return; }
  var btn = this; btn.disabled = true;
  try {
    var r = await state.sb.auth.resend({ type: 'signup', email: email, options: { emailRedirectTo: redirectTo() } });
    if (r.error) throw r.error;
    state.authMsg = { type: 'ok', key: 'msg.resent' }; renderMsgs();
  } catch (err) {
    console.warn('resend', err);
    var k = authErrKey(err); if (k === 'err.generic') k = 'err.resendFail';
    state.authMsg = { type: 'err', key: k }; renderMsgs();
  } finally { btn.disabled = false; }
});

$('magicBtn').addEventListener('click', async function () {
  if (!state.sb) { state.authMsg = { type: 'err', key: 'err.authOff' }; renderMsgs(); return; }
  var email = $('a_email').value.trim();
  if (!validEmail(email)) { state.authMsg = { type: 'err', key: 'err.badEmail' }; renderMsgs(); $('a_email').focus(); return; }
  var btn = this; btn.disabled = true;
  try {
    var r = await state.sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: false, emailRedirectTo: redirectTo() } });
    if (r.error) throw r.error;
    state.authMsg = { type: 'ok', key: 'err.magic' }; renderMsgs();
  } catch (err) {
    console.warn('otp', err);
    var k = authErrKey(err); if (k === 'err.generic') k = 'err.magicFail';
    state.authMsg = { type: 'err', key: k }; renderMsgs();
  } finally { btn.disabled = false; }
});

/* ---------------------------------------------------------------- password recovery */
$('recForm').addEventListener('submit', async function (e) {
  e.preventDefault();
  if (!state.sb) { state.recMsg = { type: 'err', key: 'err.authOff' }; renderMsgs(); return; }
  var pw = $('rec_pw').value, pw2 = $('rec_pw2').value;
  if (pw.length < 6) { state.recMsg = { type: 'err', key: 'rec.short' }; renderMsgs(); $('rec_pw').focus(); return; }
  if (pw !== pw2) { state.recMsg = { type: 'err', key: 'rec.mismatch' }; renderMsgs(); $('rec_pw2').focus(); return; }
  var btn = $('recSubmit'); btn.disabled = true; state.recMsg = null; renderMsgs();
  try {
    var r = await state.sb.auth.updateUser({ password: pw });
    if (r.error) throw r.error;
    setPendingReset(false);
    $('rec_pw').value = ''; $('rec_pw2').value = '';
    state.recovery = false;
    state.recMsg = { type: 'ok', key: 'rec.done' }; renderMsgs();
    var gs = null; try { gs = await state.sb.auth.getSession(); } catch (e2) {}
    var ns = (gs && gs.data && gs.data.session) || state.session;
    setTimeout(function () { onSignedIn(ns); }, 900);
  } catch (err) {
    console.warn('recovery', err);
    var k = authErrKey(err); if (k === 'err.generic') k = 'rec.fail';
    state.recMsg = { type: 'err', key: k }; renderMsgs();
  } finally { btn.disabled = false; }
});
$('recCancel').addEventListener('click', async function () {
  state.recovery = false; state.recMsg = null; renderMsgs();
  setPendingReset(false);
  try { if (state.sb) await state.sb.auth.signOut({ scope: 'local' }); } catch (e) {}
  state.session = null; state.enteredSig = '';
  resetToGuest();
});

/* ---------------------------------------------------------------- signed-in: shell */
function renderWho() {
  $('whoEmail').textContent = state.email || '—';
  $('adminLink').hidden = !state.admin;
}
function renderMemberStatic() {
  $('infoEmail').textContent = state.email || '—';
  $('infoJoined').textContent = state.joined ? fmtLongDate(state.joined) : '—';
  var c = $('infoConfirm');
  c.textContent = state.confirmed ? t('m.verifiedYes') : t('m.verifiedNo');
  c.className = 'ac-tag ' + (state.confirmed ? 'green' : 'amber');
}
function setTab(tab, opts) {
  state.tab = tab === 'partner' ? 'partner' : 'member';
  if (state.tab === 'partner') { try { if (localStorage.getItem(PURPOSE_KEY) === 'partner') localStorage.removeItem(PURPOSE_KEY); } catch (e) {} }
  $('mtabMember').classList.toggle('on', state.tab === 'member'); $('mtabMember').setAttribute('aria-selected', String(state.tab === 'member'));
  $('mtabPartner').classList.toggle('on', state.tab === 'partner'); $('mtabPartner').setAttribute('aria-selected', String(state.tab === 'partner'));
  $('panelMember').hidden = state.tab !== 'member';
  $('panelPartner').hidden = state.tab !== 'partner';
  try {
    var u = new URL(location.href);
    if (state.tab === 'partner') u.searchParams.set('tab', 'partner'); else u.searchParams.delete('tab');
    history.replaceState(null, '', u.pathname + (u.search || ''));
  } catch (e) {}
  if (state.tab === 'partner' && state.session && (!state.dashLoaded || state.dashErr) && !(opts && opts.silent)) loadDashboard();
  if (state.tab === 'member') renderOrders();
}
$('mtabMember').addEventListener('click', function () { setTab('member'); });
$('mtabPartner').addEventListener('click', function () { setTab('partner'); });

function resetToGuest() {
  state.session = null; state.bridge = null; state.admin = false; state.bridgeErr = ''; state.points = null;
  state.orders = undefined; state.ordersErr = false; state.mpSaved = undefined; state.games = undefined; state.gamesErr = false;
  state.dash = null; state.dashLoaded = false; state.dashErr = false;
  state.enteredSig = ''; state.tab = 'member'; state.legacyName = null; state.authMsg = null;
  state.actMsg = null; state.regMsg = null; state.payoutMsg = null; state.codeState = null; state.codeText = '';
  state.newsSubscribed = false; state.newsState = '';
  if ($('newsOptIn')) $('newsOptIn').checked = false;
  try { history.replaceState(null, '', location.pathname); } catch (e) {}
  renderNewsPrefill(); renderNewsMsg(); renderNewsBar();
  showGuest();
}
$('signOut').addEventListener('click', async function () {
  var btn = this; if (btn.disabled) return; btn.disabled = true;
  try {
    if (!window.DXAuth) throw Error(t('err.authOff'));
    await window.DXAuth.signOut();
    resetToGuest();
  } catch (e) {
    state.authMsg = { type: 'err', text: (e && e.message) || t('err.generic') };
    showView('guest'); setAuthMode('in', true); renderMsgs();
  } finally { btn.disabled = false; }
});
$('legacyOut').addEventListener('click', async function () {
  var btn = this; btn.disabled = true;
  try { if (window.DXAuth) await window.DXAuth.signOut(); location.reload(); }
  catch (e) { state.authMsg = { type: 'err', text: (e && e.message) || t('err.generic') }; $('legacyCard').hidden = true; btn.disabled = false; }
});
async function checkLegacy() {
  try {
    if (!window.DXAuth) return;
    var old = await window.DXAuth.api('identity');
    if (old && old.name) {
      state.legacyName = old.name;
      $('legacyText').textContent = t('legacyText').replace('{name}', old.name);
      if (state.view === 'guest') $('legacyCard').hidden = false;
    }
  } catch (e) {}
}

/* ---------------------------------------------------------------- AppConnect bridge */
async function loadBridge() {
  if (!state.session || !window.DXAuth) return;
  state.bridgeErr = '';
  try {
    var meta = state.session.user.user_metadata || {};
    var d = await window.DXAuth.bridge({ name: meta.dx_nickname || undefined, ref: meta.dx_ref || getRef() });
    if (d) {
      state.bridge = d; state.admin = !!d.admin;
      if (d.step === 'ready') { try { localStorage.removeItem('dx-ref'); } catch (e) {} loadPoints(); }
    }
  } catch (e) {
    console.warn('bridge', e);
    state.bridgeErr = String((e && e.message) || '');
    state.bridge = null;
  }
  renderWho();
  renderBridge();
  renderGlance();
  if (state.bridge && state.bridge.step === 'ready' && state.nextDest && (state.nextDest === '/app-exchange/' || state.nextDest === '/app-exchange/mypage/')) {
    state.redirecting = true; location.replace(state.nextDest);
  }
}
async function loadPoints() {
  try { var v = await window.DXAuth.api('points'); state.points = v; renderBridge(); } catch (e) {}
}
function renderBridge() {
  var el = $('acStatus'), pts = $('acPoints'), form = $('activateForm');
  $('adminLink').hidden = !state.admin;
  if (!state.session) return;
  if (state.bridgeErr) { el.textContent = t('m.acErr') + ' ' + state.bridgeErr; pts.hidden = true; form.hidden = true; renderGlance(); return; }
  var b = state.bridge;
  if (!b) { el.textContent = t('m.acChecking'); pts.hidden = true; form.hidden = true; renderGlance(); return; }
  if (b.step === 'ready') {
    el.textContent = t('m.acReady').replace('{name}', b.name || '');
    form.hidden = true;
    pts.hidden = !state.points;
    if (state.points) pts.textContent = t('m.acPoints').replace('{a}', String(state.points.current != null ? state.points.current : 0)).replace('{b}', String(state.points.cumulative != null ? state.points.cumulative : 0));
    renderGlance();
    return;
  }
  pts.hidden = true; form.hidden = false;
  var existing = b.step === 'verify';
  $('fieldTitle').textContent = existing ? t('m.acVerifyTitle').replace('{name}', b.name || '') : t('m.acNickTitle');
  var proof = $('proof');
  proof.type = existing ? 'password' : 'text';
  proof.autocomplete = existing ? 'current-password' : 'nickname';
  proof.maxLength = existing ? 128 : 24;
  $('applyBtn').textContent = existing ? t('m.acVerifyBtn') : t('m.acNickBtn');
  el.textContent = existing ? t('m.acVerifySub') : (b.taken ? t('m.acTaken') : t('m.acNickSub'));
  renderGlance();
}
async function connect(opts) {
  var d = await window.DXAuth.bridge(opts);
  if (!d) throw Error(t('err.generic'));
  state.bridge = d; state.admin = !!d.admin; state.bridgeErr = '';
  if (d.step === 'ready') {
    try { localStorage.removeItem('dx-ref'); } catch (e) {}
    loadPoints();
    renderWho(); renderBridge();
    if (state.nextDest && (state.nextDest === '/app-exchange/' || state.nextDest === '/app-exchange/mypage/')) { state.redirecting = true; location.replace(state.nextDest); }
    return d;
  }
  renderWho(); renderBridge();
  return d;
}
$('activateForm').addEventListener('submit', async function (e) {
  e.preventDefault();
  var b = state.bridge; if (!b) return;
  var btn = $('applyBtn'), val = $('proof').value; btn.disabled = true;
  state.actMsg = null; renderMsgs();
  try {
    if (b.step === 'verify') {
      if (!val) { state.actMsg = { type: 'err', key: 'm.acNeedPw' }; renderMsgs(); return; }
      await connect({ password: val });
    } else {
      await connect({ name: validNick(val), ref: getRef() });
    }
    $('proof').value = '';
  } catch (err) {
    var m = String((err && err.message) || err || '');
    var k = legacyMsgKey(m);
    state.actMsg = { type: 'err', key: k || 'err.generic', text: k ? undefined : (m || undefined) };
    renderMsgs();
  } finally { btn.disabled = false; }
});

/* ---------------------------------------------------------------- member: orders / MotionPrompt / recent */
async function loadOrders() {
  if (!state.session || !state.sb) return;
  state.ordersErr = false;
  try {
    var r = await state.sb.rpc('my_orders', {});
    if (r.error) throw r.error;
    state.orders = Array.isArray(r.data) ? r.data : [];
  } catch (e) { console.warn('my_orders', e); state.orders = null; state.ordersErr = true; }
  renderOrders();
}
function renderOrders() {
  if (!state.session) return;
  var list = $('ordersList'), empty = $('ordersEmpty'), err = $('ordersErr'), cnt = $('ordersCount');
  list.replaceChildren();
  if (state.ordersErr) { err.hidden = false; empty.hidden = true; cnt.textContent = '—'; return; }
  err.hidden = true;
  if (state.orders === undefined || state.orders === null) { cnt.textContent = '—'; return; }
  cnt.textContent = t('m.ordersCount').replace('{n}', String(state.orders.length));
  empty.hidden = state.orders.length > 0;
  var rows = state.orders.slice().sort(function (a, b) { return String(b.created_at || '').localeCompare(String(a.created_at || '')); }).slice(0, 5);
  rows.forEach(function (o) {
    var li = document.createElement('li');
    var main = document.createElement('div'); main.className = 'o-main';
    var b = document.createElement('b'); b.textContent = o.product_name || (o.package_tier ? pkgLabel(o.package_tier) : 'LaunchDesk');
    var sm = document.createElement('small');
    var parts = [];
    if (o.package_tier) parts.push(pkgLabel(o.package_tier));
    if (o.created_at) parts.push(fmtDate(o.created_at));
    if (o.progress_total) parts.push(t('m.progress').replace('{d}', String(o.progress_done || 0)).replace('{t}', String(o.progress_total)));
    sm.textContent = parts.join(' · ');
    main.append(b, sm);
    var stt = o.status || 'pending';
    var tag = document.createElement('span');
    tag.className = 'ac-tag ' + (stt === 'completed' ? 'green' : stt === 'in_progress' ? '' : stt === 'refunded' ? 'grey' : 'amber');
    tag.textContent = t(statusKey(stt));
    li.append(main, tag);
    list.append(li);
  });
  renderGlance();
}
async function loadMotion() {
  if (!state.session || !window.DXAuth) return;
  try {
    var h = await window.DXAuth.headers();
    var r = await fetch('/api/motionprompt/bookmarks', { headers: h, cache: 'no-store' });
    if (!r.ok) throw Error('HTTP ' + r.status);
    var d = await r.json();
    state.mpSaved = Array.isArray(d.saved) ? d.saved.length : 0;
  } catch (e) { state.mpSaved = null; }
  renderMotion();
}
async function loadGames() {
  if (!state.session || !state.sb) return;
  state.gamesErr = false;
  try {
    var r = await state.sb.rpc('get_my_game_submissions');
    if (r.error) throw r.error;
    var d = r.data || {};
    state.games = Array.isArray(d.items) ? d.items : [];
  } catch (e) { console.warn('my games', e); state.games = null; state.gamesErr = true; }
  renderGames(); renderGlance();
}
function gameStatusKey(s) { return (I18N[lang]['gs.' + s] != null || I18N.en['gs.' + s] != null) ? ('gs.' + s) : 'gs.new'; }
function renderGames() {
  if (!state.session) return;
  var list = $('gamesList'), empty = $('gamesEmpty'), err = $('gamesErr'), cnt = $('gamesCount');
  if (!list) return;
  list.replaceChildren();
  if (state.gamesErr) { err.hidden = false; empty.hidden = true; cnt.textContent = '—'; return; }
  err.hidden = true;
  if (state.games == null) { cnt.textContent = '—'; return; }
  cnt.textContent = t('g.gamesVal').replace('{n}', String(state.games.length));
  empty.hidden = state.games.length > 0;
  state.games.slice(0, 6).forEach(function (g) {
    var li = document.createElement('li');
    var main = document.createElement('div'); main.className = 'o-main';
    main.appendChild(document.createTextNode(''));
    var b = document.createElement('b'); b.textContent = g.game_title || (g.ref_no || '—');
    var sm = document.createElement('small');
    sm.textContent = [g.ref_no, g.created_at ? fmtDate(g.created_at) : ''].filter(Boolean).join(' · ');
    main.append(b, sm);
    var stt = g.status || 'new';
    var tag = document.createElement('span');
    tag.className = 'ac-tag ' + (stt === 'published' ? 'green' : (stt === 'rejected' || stt === 'spam') ? 'grey' : 'amber');
    tag.textContent = t(gameStatusKey(stt));
    li.append(main, tag);
    list.append(li);
  });
}
function renderMotion() {
  if (!state.session) return;
  var el = $('mpSaved');
  if (state.mpSaved === undefined) { el.textContent = t('m.mpLoading'); renderGlance(); return; }
  if (state.mpSaved === null) { el.textContent = t('m.mpErr'); renderGlance(); return; }
  el.textContent = state.mpSaved ? t('m.mpSaved').replace('{n}', String(state.mpSaved)) : t('m.mpSavedNone');
  renderGlance();
}
/* at-a-glance summary strip (AppConnect · LaunchDesk orders · saved prompts) */
function renderGlance() {
  if (!state.session) return;
  var ac = $('gAc'), acS = $('gAcS');
  if (!ac) return;
  if (state.bridgeErr) { ac.textContent = t('g.acOff'); ac.className = 'err'; acS.textContent = ''; }
  else if (!state.bridge) { ac.textContent = '—'; ac.className = ''; acS.textContent = t('m.acChecking'); }
  else if (state.bridge.step === 'ready') {
    ac.textContent = state.bridge.name || t('g.acReady'); ac.className = 'ok';
    acS.textContent = state.points
      ? t('m.acPoints').replace('{a}', String(state.points.current != null ? state.points.current : 0)).replace('{b}', String(state.points.cumulative != null ? state.points.cumulative : 0))
      : t('g.acReady');
  } else { ac.textContent = t('g.acNeed'); ac.className = 'amber'; acS.textContent = state.bridge.taken ? t('m.acTaken') : t('m.acNickSub'); }
  var o = $('gOrders'), oS = $('gOrdersS');
  if (state.ordersErr) { o.textContent = '—'; o.className = 'err'; oS.textContent = ''; }
  else if (state.orders == null) { o.textContent = '—'; o.className = ''; oS.textContent = ''; }
  else {
    var active = state.orders.filter(function (x) { return x.status === 'in_progress' || x.status === 'pending' || x.status === 'awaiting_payment'; }).length;
    o.textContent = t('m.ordersCount').replace('{n}', String(state.orders.length)); o.className = '';
    oS.textContent = t('g.ordersSub').replace('{n}', String(active));
  }
  var s = $('gSaved'), sS = $('gSavedS');
  if (state.mpSaved === undefined) { s.textContent = '—'; s.className = ''; sS.textContent = ''; }
  else if (state.mpSaved === null) { s.textContent = '—'; s.className = 'err'; sS.textContent = ''; }
  else { s.textContent = t('g.savedVal').replace('{n}', String(state.mpSaved)); s.className = ''; sS.textContent = state.mpSaved ? t('g.savedSub').replace('{n}', String(state.mpSaved)) : t('m.mpSavedNone'); }
  var g = $('gGames'), gS = $('gGamesS');
  if (!g) return;
  if (state.gamesErr) { g.textContent = '—'; g.className = 'err'; gS.textContent = ''; }
  else if (state.games == null) { g.textContent = '—'; g.className = ''; gS.textContent = ''; }
  else {
    var pub = state.games.filter(function (x) { return x.status === 'published'; }).length;
    var rev = state.games.filter(function (x) { return x.status === 'reviewing'; }).length;
    g.textContent = t('g.gamesVal').replace('{n}', String(state.games.length)); g.className = '';
    gS.textContent = state.games.length ? t('g.gamesSub').replace('{p}', String(pub)).replace('{r}', String(rev)) : '';
  }
}
function renderRecent() {
  var box = $('recentClips'); if (!box) return;
  box.replaceChildren();
  try {
    var arr = JSON.parse(localStorage.getItem('mp-history') || '[]').slice(0, 10);
    arr.forEach(function (x) {
      var a = document.createElement('a');
      a.href = '/prompts/?video=' + encodeURIComponent(x.id);
      a.textContent = x.model + ' · ' + x.title;
      box.append(a);
    });
  } catch (e) {}
  if (!box.children.length) { var p = document.createElement('p'); p.className = 'ac-muted'; p.textContent = t('m.recentNone'); box.append(p); }
}
$('clearRecent').addEventListener('click', function () { try { localStorage.removeItem('mp-history'); } catch (e) {} renderRecent(); });

/* ---------------------------------------------------------------- partner: register + dashboard */
var codeTimer = null;
function renderCodeCheck(res, text) {
  var el = $('codeCheck'); if (!el) return;
  if (!text || !res) { el.textContent = ''; el.className = ''; return; }
  if (res === 'checking') { el.textContent = t('code.checking'); el.className = 'ac-msg note'; return; }
  if (res.reason === 'ok' || res.available) { el.textContent = t('code.ok'); el.className = 'ac-msg ok'; return; }
  var map = { code_taken: 'code.taken', invalid_code: 'code.invalid', reserved_code: 'code.reserved' };
  el.textContent = t(map[res.reason] || 'code.invalid'); el.className = 'ac-msg err';
}
async function checkCode() {
  var code = cleanCode($('r_code').value);
  if ($('r_code').value !== code) $('r_code').value = code;
  state.codeText = code;
  if (!code || !/^[A-Z0-9]{3,20}$/.test(code)) { state.codeState = null; renderCodeCheck(null, code); return; }
  if (!state.sb || !state.session) return;
  state.codeState = 'checking'; renderCodeCheck('checking', code);
  try {
    var r = await state.sb.rpc('check_partner_code', { p_code: code });
    if (r.error) throw r.error;
    state.codeState = r.data; renderCodeCheck(state.codeState, code);
  } catch (e) { state.codeState = null; renderCodeCheck(null, code); }
}
$('r_code').addEventListener('input', function () {
  var v = cleanCode($('r_code').value);
  if (v !== $('r_code').value) $('r_code').value = v;
  clearTimeout(codeTimer); codeTimer = setTimeout(checkCode, 350);
});
$('r_code').addEventListener('blur', function () { clearTimeout(codeTimer); checkCode(); });

$('regForm').addEventListener('submit', async function (e) {
  e.preventDefault();
  if (!state.sb || !state.session) return;
  var code = cleanCode($('r_code').value); $('r_code').value = code;
  var note = $('r_note').value.trim();
  if (!/^[A-Z0-9]{3,20}$/.test(code)) { state.regMsg = { type: 'err', key: 'err.invalid_code' }; renderMsgs(); $('r_code').focus(); return; }
  if (!note) { state.regMsg = { type: 'err', key: 'err.channel_note_required' }; renderMsgs(); $('r_note').focus(); return; }
  var btn = $('regSubmit'); btn.disabled = true; state.regMsg = null; renderMsgs();
  try {
    var r = await state.sb.rpc('register_launchdesk_partner', { p_code: code, p_channel_note: note });
    if (r.error) throw r.error;
    $('regForm').reset();
    await loadDashboard();
  } catch (err) {
    console.warn('register', err);
    var msg = String((err && err.message) || '');
    if (msg.indexOf('already_registered') >= 0) { await loadDashboard(); return; }
    var key = MSG_KEYS[msg] || 'err.generic';
    state.regMsg = { type: 'err', key: key }; renderMsgs();
  } finally { btn.disabled = false; }
});

async function loadDashboard() {
  if (!state.session || !state.sb) return;
  state.dashErr = false;
  try {
    var r = await state.sb.rpc('get_my_partner_dashboard');
    if (r.error) throw r.error;
    state.dash = r.data || {};
    state.dashLoaded = true;
  } catch (e) { console.warn('dashboard', e); state.dash = null; state.dashErr = true; }
  renderPartner();
}
function renderPartner() {
  if (!state.session) return;
  var boot = $('partnerBoot');
  if (state.dashErr) {
    boot.textContent = t('err.generic'); boot.className = 'ac-msg err';
    $('viewPartnerRegister').hidden = true; $('viewPartnerDashboard').hidden = true; return;
  }
  if (!state.dashLoaded) {
    boot.textContent = t('p.loading'); boot.className = 'ac-msg note';
    $('viewPartnerRegister').hidden = true; $('viewPartnerDashboard').hidden = true; return;
  }
  boot.textContent = ''; boot.className = 'ac-msg';
  var isPartner = !!(state.dash && state.dash.partner);
  $('viewPartnerRegister').hidden = isPartner;
  $('viewPartnerDashboard').hidden = !isPartner;
  if (isPartner) renderDashboard();
  else { renderCodeCheck(state.codeState, state.codeText); }
}
/* ---------------------------------------------------------------- partner: promo copy kit (5 templates) */
var PROMO_KIT = [
  { id: 'k1', titleKey: 'promo.k1', lang: 'ko',
    text: '출시했는데 아무도 모르는 사이드프로젝트, 이제 그만 숨기십시오.\n글로벌 1,000+ 검증 채널에 24시간 이내 제출하고 게시 링크 리포트까지 받는 LaunchDesk\n{link}' },
  { id: 'k2', titleKey: 'promo.k2', lang: 'ko',
    text: 'LaunchDesk는 AI·SaaS·사이드프로젝트를 글로벌 1,000+ 검증 채널에 홍보하는 마케팅 서비스입니다.\n· 1,000+ 제출 채널 풀에서 최대 200곳 제출\n· 결제 확인 후 24시간 이내 제출 시작\n· 채널별 맞춤 문구 작성부터 제출까지 전 과정 DX Studio가 진행\n· 실제 게시 링크와 심사 현황 리포트 제공\n· 고객 가입·인증 없음, $39부터\n{link}' },
  { id: 'k3', titleKey: 'promo.k3', lang: 'ko',
    text: '1인 개발자·사이드프로젝트 하시는 분들께 팁 하나 드립니다.\n출시 후 글 한 번 올리고 끝내지 말고, 글로벌 디렉터리 1,000+ 채널에 이름을 남겨 두십시오. 런칭 후 차이는 마케팅입니다.\nLaunchDesk가 채널별 맞춤 문구 작성부터 제출, 실제 게시 링크와 심사 현황 리포트까지 한 번에 처리합니다. $39부터고, 고객 가입·인증은 필요 없습니다.\n{link}' },
  { id: 'k4', titleKey: 'promo.k4', lang: 'ko',
    text: '혹시 새로 만든 앱이나 사이드프로젝트 있으시면 LaunchDesk 한번 보십시오.\n글로벌 1,000+ 채널에 홍보·제출해 주고 실제 게시 링크와 심사 현황 리포트도 받을 수 있습니다. $39부터고, 결제 전에 제출 범위부터 안내해 줍니다. 부담 없이 링크만 한번 보십시오.\n{link}' },
  { id: 'k5', titleKey: 'promo.k5', lang: 'en',
    text: 'LaunchDesk is a global launch marketing service for indie developers and AI/SaaS founders.\nWe submit your product to verified directories from a 1,000+ channel pool (up to 200 per package), starting at $39.\n· Submission starts within 24 hours of payment confirmation\n· No customer sign-up or verification needed\n· A report with live links and review status\n{link}' }
];
function refLinkFor(code) { return LANDING + '?ref=' + encodeURIComponent(code); }
function copyPromoText(text, done) {
  function fallback() {
    var ok = false;
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-9999px'; ta.style.left = '0'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      ok = document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) { ok = false; }
    done(ok);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
  } else fallback();
}
function renderPromoKit() {
  var box = $('promoList'); if (!box) return;
  var p = state.dash && state.dash.partner;
  if (!p || p.status !== 'active' || !p.code) { box.dataset.key = ''; box.replaceChildren(); return; }
  var link = refLinkFor(p.code), key = lang + '|' + link;
  if (box.dataset.key === key && box.children.length === PROMO_KIT.length) return;
  box.dataset.key = key;
  box.replaceChildren();
  PROMO_KIT.forEach(function (item) {
    var card = document.createElement('article');
    card.className = 'promo-card'; card.setAttribute('lang', item.lang);
    var head = document.createElement('div'); head.className = 'promo-head';
    var title = document.createElement('b'); title.className = 'promo-title'; title.textContent = t(item.titleKey);
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ac-btn sm promo-copy';
    btn.textContent = t('promo.copy');
    btn.setAttribute('aria-label', t(item.titleKey) + ' ' + t('promo.copy'));
    var text = item.text.replace('{link}', link);
    var body = document.createElement('p'); body.className = 'promo-text'; body.textContent = text;
    btn.addEventListener('click', function () {
      copyPromoText(text, function (ok) {
        if (!ok) return;
        btn.textContent = t('promo.copied');
        clearTimeout(btn._copyT);
        btn._copyT = setTimeout(function () { if (btn.isConnected) btn.textContent = t('promo.copy'); }, 1500);
      });
    });
    head.append(title, btn);
    card.append(head, body);
    box.append(card);
  });
}
function renderDashboard() {
  var d = state.dash; if (!d || !d.partner) return;
  var p = d.partner, s = d.stats || {}, rows = d.recent || [];
  var pstatus = p.status || 'pending';
  var active = pstatus === 'active';
  $('dashCode').textContent = p.code;
  var badge = $('dashStatus');
  if (badge) { badge.hidden = false; badge.textContent = t('ps.' + pstatus) || pstatus; badge.className = 'ac-tag ' + (active ? 'green' : pstatus === 'pending' ? 'amber' : 'grey'); }
  var noteEl = $('dashPendingNote');
  if (noteEl) { noteEl.hidden = active; noteEl.textContent = active ? '' : t(pstatus === 'rejected' ? 'dash.rejectedNote' : pstatus === 'suspended' ? 'dash.suspendedNote' : 'dash.pendingNote'); }
  var linkEl = $('dashLink'), copyEl = $('copyBtn');
  linkEl.value = active ? (LANDING + '?ref=' + encodeURIComponent(p.code)) : '';
  linkEl.disabled = !active; linkEl.placeholder = active ? '' : t('dash.linkPending');
  if (copyEl) copyEl.disabled = !active;
  var promoBox = $('promoKit');
  if (promoBox) {
    if (active && p.code) { promoBox.hidden = false; }
    else { promoBox.hidden = true; }
    renderPromoKit();
  }
  $('stClicks').textContent = String(s.clicks != null ? s.clicks : 0);
  $('stOrdersPaid').textContent = String(s.orders_paid != null ? s.orders_paid : 0);
  $('stOrdersSub').textContent = t('dash.s2s').replace('{n}', String(s.orders_total != null ? s.orders_total : 0));
  $('stEarned').textContent = fmtCents(s.commission_earned_cents);
  $('stRate').textContent = t('dash.s3s').replace('{r}', String(Math.round((Number(s.commission_rate || 0.2)) * 100)));
  $('stPending').textContent = fmtCents(s.paid_cents);
  $('stPaid').textContent = t('dash.s4s').replace('{paid}', fmtCents(s.pending_cents));

  // ── 정산 수단 잠금/해제: 확정 수익(누적) $30.00 이상에서만 열린다 (서버도 동일 기준으로 차단)
  var earned = Number(s.commission_earned_cents || 0);
  var unlocked = earned >= 3000;
  $('payoutLock').hidden = unlocked;
  $('payoutFields').hidden = !unlocked;
  $('payoutTax').hidden = !unlocked;
  var bar = $('payoutBar'), fill = $('payoutBarFill');
  if (bar && fill) {
    var pct = Math.max(0, Math.min(100, earned / 30));
    fill.style.width = pct.toFixed(1) + '%';
    bar.setAttribute('aria-valuenow', String(Math.min(3000, earned)));
  }
  $('payoutNow').textContent = t('dash.lockNow').replace('{now}', '$' + (earned / 100).toFixed(2));
  $('payoutSubmit').textContent = unlocked ? t('dash.save') : t('dash.saveChannel');

  var tb = $('recentBody'); tb.replaceChildren();
  $('recentEmpty').hidden = rows.length > 0;
  rows.forEach(function (row) {
    var tr = document.createElement('tr');
    var td1 = document.createElement('td'); td1.textContent = fmtDate(row.date);
    var td2 = document.createElement('td'); td2.textContent = pkgLabel(row.package);
    var td3 = document.createElement('td');
    var st = document.createElement('span');
    st.className = 'ac-tag ' + (row.status === 'completed' ? 'green' : row.status === 'in_progress' ? '' : row.status === 'refunded' ? 'grey' : 'amber');
    st.textContent = t(statusKey(row.status)); td3.appendChild(st);
    var td4 = document.createElement('td');
    if (!row.eligible) { var ex = document.createElement('span'); ex.className = 'ac-tag grey'; ex.textContent = t('cm.excluded'); td4.appendChild(ex); }
    else if (!row.paid) { var w = document.createElement('span'); w.className = 'ac-tag amber'; w.textContent = t('cm.pending'); td4.appendChild(w); }
    else {
      var amt = document.createElement('b'); amt.textContent = fmtCents(row.commission_cents); amt.style.marginRight = '6px'; td4.appendChild(amt);
      var pu = document.createElement('span'); pu.className = 'ac-tag ' + (row.commission_paid ? 'green' : 'amber');
      pu.textContent = t(row.commission_paid ? 'cm.paidout' : 'cm.unpaid'); td4.appendChild(pu);
    }
    tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3); tr.appendChild(td4);
    tb.appendChild(tr);
  });

  var pf = $('payoutForm');
  if (!pf.dataset.dirty) {
    if (unlocked) {
      $('p_method').value = p.payout_method || 'wise';
      $('p_email').value = p.payout_email || '';
    }
    $('p_note').value = p.channel_note || '';
  }
}
['p_method', 'p_email', 'p_note'].forEach(function (id) {
  $(id).addEventListener('input', function () { $('payoutForm').dataset.dirty = '1'; });
});
$('p_method').addEventListener('change', function () { $('payoutForm').dataset.dirty = '1'; });

$('payoutForm').addEventListener('submit', async function (e) {
  e.preventDefault();
  if (!state.sb || !state.session) return;
  var stats = (state.dash && state.dash.stats) || {};
  var unlocked = Number(stats.commission_earned_cents || 0) >= 3000;
  var note = $('p_note').value.trim();
  if (!note) { state.payoutMsg = { type: 'err', key: 'err.channel_note_required' }; renderMsgs(); $('p_note').focus(); return; }
  var args = { p_channel_note: note };
  if (unlocked) {
    var method = $('p_method').value, email = $('p_email').value.trim();
    if (!validEmail(email)) { state.payoutMsg = { type: 'err', key: 'err.invalid_payout_email' }; renderMsgs(); $('p_email').focus(); return; }
    args.p_payout_method = method; args.p_payout_email = email;
  }
  var btn = $('payoutSubmit'); btn.disabled = true;
  try {
    var r = await state.sb.rpc('update_launchdesk_partner_payout', args);
    if (r.error) throw r.error;
    $('payoutForm').dataset.dirty = '';
    await loadDashboard();
    state.payoutMsg = { type: 'ok', key: 'dash.saved' }; renderMsgs();
  } catch (err) {
    console.warn('payout', err);
    var msg = String((err && err.message) || '');
    var key = MSG_KEYS[msg] || 'err.generic';
    state.payoutMsg = { type: 'err', key: key }; renderMsgs();
  } finally { btn.disabled = false; }
});

$('copyBtn').addEventListener('click', async function () {
  var val = $('dashLink').value, btn = this;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(val);
    else { $('dashLink').select(); document.execCommand('copy'); }
    btn.textContent = t('dash.copied');
    setTimeout(function () { btn.textContent = t('dash.copy'); }, 1500);
  } catch (e) { $('dashLink').select(); }
});

/* ---------------------------------------------------------------- signed-in entry */
function defaultTab() {
  var pending = ''; try { pending = localStorage.getItem(PURPOSE_KEY) || ''; } catch (e) {}
  if (params.get('tab') === 'partner' || pending === 'partner') return 'partner';
  return 'member';
}
async function onSignedIn(session) {
  if (!session || !session.user) { showGuest(); return; }
  var sig = (session.user.id || '') + '|' + String(session.access_token || '').slice(-16);
  if (sig === state.enteredSig && state.view === 'account') return;
  var wasAccount = state.view === 'account';
  state.enteredSig = sig;
  state.session = session;
  var u = session.user;
  state.email = u.email || '';
  state.joined = u.created_at || '';
  state.confirmed = !!u.email_confirmed_at;
  state.view = 'account';
  showView('account');
  renderNewsPrefill();
  var pendingNewsOptIn = takePendingNewsOptIn(state.email) || newsMetaOptIn(session);
  loadNewsStatus();
  if (pendingNewsOptIn) subscribeOnSignup(state.email);
  renderWho(); renderMemberStatic(); renderBridge(); renderOrders(); renderMotion(); renderGlance();
  if (!wasAccount) setTab(defaultTab(), { silent: true });
  loadBridge();
  loadOrders();
  loadMotion();
  loadGames();
  loadDashboard();
  if (state.nextDest && (state.nextDest === '/launchdesk/mypage.html' || state.nextDest === '/prompts/')) {
    state.redirecting = true; location.replace(state.nextDest);
  }
}

/* ---------------------------------------------------------------- boot */
var hashTokPending = false;
async function boot() {
  try {
    var ql = params.get('lang');
    var manual = localStorage.getItem(LANG_KEY);
    var shared = localStorage.getItem('dxstudio.lang');
    var navDefault = /^ko\b/i.test(navigator.language || '') ? 'ko' : 'en';
    if (ql === 'ko' || ql === 'en') lang = ql;
    else if (manual === 'ko' || manual === 'en') lang = manual;
    else if ((shared === 'ko' || shared === 'en') && shared !== navDefault) lang = shared;
    else lang = navDefault;
  } catch (e) { lang = 'en'; }
  $('notice').hidden = false;
  try {
    var nextRaw = params.get('next');
    state.nextKey = (nextRaw && Object.prototype.hasOwnProperty.call(NEXT_MAP, nextRaw)) ? nextRaw : '';
    state.nextDest = resolveNext(nextRaw);
  } catch (e) {}
  setPurpose(params.get('mode') === 'signup' && params.get('tab') === 'partner' ? 'partner' : 'member');
  setAuthMode(params.get('mode') === 'signup' ? 'up' : 'in', true);
  applyLang();

  var urlErr = false, urlRecovery = false, hadCode = false, hashTok = null;
  try {
    var hs = new URLSearchParams((location.hash || '').replace(/^#/, ''));
    var ed = params.get('error_description') || hs.get('error_description') || params.get('error_code') || hs.get('error_code') || params.get('error') || hs.get('error');
    var ty = params.get('type') || hs.get('type');
    var hasTok = !!(params.get('code') || hs.get('access_token'));
    hadCode = hasTok;
    urlErr = !!ed;
    urlRecovery = (ty === 'recovery') || (hasTok && hasPendingReset());
    if (hs.get('access_token') && hs.get('refresh_token')) hashTok = { access_token: hs.get('access_token'), refresh_token: hs.get('refresh_token') };
  } catch (e) {}

  if (urlErr) {
    setPendingReset(false);
    state.authMsg = { type: 'err', key: 'err.linkExpired' }; renderMsgs();
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    showGuest(); return;
  }
  if (urlRecovery) state.recovery = true;

  if (!window.DXAuth) {
    state.authMsg = { type: 'err', key: 'err.authOff' }; renderMsgs(); showGuest(); return;
  }
  try { state.sb = await window.DXAuth.sdk(); }
  catch (e) {
    state.authMsg = { type: 'err', key: 'err.authOff' }; renderMsgs(); showGuest(); return;
  }

  state.sb.auth.onAuthStateChange(function (evt, s) {
    state.session = s || null;
    if (evt === 'PASSWORD_RECOVERY') { state.recovery = true; setPendingReset(false); showRecovery(); return; }
    if (state.recovery) return;
    if (hashTokPending) return;
    if (evt === 'TOKEN_REFRESHED') return;
    if (evt === 'SIGNED_OUT') { if (state.view === 'account') resetToGuest(); return; }
    if (state.session) onSignedIn(state.session);
    else if (state.view === 'account') resetToGuest();
  });

  if (hashTok) {
    hashTokPending = true;
    try { var hs1 = await state.sb.auth.setSession(hashTok); state.session = (hs1 && hs1.data && hs1.data.session) || null; } catch (e) { state.session = null; }
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    hashTokPending = false;
    if (state.recovery && state.session) { setPendingReset(false); showRecovery(); return; }
    if (state.session) { await onSignedIn(state.session); return; }
    state.recovery = false; setPendingReset(false);
    state.authMsg = { type: 'err', key: 'err.linkExpired' }; renderMsgs(); showGuest();
    return;
  }
  try {
    var s = await state.sb.auth.getSession();
    state.session = (s && s.data && s.data.session) || null;
  } catch (e) { state.session = null; }

  if (state.recovery) {
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    if (state.session) { setPendingReset(false); showRecovery(); return; }
    state.recovery = false; setPendingReset(false);
    state.authMsg = { type: 'err', key: 'err.linkExpired' }; renderMsgs(); showGuest();
    return;
  }
  if (hadCode) {
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    if (!state.session) {
      state.authMsg = { type: 'err', key: 'err.linkExpired' }; renderMsgs(); showGuest(); return;
    }
  }
  if (state.session) await onSignedIn(state.session);
  else { showGuest(); }
}

document.addEventListener('visibilitychange', function () {
  if (document.visibilityState === 'visible' && state.session && state.tab === 'partner' && state.dashLoaded && !state.recovery) loadDashboard();
});
/* while the partner dashboard stays open, pick up new referred orders (e.g. another device) */
setInterval(function () {
  if (document.visibilityState === 'visible' && state.session && state.tab === 'partner' && state.dashLoaded && !state.recovery && !state.dashErr) loadDashboard();
}, 20000);
window.addEventListener('pageshow', function (e) { if (e.persisted && state.view === 'account' && state.session) { loadOrders(); loadDashboard(); } });

/* ---------------------------------------------------------------- top newsletter bar submit */
(function(){ var newsForm = $('newsForm'); if (!newsForm) return; newsForm.addEventListener('submit', function (e) {
  e.preventDefault();
  if (state.newsBusy) return;
  var form = $('newsForm'), inp = $('newsEmail'), btn = $('newsBtn');
  var email = (inp.value || '').trim();
  if (!validNewsEmail(email)) { setNewsMsg('invalid'); inp.focus(); return; }
  state.newsBusy = true; btn.disabled = true; form.setAttribute('aria-busy', 'true');
  fetch(NEWS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: NEWS_ANON, Authorization: 'Bearer ' + NEWS_ANON },
    body: JSON.stringify({ p_email: email, p_locale: lang, p_source: 'account' })
  })
    .then(function (res) { return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, data: data }; }); })
    .then(function (res) {
      if (res.ok && res.data && res.data.ok) {
        var already = res.data.status === 'already';
        try { localStorage.setItem('dx-newsletter-sub', '1'); } catch (ex) {}
        try { if (typeof window.gtag === 'function') window.gtag('event', 'newsletter_signup', { source: 'account', status: already ? 'already' : 'subscribed' }); } catch (ex) {}
        var own = !state.session || !state.email || email.toLowerCase() === state.email.toLowerCase();
        if (own) {
          setNewsSubscribed(true);
        } else {
          setNewsMsg(already ? 'already' : 'subscribed');
          loadNewsStatus();
        }
      } else if (res.data && res.data.message === 'invalid_email') {
        setNewsMsg('invalid');
      } else {
        setNewsMsg('error');
      }
    })
    .catch(function () { setNewsMsg('error'); })
    .then(function () { state.newsBusy = false; btn.disabled = false; form.removeAttribute('aria-busy'); });
}); })();

boot();
})();

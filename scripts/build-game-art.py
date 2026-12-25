#!/usr/bin/env python3
"""Build /styles/game-art/index.html — Game Art Styles 20 (© 2026 DX Studio).

Source: downloads/game-styles-20/manifest.json + the 20 watermarked {slug}.jpg files.
Only the watermarked 1024×1024 distribution JPEGs are copied into the public repo
(raw/ 2048×2048 originals are NEVER published).

Usage: GA_SRC=/path/to/downloads/game-styles-20 python3 scripts/build-game-art.py [site_root]
"""
import json
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import tk_shell as S  # noqa: E402

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(HERE)
SRC = os.environ.get("GA_SRC", os.path.join(os.path.dirname(ROOT), "downloads", "game-styles-20"))
URL = S.SITE + "/styles/game-art/"
LAST_MOD = S.LAST_MOD
esc = S.esc

# ── genre dictionary: key -> (ko, en, ja, zh) ────────────────────────────
GENRES = {
    "cozy-rpg": ("코지 RPG", "Cozy RPG", "コージーRPG", "温馨RPG"),
    "adventure": ("어드벤처", "Adventure", "アドベンチャー", "冒险"),
    "life-sim": ("라이프 시뮬", "Life Sim", "ライフシミュレーション", "生活模拟"),
    "story-adventure": ("스토리 어드벤처", "Story Adventure", "ストーリーアドベンチャー", "剧情冒险"),
    "healing": ("힐링", "Healing", "癒し", "治愈"),
    "jrpg": ("JRPG", "JRPG", "JRPG", "JRPG"),
    "casual": ("캐주얼", "Casual", "カジュアル", "休闲"),
    "puzzle": ("퍼즐", "Puzzle", "パズル", "益智"),
    "management-sim": ("경영 시뮬", "Management Sim", "経営シミュレーション", "经营模拟"),
    "action-adventure": ("액션 어드벤처", "Action Adventure", "アクションアドベンチャー", "动作冒险"),
    "cyberpunk": ("사이버펑크", "Cyberpunk", "サイバーパンク", "赛博朋克"),
    "dark-fantasy": ("다크 판타지", "Dark Fantasy", "ダークファンタジー", "黑暗奇幻"),
    "action-rpg": ("액션 RPG", "Action RPG", "アクションRPG", "动作RPG"),
    "martial-arts-action": ("무협 액션", "Martial Arts Action", "武侠アクション", "武侠动作"),
    "swordsmanship": ("검술", "Swordsmanship", "剣術", "剑术"),
    "dungeon-crawler": ("던전 크롤러", "Dungeon Crawler", "ダンジョンクロウラー", "地牢探索"),
    "trpg": ("TRPG", "TRPG", "TRPG", "TRPG"),
    "mystery": ("미스터리", "Mystery", "ミステリー", "悬疑"),
    "racing": ("레이싱", "Racing", "レース", "竞速"),
    "arcade": ("아케이드", "Arcade", "アーケード", "街机"),
    "narrative-adventure": ("내러티브 어드벤처", "Narrative Adventure", "ナラティブアドベンチャー", "叙事冒险"),
    "exploration": ("탐험", "Exploration", "探索", "探索"),
    "detective": ("추리", "Detective", "推理", "推理"),
    "narrative": ("내러티브", "Narrative", "ナラティブ", "叙事"),
    "mobile-rpg": ("모바일 RPG", "Mobile RPG", "モバイルRPG", "手游RPG"),
    "city-builder": ("시티빌더", "City Builder", "シティビルダー", "城市建造"),
    "strategy": ("전략", "Strategy", "ストラテジー", "策略"),
    "simulation": ("시뮬레이션", "Simulation", "シミュレーション", "模拟"),
    "sandbox": ("샌드박스", "Sandbox", "サンドボックス", "沙盒"),
    "building": ("건설", "Building", "建設", "建造"),
    "mythic-adventure": ("신화 어드벤처", "Mythic Adventure", "神話アドベンチャー", "神话冒险"),
}
GENRE_FROM_KO = {v[0]: k for k, v in GENRES.items()}

# ── per-style translations (names JA/ZH, one-liners EN/JA/ZH) ────────────
EXTRA = {
    "pixel-cozy-rpg": {
        "ja_name": "温かい16-bitドットRPGの村",
        "zh_name": "温暖的16-bit像素RPG村庄",
        "en_line": "A nostalgic 16-bit cozy RPG village square bathed in golden-hour light.",
        "ja_line": "夕焼けの村の広場とドット建築が織りなす、郷愁あふれる16-bitコージーRPG。",
        "zh_line": "夕阳下的村庄广场与像素建筑交织，充满怀旧感的16-bit温馨RPG。",
    },
    "watercolor-storybook": {
        "ja_name": "水彩絵本のファンタジーの森",
        "zh_name": "水彩绘本奇幻森林",
        "en_line": "A storybook forest path painted in soft watercolor washes on paper grain.",
        "ja_line": "やわらかな水彩のにじみと紙の質感で描いた、絵本のような森の小道。",
        "zh_line": "柔和的水彩晕染与纸张质感，绘出童话般的森林小径。",
    },
    "cel-shaded-anime": {
        "ja_name": "明るいセルシェーディングの冒険の丘",
        "zh_name": "明亮赛璐璐风冒险山丘",
        "en_line": "Crisp cel-shaded anime hill where a young adventurer sets out.",
        "ja_line": "くっきりした輪郭と澄んだ色面のセルシェーディング、丘の上の冒険者の始まり。",
        "zh_line": "清晰的描边与明快色块的赛璐璐风，山丘上冒险者的启程。",
    },
    "lowpoly-island": {
        "ja_name": "パステル調ローポリの浮島",
        "zh_name": "粉彩低多边形浮空岛",
        "en_line": "A pastel low-poly floating island with a crystal waterfall in a pink sky.",
        "ja_line": "ピンクの空に浮かぶパステルの三角形ポリゴンの浮島とクリスタルの滝。",
        "zh_line": "粉色天空中漂浮的粉彩三角多边形浮岛与水晶瀑布。",
    },
    "isometric-diorama": {
        "ja_name": "アイソメトリックのミニチュアカフェジオラマ",
        "zh_name": "等距微缩咖啡馆立体模型",
        "en_line": "A pastel clay-textured miniature cafe diorama packed into a single tile.",
        "ja_line": "一区画にまるごと収まったパステル粘土質感のミニチュアカフェジオラマ。",
        "zh_line": "一个方格完整收纳的粉彩黏土质感微缩咖啡馆模型。",
    },
    "cyberpunk-neon-rain": {
        "ja_name": "雨のネオン路地",
        "zh_name": "雨夜霓虹小巷",
        "en_line": "Cyberpunk in teal and magenta neon with letter-free light bars on wet asphalt.",
        "ja_line": "濡れたアスファルトににじむ青緑とマゼンタのネオン、文字のない看板の光だけで描くサイバーパンク。",
        "zh_line": "湿润沥青上晕开的青绿与品红霓虹，只用无字灯牌光绘出的赛博朋克。",
    },
    "dark-fantasy-gothic": {
        "ja_name": "月光のゴシック城のシルエット",
        "zh_name": "月光哥特城堡剪影",
        "en_line": "A heavy dark-fantasy gothic castle and circling bats beneath a huge full moon.",
        "ja_line": "巨大な満月の下、尖ったゴシック城とコウモリの群れが醸す重厚なダークファンタジー。",
        "zh_line": "巨大满月之下尖顶哥特城堡与蝙蝠群，厚重的黑暗奇幻。",
    },
    "ink-sumi-action": {
        "ja_name": "東洋水墨の山水・竹の剣士",
        "zh_name": "东方水墨山水·竹林剑客",
        "en_line": "One red sun over ink washes and negative space — a swordsman silhouette in bamboo.",
        "ja_line": "余白と墨のにじみに赤い日の一点、竹林に立つ剣士のシルエット。",
        "zh_line": "留白与墨晕之上一点红日，竹林中的剑客剪影。",
    },
    "papercraft-fold": {
        "ja_name": "ペーパークラフトのレイヤーカット紙飛行機の谷",
        "zh_name": "纸艺层叠剪纸纸飞机山谷",
        "en_line": "A layered cardstock valley with a paper airplane gliding across cut-paper clouds.",
        "ja_line": "幾重にも切り重ねたカードストックの谷を紙飛行機が横切るレイヤークラフト。",
        "zh_line": "纸飞机掠过层层叠起的卡纸山谷，层叠剪纸工艺。",
    },
    "claymation-cute": {
        "ja_name": "粘土クレイアニメのスライムガーデン",
        "zh_name": "黏土定格粘土史莱姆花园",
        "en_line": "Chubby claymation slimes with fingerprint texture playing in a tiny garden.",
        "ja_line": "指紋まで残る粘土質感のぷっくりスライムたちが遊ぶミニチュアガーデン。",
        "zh_line": "带着指纹的黏土质感圆滚滚史莱姆，在微缩花园里玩耍。",
    },
    "voxel-village": {
        "ja_name": "ボクセルブロックの港町",
        "zh_name": "体素方块港口村庄",
        "en_line": "A sunny voxel harbor full of cube houses, a sailboat and a lighthouse.",
        "ja_line": "カラフルなキューブの家とヨット、灯台が並ぶ日差しのよいボクセル港。",
        "zh_line": "彩色方块屋、帆船与灯塔林立的阳光体素港口。",
    },
    "handdrawn-sketch": {
        "ja_name": "鉛筆・セピアインクのスケッチのダンジョン入口",
        "zh_name": "铅笔·棕褐墨水素描地牢入口",
        "en_line": "An ancient dungeon entrance sketched in cross-hatching on aged parchment.",
        "ja_line": "無数のハッチとクロッキー線で描いた羊皮紙の上の古代ダンジョン入口。",
        "zh_line": "密集排线与速写线条绘于羊皮纸上的古代地牢入口。",
    },
    "pastel-ghibli-meadow": {
        "ja_name": "パステルの陽だまりの草原・雲・風車",
        "zh_name": "粉彩阳光草原·云·风车",
        "en_line": "Soft sunlit meadow, watercolor clouds and an old windmill in warm anime background style.",
        "ja_line": "やわらかな筆致の草原、水彩の雲、古い風車。ぬくもりのあるアニメ背景画。",
        "zh_line": "柔和笔触的草原、水彩云朵与古老风车，温暖的动画背景画。",
    },
    "retro-synthwave-drive": {
        "ja_name": "レトロシンセウェイブの夕暮れの道路",
        "zh_name": "复古合成波黄昏公路",
        "en_line": "Striped sunset and neon grid road with palms and a chrome sports car.",
        "ja_line": "縞模様の夕日とネオンのグリッド道路、ヤシの木とクロームのスポーツカー。",
        "zh_line": "条纹夕阳与霓虹网格公路上的棕榈树和镀铬跑车。",
    },
    "flat-vector-minimal": {
        "ja_name": "フラットベクターの宇宙探査",
        "zh_name": "扁平矢量太空探索",
        "en_line": "An astronaut exploring a geometric planet in clean flat shapes with no outlines.",
        "ja_line": "無駄のない面と図形で描いた宇宙飛行士の惑星探査。",
        "zh_line": "用利落色面与几何图形绘制的宇航员行星探索。",
    },
    "oil-painting-epic": {
        "ja_name": "油絵の筆致の崖の灯台",
        "zh_name": "油画笔触悬崖灯塔",
        "en_line": "A lonely lighthouse on a storm-battered cliff in thick impasto oil strokes.",
        "ja_line": "厚いインパストの筆致で描いた嵐の崖の上の孤独な灯台。",
        "zh_line": "厚重厚涂笔触绘出风暴悬崖上的孤零零灯塔。",
    },
    "noir-monochrome": {
        "ja_name": "モノクロノワールの街灯の雨の港",
        "zh_name": "黑白黑色电影风路灯雨夜港口",
        "en_line": "A trench-coated man under a streetlamp — black-and-white chiaroscuro on a rainy pier.",
        "ja_line": "街灯の下のトレンチコートの男、雨に濡れた埠頭のモノクロ・キアロスクーロ。",
        "zh_line": "路灯下穿风衣的男人，雨湿码头的黑白明暗对比。",
    },
    "chibi-fantasy-town": {
        "ja_name": "ころころチビ魔法使いの商店街",
        "zh_name": "圆滚滚Q版魔法师商店街",
        "en_line": "Round chibi wizards and elf shopkeepers on a street of round-door shops and floating spellbooks.",
        "ja_line": "丸いチビ魔法使いと丸い扉の商店街、魔法の本が浮かぶ通り。",
        "zh_line": "圆滚滚的Q版魔法师与圆门商店街，魔法书漂浮的街道。",
    },
    "sci-fi-solarpunk": {
        "ja_name": "陽だまりのソーラーパンクのガラス温室都市",
        "zh_name": "阳光太阳能朋克玻璃温室城市",
        "en_line": "An optimistic future of glass greenhouse domes, vertical gardens, trams and wind turbines.",
        "ja_line": "ガラスの温室ドームと垂直庭園、トラムと風車が調和する楽観的な未来。",
        "zh_line": "玻璃温室穹顶、垂直花园、有轨电车与风车交织的乐观未来。",
    },
    "stained-glass-sacred": {
        "ja_name": "ステンドグラスモザイクの神殿内部",
        "zh_name": "彩色玻璃马赛克神殿内部",
        "en_line": "A temple where jewel-toned rose windows pour stained-glass light across the stone floor.",
        "ja_line": "ローズウィンドウと宝石色のステンドグラスが床に光を注ぐ神殿。",
        "zh_line": "玫瑰窗与宝石色彩色玻璃向石地洒下光芒的神殿。",
    },
}

LICENSE_LINE = ("© 2026 DX Studio — Images non-redistributable (무단 재배포 금지) · "
                "Style prompt text free to use with attribution")
IMG_BASE = "/styles/game-art/"

# UI strings (static, rendered in <head>/hero/license)
UI = {
    "eyebrow": "GAME ART STYLES — DX STUDIO",
    "h1": ("게임 아트 스타일 20종", "Game Art Styles 20", "ゲームアートスタイル20種", "20 种游戏美术风格"),
    "lede": (
        "인디 게임 미학 <strong>게임 아트 스타일 20종</strong>을 1024×1024 일러스트로 정리했습니다. 픽셀 아트부터 수채화 동화·셀셰이딩·로폴리·복셀·사이버펑크·스테인드글라스까지 — 각 스타일의 <strong>5색 컬러 팔레트(HEX)</strong>와 <strong>복사용 영문 스타일 프롬프트</strong>를 검색하고 원클릭으로 복사하세요.",
        "20 indie-game art styles as 1024×1024 illustrations — from pixel art and watercolor storybook to cel-shaded anime, low-poly, voxel, cyberpunk and stained glass. Search each style's <strong>5-color palette (HEX)</strong> and <strong>copy-ready English style prompt</strong>, then copy in one click.",
        "インディーゲームの美学<strong>ゲームアートスタイル20種</strong>を1024×1024のイラストにまとめました。ピクセルアートから水彩絵本・セルシェーディング・ローポリ・ボクセル・サイバーパンク・ステンドグラスまで——各スタイルの<strong>5色カラーパレット（HEX）</strong>と<strong>コピー用の英語スタイルプロンプト</strong>を検索し、ワンクリックでコピーできます。",
        "把独立游戏美学的 <strong>20 种游戏美术风格</strong>整理成 1024×1024 插画。从像素艺术、水彩绘本、赛璐璐、低多边形、体素到赛博朋克、彩色玻璃——每款风格的 <strong>5 色配色（HEX）</strong>与<strong>可复制的英文风格提示词</strong>，搜索后一键复制。",
    ),
    "back": ("← 웹 디자인 스타일 752종 DESIGN.md 보기", "← 752 web design styles · DESIGN.md",
             "← Webデザインスタイル752種・DESIGN.md", "← 752 种网页设计风格 · DESIGN.md"),
    "stats": [
        (20, ("게임 아트 스타일", "game art styles", "ゲームアートスタイル", "种游戏美术风格")),
        (100, ("팔레트 컬러", "palette colors", "パレットカラー", "个配色色值")),
        (20, ("복사용 프롬프트", "copy-ready prompts", "コピー用プロンプト", "条可复制提示词")),
    ],
    "ph": ("스타일 이름·장르·컬러 코드·프롬프트 검색", "Search style, genre, hex code, prompt",
           "スタイル名・ジャンル・カラーコード・プロンプトで検索", "搜索风格名称、类型、色值、提示词"),
    "search_aria": ("게임 아트 스타일 검색", "Search game art styles", "ゲームアートスタイルを検索", "搜索游戏美术风格"),
    "genre_label": (("장르", "Genre", "ジャンル", "类型")),
    "all": ("전체", "All", "すべて", "全部"),
    "count": ("{n} / 20종 표시 중", "{n} of 20 styles", "{n} / 20件を表示", "显示 {n} / 20 种"),
    "reset": ("필터 초기화", "Reset filters", "フィルターを初期化", "重置筛选"),
    "empty_t": ("검색 결과가 없습니다.", "Nothing matched.", "該当する結果がありません。", "没有找到匹配的结果。"),
    "empty_b": ("다른 검색어나 장르를 선택해 보세요.", "Try another keyword or genre.", "別のキーワードやジャンルをお試しください。", "换个关键词或类型试试。"),
    "license_help": (
        "이미지 20장은 © 2026 DX Studio — 무단 재배포 금지. 스타일 프롬프트 문구는 출처(DX STUDIO · dxstudio.dev/styles/game-art/)를 표기하면 자유롭게 사용할 수 있습니다.",
        "The 20 images are © 2026 DX Studio — non-redistributable. Style prompt text is free to use with attribution to DX STUDIO (dxstudio.dev/styles/game-art/).",
        "画像20点は © 2026 DX Studio — 無断再配布禁止。スタイルプロンプトの文章は出典（DX STUDIO · dxstudio.dev/styles/game-art/）を明記すれば自由に使えます。",
        "20 张图片为 © 2026 DX Studio——禁止未授权再分发。风格提示词文本注明出处（DX STUDIO · dxstudio.dev/styles/game-art/）即可自由使用。",
    ),
    "card_copy": ("스타일 프롬프트 복사", "Copy style prompt", "スタイルプロンプトをコピー", "复制风格提示词"),
    "card_big": ("크게 보기", "View large", "大きく見る", "查看大图"),
    "thumb_aria": ("{name} 크게 보기", "{name} — view large", "{name} を大きく見る", "{name} 查看大图"),
    "pal_aria": ("컬러 팔레트 HEX 복사", "Copy palette HEX", "パレットのHEXをコピー", "复制配色 HEX"),
    "pal_copy_aria": ("{hex} 복사", "Copy {hex}", "{hex} をコピー", "复制 {hex}"),
    "cc": ("© 2026 DX Studio · 무단 재배포 금지", "© 2026 DX Studio · non-redistributable",
           "© 2026 DX Studio · 無断再配布禁止", "© 2026 DX Studio · 禁止再分发"),
    "dlg_pal": ("컬러 팔레트 5색 — 탭하면 HEX 복사", "5-color palette — tap a swatch to copy HEX",
                "カラーパレット5色 — タップでHEXをコピー", "5 色配色 — 点击色块复制 HEX"),
    "dlg_prompt": ("스타일 프롬프트 (English)", "Style prompt (English)", "スタイルプロンプト（English）", "风格提示词（English）"),
    "dlg_pal_copy": ("5색 HEX 복사", "Copy 5 HEX", "5色HEXをコピー", "复制 5 色 HEX"),
    "dlg_pal_copied": ("5색 HEX를 복사했습니다 ✓", "5 HEX values copied ✓", "5色のHEXをコピーしました ✓", "已复制 5 个 HEX ✓"),
    "dlg_prompt_copied": ("스타일 프롬프트를 복사했습니다 ✓", "Style prompt copied ✓", "スタイルプロンプトをコピーしました ✓", "已复制风格提示词 ✓"),
    "dlg_hex_copied": ("복사했습니다 ✓ · {hex}", "Copied ✓ · {hex}", "コピーしました ✓ · {hex}", "已复制 ✓ · {hex}"),
    "dlg_close": ("닫기", "Close", "閉じる", "关闭"),
    "dlg_sub": ("Game Art #{no} · {slug}", "Game Art #{no} · {slug}", "Game Art #{no} · {slug}", "Game Art #{no} · {slug}"),
}


def langattrs(prefix, values):
    """values = (ko, en, ja, zh) -> data-ko="..." data-en="..." ..."""
    return " ".join('%s-%s="%s"' % (prefix, l, esc(v)) for l, v in zip(("ko", "en", "ja", "zh"), values))


def item_ui(key):
    """UI[key] -> rendered KO text + lang attributes (data-ko..zh)."""
    v = UI[key]
    if isinstance(v, (list, tuple)) and len(v) == 4 and isinstance(v[0], str):
        return v[0], langattrs("data", v)
    return v


def build_data():
    with open(os.path.join(SRC, "manifest.json"), encoding="utf-8") as f:
        man = json.load(f)
    styles = []
    for s in man["styles"]:
        slug = s["slug"]
        x = EXTRA[slug]
        gkeys = []
        for label in s["recommended_genre"]:
            if label not in GENRE_FROM_KO:
                raise SystemExit("unknown genre label %r (%s)" % (label, slug))
            k = GENRE_FROM_KO[label]
            if k not in gkeys:
                gkeys.append(k)
        styles.append({
            "no": s["index"], "slug": slug,
            "name": {"ko": s["ko_name"], "en": s["en_name"], "ja": x["ja_name"], "zh": x["zh_name"]},
            "line": {"ko": s["one_liner"], "en": x["en_line"], "ja": x["ja_line"], "zh": x["zh_line"]},
            "prompt": s["style_prompt"],
            "genres": gkeys,
            "palette": s["palette"],
            "image": s["image"],
            "width": s.get("width", 1024), "height": s.get("height", 1024),
        })
    return man, styles


def chip(key, label4, n, on=False):
    return ('<button type="button" class="tk-chipbtn%s" data-ga-filter="%s" aria-pressed="%s"><span %s>%s</span><b>%s</b></button>'
            % (" is-on" if on else "", esc(key), "true" if on else "false", langattrs("data", label4), esc(label4[0]), n))


def card_html(it, genre_labels):
    slug = it["slug"]
    name4 = (it["name"]["ko"], it["name"]["en"], it["name"]["ja"], it["name"]["zh"])
    line4 = (it["line"]["ko"], it["line"]["en"], it["line"]["ja"], it["line"]["zh"])
    genres_attr = " ".join(it["genres"])
    genre_chips = []
    for g in it["genres"]:
        gl = GENRES[g]
        genre_chips.append('<span class="tk-chip" data-genre="%s" %s>%s</span>' % (esc(g), langattrs("data", gl), esc(gl[0])))
    pal = []
    for hx in it["palette"]:
        pal.append('<button type="button" class="ga-sw" data-hex="%s" style="--c:%s" title="%s" aria-label="%s"><i aria-hidden="true"></i><code>%s</code></button>'
                   % (esc(hx), esc(hx), esc(hx), esc(UI["pal_copy_aria"][0].format(hex=hx)), esc(hx)))
    search_parts = [slug, it["prompt"], " ".join(it["palette"])]
    search_parts += list(name4) + list(line4)
    for g in it["genres"]:
        search_parts += list(GENRES[g])
    search = " ".join(search_parts).lower()
    eager = it["no"] <= 5
    alt = "%s — %s · © 2026 DX Studio" % (it["name"]["ko"], it["name"]["en"])
    thumb_aria4 = tuple(UI["thumb_aria"][i].format(name=name4[i]) for i in range(4))
    return f'''<article class="tk-card ga-card" id="ga-{esc(slug)}" data-id="{esc(slug)}" data-no="{it["no"]}" data-genres="{esc(genres_attr)}" data-search="{esc(search)}">
<button type="button" class="ga-thumb" data-open="ga" data-id="{esc(slug)}" aria-label="{esc(thumb_aria4[0])}" {langattrs("data-aria", thumb_aria4)}>
<img src="{IMG_BASE}{esc(it["image"])}" alt="{esc(alt)}" width="{it["width"]}" height="{it["height"]}" loading="{"eager" if eager else "lazy"}" decoding="async">
<span class="ga-no" aria-hidden="true">{it["no"]:02d}</span>
<span class="ga-zoom" aria-hidden="true" {langattrs("data", UI["card_big"])}>{esc(UI["card_big"][0])}</span>
</button>
<div class="ga-body">
<h3 class="tk-title ga-title" {langattrs("data", name4)}>{esc(name4[0])}</h3>
<p class="ga-line" {langattrs("data", line4)}>{esc(line4[0])}</p>
<div class="tk-chips ga-genres">{"".join(genre_chips)}</div>
<div class="ga-pal" role="group" aria-label="{esc(UI["pal_aria"][0])}" {langattrs("data-aria", UI["pal_aria"])}>{"".join(pal)}</div>
<div class="tk-actions">
<button type="button" class="tk-btn tk-btn-pri" data-copy="prompt" data-id="{esc(slug)}" {langattrs("data", UI["card_copy"])}>{esc(UI["card_copy"][0])}</button>
<button type="button" class="tk-btn tk-btn-ghost" data-open="ga" data-id="{esc(slug)}" {langattrs("data", UI["card_big"])}>{esc(UI["card_big"][0])}</button>
</div>
<p class="ga-cc" {langattrs("data", UI["cc"])}>{esc(UI["cc"][0])}</p>
</div>
</article>'''


def main():
    man, styles = build_data()
    n = len(styles)
    assert n == 20, n

    # genre counts
    counts = {}
    for it in styles:
        for g in it["genres"]:
            counts[g] = counts.get(g, 0) + 1
    order = sorted(counts, key=lambda k: (-counts[k], list(GENRES).index(k)))
    filters = chip("all", UI["all"], n, True) + "".join(chip(g, GENRES[g], counts[g]) for g in order)
    cards = "\n".join(card_html(it, GENRES) for it in styles)

    count_attrs = " ".join('data-count-%s="%s"' % (l, esc(v)) for l, v in zip(("ko", "en", "ja", "zh"), UI["count"]))
    hero_stats = "".join(
        '<div><strong>%s</strong><span %s>%s</span></div>' % (num, langattrs("data", lbl), esc(lbl[0]))
        for num, lbl in UI["stats"])
    pagelang = lambda key, attr="data": langattrs(attr, UI[key])

    title_ko = "게임 아트 스타일 20종 — 게임 일러스트·5색 팔레트·복사용 영문 프롬프트 | DX STUDIO"
    desc_ko = ("인디 게임 미학 20종을 1024×1024 일러스트로 정리한 게임 아트 스타일 레퍼런스. 픽셀 아트·수채화 동화·셀셰이딩·"
               "로폴리·복셀·사이버펑크·다크 판타지·스테인드글라스까지 — 각 스타일의 5색 컬러 팔레트(HEX)와 복사용 영문 "
               "스타일 프롬프트를 원클릭으로 복사하세요. 이미지 © 2026 DX Studio (무단 재배포 금지).")
    keywords = ("게임 아트 스타일, 게임 일러스트, 게임 아트 프롬프트, 게임 컨셉 아트, 2D 게임 아트, 픽셀 아트, 도트 RPG, "
                "수채화 동화, 셀셰이딩, 로폴리, 아이소메트릭, 복셀, 사이버펑크 네온, 다크 판타지, 수묵화, 종이공예, 점토, "
                "신스웨이브, 누아르, 치비, 솔라펑크, 스테인드글라스, AI 게임 아트, game art styles, game art prompts, "
                "game illustration, AI image prompt")

    ld_page = {
        "@context": "https://schema.org", "@type": "CollectionPage",
        "name": "게임 아트 스타일 20종 — 게임 일러스트·5색 팔레트·복사용 영문 프롬프트",
        "url": URL, "description": desc_ko, "inLanguage": ["ko", "en", "ja", "zh"],
        "isPartOf": {"@type": "WebSite", "name": "DX STUDIO", "url": S.SITE + "/"},
        "publisher": {"@type": "Organization", "name": "DX STUDIO", "url": S.SITE + "/"},
        "license": URL + "#license", "copyrightHolder": {"@type": "Organization", "name": "DX STUDIO"},
        "copyrightYear": 2026, "copyrightNotice": LICENSE_LINE,
        "mainEntity": {
            "@type": "ItemList", "numberOfItems": n,
            "itemListElement": [
                {"@type": "ListItem", "position": i + 1, "name": it["name"]["ko"],
                 "url": URL + "#ga-" + it["slug"],
                 "image": S.SITE + IMG_BASE + it["image"]}
                for i, it in enumerate(styles)
            ],
        },
    }
    ld_crumb = {
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "DX STUDIO", "item": S.SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Styles — DESIGN.md", "item": S.SITE + "/styles/"},
            {"@type": "ListItem", "position": 3, "name": "게임 아트 스타일 20종", "item": URL},
        ],
    }

    hero = f'''<section class="tk-hero ga-hero">
<div class="tk-hero-copy">
<p class="tk-eyebrow">{esc(UI["eyebrow"])}</p>
<h1 {pagelang("h1")}>{esc(UI["h1"][0])}</h1>
<p class="tk-lede" data-i18n-html="1" {pagelang("lede")}>{UI["lede"][0]}</p>
<a class="tk-quote-link" href="/styles/" {pagelang("back")}>{esc(UI["back"][0])}</a>
</div>
<div class="tk-stats" aria-hidden="true">
{hero_stats}
</div>
</section>'''

    panel = f'''<section class="tk-panel ga-panel" data-panel="ga" id="panel-ga" role="tabpanel" aria-label="게임 아트 스타일">
<div class="tk-toolbar">
<div class="tk-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
<input type="search" data-ga-search placeholder="{esc(UI["ph"][0])}" aria-label="{esc(UI["search_aria"][0])}" autocomplete="off" spellcheck="false" {pagelang("ph", "data-ph")} {pagelang("search_aria", "data-aria")}><kbd>/</kbd></div>
<div class="tk-filters" data-ga-filters role="group" aria-label="장르" {pagelang("genre_label", "data-aria")}>{filters}</div>
</div>
<div class="tk-resultbar"><span data-ga-count role="status" {count_attrs}>{esc(UI["count"][0].replace("{n}", str(n)))}</span><button type="button" class="tk-reset" data-ga-reset hidden {pagelang("reset")}>{esc(UI["reset"][0])}</button></div>
<div class="tk-grid ga-grid" data-ga-grid>
{cards}
</div>
<div class="tk-empty" data-ga-empty hidden><div class="tk-empty-icon" aria-hidden="true">⌕</div><h3 {pagelang("empty_t")}>{esc(UI["empty_t"][0])}</h3><p {pagelang("empty_b")}>{esc(UI["empty_b"][0])}</p><button type="button" data-ga-reset {pagelang("reset")}>{esc(UI["reset"][0])}</button></div>
</section>'''

    license_box = f'''<section class="ga-license" id="license" aria-label="저작권 및 라이선스">
<p class="ga-license-line"><strong>{esc(LICENSE_LINE)}</strong></p>
<p class="ga-license-help" {pagelang("license_help")}>{esc(UI["license_help"][0])}</p>
</section>'''

    attr_html = f'''<div class="tk-attr-src">
<p><strong>게임 아트 스타일 20종 (이미지 20장 · 1024×1024 JPEG)</strong> — <span>© 2026 DX Studio</span></p>
<p><strong>Images non-redistributable (무단 재배포 금지)</strong> — 이미지 원본 그대로의 재배포·재업로드·다른 사이트나 유료 팩으로의 게재를 허용하지 않습니다.</p>
<p><strong>Style prompt text free to use with attribution</strong> — 스타일 프롬프트 문구는 출처(DX STUDIO · <a href="{URL}">dxstudio.dev/styles/game-art/</a>)를 표기하면 자유롭게 사용할 수 있습니다.</p>
<p>생성: 2026-12-25 · Kolbo.AI Seedream 5.0 Flash (2K, 1:1) · 전부 SFW · 글자·로고·특정 게임 IP 없음. 배포용 JPEG 우하단에는 <code>© DX Studio</code> 워터마크가 들어가며, 무워터마크 고해상도 원본은 공개하지 않습니다.</p>
</div>'''
    attr = S.attribution(
        "저작권 · 라이선스",
        "게임 아트 스타일 20종 일러스트는 DX STUDIO가 직접 생성·검수한 SFW 이미지입니다. 아래 조건을 지켜 사용해 주세요.",
        attr_html,
        extra_html='<p class="tk-meta">The 20 images are © 2026 DX Studio and are non-redistributable. The English style prompt text is free to use with attribution to DX STUDIO — <a href="%s">dxstudio.dev/styles/game-art/</a>.</p>' % URL,
    )

    cta = S.cta(
        "game-art",
        '<span data-ko="이 게임 아트 스타일로 웹게임·앱 제작" data-en="Turn this game art style into a web game or app" data-ja="このゲームアートスタイルでWebゲーム・アプリ制作" data-zh="用这款游戏美术风格制作网页游戏或 App">이 게임 아트 스타일로 웹게임·앱 제작</span>',
        '<span data-ko="게임 아트 방향이 정해졌습니다. DX STUDIO가 웹게임·스토어 앱·원페이지 홈페이지 제작(5만 원~)과 견적 문의, 해외 런칭은 LaunchDesk까지 맡습니다." data-en="The art direction is set. DX STUDIO builds web games, store apps and a one-page site from $49, full web/app builds by quote, and LaunchDesk handles the global launch." data-ja="アートの方向性は決まりました。DX STUDIOがWebゲーム・ストアアプリ・1ページサイト制作（5万ウォン〜）、見積もり相談、海外ローンチはLaunchDeskまで担当します。" data-zh="美术方向已定。DX STUDIO 承接网页游戏、上架 App 与一页官网（5 万韩元起），整套网页·App 制作按报价，海外发布交给 LaunchDesk。">게임 아트 방향이 정해졌습니다. DX STUDIO가 웹게임·스토어 앱·원페이지 홈페이지 제작(5만 원~)과 견적 문의, 해외 런칭은 LaunchDesk까지 맡습니다.</span>',
    )

    page = f'''<!DOCTYPE html>
<html lang="ko" data-lang="ko">
<head>
{S.head(title_ko, desc_ko, URL, keywords, [ld_page, ld_crumb], "/styles/game-art/game-art.css", "/styles/game-art/game-art.js")}
</head>
<body class="tk-page ga-page">
{S.header("Game Art", "/styles/")}
{S.PROMO}
<main class="tk-main" id="main">
{hero}
{S.cross_nav("game-art")}
{panel}
{license_box}
{attr}
{cta}
</main>
{S.FOOTER}
<dialog id="tkDialog" class="tk-dialog ga-dialog" aria-labelledby="tkDialogTitle">
<div class="tk-dialog-inner">
<header class="tk-dialog-head"><div><h2 id="tkDialogTitle"></h2><p id="tkDialogSub"></p></div><button type="button" class="tk-x" data-close aria-label="닫기" data-aria-ko="닫기" data-aria-en="Close" data-aria-ja="閉じる" data-aria-zh="关闭">×</button></header>
<div class="tk-dialog-body" id="tkDialogBody"></div>
<footer class="tk-dialog-foot" id="tkDialogFoot"></footer>
</div>
</dialog>
<div id="tkToast" class="tk-toast" role="status" aria-live="polite" hidden></div>
<script type="application/json" id="gaData">{S.jd({"styles": styles, "genres": GENRES})}</script>
</body>
</html>
'''

    out_dir = os.path.join(ROOT, "styles", "game-art")
    os.makedirs(out_dir, exist_ok=True)
    for it in styles:
        src = os.path.join(SRC, it["image"])
        dst = os.path.join(out_dir, it["image"])
        if not os.path.exists(src):
            raise SystemExit("missing source image: " + src)
        shutil.copyfile(src, dst)
    with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(page)
    print("game-art: %d styles, %d genres, %d images -> %s (%.0f KB)" % (
        n, len(counts), len(styles), os.path.join(out_dir, "index.html"), len(page.encode("utf-8")) / 1024))


if __name__ == "__main__":
    main()

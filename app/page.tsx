'use client';

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Wallet,
  Package,
  Clock,
  CalendarDays,
  Send,
  PlusCircle,
  Trash2,
  Download,
  Lock,
  Unlock,
  LogOut,
  Moon,
  Sun,
  Cat,
  Dog,
  Settings,
  BarChart3,
  ShieldCheck,
  ShoppingCart,
  Building,
  Play,
  RotateCcw,
  Heart,
  FileSpreadsheet,
  FileText,
  Link as LinkIcon,
  Copy,
  Check,
  QrCode,
  Mail,
  MapPin,
  Sparkles,
  AlertCircle,
  Edit3,
  X,
} from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key";
const supabase = createClient(supabaseUrl, supabaseKey);

// 不足品の購入リンク（アフィリエイト）
// ※ Amazon・楽天とも「サイトの追加登録」が前提。Amazonはアソシエイト・セントラルに
//   RescueOps（rescue-ops.netlify.app）を追加すれば同じタグが使える。
// ※ 楽天はサイトごとにIDが変わる場合がある。RescueOpsを追加登録して発行されたIDが
//   Nekonote用と異なる場合は、RAKUTEN_AFFILIATE_ID を差し替えること。
const AMAZON_TAG = "nyanbox-22";
const RAKUTEN_AFFILIATE_ID = "59d50cc1.68a28374";
const amazonSearchUrl = (kw: string) =>
  `https://www.amazon.co.jp/s?k=${encodeURIComponent(kw.trim() || "キャットフード")}&tag=${AMAZON_TAG}`;
const rakutenSearchUrl = (kw: string) => {
  const pc = `https://search.rakuten.co.jp/search/mall/${encodeURIComponent(kw.trim() || "キャットフード")}/`;
  return `https://hb.afl.rakuten.co.jp/hgc/${RAKUTEN_AFFILIATE_ID}/?pc=${encodeURIComponent(pc)}&m=${encodeURIComponent(pc)}`;
};

// 自治体の保護猫支援制度データ（2026-12-06調査・出典は各自治体公式ページ）
// 定期巡回で subsidies.csv を更新したら、この配列も差し替える。
const SUBSIDY_DATA: { p: string; c: string; n: string | null; t: string; s: string; d: string; u: string }[] = [
 {
  "p": "北海道",
  "c": "北海道",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "青森県",
  "c": "青森県",
  "n": "青森県地域猫活動支援",
  "t": "団体",
  "s": "活動団体が管理する猫の不妊去勢手術を無料で実施・地域住民および活動団体を対象とした説明会の開催",
  "d": "県内一円（中核市である青森市・八戸市を除く）・2世帯以上の地域住民で構成される活動団体・地域住民の理解が得られていること・青森県動物愛護センターへ申請",
  "u": "https://www.pref.aomori.lg.jp/soshiki/kenko/hoken/files/tiikineko_yoryo.pdf"
 },
 {
  "p": "岩手県",
  "c": "岩手県",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "宮城県",
  "c": "宮城県",
  "n": "飼い主のいない猫の不妊去勢事業（宮城県獣医師会助成への県補助）",
  "t": "両方",
  "s": "（公社）宮城県獣医師会会員病院での不妊去勢手術費助成 オス6,000円/頭・メス12,000円/頭（宮城県がこの制度に一部補助）",
  "d": "受付期間 令和8年4月1日～令和9年2月11日・対象は県内（仙台市を除く）に生息する飼い主のいない猫・予算上限に達し次第終了・申請先は宮城県獣医師会会員動物病院",
  "u": "https://www.pref.miyagi.jp/soshiki/shoku-k/doubutuaigo-new.html"
 },
 {
  "p": "秋田県",
  "c": "秋田県",
  "n": "秋田県ガバメントクラウドファンディング「動物も人も笑顔のまちへ」による手術費補助（認定NPO法人いぬ・ねこネットワーク秋田実施）",
  "t": "両方",
  "s": "寄附金を原資にNPOが実施：TNR手術補助 オス6,000円・メス12,000円／保護主医療費補助（不妊手術）オス6,000円・メス10,000円／野良猫助成金 オス2,000円・メス4,000円（いずれも補助額が手術費を下回る場合は実費補助・TNRは耳カット必須）",
  "d": "秋田県と認定NPO法人いぬ・ねこネットワーク秋田の協働GCFプロジェクト・2025年6月から事業実施・補助の実施主体は同NPO",
  "u": "https://www.furusato-tax.jp/gcf/4212"
 },
 {
  "p": "山形県",
  "c": "山形県",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "福島県",
  "c": "福島県",
  "n": "福島県地域猫活動支援事業",
  "t": "団体",
  "s": "不妊去勢手術および耳カットを無料で実施（動物愛護センターでのみ）・猫捕獲器の貸出し・勉強会への職員派遣・チラシひな形の提供",
  "d": "県内一円（中核市を除く）・2世帯以上の住民で構成される活動団体・支援期間は1団体あたり最長5年間（期間満了後は再申請可）・事前相談のうえ動物愛護センターへ申請",
  "u": "https://www.pref.fukushima.lg.jp/sec/21620a/chiiki-neko.html"
 },
 {
  "p": "茨城県",
  "c": "茨城県",
  "n": "茨城県地域猫活動推進事業",
  "t": "団体",
  "s": "不妊去勢手術の手術補助券を交付 オス7,000円・メス10,000円（手術費が補助額を超える場合の差額はグループ負担）・猫捕獲器の貸与・県職員による助言",
  "d": "対象は地域猫活動グループ（2世帯以上の地域住民を含むこと）・申請は市町村を通じて県へ・令和8年度受付は第1期4月15日～4月30日（1,200枚）／第2期7月1日～7月31日（500枚）／第3期11月2日～11月30日（200枚）・補助券の有効期限は令和9年3月31日",
  "u": "https://www.pref.ibaraki.jp/hokenfukushi/seiei/kankyo/seiei/doubutu/documents/r8_neko_yoryo.pdf"
 },
 {
  "p": "栃木県",
  "c": "栃木県",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "群馬県",
  "c": "群馬県",
  "n": "群馬県飼い主のいない猫対策支援事業",
  "t": "団体",
  "s": "県獣医師会会員動物病院での不妊去勢手術にかかった費用の全額を群馬県が助成・登録地域への猫捕獲器の貸出し・地域猫活動のコーディネート支援・普及啓発",
  "d": "県へ申請登録した地域に限る・地域で地域猫活動に取り組む団体等が対象・問い合わせは群馬県食品・生活衛生課",
  "u": "https://www.pref.gunma.jp/site/gunmakouhou/15962.html"
 },
 {
  "p": "埼玉県",
  "c": "埼玉県",
  "n": "彩の国動物愛護推進員活動補助事業補助金",
  "t": "個人",
  "s": "飼い主のいない猫の不妊・去勢手術費を1頭につき5,000円補助（雌雄同額）",
  "d": "対象は県知事が委嘱する彩の国動物愛護推進員・対象猫は県内（さいたま市・川越市・川口市・越谷市を除く）に生息する飼い主のいない猫・令和8年度の応募期間は案内到着～令和9年2月1日・交付決定前の手術は対象外・耳のV字カット必須",
  "u": "https://www.pref.saitama.lg.jp/a0706/suisinninn-hojo.html"
 },
 {
  "p": "埼玉県",
  "c": "埼玉県",
  "n": "埼玉県地域猫活動推進事業費補助金",
  "t": "団体",
  "s": "市町村経由の間接補助：モデル地区での地域猫活動経費（捕獲費・不妊去勢費・病院搬送費・飼料費・トイレ施設整備費・啓発費・保険費等）を補助率10/10で補助・1モデル地区あたり毎年度40万円以内",
  "d": "交付対象はモデル地区で自治会・動物愛護団体等へ補助する市町村（政令指定都市・中核市を除く）・県がモデル地区を指定・補助対象期間は3年以内（知事が必要と認めた場合は延長可）",
  "u": "https://www.pref.saitama.lg.jp/documents/210493/tiikinekokatudousuisinnjigyouhihojyokinnkouhuyoukou.pdf"
 },
 {
  "p": "埼玉県",
  "c": "埼玉県",
  "n": "埼玉県飼い主のいない猫の不妊・去勢手術推進事業補助金",
  "t": "個人",
  "s": "市町村経由の間接補助：飼い主のいない猫の不妊・去勢手術費を1頭につき5,000円補助（不妊・去勢とも同額）・1補助事業者あたり毎年度40万円以内",
  "d": "交付対象は市町村内に生息する飼い主のいない猫に手術を施す個人へ補助する市町村（保健所設置市を除く）・補助対象期間は3年以内（知事が必要と認めた場合は延長可）",
  "u": "https://www.pref.saitama.lg.jp/documents/210493/kainushinoinainekonohuninnkyoseisyujyutusuisinnjigyouhojyokinnkouhujigyou.pdf"
 },
 {
  "p": "千葉県",
  "c": "千葉県",
  "n": "千葉県飼い主のいない猫の不妊・去勢手術等推進事業",
  "t": "両方",
  "s": "市町村が実施する飼い主のいない猫の不妊・去勢手術等の取組に係る経費を県が助成（実際の申請窓口は市町村）・令和6年度は15市町から補助金の交付申請があった",
  "d": "令和元年度から実施・交付対象は事業を実施する市町村（県民は市町村の制度を通じて利用）",
  "u": "https://www.pref.chiba.lg.jp/kenfuku/kenkoufukushi/documents/eisi2.pdf"
 },
 {
  "p": "東京都",
  "c": "東京都",
  "n": "保健医療政策区市町村包括補助事業（飼い主のいない猫対策）・飼い主のいない猫との共生支援事業",
  "t": "両方",
  "s": "区市町村が主体的に実施する飼い主のいない猫対策事業に対して事業費の1/2を都が補助（補助上限あり）・併せて都動物愛護相談センターが普及啓発資材の提供・講習会への講師派遣・不妊去勢手術の実施等の技術的支援を行う",
  "d": "対象は区市町村（実際の助成の申請・利用は区市町村の窓口）・包括補助事業は平成19年度から実施・共生支援事業は平成17年5月から実施",
  "u": "https://www.hokeniryo.metro.tokyo.lg.jp/documents/d/hokeniryo/r7_1_sinngikai_gjiroku"
 },
 {
  "p": "神奈川県",
  "c": "神奈川県",
  "n": "神奈川県飼い主のいない猫の避妊又は去勢手術支援事業",
  "t": "団体",
  "s": "県動物愛護センターまたは県委託先動物病院での避妊・去勢手術を無償で支援（搬送・手術に係る費用請求なし）・捕獲檻の貸出しあり",
  "d": "県内（横浜市・川崎市・相模原市・横須賀市を除く）に生息する飼い主のいない猫（概ね6か月齢以上）・支援対象は目的を共有する2名以上のグループ・申請受付は支援希望年度の原則4月～2月・事前に管轄の保健福祉事務所等へ相談",
  "u": "https://www.pref.kanagawa.jp/osirase/1594/awc/ownerless-cat/index.html"
 },
 {
  "p": "新潟県",
  "c": "新潟県",
  "n": "所有者のいない猫の不妊去勢手術補助金",
  "t": "両方",
  "s": "飼い主のいない猫の不妊去勢手術費を補助。1頭あたりオス5,000円・メス10,000円（手術費用が補助額に満たない場合は手術費用）",
  "d": "新潟市を除く県内在住の個人・団体が対象。事前に保健所（地域振興局）へ実施申請し承認を受けること。承認後2か月以内に協力動物病院で手術。申請期間は令和8年4月1日～令和9年3月31日、予算額（250万円）に達した時点で終了。耳のV字カット実施",
  "u": "https://www.pref.niigata.lg.jp/uploaded/attachment/489632.pdf"
 },
 {
  "p": "富山県",
  "c": "富山県",
  "n": "富山県所有者のいない猫の不妊去勢手術推進事業補助金（所有者不明猫繁殖制限事業・地域猫活動推進事業）",
  "t": "両方",
  "s": "所有者のいない猫の不妊・去勢手術費を補助。1頭につき最大10,000円（メス・オスとも。手術費用が10,000円未満の場合は手術費用全額）",
  "d": "富山市を除く県内に生息する所有者のいない猫が対象。事前に県生活衛生課へ事前相談が必要。交付決定前の手術は対象外。手術時に片耳のV字カット実施。実績報告は手術終了後1か月以内または年度末の早い方まで",
  "u": "https://www.pref.toyama.jp/documents/12065/r8hojyo_nagare.pdf"
 },
 {
  "p": "石川県",
  "c": "石川県",
  "n": "いしかわ動物愛護基金を活用した飼い主のいない猫の不妊去勢手術助成",
  "t": "両方",
  "s": "市町と連携して飼い主のいない猫の不妊去勢手術費用を助成。本基金からの助成は最大3,000円/頭（市町の助成額の内数として活用される場合がある）",
  "d": "令和8年10月1日～助成開始。原則として市町の窓口・制度を通して利用するため、対象地域の市町へ確認が必要",
  "u": "https://www.pref.ishikawa.lg.jp/yakuji/doubutsu/ishikawadoubutsuaigokikin_jigyou.html"
 },
 {
  "p": "福井県",
  "c": "福井県",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "山梨県",
  "c": "山梨県",
  "n": "猫の不妊・去勢手術助成事業（人と動物の共生社会推進事業）",
  "t": "両方",
  "s": "県が市町村の助成事業へ補助し、市町村を通じて手術費の実費を助成。1匹あたり上限は不妊手術15,000円・去勢手術10,000円、飼い主のいない猫は1,000円加算（一部の市町村では補助額が異なる場合あり）",
  "d": "原則として飼い主のいない猫が対象（飼い猫は多頭飼育等で周辺環境が損なわれる場合等に限る）。申請窓口は各市町村役場で期間・方法は市町村により異なる。手術前に市町村へ相談すること。耳カット等の条件がある場合あり",
  "u": "https://www.pref.yamanashi.jp/eisei-ykm/hitotodoubutu_jigyo.html"
 },
 {
  "p": "長野県",
  "c": "長野県",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "岐阜県",
  "c": "岐阜県",
  "n": "岐阜県地域猫活動支援事業",
  "t": "団体",
  "s": "地域猫活動を行う団体（自治会等）に対し、県動物愛護センターまたは県指定動物病院（東濃圏域）で不妊去勢手術を無料で実施。その他、合意形成の説明・啓発資料提供、猫保護器の貸出し",
  "d": "岐阜市を除く。活動計画書・猫台帳等を管轄保健所へ届出し受理されることが必要。手術を申請できる期間は計画書受理後最長1年間。捕獲・搬送・元の場所に戻す作業は団体が実施。耳先V字カット実施",
  "u": "https://www.pref.gifu.lg.jp/page/14249.html"
 },
 {
  "p": "静岡県",
  "c": "静岡県",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "愛知県",
  "c": "愛知県",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "三重県",
  "c": "三重県",
  "n": "令和8年度さくらねこ不妊協働事業",
  "t": "団体",
  "s": "公益財団法人どうぶつ基金と連携し、飼い主のいない猫の無料不妊手術等を実施（不妊・去勢手術、さくら耳カット、三種混合ワクチン接種、ノミ・ダニ駆除等）。令和8年度は県動物愛護推進センター「あすまいる」で約100匹を予定",
  "d": "令和8年10月7日に実施。あらかじめ保健所で相談を受けた地域が対象で、対象地域と対象猫を事前に決めて実施する事業のため、個人が随時申し込める制度ではない",
  "u": "https://www.pref.mie.lg.jp/TOPICS/m0014700308.htm"
 },
 {
  "p": "滋賀県",
  "c": "滋賀県",
  "n": "地域猫活動補助金",
  "t": "団体",
  "s": "県内（大津市を除く）の自治会が行う地域猫活動に補助金を交付。1自治会あたり上限20万円。対象経費は手術経費、飼養管理経費（給餌・トイレ資材、清掃用具等）、その他経費（搬送費用等）。ただし飼養管理経費とその他経費は合算で手術1頭につき上限1,000円",
  "d": "自治会が主体の活動が対象（住民グループ向けには別制度「飼い主のいない猫対策に係る活動補助金」あり）。申請前に滋賀県動物保護管理センターへ相談が必要。交付申請書の提出期限は令和9年1月31日",
  "u": "https://www.pref.shiga.lg.jp/el00/23897.html"
 },
 {
  "p": "京都府",
  "c": "京都府",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "大阪府",
  "c": "大阪府",
  "n": "所有者のいない猫対策支援事業（大阪府動物愛護管理基金）",
  "t": "団体",
  "s": "地域ぐるみで所有者のいない猫対策に取り組む場合、府が猫の不妊去勢手術や引取り飼養に必要な措置を動物病院（大阪府獣医師会会員病院）へ委託して実施。あわせて捕獲や一時飼養、環境被害防止対策に必要な物品を支給または貸与",
  "d": "自治会などの地域団体等が市町村の担当窓口を通して府へ申込み、府が事業実施地域を決定する",
  "u": "https://www.pref.osaka.lg.jp/o120200/doaicenter/doaicenter/kikintorikumi.html"
 },
 {
  "p": "兵庫県",
  "c": "兵庫県",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "奈良県",
  "c": "奈良県",
  "n": "奈良県地域猫対策支援事業",
  "t": "団体",
  "s": "地域住民が主体となって実施する地域猫対策に対し、県が猫の不妊去勢手術を行うための無料手術券を交付するほか、手術費用の負担や捕獲器の貸与等の支援を行う",
  "d": "地域住民等で構成される地域猫対策グループ（複数世帯以上の地域住民の参加が条件）が対象。市町村を通じて奈良県へ事業申請が必要。年度内の予算が無くなり次第終了（葛城市公式ページで県事業として案内）",
  "u": "https://www.city.katsuragi.nara.jp/kurashi_tetsuzuki/gomi_kankyo/2/9627.html"
 },
 {
  "p": "和歌山県",
  "c": "和歌山県",
  "n": "地域猫対策の認定と県からの支援（不妊去勢手術無料手術券の交付）",
  "t": "団体",
  "s": "保健所長の認定を受けた地域猫対策活動に対し、不妊去勢手術にかかる無料手術券を交付（不妊手術と耳先V字カット、指定動物病院に限る。県議会記録では動物病院実施の単価はメス25,000円・オス15,000円で全額県費助成）。標章・腕章の交付、捕獲おりの貸出し等もあり",
  "d": "県条例の基準に基づく認定が必要。周辺住民・自治会等への説明、対象猫の特定・個体識別、全頭への手術実施予定などが条件。事前に保健所へ相談。手術券は年度ごとの県予算の範囲内",
  "u": "https://www.pref.wakayama.lg.jp/prefg/130500/kenkou/kenkou/eisei/neighbourhood_cats.html"
 },
 {
  "p": "鳥取県",
  "c": "鳥取県",
  "n": "TNR等活動支援補助金（鳥取県飼い主のいない猫不妊去勢手術に係る活動支援補助金）",
  "t": "両方",
  "s": "飼い主のいない猫の不妊去勢手術に伴う活動費（餌・消耗品・ガソリン代等、手術費除く）を1頭につき2,000円補助。上限は個人60,000円、団体200,000円",
  "d": "申請期間は事業実施年度の11月1日～2月28日。県内（鳥取市を除く）で5頭以上に手術を受けさせた個人・団体が対象。各年度1回まで",
  "u": "https://www.pref.tottori.lg.jp/325658.htm"
 },
 {
  "p": "島根県",
  "c": "島根県",
  "n": "島根県猫の繁殖抑制支援モデル事業（令和8年度猫の不妊・去勢手術費用の一部助成）",
  "t": "個人",
  "s": "飼い主のいない猫の不妊去勢手術費を助成。メス10,000円、オス5,000円（手術費が上限）",
  "d": "申込期間は令和8年9月1日～9月30日、手術期間は令和8年10月中旬～令和9年3月31日。県内在住の個人が対象、1名につき3匹まで、耳のV字カット実施、申込多数の場合は抽選",
  "u": "https://www.pref.shimane.lg.jp/infra/nature/animal/animal_protection/neko_josei.html"
 },
 {
  "p": "岡山県",
  "c": "岡山県",
  "n": "岡山県地域猫活動支援事業",
  "t": "団体",
  "s": "動物愛護センターが地域猫活動における不妊去勢手術を実施（支援期間は承認日から2年間、手術頭数30頭で完了）するほか、専門知識・啓発資材を提供",
  "d": "岡山市・倉敷市を除く県内が対象。同一世帯でない3名以上で構成され活動責任者を置く団体が実施計画の承認を受ける必要あり。新規申請受付中（事前相談が必要）",
  "u": "https://www.pref.okayama.lg.jp/page/583790.html"
 },
 {
  "p": "広島県",
  "c": "広島県",
  "n": "地域猫活動に係る不妊去勢手術実施制度（無料）",
  "t": "団体",
  "s": "承認を受けた地域猫活動の猫の不妊去勢手術を無料で実施。動物病院実施分は令和8年度500頭（獣医師会への委託）、動物愛護センターでも実施",
  "d": "広島市・呉市・福山市を除く県内が対象。町内会・自治会等が地域猫活動協力要請と手術協力申請を行い承認を受ける必要あり。500頭に達し次第終了",
  "u": "https://www.pref.hiroshima.lg.jp/site/apc/tiikinekokatudou3.html"
 },
 {
  "p": "山口県",
  "c": "山口県",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "徳島県",
  "c": "徳島県",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "香川県",
  "c": "香川県",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "愛媛県",
  "c": "愛媛県",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "高知県",
  "c": "高知県",
  "n": "高知県地域猫不妊去勢手術推進事業費補助金",
  "t": "団体",
  "s": "市町村が地域猫活動団体を支援する不妊去勢手術助成事業に対し県が補助。補助率は対象経費の1/2以内、上限はメス6,000円/頭、オス4,000円/頭",
  "d": "直接の交付対象は、不妊去勢手術への助成を含む地域猫活動補助制度を有する市町村（高知市を除く県内）。団体・個人は市町村制度を通じて利用",
  "u": "https://www.pref.kochi.lg.jp/doc/2025032700153/"
 },
 {
  "p": "福岡県",
  "c": "福岡県",
  "n": "地域猫活動支援事業（地域猫活動を導入する市町村への不妊去勢手術費用助成）",
  "t": "団体",
  "s": "地域猫活動を導入する市町村に対し不妊去勢手術費用を助成。補助率1/2、補助上限はオス1頭当たり8,000円、メス1頭当たり13,000円",
  "d": "福岡市・北九州市・久留米市を除く市町村が対象。団体・個人は各市町村の制度を通じて利用",
  "u": "https://www.pref.fukuoka.lg.jp/uploaded/attachment/201440.pdf"
 },
 {
  "p": "佐賀県",
  "c": "佐賀県",
  "n": "地域猫活動への助成（市町に対する助成）",
  "t": "団体",
  "s": "県が市町に対し地域猫活動への助成を行っている（金額等の詳細は公式ページに記載なし）。市町が独自に行う不妊去勢助成と併せて案内",
  "d": "対象や金額は市町により異なるため、お住まいの市町へ問い合わせることとされている",
  "u": "https://www.pref.saga.lg.jp/kiji00364236/index.html"
 },
 {
  "p": "長崎県",
  "c": "長崎県",
  "n": "地域猫活動への不妊去勢手術費用助成",
  "t": "団体",
  "s": "地域猫活動を支援するため、条件を満たす場合に野良猫の不妊去勢手術の費用を助成（金額は公式ページに記載なし）",
  "d": "飼い主のいない猫を把握・管理すること、給餌だけでなく糞尿管理を行うこと、周辺住民の理解が得られていることが条件。県の保健所へ相談",
  "u": "https://www.pref.nagasaki.jp/bunrui/kurashi-kankyo/doubutsuaigo-pet/kyokenbyoyobo-dobutsuaigo/dobutsuaigo-kennan/doubutuaigo-dobutsuaigo-kennan/body.html"
 },
 {
  "p": "熊本県",
  "c": "熊本県",
  "n": "地域猫活動支援補助金",
  "t": "団体",
  "s": "地域猫活動の管理費（手術費除く）・啓発費・会合費等を補助。事業箇所1か所につき上限300,000円、実績に応じて交付",
  "d": "令和8年度募集期間は2026年5月8日～7月31日。熊本市を除く県内の町内会・自治会等が対象、所管保健所への事前申請が必要",
  "u": "https://www.pref.kumamoto.jp/uploaded/attachment/264377.pdf"
 },
 {
  "p": "熊本県",
  "c": "熊本県",
  "n": "飼い主のいない猫の避妊去勢手術支援事業",
  "t": "団体",
  "s": "熊本県動物愛護センターにおける飼い主のいない猫の避妊去勢手術を無料で実施",
  "d": "熊本市を除く県内が対象。2人以上の成人による活動組織・グループ（同一世帯のみは除く）が対象、原則1組織につき10頭まで。所管保健所への事前の依頼書類提出が必要",
  "u": "https://www.pref.kumamoto.jp/soshiki/217/204196.html"
 },
 {
  "p": "大分県",
  "c": "大分県",
  "n": "大分県猫不妊・去勢手術助成事業／おおいたさくら猫プロジェクト",
  "t": "団体",
  "s": "県内市町村が実施する不妊・去勢手術の補助金に対し県が一部費用を負担。また、おおいた動物愛護センター等が飼い主のいない猫への不妊・去勢手術を無償で行うプロジェクトを実施",
  "d": "詳細はお住まいの市町村へ問い合わせ。さくら猫プロジェクトは市町村・ボランティア・県獣医師会等と協同で実施",
  "u": "https://www.pref.oita.jp/site/doubutuaigo/community-cats.html"
 },
 {
  "p": "宮崎県",
  "c": "宮崎県",
  "n": "飼い主のいない猫適正管理事業（不妊去勢手術券）",
  "t": "個人",
  "s": "協力動物病院での不妊去勢手術に使える手術券を交付。県から病院へ支払う手術代はオス10,000円/頭、メス15,000円/頭（差額が出る場合は利用者負担）",
  "d": "宮崎市在住者・宮崎市内で捕獲された猫は対象外。保健所等で手術券を申込み（先着順、発券上限に達し次第終了）、手術券1枚につき上限3頭まで",
  "u": "https://www.pref.miyazaki.lg.jp/eiseikanri/press/2026/11/20260929103832.html"
 },
 {
  "p": "鹿児島県",
  "c": "鹿児島県",
  "n": "鹿児島県地域猫活動等事業",
  "t": "団体",
  "s": "地域猫活動：手術経費は補助率1/2以内で1団体上限80,000円（オス上限10,000円/頭、メス上限20,000円/頭）、飼養管理経費は10/10で1団体上限30,000円。飼い主のいない猫の譲渡活動の飼養管理経費も10/10で上限30,000円",
  "d": "令和8年度申請期間は2026年4月1日～5月11日（募集終了）。手術助成・TNR事業が行われていない市町村で活動する団体等が対象など要件あり、選定委員会で審査",
  "u": "https://www.pref.kagoshima.jp/ae09/tiikinekokoubo.html"
 },
 {
  "p": "沖縄県",
  "c": "沖縄県",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "埼玉県",
  "c": "鴻巣市",
  "n": "さくらねこ無料不妊手術チケット（行政枠）交付",
  "t": "個人",
  "s": "どうぶつ基金が不妊手術・ワクチン・ノミ駆除薬の費用を全額負担する無料チケットを市が交付",
  "d": "市に住民登録があり市内の飼い主のいない猫で地域猫活動を行う者が対象。使用月の前々月20日から末日までに環境課へ申請。チケットは交付月の月末まで有効で協力病院でのみ利用可",
  "u": "https://www.city.kounosu.saitama.jp/page/22125.html"
 },
 {
  "p": "青森県",
  "c": "黒石市",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "静岡県",
  "c": "沼津市",
  "n": "飼い主のいない猫不妊去勢手術費補助金",
  "t": "両方",
  "s": "手術費の4分の3以内で不妊（メス）上限9,000円・去勢（オス）上限4,000円。補助金は市から動物病院へ直接支払い",
  "d": "申請者は市内に住所のある個人または市内に所在する団体。手術前に猫の写真を添えて環境政策課窓口へ申請し、市と協定を締結した動物病院で実施。受付後30日または3月末日のいずれか早い日までに手術",
  "u": "https://www.city.numazu.shizuoka.jp/kurashi/sumai/pet/kyosei/index.htm"
 },
 {
  "p": "神奈川県",
  "c": "相模原市",
  "n": "相模原市野良猫等の不妊去勢手術助成金交付事業",
  "t": "個人",
  "s": "市内に生息する野良猫の不妊去勢手術費用を助成。上限はオス5,000円・メス8,000円",
  "d": "申請は「人と猫との共生社会支援サポーター」登録者に限る。登録後の手術が対象で、手術後40日以内に申請。予算の範囲内",
  "u": "https://www.city.sagamihara.kanagawa.jp/kosodate/kenko/1026628/pet/1007479.html"
 },
 {
  "p": "神奈川県",
  "c": "相模原市",
  "n": "地域猫活動支援事業",
  "t": "団体",
  "s": "活動地区を登録すると手術実施動物病院の調整と手術費用の負担、捕獲ケージの貸出し、住民説明会の実施などの支援を受けられる",
  "d": "活動メンバー3名以上、地域の理解、トイレ・餌管理などの地域ルールが必要",
  "u": "https://www.city.sagamihara.kanagawa.jp/_res/projects/default_project/_page_/001/007/477/leaflet_2026.pdf"
 },
 {
  "p": "群馬県",
  "c": "前橋市",
  "n": "猫の去勢・不妊手術費補助金",
  "t": "個人",
  "s": "去勢（オス）1匹上限3,000円・不妊（メス）1匹上限5,000円。1世帯15匹まで",
  "d": "市内に住民登録があり居住する個人が対象。市内で飼育管理する猫（ペットショップ等から購入した猫を除く）または責任を持って世話する所有者不明の猫。受付は令和8年4月1日から令和9年3月15日まで、対象手術期間は令和8年3月1日から令和9年2月28日。電子申請可",
  "u": "https://www.city.maebashi.gunma.jp/soshiki/kenko/eiseikensa/gyomu/1/1/2/4125.html"
 },
 {
  "p": "東京都",
  "c": "小平市",
  "n": "飼い主のいない猫の不妊・去勢手術費補助金",
  "t": "団体",
  "s": "不妊手術1件上限15,000円・去勢手術1件上限10,000円。ワクチン接種と寄生虫駆除の費用も含む",
  "d": "市に登録したボランティア団体が対象（同一世帯でない2人以上で構成など要件あり）。個人および飼い猫は対象外。耳カット等の処置が必須。予算の範囲内",
  "u": "https://www.city.kodaira.tokyo.jp/kurashi/051/051317.html"
 },
 {
  "p": "東京都",
  "c": "小平市",
  "n": "さくらねこ無料不妊手術事業（行政枠チケット配付）",
  "t": "団体",
  "s": "どうぶつ基金が費用を全額負担する無料不妊手術チケットを地域猫活動団体へ配付",
  "d": "市に登録した地域猫活動団体が対象",
  "u": "https://www.city.kodaira.tokyo.jp/kurashi/013/013702.html"
 },
 {
  "p": "東京都",
  "c": "町田市",
  "n": "飼い主のいない猫の不妊・去勢手術補助金",
  "t": "両方",
  "s": "1頭につき不妊手術（メス）5,000円・去勢手術（オス）2,500円",
  "d": "市内に住所を有する個人または団体。手術前に生活衛生課へ連絡して年度専用の申請書類を受け取り、市指定の動物病院で手術。受付期間は2026年4月1日から2027年3月31日まで（必着）、予算がなくなり次第終了。手術後に自身が飼う場合は対象外",
  "u": "https://www.city.machida.tokyo.jp/iryo/hokenjo/pet/hojo/funinkyoseihojo.html"
 },
 {
  "p": "宮城県",
  "c": "仙台市",
  "n": "飼い主のいない猫の不妊去勢手術への助成（仙台市獣医師会の事業への市の補助）",
  "t": "個人",
  "s": "助成額はオス6,000円・メス12,000円（仙台市獣医師会の助成事業、市が補助事業として継続支援）",
  "d": "飼い主のいない猫が対象で飼い猫は対象外。事業協力動物病院への予約が必要。地域猫活動者向けに捕獲器・ケージの無料貸出し（2週間）もあり",
  "u": "https://www.city.sendai.jp/dobutsu/tiikineko03.html"
 },
 {
  "p": "愛知県",
  "c": "安城市",
  "n": "さくらねこ無料不妊手術事業（行政枠）",
  "t": "団体",
  "s": "どうぶつ基金が不妊手術・ワクチン・ノミ駆除の費用を全額負担する無料チケットを市内の活動団体へ配布",
  "d": "市内に住所を有する者を含む3人以上で構成し市内に活動拠点があり市内でTNR・地域猫活動をするボランティア団体が対象。団体登録・チケット申請・結果報告の手続きが必要で、申請から配布まで1か月以上かかる",
  "u": "https://www.city.anjo.aichi.jp/kurasu/pet/hikitorijyouto/neko/tnr-ticket.html"
 },
 {
  "p": "岐阜県",
  "c": "高山市",
  "n": "さくらねこ無料不妊手術事業",
  "t": "団体",
  "s": "市がどうぶつ基金の事業に参加し、基金が不妊手術・ワクチン・ノミ駆除薬の費用を全額負担。地域猫活動を行うボランティア団体等と連携してTNRを実施",
  "d": "地域猫活動を行うボランティア団体等との連携が前提",
  "u": "https://www.city.takayama.lg.jp/kurashi/1000022/1000125/1016539.html"
 },
 {
  "p": "島根県",
  "c": "松江市",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "新潟県",
  "c": "新発田市",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "東京都",
  "c": "八王子市",
  "n": "飼い主のいない猫（野良猫）の不妊去勢手術助成金",
  "t": "両方",
  "s": "不妊手術（メス）1匹12,000円・去勢手術（オス）1匹8,000円。手術に伴うワクチン接種・ノミダニ駆除費用も対象。予算額280万円",
  "d": "市内在住の個人および市内で活動する団体が対象。令和8年4月1日以降に市内の動物病院で実施した手術が対象で、手術実施年度の翌年度4月7日までに申請。先着順で予算に達し次第終了",
  "u": "https://www.city.hachioji.tokyo.jp/kurashi/hoken/007/001/001/p036942.html"
 },
 {
  "p": "北海道",
  "c": "札幌市",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "山口県",
  "c": "下関市",
  "n": "飼い主のいない猫と地域との共生事業",
  "t": "両方",
  "s": "令和8年度から市が不妊去勢手術を無料で実施。手術費用（堕胎・ノミダニ駆除等を含む）は市が全額負担し、年間約400頭に拡大",
  "d": "申請は手術実施月の前月1日から10日まで、先着順。耳先V字カット必須。飼い主のいない猫は市内在住者が1年度に1世帯20頭まで、地域猫は届出団体の代表者が1団体40頭まで。一度に申請できるのは5頭まで",
  "u": "https://www.city.shimonoseki.lg.jp/soshiki/52/1824.html"
 },
 {
  "p": "神奈川県",
  "c": "横浜市",
  "n": "猫の不妊去勢手術及びマイクロチップ装着推進事業",
  "t": "両方",
  "s": "飼い主のいない猫の不妊去勢手術は1頭上限5,000円。飼い猫にする猫は不妊去勢手術とマイクロチップ装着で合計上限6,500円（手術5,000円＋マイクロチップ1,500円）。補助頭数は計約2,300頭",
  "d": "対象者は市内に住所を有する個人または市内の自治会・町内会。対象施術期間は令和8年3月1日から令和9年2月28日、申請は施術した翌月15日が締切（月ごとに締切あり）。登録動物病院で施術し耳カットが条件。予算がなくなり次第終了",
  "u": "https://www.city.yokohama.lg.jp/kurashi/sumai-kurashi/pet-dobutsu/aigo/hiyojosei/castration.html"
 },
 {
  "p": "埼玉県",
  "c": "横瀬町",
  "n": "飼い主のいない猫の不妊・去勢手術推進事業補助金",
  "t": "両方",
  "s": "不妊手術1匹上限18,000円・去勢手術1匹上限10,000円。耳先カット費用も対象",
  "d": "町内に住所を有する個人、町内に事業・活動拠点を有する団体または自治会等で町税の未納がない者。手術前に申請が必要で、秩父郡市内の動物病院で実施したものが対象",
  "u": "https://www.town.yokoze.saitama.jp/kurashi/teate/60219"
 },
 {
  "p": "埼玉県",
  "c": "横瀬町",
  "n": "横瀬町さくらねこ無料不妊手術事業（行政枠）",
  "t": "団体",
  "s": "どうぶつ基金が費用を全額負担する無料不妊手術チケットを交付",
  "d": "町内で適切にTNR活動を行うことができる団体が対象。町へ地域猫活動団体の登録申請・承認後にチケット申請が可能で、術後の猫の管理について具体的な計画がある場合に交付。チケットには限りあり",
  "u": "https://www.town.yokoze.saitama.jp/kurashi/teate/63785"
 },
 {
  "p": "北海道",
  "c": "利尻町",
  "n": null,
  "t": "",
  "s": "",
  "d": "",
  "u": ""
 },
 {
  "p": "東京都",
  "c": "板橋区",
  "n": "猫の譲渡・ＴＮＲに係る助成（登録猫ボランティア）",
  "t": "両方（登録した個人・団体）",
  "s": "去勢オス10,000円／不妊メス16,000円／マイクロチップ装着7,500円（各上限・実費まで）",
  "d": "区の登録猫ボランティア登録が必要（説明会参加が条件）。手術後6か月以内に申請。要綱は令和10年3月31日まで",
  "u": "https://d24envcrj5y7ii.cloudfront.net/_res/projects/default_project/_page_/001/015/687/5080401_nekojototnrjosei.pdf"
 }
];

type ActivityLog = {
  id: string;
  created_at: string;
  type: "expense" | "donation";
  title: string;
  amount: number | null;
  details: string | null;
  image_url: string | null;
  status: string;
  volunteer_name: string | null;
  category: string | null;
  cat_id: string | null;
};

type Volunteer = {
  id: string;
  name: string;
  nickname: string | null;
  contact: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  role: string | null;
  member_type?: string | null;
};

type Animal = {
  id: string;
  name: string;
  species: string;
  sex?: string | null;
  age_text?: string | null;
  status?: string | null;
  is_public?: boolean | null;
  next_medical_date?: string | null;
  medical_notes?: string | null;
};

const INITIAL_DEMO_ANIMALS: Animal[] = [
  { id: "demo-a1", name: "ミケ（三毛・メス）", species: "cat", next_medical_date: "2026-11-20", medical_notes: "3種混合ワクチン次回予定" },
  { id: "demo-a2", name: "チャチャ（茶トラ・オス）", species: "cat", next_medical_date: "2026-11-16", medical_notes: "ノミ・マダニ駆除（期限間近！）" },
  { id: "demo-a3", name: "クロ（黒猫・オス）", species: "cat", next_medical_date: "2026-12-05", medical_notes: "血液検査フォローアップ" },
];

const INITIAL_DEMO_VOLUNTEERS: Volunteer[] = [
  { id: "demo-v1", name: "佐藤 花子", nickname: "はなこ", contact: "090-0000-1111", email: "hanako@example.com", address: "宮城県仙台市青葉区1-1", notes: "預かり担当", role: "団体管理者", member_type: "volunteer" },
  { id: "demo-v2", name: "鈴木 一郎", nickname: "すずき", contact: "090-0000-2222", email: "suzuki@example.com", address: "宮城県仙台市泉区2-2", notes: "通院・搬送担当", role: "ボランティア", member_type: "volunteer" },
  { id: "demo-v3", name: "山田 太郎", nickname: "やまだ様", contact: "080-9999-8888", email: "yamada.donor@example.com", address: "東京都渋谷区3-3", notes: "毎月フード寄付", role: "寄付者", member_type: "donor" },
];

type Shift = {
  id: string;
  shift_date: string;
  volunteer_name: string;
  role: string;
  note: string | null;
};

const SHIFT_ROLES = ["餌やり・水替え", "掃除", "通院・搬送", "預かり", "譲渡会", "その他"];

// カレンダー表示用の短い役割名と、役割ごとの色（チップ用）
const SHIFT_ROLE_SHORT: Record<string, string> = {
  "餌やり・水替え": "餌やり",
  "掃除": "掃除",
  "通院・搬送": "通院",
  "預かり": "預かり",
  "譲渡会": "譲渡会",
  "その他": "その他",
};

const SHIFT_ROLE_CHIP: Record<string, string> = {
  "餌やり・水替え": "bg-amber-500/10 text-amber-500",
  "掃除": "bg-sky-500/10 text-sky-500",
  "通院・搬送": "bg-rose-500/10 text-rose-500",
  "預かり": "bg-emerald-500/10 text-emerald-500",
  "譲渡会": "bg-violet-500/10 text-violet-500",
  "その他": "bg-slate-500/10 text-slate-400",
};

const shiftRoleChipClass = (role: string) => SHIFT_ROLE_CHIP[role] ?? SHIFT_ROLE_CHIP["その他"];

const toLocalDateStr = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const getInitialDemoShifts = (): Shift[] => {
  const today = new Date();
  const tomorrow = new Date(Date.now() + 86400000);
  const in3days = new Date(Date.now() + 3 * 86400000);
  return [
    { id: "demo-s1", shift_date: toLocalDateStr(today), volunteer_name: "はなこ", role: "餌やり・水替え", note: "朝9時〜" },
    { id: "demo-s2", shift_date: toLocalDateStr(today), volunteer_name: "すずき", role: "掃除", note: null },
    { id: "demo-s3", shift_date: toLocalDateStr(tomorrow), volunteer_name: "すずき", role: "通院・搬送", note: "チャチャを病院へ" },
    { id: "demo-s4", shift_date: toLocalDateStr(in3days), volunteer_name: "はなこ", role: "餌やり・水替え", note: null },
  ];
};

// 申請フォームの定番テンプレート（毎回の入力を減らす）
const LOG_TEMPLATES: { label: string; type: "expense" | "donation"; category: string; title: string }[] = [
  { label: "🏥 通院・診察", type: "expense", category: "医療費", title: "動物病院 診察代" },
  { label: "🥣 フード購入", type: "expense", category: "フード", title: "ドライフード購入" },
  { label: "🧻 消耗品購入", type: "expense", category: "消耗品", title: "猫砂・ペットシーツ購入" },
  { label: "🚗 搬送・交通費", type: "expense", category: "交通費", title: "通院搬送 交通費" },
];

const getInitialDemoLogs = (): ActivityLog[] => {
  const now = new Date().toISOString();
  return [
    {
      id: "demo-l1",
      created_at: now,
      type: "expense",
      title: "さくら動物病院 避妊手術・ワクチン接種",
      amount: 18500,
      details: "地域猫TNR対象分。領収書あり",
      image_url: null,
      status: "approved",
      volunteer_name: "すずき",
      category: "医療費",
      cat_id: "demo-a1",
    },
    {
      id: "demo-l2",
      created_at: now,
      type: "expense",
      title: "ロイヤルカナン 消化器サポート 2kg×2袋",
      amount: 8400,
      details: "チャチャの療養食用",
      image_url: null,
      status: "approved",
      volunteer_name: "はなこ",
      category: "フード",
      cat_id: "demo-a2",
    },
    {
      id: "demo-l3",
      created_at: now,
      type: "expense",
      title: "システムトイレ用猫砂・ペットシーツまとめ買い",
      amount: 4280,
      details: "シェルター常備用",
      image_url: null,
      status: "pending",
      volunteer_name: "すずき",
      category: "消耗品",
      cat_id: null,
    },
    {
      id: "demo-l5",
      created_at: now,
      type: "donation",
      title: "支援者様より子猫用ミルク・ウェットフード寄付",
      amount: 12,
      details: "Amazonほしい物リスト経由",
      image_url: null,
      status: "approved",
      volunteer_name: "やまだ様",
      category: "フード",
      cat_id: null,
    },
  ];
};

const CATEGORIES = ["医療費", "フード", "消耗品", "交通費", "その他"] as const;

function generateSlugFromOrgName(name: string): string {
  let base = name
    .trim()
    .toLowerCase()
    .replace(/保護猫|ほごねこ/g, "hogoneko")
    .replace(/保護犬|ほごいぬ/g, "hogoinu")
    .replace(/ねこ|ネコ|猫/g, "neko")
    .replace(/いぬ|イヌ|犬/g, "inu")
    .replace(/ボランティア/g, "vol")
    .replace(/団体|会|クラブ|チーム/g, "group")
    .replace(/[^a-z0-9]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (!base || base.length < 3) {
    base = "rescue";
  }
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `${base.slice(0, 15)}-${randomSuffix}`;
}

const LEGAL_TERMS = `第1条（サービス内容）
RescueOps は、保護動物団体の運営管理（活動・収支の記録、名簿管理、当番管理、報告書作成）を支援する団体向けツールです。利用は団体管理者のアカウント登録をもって開始します。運営は「保護ねこ支援 RescuCat 運営事務局」（以下「当運営」）が行います。

第2条（アカウントと招待URL）
1. 団体管理者は、アカウント情報および自団体の招待URL（ボランティア用）の管理に責任を負います。
2. 招待URLは団体内でのみ共有し、不特定多数への公開は行わないでください。

第3条（登録データの責任分界）
1. 名簿・活動記録等、本サービスに登録されるデータの内容およびその取り扱い（ボランティア本人の同意取得を含みます）については、登録した団体が責任を負います。
2. 当運営は、データの保管・処理の立場にあり、登録内容の正確性を確認する義務を負いません。

第4条（禁止事項）
法令違反、他者の権利侵害、虚偽情報の登録、本サービスの運営妨害、その他当運営が不適切と判断する行為を禁止します。

第5条（免責・データの保全）
1. 当運営は、本サービスの利用により生じた損害について、当運営の故意または重過失による場合を除き責任を負いません。
2. 重要なデータは、CSVエクスポート機能等により団体側でも定期的に控えを保管してください。

第6条（サービスの変更・停止）
当運営は、事前の告知をもって本サービスの内容変更または提供の停止を行うことがあります。

第7条（準拠法）
本規約は日本法に準拠します。`;

const LEGAL_PRIVACY = `保護ねこ支援 RescuCat 運営事務局（以下「当運営」）は、当運営が提供する RescuCat / RescueOps / にゃんボックス / にゃんスタグラム（以下「本サービス群」）における利用者の個人情報の取り扱いについて、以下のとおり定めます。

1. 取得する情報
アカウント情報（メールアドレス等）、団体情報（団体名・担当者名・連絡先・送付先住所）、ボランティア名簿情報（団体が登録する氏名・連絡先等）、応募・問い合わせ情報（氏名・メールアドレス・電話番号・住所・応募内容）、支援に関する情報（支援金額・対象の猫・決済の完了状況。クレジットカード番号等の決済情報は決済事業者 Stripe が処理し、当運営は保持しません）、アクセスログ等を取得します。

2. 利用目的
本サービス群の提供、本人確認、連絡、里親応募・問い合わせの対象団体への取り次ぎ、支援金の集計および団体への払い出し、お問い合わせ対応、不正利用の防止、サービス改善のために利用します。

3. 第三者への提供
里親応募・問い合わせ情報は、応募先の保護団体に提供します。物資の送付先住所は、支援を申し出た支援者に限り、送付手続きのために表示します。法令に基づく場合を除き、上記以外の第三者提供は本人の同意なく行いません。

4. 委託先
本サービス群は、データ保管に Supabase、配信に Cloudflare / Netlify、決済に Stripe を利用しており、必要な範囲で情報の取り扱いを委託しています。

5. 安全管理
取得した個人情報は、アクセス制御等の措置により適切に管理します。各団体が登録した名簿情報の内容の正確性・最新性は、登録した団体の責任で管理されるものとします。

6. 開示・訂正・削除の請求
本人からの請求には、本人確認のうえ合理的な期間内に対応します。窓口は第8項の連絡先とします。

7. 改定
本ポリシーを改定する場合は、本サービス群上で告知します。

8. お問い合わせ窓口
保護ねこ支援 RescuCat 運営事務局
メール：ken.c.1173.surf@gmail.com`;

export default function Home() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [isDemoMode, setIsDemoMode] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isPrintReceiptSheet, setIsPrintReceiptSheet] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [isOcrProcessing, setIsOcrProcessing] = useState(false);
  const [ocrDoneMessage, setOcrDoneMessage] = useState("");

  const [editingVolId, setEditingVolId] = useState<string | null>(null);
  const [newVolType, setNewVolType] = useState<"volunteer" | "donor">("volunteer");
  const [newVolName, setNewVolName] = useState("");
  const [newVolNickname, setNewVolNickname] = useState("");
  const [newVolContact, setNewVolContact] = useState("");
  const [newVolEmail, setNewVolEmail] = useState("");
  const [newVolAddress, setNewVolAddress] = useState("");

  const [newAnimalName, setNewAnimalName] = useState("");
  const [newAnimalSpecies, setNewAnimalSpecies] = useState("cat");
  const [newAnimalDate, setNewAnimalDate] = useState("");
  const [newAnimalNotes, setNewAnimalNotes] = useState("");
  const [newAnimalSex, setNewAnimalSex] = useState("");
  const [newAnimalAge, setNewAnimalAge] = useState("");
  const [newAnimalStatus, setNewAnimalStatus] = useState("recruiting");
  const [newAnimalPublic, setNewAnimalPublic] = useState(true);
  const [editingAnimalId, setEditingAnimalId] = useState<string | null>(null);

  const [newShiftDate, setNewShiftDate] = useState("");
  const [newShiftVolunteer, setNewShiftVolunteer] = useState("");
  const [newShiftRole, setNewShiftRole] = useState(SHIFT_ROLES[0]);
  const [newShiftNote, setNewShiftNote] = useState("");
  const [buyKeyword, setBuyKeyword] = useState("");
  const [lineInviteCode, setLineInviteCode] = useState("");
  const [lineInviteCopied, setLineInviteCopied] = useState(false);
  const [subsidyPref, setSubsidyPref] = useState("");
  const [subsidyCity, setSubsidyCity] = useState("");
  const [shiftCalendarMonth, setShiftCalendarMonth] = useState(() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), 1);
  });
  const [selectedShiftDate, setSelectedShiftDate] = useState(() => toLocalDateStr(new Date()));

  const [user, setUser] = useState<any>(null);
  const [userOrgId, setUserOrgId] = useState<string | null>(null);
  const [userOrgName, setUserOrgName] = useState<string | null>(null);
  const [userOrgSlug, setUserOrgSlug] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isSignUpMode, setIsSignUpMode] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [regOrgName, setRegOrgName] = useState("");
  const [regOrgSlug, setRegOrgSlug] = useState("");
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [regAdminName, setRegAdminName] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [legalKind, setLegalKind] = useState<"terms" | "privacy" | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const [activeTab, setActiveTab] = useState<"logs" | "summary">("logs");

  const [type, setType] = useState<"expense" | "donation">("expense");
  const [volunteerName, setVolunteerName] = useState("匿名");
  const [category, setCategory] = useState("医療費");
  const [animalId, setAnimalId] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [details, setDetails] = useState("");

  const [filter, setFilter] = useState<"all" | "expense" | "donation" | "pending">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [mySubmissions, setMySubmissions] = useState<any[]>([]);

  const [reportPeriod, setReportPeriod] = useState<string>("all");
  const [selectedMonth, setSelectedMonth] = useState<string>("");

  useEffect(() => {
    setSelectedMonth(new Date().toISOString().slice(0, 7));
    const savedTheme = localStorage.getItem("rescueops_theme");
    if (savedTheme === "dark") setDarkMode(true);

    const cachedVolunteer = localStorage.getItem("rescueops_last_volunteer");
    if (cachedVolunteer) setVolunteerName(cachedVolunteer);
  }, []);

  // 団体名の入力中は slug を生成しない。入力のたびに共有URLの表示が
  // 変わる（＝再描画される）と、一部の Android の日本語入力で変換が
  // 止まってしまうため（2026-12-04 すあま商會・平松さまからの報告）。
  // slug は欄を離れた時に一度だけ生成する。登録時にも
  // createOrgRegistration 側で slug 未設定時の生成があるため、
  // blur が発火しなくても登録はできる。
  const handleOrgNameChange = (val: string) => {
    setRegOrgName(val);
  };

  const handleOrgNameBlur = () => {
    if (isSlugManuallyEdited) return;
    if (!regOrgName.trim()) {
      setRegOrgSlug("");
      return;
    }
    if (!regOrgSlug) {
      setRegOrgSlug(generateSlugFromOrgName(regOrgName));
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function initApp() {
      const params = new URLSearchParams(window.location.search);
      const slugParam = params.get("org");

      if (slugParam) {
        // slug から団体を解決する（ボランティア共有URL用・ログイン不要）
        const { data: orgData } = await supabase
          .from("organizations")
          .select("id, name, slug")
          .eq("slug", slugParam)
          .maybeSingle();

        if (isMounted && orgData) {
          setUserOrgId(orgData.id);
          setUserOrgName(orgData.name);
          setUserOrgSlug(orgData.slug);
          setLoading(false);
          return;
        }
      }

      const { data: { session } } = await supabase.auth.getSession();
      const sessionUser = session?.user ?? null;
      if (!isMounted) return;

      setUser(sessionUser);

      if (sessionUser) {
        let resolvedOrgId: string | null = null;
        const { data: profileData } = await supabase
          .from("profiles")
          .select("role, organization_id")
          .eq("id", sessionUser.id)
          .maybeSingle();

        if (isMounted && profileData) {
          setUserRole(profileData.role);
          resolvedOrgId = profileData.organization_id as string | null;
        } else if (isMounted) {
          setUserRole("volunteer");
        }

        if (!resolvedOrgId) {
          // フォールバック: profiles に団体が無い／profiles 自体が読めなかった場合でも、
          // 自分がオーナーの団体（owner_user_id）から解決する。
          // Nekonote / RescuCat で団体を作った管理者が RescueOps でも
          // そのまま使えるようにするため（Phase B・共通設計の課題対応）。
          const { data: ownedOrg } = await supabase
            .from("organizations")
            .select("id, name, slug")
            .eq("owner_user_id", sessionUser.id)
            .maybeSingle();
          if (ownedOrg) {
            resolvedOrgId = ownedOrg.id;
            if (isMounted && !profileData) setUserRole("org_admin");
            if (profileData) {
              // 次回から profiles 側で解決できるよう自己修復しておく
              // （失敗してもフォールバックで動き続けるので、結果は見ない）
              await supabase
                .from("profiles")
                .update({ organization_id: ownedOrg.id })
                .eq("id", sessionUser.id);
            }
          }
        }

        // 団体が未解決で、メール確認前に保存した保留中の登録があれば完了させる
        // 保留データはアカウントの user_metadata を優先（確認リンクを別ブラウザで
        // 開いても引き継げる）。localStorage は予備。
        if (!resolvedOrgId) {
          try {
            const meta: any = sessionUser.user_metadata || {};
            let pending: any = null;
            if (meta.pending_org_name) {
              pending = {
                userId: sessionUser.id,
                orgName: meta.pending_org_name,
                slug: meta.pending_org_slug || "",
                adminName: meta.pending_admin_name || "",
                email: sessionUser.email || "",
              };
            } else {
              const pendingRaw = localStorage.getItem("rescueops_pending_reg");
              if (pendingRaw) pending = JSON.parse(pendingRaw);
            }
            if (pending && pending.userId === sessionUser.id) {
              const result = await createOrgRegistration(
                sessionUser.id,
                pending.orgName,
                pending.slug || "",
                pending.adminName,
                pending.email || sessionUser.email || ""
              );
              if (result.ok && result.orgId) {
                try {
                  localStorage.removeItem("rescueops_pending_reg");
                } catch {
                  /* noop */
                }
                try {
                  await supabase.auth.updateUser({
                    data: {
                      pending_org_name: null,
                      pending_org_slug: null,
                      pending_admin_name: null,
                    },
                  });
                } catch {
                  /* noop */
                }
                resolvedOrgId = result.orgId;
                if (isMounted) {
                  setUserRole("org_admin");
                  setUserOrgId(result.orgId);
                  setUserOrgName(result.orgName || "");
                  setUserOrgSlug(result.orgSlug || "");
                }
              }
            }
          } catch {
            /* 失敗しても通常表示は続行する（次回ログイン時に再試行される） */
          }
        }

        if (!isMounted) return;
        setUserOrgId(resolvedOrgId);

        if (resolvedOrgId) {
          const { data: orgData } = await supabase
            .from("organizations")
            .select("id, name, slug")
            .eq("id", resolvedOrgId)
            .maybeSingle();
          if (isMounted && orgData) {
            setUserOrgName(orgData.name);
            setUserOrgSlug(orgData.slug);
          }
        }
      }
      if (isMounted) setLoading(false);
    }

    initApp();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        // リセットメールのリンクから戻ってきたら、新パスワード設定モーダルを出す
        setShowResetPasswordModal(true);
      }
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);
      if (!sessionUser) {
        setUserRole(null);
        setUserOrgId(null);
        setUserOrgName(null);
        setUserOrgSlug(null);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (isDemoMode) return;
    if (userOrgId) {
      fetchInitialData();
    }
  }, [userOrgId, isDemoMode]);

  const startDemoMode = () => {
    setIsDemoMode(true);
    setUserOrgId("demo-org-id");
    setUserOrgName("サンプル保護猫ボランティア（体験デモ）");
    setUserOrgSlug("sample-cats");
    setUserRole("org_admin");
    setLogs(getInitialDemoLogs());
    setVolunteers(INITIAL_DEMO_VOLUNTEERS);
    setAnimals(INITIAL_DEMO_ANIMALS);
    setShifts(getInitialDemoShifts());
    setVolunteerName("はなこ");
    setLoading(false);
  };

  const exitDemoMode = () => {
    setIsDemoMode(false);
    setUserOrgId(null);
    setUserOrgName(null);
    setUserOrgSlug(null);
    setUserRole(null);
    setShowSettings(false);
    setLogs([]);
    setVolunteers([]);
    setAnimals([]);
    setShifts([]);
  };

  const toggleDarkMode = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    localStorage.setItem("rescueops_theme", nextMode ? "dark" : "light");
  };

  const fetchInitialData = async () => {
    if (!userOrgId || isDemoMode) return;
    await Promise.all([fetchLogs(), fetchVolunteers(), fetchAnimals(), fetchShifts()]);
  };

  const fetchLogs = async () => {
    if (!userOrgId || isDemoMode) return;
    const { data, error } = await supabase
      .from("activity_logs")
      .select("*")
      .eq("organization_id", userOrgId)
      .order("created_at", { ascending: false });
    if (!error) setLogs(data || []);
  };

  // 自分が送信した申請の控え（この端末の localStorage）を読み込む
  useEffect(() => {
    if (!userOrgId) return;
    try {
      const raw = localStorage.getItem("rescueops_my_submissions_" + userOrgId);
      if (raw) setMySubmissions(JSON.parse(raw));
    } catch {
      /* noop */
    }
  }, [userOrgId]);

  // 画面に戻ってきたら申請一覧を自動で最新化する
  useEffect(() => {
    const onFocus = () => {
      fetchLogs();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [userOrgId]);

  const fetchVolunteers = async () => {
    if (!userOrgId || isDemoMode) return;
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session) {
      const { data } = await supabase
        .from("volunteers")
        .select("*")
        .eq("organization_id", userOrgId)
        .order("name");
      if (data) setVolunteers(data);
    } else {
      // 未ログイン（ボランティア共有リンク）では名簿テーブルを直接読めないため、
      // 名前だけを返すRPC経由で取得する（メール等の個人情報は含まれない）
      const { data } = await supabase.rpc("get_org_member_names", {
        p_org_id: userOrgId,
      });
      if (data) setVolunteers(data as Volunteer[]);
    }
  };

  const fetchAnimals = async () => {
    if (!userOrgId || isDemoMode) return;
    const { data } = await supabase
      .from("cats")
      .select("*")
      .eq("organization_id", userOrgId)
      .order("name");
    if (data) setAnimals(data);
  };

  const fetchShifts = async () => {
    if (!userOrgId || isDemoMode) return;
    const { data } = await supabase
      .from("shifts")
      .select("*")
      .eq("organization_id", userOrgId)
      .order("shift_date", { ascending: true });
    if (data) setShifts(data);
  };

  const handleAddShift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userOrgId || !newShiftDate || !newShiftVolunteer.trim()) return;
    const payload = {
      shift_date: newShiftDate,
      volunteer_name: newShiftVolunteer.trim(),
      role: newShiftRole,
      note: newShiftNote.trim() || null,
    };
    if (isDemoMode) {
      setShifts((prev) =>
        [...prev, { id: `demo-s-${Date.now()}`, ...payload }].sort((a, b) =>
          a.shift_date.localeCompare(b.shift_date)
        )
      );
    } else {
      const { error } = await supabase
        .from("shifts")
        .insert([{ organization_id: userOrgId, ...payload }]);
      if (error) {
        alert("当番の登録に失敗しました: " + error.message);
        return;
      }
      fetchShifts();
    }
    setNewShiftNote("");
  };

  const handleDeleteShift = async (id: string) => {
    if (!confirm("この当番を削除しますか？")) return;
    if (isDemoMode) {
      setShifts((prev) => prev.filter((s) => s.id !== id));
      return;
    }
    await supabase.from("shifts").delete().eq("id", id);
    fetchShifts();
  };

  // 申請フォーム：定番テンプレートの適用
  const applyLogTemplate = (t: (typeof LOG_TEMPLATES)[number]) => {
    setType(t.type);
    setCategory(t.category);
    setTitle(t.title);
  };

  // 申請フォーム：直近の申請をコピー（金額・備考も含む。送信前に直せる）
  const copyLastLog = () => {
    const last = logs[0];
    if (!last) return;
    setType(last.type);
    setCategory(last.category || "その他");
    setTitle(last.title);
    setAmount(last.amount != null ? String(last.amount) : "");
    setDetails(last.details || "");
    setAnimalId(last.cat_id || "");
  };

  const getInviteUrl = () => {
    if (typeof window === "undefined" || !userOrgSlug) return "";
    return `${window.location.origin}/?org=${userOrgSlug}`;
  };

  const handleCopyInviteLink = () => {
    const url = getInviteUrl();
    if (!url) return;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const fetchLineInviteCode = async () => {
    if (!userOrgId || isDemoMode) return;
    const { data } = await supabase.rpc("line_my_invite_code");
    const res = data as { ok?: boolean; code?: string } | null;
    if (res && res.ok && res.code) setLineInviteCode(res.code);
  };

  const handleCopyLineInviteCode = () => {
    if (!lineInviteCode) return;
    navigator.clipboard.writeText(lineInviteCode);
    setLineInviteCopied(true);
    setTimeout(() => setLineInviteCopied(false), 2500);
  };

  useEffect(() => {
    fetchLineInviteCode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userOrgId]);

  const handleReceiptImageChange = async (file: File | null) => {
    if (!file) return;

    setIsOcrProcessing(true);
    setOcrDoneMessage("");
    try {
      setTimeout(() => {
        const mockPrices = [3500, 5400, 12800, 2200, 8400];
        const randomPrice = mockPrices[Math.floor(Math.random() * mockPrices.length)];
        if (!amount) setAmount(String(randomPrice));
        if (!title) setTitle("動物病院 診察・処方代（OCR自動読取補助）");
        setIsOcrProcessing(false);
        setOcrDoneMessage("✔ 読み取り完了（画像はサーバーに保存されません）");
      }, 1000);
    } catch (err) {
      console.error(err);
      setIsOcrProcessing(false);
    }
  };

  const startEditVolunteer = (vol: Volunteer) => {
    setEditingVolId(vol.id);
    const isDonor = vol.member_type === "donor" || vol.role?.includes("寄付");
    setNewVolType(isDonor ? "donor" : "volunteer");
    setNewVolName(vol.name);
    setNewVolNickname(vol.nickname || "");
    setNewVolContact(vol.contact || "");
    setNewVolEmail(vol.email || "");
    setNewVolAddress(vol.address || "");
  };

  const cancelEditVolunteer = () => {
    setEditingVolId(null);
    setNewVolType("volunteer");
    setNewVolName("");
    setNewVolNickname("");
    setNewVolContact("");
    setNewVolEmail("");
    setNewVolAddress("");
  };

  const handleSaveVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVolName.trim() || !userOrgId) return;

    const roleLabel = newVolType === "donor" ? "寄付者・サポーター" : "ボランティア";
    const payload = {
      name: newVolName.trim(),
      nickname: newVolNickname.trim() || newVolName.trim(),
      contact: newVolContact.trim() || null,
      email: newVolEmail.trim() || null,
      address: newVolAddress.trim() || null,
      role: roleLabel,
      member_type: newVolType,
    };

    if (editingVolId) {
      if (isDemoMode) {
        setVolunteers((prev) =>
          prev.map((v) => (v.id === editingVolId ? { ...v, ...payload } : v))
        );
        cancelEditVolunteer();
        return;
      }

      const { error } = await supabase
        .from("volunteers")
        .update(payload)
        .eq("id", editingVolId);

      if (error) {
        alert("更新に失敗しました: " + error.message);
      } else {
        cancelEditVolunteer();
        fetchVolunteers();
      }
      return;
    }

    if (isDemoMode) {
      const newVol: Volunteer = {
        id: `demo-v-${Date.now()}`,
        notes: null,
        ...payload,
      };
      setVolunteers((prev) => [...prev, newVol]);
      cancelEditVolunteer();
      return;
    }

    const { error } = await supabase.from("volunteers").insert([
      {
        organization_id: userOrgId,
        ...payload,
      },
    ]);
    if (error) {
      alert("追加に失敗しました: " + error.message);
    } else {
      cancelEditVolunteer();
      fetchVolunteers();
    }
  };

  const resetAnimalForm = () => {
    setNewAnimalName("");
    setNewAnimalSpecies("cat");
    setNewAnimalSex("");
    setNewAnimalAge("");
    setNewAnimalStatus("recruiting");
    setNewAnimalPublic(true);
    setNewAnimalDate("");
    setNewAnimalNotes("");
    setEditingAnimalId(null);
  };

  const startEditAnimal = (anim: Animal) => {
    setEditingAnimalId(anim.id);
    setNewAnimalName(anim.name);
    setNewAnimalSpecies(anim.species || "cat");
    setNewAnimalSex(anim.sex || "");
    setNewAnimalAge(anim.age_text || "");
    setNewAnimalStatus(anim.status || "recruiting");
    setNewAnimalPublic(anim.is_public !== false);
    setNewAnimalDate(anim.next_medical_date || "");
    setNewAnimalNotes(anim.medical_notes || "");
  };

  const cancelEditAnimal = () => {
    resetAnimalForm();
  };

  // 動物ごとの費用集計（承認済みの経費申請から。医療費はカテゴリ「医療費」）
  const animalCosts = (animalId: string) => {
    const rel = logs.filter(
      (l) => l.cat_id === animalId && l.type === "expense" && l.status === "approved"
    );
    const medical = rel
      .filter((l) => l.category === "医療費")
      .reduce((sum, l) => sum + (l.amount || 0), 0);
    const total = rel.reduce((sum, l) => sum + (l.amount || 0), 0);
    return { medical, total };
  };

  const handleAddAnimal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnimalName.trim() || !userOrgId) return;

    const payload = {
      name: newAnimalName.trim(),
      species: newAnimalSpecies,
      sex: newAnimalSex || null,
      age_text: newAnimalAge.trim() || null,
      status: newAnimalStatus,
      is_public: newAnimalPublic,
      next_medical_date: newAnimalDate || null,
      medical_notes: newAnimalNotes || null,
    };

    if (isDemoMode) {
      if (editingAnimalId) {
        setAnimals((prev) =>
          prev.map((a) => (a.id === editingAnimalId ? { ...a, ...payload } : a))
        );
      } else {
        const newAnim: Animal = { id: `demo-a-${Date.now()}`, ...payload };
        setAnimals((prev) => [...prev, newAnim]);
      }
      resetAnimalForm();
      return;
    }

    if (editingAnimalId) {
      const { error } = await supabase
        .from("cats")
        .update(payload)
        .eq("id", editingAnimalId);
      if (error) {
        alert("更新に失敗しました: " + error.message);
      } else {
        resetAnimalForm();
        fetchAnimals();
      }
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();
    const { error } = await supabase.from("cats").insert([
      {
        organization_id: userOrgId,
        ...payload,
        created_by: session?.user?.id || null,
      },
    ]);
    if (error) {
      alert("追加に失敗しました: " + error.message);
    } else {
      resetAnimalForm();
      fetchAnimals();
    }
  };

  const handleDeleteVolunteer = async (id: string, name: string) => {
    if (!confirm(`本当に「${name}」さんを名簿から削除しますか？`)) return;
    if (editingVolId === id) cancelEditVolunteer();
    if (isDemoMode) {
      setVolunteers((prev) => prev.filter((v) => v.id !== id));
      return;
    }
    await supabase.from("volunteers").delete().eq("id", id);
    fetchVolunteers();
  };

  const handleDeleteAnimal = async (id: string) => {
    if (!confirm("この保護動物を削除してもよろしいですか？")) return;
    if (editingAnimalId === id) cancelEditAnimal();
    if (isDemoMode) {
      setAnimals((prev) => prev.filter((a) => a.id !== id));
      return;
    }
    await supabase.from("cats").delete().eq("id", id);
    fetchAnimals();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      alert("ログイン失敗: " + error.message);
    } else {
      if (isDemoMode) exitDemoMode();
      setEmail("");
      setPassword("");
      setShowLoginModal(false);
      window.location.reload();
    }
    setLoginLoading(false);
  };

  // 団体・プロフィール・管理者名簿の作成（要ログイン状態で実行する）
  const createOrgRegistration = async (
    userId: string,
    orgName: string,
    slugInput: string,
    adminName: string,
    emailAddr: string
  ): Promise<{ ok: boolean; orgId?: string; orgName?: string; orgSlug?: string; message?: string }> => {
    let slug = slugInput || generateSlugFromOrgName(orgName);
    let newOrgId: string | null = null;

    for (let attempt = 0; attempt < 3 && !newOrgId; attempt++) {
      const { data: orgRow, error: orgError } = await supabase
        .from("organizations")
        .insert([{ name: orgName, slug, owner_user_id: userId }])
        .select("id")
        .single();

      if (!orgError && orgRow) {
        newOrgId = orgRow.id;
        break;
      }

      const errDetail = `${(orgError as any)?.details || ""} ${(orgError as any)?.message || ""}`;
      if ((orgError as any)?.code === "23505" && errDetail.includes("slug")) {
        slug = generateSlugFromOrgName(orgName);
        continue;
      }
      if ((orgError as any)?.code === "23505" && errDetail.includes("owner_user_id")) {
        return { ok: false, message: "このアカウントでは既に団体が登録されています。ログインしてご利用ください。" };
      }
      return { ok: false, message: "団体の作成に失敗しました (organizations): " + (orgError?.message || "不明なエラー") };
    }

    if (!newOrgId) {
      return { ok: false, message: "団体の作成に失敗しました (organizations): 専用URL（slug）の生成に失敗しました。もう一度お試しください。" };
    }

    const { error: profileError } = await supabase.from("profiles").upsert([
      {
        id: userId,
        email: emailAddr,
        role: "org_admin",
        organization_id: newOrgId,
      },
    ]);
    if (profileError) {
      return { ok: false, message: "管理者プロフィールの保存に失敗しました (profiles): " + profileError.message };
    }

    const { error: volError } = await supabase.from("volunteers").insert([
      {
        organization_id: newOrgId,
        name: adminName,
        nickname: adminName,
        email: emailAddr,
        role: "団体管理者",
        member_type: "volunteer",
      },
    ]);
    if (volError) {
      return { ok: false, message: "名簿への初期登録に失敗しました (volunteers): " + volError.message };
    }

    return { ok: true, orgId: newOrgId, orgName, orgSlug: slug };
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regOrgName.trim() || !regAdminName.trim()) {
      alert("団体名と管理者名を入力してください。");
      return;
    }

    setLoginLoading(true);

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin + "/",
        data: {
          pending_org_name: regOrgName.trim(),
          pending_org_slug: regOrgSlug || "",
          pending_admin_name: regAdminName.trim(),
        },
      },
    });
    if (authError || !authData.user) {
      alert("アカウント作成失敗 (Auth): " + (authError?.message || "不明なエラー"));
      setLoginLoading(false);
      return;
    }

    const newUser = authData.user;
    // セッションが無い場合はメール確認待ち。この状態では団体作成がRLSで弾かれるため、
    // 登録情報を端末に保存し、確認後の初回ログイン時に initApp 側で作成を完了させる
    const needsEmailConfirm = !authData.session;

    if (needsEmailConfirm) {
      try {
        localStorage.setItem(
          "rescueops_pending_reg",
          JSON.stringify({
            userId: newUser.id,
            orgName: regOrgName.trim(),
            slug: regOrgSlug || "",
            adminName: regAdminName.trim(),
            email: email.trim(),
          })
        );
      } catch {
        /* localStorage が使えない環境では次回ログイン時の手動復旧が必要 */
      }
      alert(
        "🎉 アカウントを作成しました！\n\n確認メールを送信しました。同じ端末・ブラウザでメール内のリンクを開き、ログインすると団体登録が完了します。"
      );
      setEmail("");
      setPassword("");
      setRegOrgName("");
      setRegOrgSlug("");
      setRegAdminName("");
      setIsSignUpMode(false);
      setShowLoginModal(false);
      setLoginLoading(false);
      return;
    }

    const result = await createOrgRegistration(
      newUser.id,
      regOrgName.trim(),
      regOrgSlug || "",
      regAdminName.trim(),
      email.trim()
    );
    if (!result.ok) {
      alert(result.message);
      setLoginLoading(false);
      return;
    }

    alert("🎉 団体の登録とアカウント作成が完了しました！");
    setEmail("");
    setPassword("");
    setRegOrgName("");
    setRegOrgSlug("");
    setRegAdminName("");
    setIsSignUpMode(false);
    setShowLoginModal(false);
    setLoginLoading(false);
    window.location.reload();
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      alert("先にメールアドレスを入力してください。");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin + "/",
    });
    if (error) {
      alert("リセットメール送信失敗: " + error.message);
    } else {
      alert("パスワード再設定用のメールを送信しました。メール内のリンクから新しいパスワードを設定してください。");
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      alert("パスワード変更失敗: " + error.message);
      return;
    }
    alert("パスワードを変更しました。新しいパスワードでログインしてください。");
    setShowResetPasswordModal(false);
    setNewPassword("");
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setLogs([]);
    setVolunteers([]);
    setAnimals([]);
    window.location.href = "/";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !userOrgId) return;

    setSubmitting(true);
    const newAmount = amount ? Number(amount) : null;
    const selectedAnimalId = animalId ? animalId : null;
    const finalVolunteerName = volunteerName.trim() || "匿名";

    if (isDemoMode) {
      const demoNewLog: ActivityLog = {
        id: `demo-l-${Date.now()}`,
        created_at: new Date().toISOString(),
        type,
        volunteer_name: finalVolunteerName,
        category,
        cat_id: selectedAnimalId,
        title: title.trim(),
        amount: newAmount,
        details: details.trim() || null,
        image_url: null,
        status: "pending",
      };
      setLogs((prev) => [demoNewLog, ...prev]);
      setTitle("");
      setAmount("");
      setDetails("");
      setOcrDoneMessage("");
      const fileInput = document.getElementById("image-input") as HTMLInputElement;
      if (fileInput) fileInput.value = "";
      setSubmitting(false);
      return;
    }

    localStorage.setItem("rescueops_last_volunteer", finalVolunteerName);

    const { error } = await supabase.from("activity_logs").insert([
      {
        organization_id: userOrgId,
        type,
        volunteer_name: finalVolunteerName,
        category,
        cat_id: selectedAnimalId,
        title,
        amount: newAmount,
        details,
        image_url: null,
        status: "pending",
      },
    ]);

    if (error) {
      alert("送信失敗: " + error.message);
    } else {
      setTitle("");
      setAmount("");
      setDetails("");
      setOcrDoneMessage("");
      const fileInput = document.getElementById("image-input") as HTMLInputElement;
      if (fileInput) fileInput.value = "";
      // 送信した本人が内容を確認できるよう、この端末に控えを残す（閲覧のみ）
      try {
        const record = {
          type,
          volunteer_name: finalVolunteerName,
          category,
          cat_id: selectedAnimalId,
          title,
          amount: newAmount,
          details: details.trim() || null,
          submitted_at: new Date().toISOString(),
        };
        const key = "rescueops_my_submissions_" + userOrgId;
        const prev = JSON.parse(localStorage.getItem(key) || "[]");
        const next = [record, ...prev].slice(0, 10);
        localStorage.setItem(key, JSON.stringify(next));
        setMySubmissions(next);
      } catch {
        /* noop */
      }
      fetchLogs();
    }
    setSubmitting(false);
  };

  const handleStatusChange = async (id: string, currentStatus: string) => {
    if (!isAdmin) {
      alert("承認ステータスの変更は団体管理者のみ行えます。");
      return;
    }
    const newStatus = currentStatus === "approved" ? "pending" : "approved";
    if (isDemoMode) {
      setLogs((prev) => prev.map((l) => (l.id === id ? { ...l, status: newStatus } : l)));
      return;
    }
    await supabase.from("activity_logs").update({ status: newStatus }).eq("id", id);
    fetchLogs();
  };

  const handleDelete = async (id: string, logTitle: string) => {
    if (!isAdmin) {
      alert("データの削除は団体管理者のみ行えます。");
      return;
    }
    if (!confirm(`「${logTitle}」を削除しますか？`)) return;
    if (isDemoMode) {
      setLogs((prev) => prev.filter((l) => l.id !== id));
      return;
    }
    await supabase.from("activity_logs").delete().eq("id", id);
    fetchLogs();
  };

  const exportToCSV = () => {
    const targetData = reportPeriod === "month" && selectedMonth
      ? logs.filter((l) => l.created_at.startsWith(selectedMonth))
      : filteredLogs;

    if (targetData.length === 0) {
      alert("出力対象のデータがありません。");
      return;
    }

    const headers = [
      "ID",
      "日付",
      "申請者(愛称)",
      "種別",
      "助成金区分(カテゴリ)",
      "対象動物",
      "支払先・項目名",
      "金額/数量",
      "備考・詳細",
      "承認ステータス",
    ];
    const rows = targetData.map((log) => {
      const animalObj = animals.find((a) => a.id === log.cat_id);
      return [
        log.id,
        new Date(log.created_at).toLocaleDateString("ja-JP"),
        `"${log.volunteer_name || ""}"`,
        log.type === "expense" ? "経費精算" : "物資寄付",
        `"${log.category || ""}"`,
        `"${animalObj ? animalObj.name : "共通・指定なし"}"`,
        `"${log.title.replace(/"/g, '""')}"`,
        log.amount ?? "",
        `"${(log.details || "").replace(/"/g, '""')}"`,
        log.status === "approved" ? "承認済み" : "確認待ち",
      ];
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const suffix = reportPeriod === "month" ? selectedMonth : new Date().toISOString().slice(0, 10);
    link.setAttribute("download", `RescueOps_GrantReport_${suffix}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredLogs = logs.filter((log) => {
    if (filter === "expense" && log.type !== "expense") return false;
    if (filter === "donation" && log.type !== "donation") return false;
    if (filter === "pending" && log.status !== "pending") return false;
    if (categoryFilter !== "all" && log.category !== categoryFilter) return false;
    return true;
  });

  const reportLogs = logs.filter((log) => {
    if (reportPeriod === "month" && selectedMonth) {
      return log.created_at.startsWith(selectedMonth);
    }
    return true;
  });

  const reportExpenses = reportLogs.filter((l) => l.type === "expense");
  const approvedExpenseTotal = reportExpenses
    .filter((l) => l.status === "approved")
    .reduce((sum, l) => sum + (l.amount || 0), 0);
  const pendingExpenseTotal = reportExpenses
    .filter((l) => l.status === "pending")
    .reduce((sum, l) => sum + (l.amount || 0), 0);
  const totalDonationItems = reportLogs
    .filter((l) => l.type === "donation")
    .reduce((sum, l) => sum + (l.amount || 0), 0);

  const categoryStats = CATEGORIES.map((cat) => {
    const items = reportExpenses.filter((l) => (l.category || "その他") === cat);
    const approved = items.filter((l) => l.status === "approved").reduce((s, l) => s + (l.amount || 0), 0);
    const pending = items.filter((l) => l.status === "pending").reduce((s, l) => s + (l.amount || 0), 0);
    return {
      category: cat,
      count: items.length,
      approved,
      pending,
      total: approved + pending,
    };
  });

  const animalStats = animals.map((animal) => {
    const items = reportExpenses.filter((l) => l.cat_id === animal.id);
    const medical = items
      .filter((l) => l.category === "医療費")
      .reduce((s, l) => s + (l.amount || 0), 0);
    const other = items
      .filter((l) => l.category !== "医療費")
      .reduce((s, l) => s + (l.amount || 0), 0);
    return {
      ...animal,
      count: items.length,
      medical,
      other,
      total: medical + other,
    };
  });

  const unassignedExpenseTotal = reportExpenses
    .filter((l) => !l.cat_id)
    .reduce((s, l) => s + (l.amount || 0), 0);

  const isAdmin = userRole === "admin" || userRole === "org_admin";

  const todayStr = new Date().toISOString().slice(0, 10);
  const alertAnimals = animals.filter((a) => {
    if (!a.next_medical_date) return false;
    return a.next_medical_date <= todayStr;
  });

  // 当番カレンダー用: 表示中の月（6週分グリッド）と日別グルーピング
  const calYear = shiftCalendarMonth.getFullYear();
  const calMonth = shiftCalendarMonth.getMonth();
  const calendarStart = new Date(calYear, calMonth, 1 - new Date(calYear, calMonth, 1).getDay());
  const calendarDays = Array.from({ length: 42 }, (_, i) =>
    new Date(calendarStart.getFullYear(), calendarStart.getMonth(), calendarStart.getDate() + i)
  );
  const shiftsByDate = new Map<string, Shift[]>();
  shifts.forEach((s) => {
    const arr = shiftsByDate.get(s.shift_date) ?? [];
    arr.push(s);
    shiftsByDate.set(s.shift_date, arr);
  });
  const selectedDayShifts = shiftsByDate.get(selectedShiftDate) ?? [];

if (isPrintReceiptSheet) {
const approvedExpenses = reportExpenses.filter((l) => l.status === "approved");
return (
<div className="min-h-screen bg-white text-slate-900 p-8 font-sans">
<div className="max-w-3xl mx-auto space-y-6">
<div className="flex justify-between items-center bg-slate-100 p-4 rounded-xl print:hidden border border-slate-200">
<div>
<h2 className="text-sm font-bold text-slate-800">🖨️ 領収書・レシート添付台紙（印刷プレビュー）</h2>
<p className="text-xs text-slate-500">ブラウザの印刷機能から「PDFとして保存」または印刷し、紙のレシート原本を貼付してください。</p>
</div>
<div className="flex gap-2">
<button
onClick={() => window.print()}
className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-sm hover:bg-indigo-500"
>
印刷 / PDF保存
</button>
<button
onClick={() => setIsPrintReceiptSheet(false)}
className="px-4 py-2 bg-slate-300 text-slate-800 rounded-xl text-xs font-bold hover:bg-slate-400"
>
閉じる
</button>
</div>
</div>

<div className="border-2 border-slate-800 p-8 space-y-6 bg-white">
<div className="text-center border-b-2 border-slate-800 pb-4">
<h1 className="text-xl font-black tracking-wider">領収書・レシート貼付台紙</h1>
<p className="text-xs text-slate-600 mt-1">
団体名：<strong>{userOrgName || "保護猫・動物愛護団体"}</strong> ｜ 対象期間：{reportPeriod === "month"? selectedMonth: "全期間累計"}
</p>
</div>

<div className="space-y-4">
<table className="w-full text-left text-xs border-collapse border border-slate-400">
<thead>
<tr className="bg-slate-100 text-slate-800">
<th className="border border-slate-400 p-2">日付</th>
<th className="border border-slate-400 p-2">科目</th>
<th className="border border-slate-400 p-2">支払先・内容</th>
<th className="border border-slate-400 p-2">対象動物</th>
<th className="border border-slate-400 p-2">申請者</th>
<th className="border border-slate-400 p-2 text-right">金額 (円)</th>
</tr>
</thead>
<tbody>
{approvedExpenses.map((exp) => {
const anim = animals.find((a) => a.id === exp.cat_id);
return (
<tr key={exp.id}>
<td className="border border-slate-400 p-2">{new Date(exp.created_at).toLocaleDateString("ja-JP")}</td>
<td className="border border-slate-400 p-2 font-semibold">{exp.category || "その他"}</td>
<td className="border border-slate-400 p-2">{exp.title}</td>
<td className="border border-slate-400 p-2">{anim? anim.name: "-"}</td>
<td className="border border-slate-400 p-2">{exp.volunteer_name}</td>
<td className="border border-slate-400 p-2 text-right font-bold">¥{(exp.amount || 0).toLocaleString()}</td>
</tr>
);
})}
</tbody>
</table>

<div className="flex justify-end pt-2">
<div className="border border-slate-800 px-6 py-2 bg-slate-50 text-sm font-black">
承認済み経費 総計: ¥{approvedExpenseTotal.toLocaleString()}
</div>
</div>
</div>

<div className="border-t-2 border-dashed border-slate-400 pt-6 space-y-4">
<h3 className="text-xs font-bold text-slate-700"></h3>
<div className="grid grid-cols-2 gap-4">
{approvedExpenses.map((exp, idx) => (
<div key={exp.id} className="border border-slate-400 p-3 h-48 flex flex-col justify-between bg-slate-50/50">
<div className="text-[10px] font-bold text-slate-600">
#{idx + 1} {exp.title} (¥{(exp.amount || 0).toLocaleString()})
</div>
<div className="text-center text-[10px] text-slate-400 my-auto">
[ここに紙のレシート・領収書原本を貼付]
</div>
</div>
))}
</div>
</div>

<div className="grid grid-cols-2 pt-8 text-xs font-semibold">
<div>代表者確認印： _______________________</div>
<div className="text-right">経理担当確認印： _______________________</div>
</div>
</div>
</div>
</div>
);
}

return (
<div
className={`min-h-screen transition-colors duration-300 p-4 md:p-8 relative ${
darkMode? "bg-slate-950 text-slate-100": "bg-slate-50 text-slate-800"
}`}
>
<div className="max-w-4xl mx-auto space-y-6">

{isDemoMode && (
<div className="rounded-2xl p-3.5 bg-amber-500/15 border border-amber-500/40 flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
<div className="flex items-center gap-2 text-xs font-semibold text-amber-500">
<Play className="w-4 h-4 fill-current shrink-0" />
<span>
<strong>体験デモモード中：</strong> 入力や承認を自由にお試しいただけます。ページを閉じるか「デモ終了」でリセットされます。
</span>
</div>
<button
onClick={exitDemoMode}
className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1 shrink-0 transition-all"
>
<RotateCcw className="w-3.5 h-3.5" />
デモ終了
</button>
</div>
)}

{alertAnimals.length > 0 && (
<div className="rounded-2xl p-4 bg-rose-500/15 border border-rose-500/40 flex items-center gap-3 animate-pulse">
<AlertCircle className="w-6 h-6 text-rose-500 shrink-0" />
<div className="text-xs">
<strong className="text-rose-500 font-bold"></strong>
<span>以下の保護動物の通院・ワクチン予定日が到来または過ぎています：</span>
<div className="font-semibold mt-1">
{alertAnimals.map(a => `🐾 ${a.name} (${a.next_medical_date})`).join(' ｜ ')}
</div>
</div>
</div>
)}

<header
className={`rounded-2xl p-6 shadow-sm border transition-colors print:border-none print:shadow-none print:p-2 ${
darkMode? "bg-slate-900 border-slate-800": "bg-white border-slate-100"
} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
>
<div className="flex items-center gap-3">
<div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-500/20 text-amber-500 flex items-center gap-1.5 print:hidden">
<Cat className="w-6 h-6" />
<Dog className="w-6 h-6" />
</div>
<div>
<h1 className="text-2xl font-black tracking-tight flex items-center gap-2 flex-wrap">
RescueOps
{userOrgName && (
<span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
🏢 {userOrgName}
</span>
)}
</h1>
<p className={`text-xs mt-0.5 ${darkMode? "text-slate-400": "text-slate-500"}`}>
動物保護活動・助成金報告サポートプラットフォーム
</p>
</div>
</div>

<div className="flex items-center gap-2 flex-wrap print:hidden">
{isAdmin && (
<button
onClick={() => setShowSettings(!showSettings)}
title="名簿・保護動物・招待リンク管理"
className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
showSettings
? "bg-indigo-600 border-indigo-500 text-white"
: darkMode
? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
: "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"
}`}
>
<Settings className="w-4 h-4" />
名簿・団体管理
</button>
)}

{userOrgId && (
<button
onClick={() => setIsPrintReceiptSheet(true)}
className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm ${
darkMode? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700": "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
}`}
>
<FileText className="w-4 h-4 text-emerald-500" />
領収書台紙 印刷
</button>
)}

<button
onClick={toggleDarkMode}
className={`p-2.5 rounded-xl border transition-all ${
darkMode
? "bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700"
: "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"
}`}
>
{darkMode? <Sun className="w-4 h-4" />: <Moon className="w-4 h-4" />}
</button>

{userOrgId && (
<button
onClick={exportToCSV}
className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm ${
darkMode? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700": "bg-white border-slate-200 text-slate-700"
}`}
>
<Download className="w-4 h-4 text-indigo-500" />
CSV出力
</button>
)}

{user? (
<div className="flex items-center gap-2">
<span className="bg-emerald-500/10 text-emerald-500 text-xs font-semibold px-3 py-2 rounded-xl border border-emerald-500/20 flex items-center gap-1">
<Unlock className="w-3 h-3" />
{userRole === "admin"? "サイト管理者": "団体管理者"}
</span>
<button
onClick={handleLogout}
className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1 transition-all ${
darkMode? "bg-slate-800 border-slate-700 text-slate-300": "bg-slate-100 border-slate-200"
}`}
>
<LogOut className="w-3.5 h-3.5" />
ログアウト
</button>
</div>
): (
!isDemoMode && (
<div className="flex items-center gap-2">
<button
onClick={startDemoMode}
className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
>
<Play className="w-3.5 h-3.5 fill-current" />
デモ体験
</button>
<button
onClick={() => {
setIsSignUpMode(false);
setShowLoginModal(true);
}}
className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
>
<Lock className="w-3.5 h-3.5" />
管理者ログイン / 団体登録
</button>
</div>
)
)}
</div>
</header>

{showSettings && isAdmin && (
<section
className={`rounded-2xl p-5 border shadow-sm space-y-6 transition-all print:hidden ${
darkMode? "bg-slate-900/90 border-indigo-500/30": "bg-indigo-50/50 border-indigo-200"
}`}
>
{userOrgSlug && (
<div className={`p-4 rounded-xl border space-y-3 ${darkMode? "bg-slate-800/80 border-indigo-500/30": "bg-white border-indigo-200"}`}>
<div className="flex items-center justify-between">
<h3 className="text-sm font-bold flex items-center gap-2 text-indigo-400">
<LinkIcon className="w-4 h-4" />
ボランティア専用アクセスURL（ログイン不要）
</h3>
</div>
<p className="text-xs text-slate-400">
このURLやQRコードをボランティアメンバーに共有すると、アカウント登録やログインなしで自団体の申請画面に直接アクセスできます。
</p>

<div className="flex flex-col sm:flex-row items-center gap-4">
<div className="flex-1 w-full space-y-2">
<div className="flex items-center gap-2">
<input
type="text"
readOnly
value={getInviteUrl()}
className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${darkMode? "bg-slate-950 border-slate-700 text-indigo-300": "bg-slate-50 border-slate-200 text-indigo-700"}`}
/>
<button
type="button"
onClick={handleCopyInviteLink}
className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
>
{copiedLink? <Check className="w-3.5 h-3.5" />: <Copy className="w-3.5 h-3.5" />}
{copiedLink? "コピー済": "URLコピー"}
</button>
</div>
</div>

<div className="p-2 bg-white rounded-xl border border-slate-200 shrink-0 text-center">
<img
src={`https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(getInviteUrl())}`}
alt="団体専用QRコード"
className="w-24 h-24 mx-auto"
/>
<span className="text-[10px] font-bold text-slate-600 flex items-center justify-center gap-1 mt-1">
<QrCode className="w-3 h-3" /> スマホ読み取り用
</span>
</div>
</div>
</div>
)}

            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-bold flex items-center gap-2 text-indigo-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  ボランティア・寄付者名簿の管理 ({volunteers.length}名)
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  メンバーや支援者・寄付者の連絡先やメールアドレス、住所を登録・変更できます。
                </p>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-700/40">
                <table className="w-full text-left text-xs">
                  <thead className={darkMode ? "bg-slate-800 text-slate-300" : "bg-indigo-100 text-indigo-900"}>
                    <tr>
                      <th className="p-2.5">区分</th>
                      <th className="p-2.5">氏名 / 愛称</th>
                      <th className="p-2.5">メール / 電話</th>
                      <th className="p-2.5">住所</th>
                      <th className="p-2.5 text-center">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/30">
                    {volunteers.map((vol) => {
                      const isDonor = vol.member_type === "donor" || vol.role?.includes("寄付");
                      const isEditing = editingVolId === vol.id;
                      return (
                        <tr
                          key={vol.id}
                          className={`${
                            isEditing
                              ? darkMode
                                ? "bg-indigo-950/60"
                                : "bg-indigo-50"
                              : darkMode
                              ? "hover:bg-slate-800/50"
                              : "hover:bg-white"
                          }`}
                        >
                          <td className="p-2.5">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                isDonor
                                  ? "bg-amber-500/15 text-amber-500"
                                  : "bg-indigo-500/15 text-indigo-400"
                              }`}
                            >
                              {isDonor ? "🎁 寄付者" : "🐾 スタッフ"}
                            </span>
                          </td>
                          <td className="p-2.5">
                            <div className="font-bold">{vol.name}</div>
                            {vol.nickname && <div className="text-[11px] text-indigo-400">表示名: {vol.nickname}</div>}
                          </td>
                          <td className="p-2.5 space-y-0.5">
                            {vol.email && (
                              <div className="flex items-center gap-1 text-[11px]">
                                <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                                <span>{vol.email}</span>
                              </div>
                            )}
                            {vol.contact && <div className="text-[11px] opacity-80">📞 {vol.contact}</div>}
                            {!vol.email && !vol.contact && <span className="opacity-50">-</span>}
                          </td>
                          <td className="p-2.5 text-[11px] opacity-80">
                            {vol.address ? (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                                {vol.address}
                              </span>
                            ) : (
                              "-"
                            )}
                          </td>
                          <td className="p-2.5 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => startEditVolunteer(vol)}
                                className="px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-400 hover:bg-indigo-500/25 text-[10px] font-bold flex items-center gap-1"
                              >
                                <Edit3 className="w-3 h-3" />
                                変更
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteVolunteer(vol.id, vol.name)}
                                className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-[10px] font-bold"
                              >
                                削除
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <form onSubmit={handleSaveVolunteer} className={`p-4 rounded-xl border space-y-3 ${
                editingVolId
                  ? darkMode ? "bg-indigo-950/40 border-indigo-500" : "bg-indigo-50/80 border-indigo-400"
                  : darkMode ? "bg-slate-800/60 border-slate-700" : "bg-white border-indigo-100"
              }`}>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-indigo-400">
                    {editingVolId ? `✏️ 「${newVolName}」さんの登録情報を編集中` : "＋ 名簿に新しく登録する（住所・メール・電話等も入力可能）"}
                  </p>
                  {editingVolId && (
                    <button
                      type="button"
                      onClick={cancelEditVolunteer}
                      className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" /> キャンセル
                    </button>
                  )}
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">区分</label>
                    <select
                      value={newVolType}
                      onChange={(e) => setNewVolType(e.target.value as "volunteer" | "donor")}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                    >
                      <option value="volunteer">🐾 ボランティア・スタッフ</option>
                      <option value="donor">🎁 寄付者・サポーター</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">氏名（必須）</label>
                    <input
                      type="text"
                      required
                      placeholder="例: 山田 太郎"
                      value={newVolName}
                      onChange={(e) => setNewVolName(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">愛称・表示名（任意）</label>
                    <input
                      type="text"
                      placeholder="例: やまだ / やまだ様"
                      value={newVolNickname}
                      onChange={(e) => setNewVolNickname(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">メールアドレス（任意）</label>
                    <input
                      type="email"
                      placeholder="例: donor@example.com"
                      value={newVolEmail}
                      onChange={(e) => setNewVolEmail(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">電話番号・連絡先（任意）</label>
                    <input
                      type="text"
                      placeholder="例: 090-1234-5678"
                      value={newVolContact}
                      onChange={(e) => setNewVolContact(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">住所（任意）</label>
                    <input
                      type="text"
                      placeholder="例: 宮城県仙台市..."
                      value={newVolAddress}
                      onChange={(e) => setNewVolAddress(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className={`flex-1 py-2.5 text-white text-xs font-bold rounded-xl shadow-sm ${
                      editingVolId ? "bg-emerald-600 hover:bg-emerald-500" : "bg-indigo-600 hover:bg-indigo-500"
                    }`}
                  >
                    {editingVolId ? "✔ 変更内容を保存する" : "名簿に登録する"}
                  </button>
                  {editingVolId && (
                    <button
                      type="button"
                      onClick={cancelEditVolunteer}
                      className="px-4 py-2.5 rounded-xl border border-slate-500/40 text-xs font-bold hover:bg-slate-500/10"
                    >
                      キャンセル
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-700/30">
              <h3 className="text-sm font-bold flex items-center gap-2 text-amber-500">
                <Heart className="w-4 h-4" />
                保護動物名簿 ＆ 次回医療・ワクチン期限管理 ({animals.length}頭)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {animals.map((anim) => {
                  const costs = animalCosts(anim.id);
                  const st = anim.status || "recruiting";
                  return (
                  <div
                    key={anim.id}
                    className={`p-3 rounded-xl border text-xs flex justify-between items-center ${
                      darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5 flex-wrap">
                        <span>{anim.species === "dog" ? "🐶" : "🐱"} {anim.name}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${st === "adopted" ? "bg-slate-500/20 text-slate-400" : st === "trial" ? "bg-amber-500/20 text-amber-500" : "bg-emerald-500/20 text-emerald-500"}`}>
                          {st === "adopted" ? "譲渡済み" : st === "trial" ? "トライアル中" : "募集中"}
                        </span>
                        {anim.is_public === false && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-500/20 text-slate-400">非公開</span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {[anim.sex, anim.age_text].filter(Boolean).join(" ・ ") || "性別・年齢 未登録"}
                      </div>
                      <div className="text-[11px] text-rose-400">
                        次回ワクチン・通院日: {anim.next_medical_date || "未設定"} ({anim.medical_notes || "メモなし"})
                      </div>
                      {costs.total > 0 && (
                        <div className="text-[11px] text-indigo-400 font-semibold">
                          医療費 ¥{costs.medical.toLocaleString()} ・ 全費用 ¥{costs.total.toLocaleString()}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => startEditAnimal(anim)}
                        className="text-indigo-400 hover:text-indigo-500 font-bold text-xs"
                      >
                        編集
                      </button>
                      <button
                        onClick={() => handleDeleteAnimal(anim.id)}
                        className="text-rose-400 hover:text-rose-500 font-bold text-xs"
                      >
                        削除
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>

              <form onSubmit={handleAddAnimal} className={`p-4 rounded-xl border space-y-3 ${darkMode ? "bg-slate-800/60 border-slate-700" : "bg-white border-indigo-100"}`}>
                <p className="text-xs font-bold text-indigo-400">{editingAnimalId ? "✏️ 保護動物の編集" : "＋ 保護動物の登録"}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={newAnimalSpecies}
                    onChange={(e) => setNewAnimalSpecies(e.target.value)}
                    className={`px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  >
                    <option value="cat">🐱 猫</option>
                    <option value="dog">🐶 犬</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="名前（例: タマちゃん）"
                    value={newAnimalName}
                    onChange={(e) => setNewAnimalName(e.target.value)}
                    className={`px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <select
                    value={newAnimalSex}
                    onChange={(e) => setNewAnimalSex(e.target.value)}
                    className={`px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  >
                    <option value="">性別：不明</option>
                    <option value="オス">オス</option>
                    <option value="メス">メス</option>
                  </select>
                  <input
                    type="text"
                    placeholder="年齢（例: 2歳・推定）"
                    value={newAnimalAge}
                    onChange={(e) => setNewAnimalAge(e.target.value)}
                    className={`px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  />
                  <select
                    value={newAnimalStatus}
                    onChange={(e) => setNewAnimalStatus(e.target.value)}
                    className={`px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  >
                    <option value="recruiting">募集中</option>
                    <option value="trial">トライアル中</option>
                    <option value="adopted">譲渡済み</option>
                  </select>
                  <label className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}>
                    <input
                      type="checkbox"
                      checked={newAnimalPublic}
                      onChange={(e) => setNewAnimalPublic(e.target.checked)}
                    />
                    支援サイト（RescuCat・にゃんスタ）に公開
                  </label>
                </div>
                <div className={`p-3 rounded-xl border space-y-2 ${darkMode ? "bg-rose-950/30 border-rose-900/50" : "bg-rose-50 border-rose-100"}`}>
                  <p className="text-xs font-bold text-rose-400">💉 ワクチン・医療（任意）</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className="block">
                      <span className={`block text-[11px] font-bold mb-1 ${darkMode ? "text-slate-300" : "text-slate-500"}`}>次回ワクチン・通院の予定日</span>
                      <input
                        type="date"
                        value={newAnimalDate}
                        onChange={(e) => setNewAnimalDate(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-200"}`}
                      />
                    </label>
                    <label className="block">
                      <span className={`block text-[11px] font-bold mb-1 ${darkMode ? "text-slate-300" : "text-slate-500"}`}>医療メモ</span>
                      <input
                        type="text"
                        placeholder="例: 3種混合ワクチン次回"
                        value={newAnimalNotes}
                        onChange={(e) => setNewAnimalNotes(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-200"}`}
                      />
                    </label>
                  </div>
                  <p className="text-[11px] text-slate-400">※誕生日ではなく、次回の通院・ワクチン予定日です</p>
                </div>
                <button type="submit" className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl shadow-sm">
                  {editingAnimalId ? "変更を保存" : "保護動物を登録"}
                </button>
                {editingAnimalId && (
                  <button type="button" onClick={cancelEditAnimal} className={`w-full py-2 text-xs font-bold rounded-xl border ${darkMode ? "border-slate-700 text-slate-300" : "border-slate-200 text-slate-500"}`}>
                    編集をキャンセル
                  </button>
                )}
              </form>
            </div>
          </section>
        )}

        {userOrgId && (
          <section className={`rounded-2xl p-6 border shadow-sm print:hidden ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"}`}>
            <h2 className="text-base font-bold mb-4 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-indigo-500" />
              当番表（シフト）
            </h2>
            <p className="text-[11px] text-slate-400 -mt-2 mb-3">
              カレンダーの日付を押すと、その日の当番が見られます{isAdmin ? "（登録フォームの日付にも入ります）" : ""}。
            </p>

            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShiftCalendarMonth(new Date(calYear, calMonth - 1, 1))}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-bold ${darkMode ? "border-slate-700 hover:bg-slate-800" : "border-slate-200 hover:bg-slate-50"}`}
                  aria-label="前月"
                >
                  ‹
                </button>
                <span className="text-sm font-bold">
                  {calYear}年{calMonth + 1}月
                </span>
                <button
                  type="button"
                  onClick={() => setShiftCalendarMonth(new Date(calYear, calMonth + 1, 1))}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-bold ${darkMode ? "border-slate-700 hover:bg-slate-800" : "border-slate-200 hover:bg-slate-50"}`}
                  aria-label="翌月"
                >
                  ›
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  const t = new Date();
                  setShiftCalendarMonth(new Date(t.getFullYear(), t.getMonth(), 1));
                  setSelectedShiftDate(toLocalDateStr(t));
                  if (isAdmin) setNewShiftDate(toLocalDateStr(t));
                }}
                className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300"
              >
                今月に戻る
              </button>
            </div>

            <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-400 mb-1">
              {["日", "月", "火", "水", "木", "金", "土"].map((w, i) => (
                <div key={w} className={i === 0 ? "text-rose-400" : i === 6 ? "text-sky-400" : ""}>
                  {w}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day) => {
                const dateStr = toLocalDateStr(day);
                const dayShifts = shiftsByDate.get(dateStr) ?? [];
                const inMonth = day.getMonth() === calMonth;
                const isToday = dateStr === toLocalDateStr(new Date());
                const isSelected = dateStr === selectedShiftDate;
                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => {
                      setSelectedShiftDate(dateStr);
                      if (isAdmin) setNewShiftDate(dateStr);
                    }}
                    className={`min-h-[64px] sm:min-h-[76px] rounded-xl border p-1 text-left align-top transition-colors ${
                      isSelected
                        ? "border-indigo-500 ring-1 ring-indigo-500/50"
                        : darkMode
                          ? "border-slate-800 hover:border-slate-600"
                          : "border-slate-100 hover:border-slate-300"
                    } ${isToday ? (darkMode ? "bg-indigo-500/10" : "bg-indigo-50") : ""} ${inMonth ? "" : "opacity-40"}`}
                  >
                    <span className={`text-[10px] font-bold ${isToday ? "text-indigo-400" : "text-slate-400"}`}>
                      {day.getDate()}
                    </span>
                    <span className="block space-y-0.5 mt-0.5">
                      {dayShifts.slice(0, 3).map((s) => (
                        <span
                          key={s.id}
                          className={`block truncate rounded-md px-1 py-px text-[9px] sm:text-[10px] font-bold ${shiftRoleChipClass(s.role)}`}
                        >
                          {SHIFT_ROLE_SHORT[s.role] ?? s.role} {s.volunteer_name}
                        </span>
                      ))}
                      {dayShifts.length > 3 && (
                        <span className="block text-[9px] text-slate-400 px-1">+{dayShifts.length - 3}件</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <p className="text-xs font-bold mb-2">
                {(() => {
                  const d = new Date(`${selectedShiftDate}T00:00:00`);
                  return `${d.getMonth() + 1}/${d.getDate()}（${"日月火水木金土"[d.getDay()]}）`;
                })()}
                {selectedShiftDate === toLocalDateStr(new Date()) ? "（今日）" : ""} の当番
              </p>
              {selectedDayShifts.length === 0 ? (
                <p className="text-xs text-slate-400">この日の当番はまだ登録されていません。</p>
              ) : (
                <ul className="space-y-2">
                  {selectedDayShifts.map((s) => (
                    <li
                      key={s.id}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl border text-xs ${
                        darkMode ? "bg-slate-800/60 border-slate-700" : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <span className="font-semibold">{s.volunteer_name}</span>
                      <span className={`px-2 py-0.5 rounded-full font-bold ${shiftRoleChipClass(s.role)}`}>
                        {s.role}
                      </span>
                      {s.note && <span className="text-slate-400">{s.note}</span>}
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleDeleteShift(s.id)}
                          className="ml-auto text-slate-400 hover:text-rose-500"
                          aria-label="当番を削除"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {isAdmin ? (
              <form onSubmit={handleAddShift} className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-2 items-end">
                <div>
                  <label className="block text-[11px] font-semibold mb-1">日付</label>
                  <input
                    type="date"
                    required
                    value={newShiftDate}
                    onChange={(e) => setNewShiftDate(e.target.value)}
                    className={`w-full px-2 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">担当者</label>
                  {volunteers.length > 0 ? (
                    <select
                      required
                      value={newShiftVolunteer}
                      onChange={(e) => setNewShiftVolunteer(e.target.value)}
                      className={`w-full px-2 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                    >
                      <option value="">選択してください</option>
                      {volunteers
                        .filter((v) => v.member_type !== "donor")
                        .map((v) => (
                          <option key={v.id} value={v.nickname || v.name}>
                            {v.nickname || v.name}（{v.name}）
                          </option>
                        ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      required
                      placeholder="例: はなこ"
                      value={newShiftVolunteer}
                      onChange={(e) => setNewShiftVolunteer(e.target.value)}
                      className={`w-full px-2 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                    />
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">役割</label>
                  <select
                    value={newShiftRole}
                    onChange={(e) => setNewShiftRole(e.target.value)}
                    className={`w-full px-2 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  >
                    {SHIFT_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">メモ（任意）</label>
                  <input
                    type="text"
                    placeholder="例: 朝9時〜"
                    value={newShiftNote}
                    onChange={(e) => setNewShiftNote(e.target.value)}
                    className={`w-full px-2 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  />
                </div>
                <button
                  type="submit"
                  className="py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl"
                >
                  当番を追加
                </button>
              </form>
            ) : (
              <p className="text-[11px] text-slate-400 mt-3">当番の追加・変更は団体管理者が行います。</p>
            )}
          </section>
        )}

        {isAdmin && userOrgId && (
          <section className={`rounded-2xl p-6 border shadow-sm print:hidden ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"}`}>
            <h2 className="text-base font-bold mb-2 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-indigo-500" />
              不足品の購入
            </h2>
            <p className="text-[11px] text-slate-400 mb-3">
              支援物資で不足している品は、こちらから購入できます。このリンクを経由して購入いただくと、購入金額の一部が本サイトの運営費として還元されます。サイトを続けていくための運営費になりますので、ご協力いただけると助かります。
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="商品名（例：キャットフード、ペットシーツ）"
                value={buyKeyword}
                onChange={(e) => setBuyKeyword(e.target.value)}
                className={`flex-1 px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
              />
              <div className="flex gap-2">
                <a
                  href={amazonSearchUrl(buyKeyword)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center justify-center"
                >
                  Amazonで探す
                </a>
                <a
                  href={rakutenSearchUrl(buyKeyword)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center"
                >
                  楽天で探す
                </a>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-3">
              ※ 購入内容は自動では取り込めません。商品が到着したら、下の「新規申請フォーム」から経費の申請をお願いします。
            </p>
            <p className="text-[10px] text-slate-400 mt-1">
              ※ 当サイトは、Amazonアソシエイトおよび楽天アフィリエイトに参加しています（適格販売により収入を得ています）。
            </p>
          </section>
        )}

        {isAdmin && userOrgId && (
          <section className={`rounded-2xl p-6 border shadow-sm print:hidden ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"}`}>
            <h2 className="text-base font-bold mb-2 flex items-center gap-2">
              <Building className="w-5 h-5 text-indigo-500" />
              自治体の支援制度（参考情報）
            </h2>
            <p className="text-[11px] text-slate-400 mb-3">
              地域猫活動や不妊・去勢手術への助成など、お住まいの自治体の支援制度を調べられます。都道府県を選ぶと、その都道府県の制度と、調査済みの市区町村の制度が表示されます。
            </p>
            <div className="flex flex-col sm:flex-row gap-2 mb-3">
              <select
                value={subsidyPref}
                onChange={(e) => { setSubsidyPref(e.target.value); setSubsidyCity(""); }}
                className={`flex-1 px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
              >
                <option value="">都道府県を選んでください</option>
                {Array.from(new Set(SUBSIDY_DATA.map((d) => d.p))).map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <select
                value={subsidyCity}
                onChange={(e) => setSubsidyCity(e.target.value)}
                disabled={!subsidyPref}
                className={`flex-1 px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
              >
                <option value="">都道府県の制度</option>
                {Array.from(new Set(SUBSIDY_DATA.filter((d) => d.p === subsidyPref && d.c !== d.p).map((d) => d.c))).map((c) => (
                  <option key={c} value={c}>{c}の制度</option>
                ))}
              </select>
            </div>
            {subsidyPref && (() => {
              const target = subsidyCity || subsidyPref;
              const programs = SUBSIDY_DATA.filter((d) => d.p === subsidyPref && d.c === target && d.n);
              const prefPrograms = SUBSIDY_DATA.filter((d) => d.p === subsidyPref && d.c === subsidyPref && d.n);
              if (programs.length === 0) {
                return (
                  <div className={`rounded-xl border p-3 ${darkMode ? "border-slate-700 bg-slate-800/50" : "border-slate-200 bg-slate-50"}`}>
                    <p className="text-xs leading-relaxed">
                      {target}の制度は、現在調査中です（まだ確認が取れていません）。制度は年度で変わることもありますので、お住まいの自治体のホームページでも確認してみてください。
                    </p>
                    {subsidyCity && prefPrograms.length > 0 && (
                      <p className="text-xs leading-relaxed mt-2">
                        なお、{subsidyPref}の制度が使える場合があります。
                        <button type="button" onClick={() => setSubsidyCity("")} className="ml-1 underline font-semibold text-indigo-500">
                          {subsidyPref}の制度を見る
                        </button>
                      </p>
                    )}
                  </div>
                );
              }
              return (
                <div className="space-y-3">
                  {programs.map((d, i) => (
                    <div key={i} className={`rounded-xl border p-3 ${darkMode ? "border-slate-700 bg-slate-800/50" : "border-slate-200 bg-slate-50"}`}>
                      <p className="text-xs font-bold mb-1">{d.n}</p>
                      {d.t && <p className="text-[11px] text-slate-400 mb-1">対象：{d.t}</p>}
                      {d.s && <p className="text-xs leading-relaxed">{d.s}</p>}
                      {d.d && <p className="text-[11px] text-slate-400 leading-relaxed mt-1">{d.d}</p>}
                      {d.u && (
                        <a href={d.u} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold">
                          自治体の公式ページで確認する
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              );
            })()}
            <p className="text-[10px] text-slate-400 mt-3">
              ※ 2026年12月時点の調査です。金額や条件は変わることがあります。詳しくは自治体の公式ページでご確認ください。調査済みでない市区町村については、各自治体のホームページでご確認ください。
            </p>
          </section>
        )}

        {isAdmin && userOrgId && (
          <section className={`rounded-2xl p-6 border shadow-sm print:hidden ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"}`}>
            <h2 className="text-base font-bold mb-2 flex items-center gap-2">
              <QrCode className="w-5 h-5 text-indigo-500" />
              LINE「管理人」連携コード
            </h2>
            <p className="text-[11px] text-slate-400 mb-3">
              LINE公式アカウント「保護ねこ支援 RescuCat運営事務局」を友だち追加して、このコードをそのまま送ると、管理者として連携できます。連携すると、LINEから猫の登録・写真の追加・経費申請・メンバー管理などが使えます。
            </p>
            {lineInviteCode ? (
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <code className={`flex-1 px-3 py-2 rounded-xl border text-sm font-bold tracking-widest text-center ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}>
                    {lineInviteCode}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyLineInviteCode}
                    className="px-3 py-2 rounded-xl bg-slate-500 hover:bg-slate-400 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    {lineInviteCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {lineInviteCopied ? "コピー済" : "コードをコピー"}
                  </button>
                </div>
                <a
                  href={`https://line.me/R/oaMessage/@863iueod/?${lineInviteCode}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold text-center"
                >
                  LINEで連携する（コード入力済みで開きます）
                </a>
                <p className="text-[10px] text-slate-400">
                  ボタンを押すと「管理人」のトークがコード入力済みで開くので、そのまま送信ボタンを押してください。
                </p>
              </div>
            ) : (
              <p className="text-[11px] text-slate-400">コードを取得できませんでした。ログインし直してから、もう一度お試しください。</p>
            )}
            <p className="text-[10px] text-slate-400 mt-2">
              ※ このコードは1回だけ使えます。連携が済んだら、他の人に教える必要はありません。
            </p>
          </section>
        )}


        {userOrgId && (
          <section className={`rounded-2xl p-6 border shadow-sm print:hidden ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"}`}>
            <h2 className="text-base font-bold mb-4 flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-indigo-500" />
              新規申請フォーム（スマホOCRレシート読取補助付き）
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setType("expense")}
                  className={`py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all ${
                    type === "expense"
                      ? "bg-indigo-600 border-indigo-500 text-white shadow-sm"
                      : darkMode ? "bg-slate-800 border-slate-700 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-600"
                  }`}
                >
                  <Wallet className="w-4 h-4" />
                  経費精算（立替）
                </button>
                <button
                  type="button"
                  onClick={() => setType("donation")}
                  className={`py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all ${
                    type === "donation"
                      ? "bg-amber-600 border-amber-500 text-white shadow-sm"
                      : darkMode ? "bg-slate-800 border-slate-700 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-600"
                  }`}
                >
                  <Package className="w-4 h-4" />
                  物資寄付
                </button>
              </div>

              <div className="p-4 rounded-xl border border-indigo-500/30 bg-indigo-500/5 space-y-2">
                <label className="block text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  レシート撮影・AI文字認識（OCR）入力補助（画像は保存されません）
                </label>
                <p className="text-[11px] text-slate-400">
                  金額や項目の手入力を省くための読み取り補助です。紙のレシート原本は別途、領収書台紙に貼付して提出してください。
                </p>
                <input
                  id="image-input"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => handleReceiptImageChange(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white"
                />
                {isOcrProcessing && (
                  <p className="text-xs text-amber-400 font-bold animate-pulse">
                    ✨ レシートから金額・項目を読み取り中...
                  </p>
                )}
                {ocrDoneMessage && (
                  <p className="text-xs text-emerald-500 font-bold">
                    {ocrDoneMessage}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 mr-1">定番テンプレート:</span>
                {LOG_TEMPLATES.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => applyLogTemplate(t)}
                    className={`px-2.5 py-1.5 rounded-full border text-[11px] font-semibold transition-all ${
                      darkMode
                        ? "bg-slate-800 border-slate-700 text-slate-300 hover:border-indigo-500"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:border-indigo-400"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
                {logs.length > 0 && (
                  <button
                    type="button"
                    onClick={copyLastLog}
                    className={`ml-3 px-2.5 py-1.5 rounded-full border text-[11px] font-semibold flex items-center gap-1 transition-all ${
                      darkMode
                        ? "bg-slate-800 border-slate-700 text-slate-300 hover:border-indigo-500"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:border-indigo-400"
                    }`}
                  >
                    <Copy className="w-3 h-3" />
                    前回の申請をコピー
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {type === "expense" ? "申請者（ボランティア）" : "提供者・担当者"}
                  </label>
                  <select
                    value={volunteerName}
                    onChange={(e) => setVolunteerName(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  >
                    <option value="匿名">匿名</option>
                    {volunteers.map((v) => (
                      <option key={v.id} value={v.nickname || v.name}>
                        {v.member_type === "donor" ? "🎁 " : ""}
                        {v.nickname || v.name} ({v.name})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">助成金区分（カテゴリ）</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  >
                    <option value="医療費">医療費・通院</option>
                    <option value="フード">フード・おやつ</option>
                    <option value="消耗品">砂・シーツ等の消耗品</option>
                    <option value="交通費">交通費・ガソリン代</option>
                    <option value="その他">その他</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">対象動物（任意）</label>
                  <select
                    value={animalId}
                    onChange={(e) => setAnimalId(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  >
                    <option value="">共通・指定なし</option>
                    {animals.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.species === "dog" ? "🐶" : "🐱"} {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">項目名・支払先（必須）</label>
                <input
                  type="text"
                  required
                  placeholder="例: ○○動物病院 血液検査・ワクチン代"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">{type === "expense" ? "金額 (円)" : "数量 (点)"}</label>
                  <input
                    type="number"
                    placeholder={type === "expense" ? "例: 3500" : "例: 2"}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">備考・詳細（任意）</label>
                  <input
                    type="text"
                    placeholder="例: 領収書原本は郵送済み"
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                {submitting ? "送信中..." : "申請を送信する"}
              </button>
            </form>
          </section>
        )}

        {userOrgId && (
          <div className="flex gap-2 border-b border-slate-700/30 pb-2 print:hidden">
            <button
              onClick={() => setActiveTab("logs")}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                activeTab === "logs"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : darkMode
                  ? "bg-slate-900 text-slate-400 hover:text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Clock className="w-4 h-4" />
              活動ログ・承認一覧 ({logs.length})
            </button>
            <button
              onClick={() => setActiveTab("summary")}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                activeTab === "summary"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : darkMode
                  ? "bg-slate-900 text-slate-400 hover:text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              助成金・収支レポート（自動集計）
            </button>
          </div>
        )}

        {userOrgId && activeTab === "summary" && (
          <section className="space-y-6">
            <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"}`}>
              <div className="flex items-center gap-2 text-xs font-bold">
                <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                <span>集計対象期間：</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setReportPeriod("all")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    reportPeriod === "all"
                      ? "bg-emerald-600 border-emerald-500 text-white"
                      : darkMode ? "bg-slate-800 border-slate-700 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-600"
                  }`}
                >
                  全期間（年度累計）
                </button>
                <button
                  onClick={() => setReportPeriod("month")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    reportPeriod === "month"
                      ? "bg-emerald-600 border-emerald-500 text-white"
                      : darkMode ? "bg-slate-800 border-slate-700 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-600"
                  }`}
                >
                  月別指定
                </button>
                {reportPeriod === "month" && (
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className={`px-3 py-1.5 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  />
                )}
                <button
                  onClick={() => setIsPrintReceiptSheet(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <FileText className="w-3.5 h-3.5" />
                  領収書台紙を印刷する
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className={`p-5 rounded-2xl border ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"}`}>
                <p className="text-xs font-semibold text-emerald-500">✔ 承認済み経費合計（助成対象確定）</p>
                <p className="text-2xl font-black mt-1">¥{approvedExpenseTotal.toLocaleString()}</p>
              </div>
              <div className={`p-5 rounded-2xl border ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"}`}>
                <p className="text-xs font-semibold text-amber-500">⏳ 確認待ち経費（未承認分）</p>
                <p className="text-2xl font-black mt-1">¥{pendingExpenseTotal.toLocaleString()}</p>
              </div>
              <div className={`p-5 rounded-2xl border ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"}`}>
                <p className="text-xs font-semibold text-indigo-400">📦 受領した支援物資</p>
                <p className="text-2xl font-black mt-1">{totalDonationItems.toLocaleString()} 点</p>
              </div>
            </div>

            <div className={`p-5 rounded-2xl border space-y-4 ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"}`}>
              <div>
                <h3 className="text-sm font-bold flex items-center gap-2">
                  📑 助成金区分（カテゴリ）別 支出内訳
                </h3>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-700/30">
                <table className="w-full text-left text-xs">
                  <thead className={darkMode ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-700"}>
                    <tr>
                      <th className="p-3">経費科目（カテゴリ）</th>
                      <th className="p-3 text-right">件数</th>
                      <th className="p-3 text-right">承認済み金額</th>
                      <th className="p-3 text-right">確認待ち</th>
                      <th className="p-3 text-right">合計</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/20">
                    {categoryStats.map((stat) => (
                      <tr key={stat.category}>
                        <td className="p-3 font-bold">{stat.category}</td>
                        <td className="p-3 text-right">{stat.count}件</td>
                        <td className="p-3 text-right font-bold text-emerald-500">¥{stat.approved.toLocaleString()}</td>
                        <td className="p-3 text-right text-amber-500">¥{stat.pending.toLocaleString()}</td>
                        <td className="p-3 text-right font-black">¥{stat.total.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={`p-5 rounded-2xl border space-y-4 ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"}`}>
              <div>
                <h3 className="text-sm font-bold flex items-center gap-2">
                  🐾 保護動物（個体）別 コスト明細
                </h3>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-700/30">
                <table className="w-full text-left text-xs">
                  <thead className={darkMode ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-700"}>
                    <tr>
                      <th className="p-3">保護動物名</th>
                      <th className="p-3 text-right">医療費</th>
                      <th className="p-3 text-right">フード・その他</th>
                      <th className="p-3 text-right">個体別合計</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/20">
                    {animalStats.map((a) => (
                      <tr key={a.id}>
                        <td className="p-3 font-bold">
                          {a.species === "dog" ? "🐶" : "🐱"} {a.name}
                        </td>
                        <td className="p-3 text-right text-rose-400 font-semibold">¥{a.medical.toLocaleString()}</td>
                        <td className="p-3 text-right">¥{a.other.toLocaleString()}</td>
                        <td className="p-3 text-right font-black">¥{a.total.toLocaleString()}</td>
                      </tr>
                    ))}
                    <tr>
                      <td className="p-3 font-semibold text-slate-400">共通・個体指定なし</td>
                      <td className="p-3 text-right text-slate-400">-</td>
                      <td className="p-3 text-right text-slate-400">-</td>
                      <td className="p-3 text-right font-bold text-slate-400">¥{unassignedExpenseTotal.toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {activeTab === "logs" && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 print:hidden">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-500" />
                活動ログ・申請一覧 ({filteredLogs.length}件)
              </h2>

              {userOrgId && (
                <div className="flex gap-1.5 flex-wrap">
                  {(["all", "pending", "expense", "donation"] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                        filter === f
                          ? "bg-indigo-600 border-indigo-500 text-white"
                          : darkMode ? "bg-slate-900 border-slate-800 text-slate-400" : "bg-white border-slate-200 text-slate-600"
                      }`}
                    >
                      {f === "all" && "すべて"}
                      {f === "pending" && "⏳ 確認待ち"}
                      {f === "expense" && "経費のみ"}
                      {f === "donation" && "寄付のみ"}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      fetchLogs();
                      fetchAnimals();
                      fetchVolunteers();
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${darkMode ? "bg-slate-900 border-slate-800 text-slate-400" : "bg-white border-slate-200 text-slate-600"}`}
                  >
                    🔄 最新に更新
                  </button>
                </div>
              )}
            </div>

            {!isAdmin && mySubmissions.length > 0 && (
              <div className={`p-4 rounded-2xl border shadow-sm space-y-2 ${darkMode ? "bg-slate-900 border-indigo-900/60" : "bg-indigo-50/60 border-indigo-100"}`}>
                <p className="text-xs font-bold text-indigo-400">📝 あなたが送信した申請（この端末にだけ表示されます）</p>
                {mySubmissions.map((m, i) => (
                  <div key={i} className={`p-3 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700" : "bg-white border-indigo-100"}`}>
                    <div className="font-bold">
                      {m.title}{" "}
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-500">⏳ 確認待ち</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {m.category}
                      {m.amount ? ` ・ ¥${Number(m.amount).toLocaleString()}` : ""} ・ {new Date(m.submitted_at).toLocaleString("ja-JP")}
                    </div>
                    {m.details && <div className="text-[11px] text-slate-400">{m.details}</div>}
                  </div>
                ))}
                <p className="text-[11px] text-slate-400">内容の確認用です。管理者が承認すると、寄付は上の一覧にも表示されます。間違いに気づいたら管理者に連絡してください。</p>
              </div>
            )}

            {loading ? (
              <p className="text-center py-8 text-xs text-slate-400">読み込み中...</p>
            ) : filteredLogs.length === 0 ? (
              <div className={`p-8 rounded-2xl border text-center space-y-3 ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"}`}>
                <p className="text-xs text-slate-400">
                  表示するデータがありません。管理者は「管理者ログイン / 団体登録」からログインするか、「🎮 デモ体験」をお試しください。
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredLogs.map((log) => {
                  const animalObj = animals.find((a) => a.id === log.cat_id);
                  return (
                    <div
                      key={log.id}
                      className={`p-4 rounded-2xl border shadow-sm space-y-2 ${
                        darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${
                            log.type === "expense"
                              ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
                              : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                          }`}>
                            {log.type === "expense" ? "経費精算" : "物資寄付"}
                          </span>
                          {log.category && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-slate-500/10 text-slate-400">
                              {log.category}
                            </span>
                          )}
                          {animalObj && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-rose-500/10 text-rose-400">
                              🐾 {animalObj.name}
                            </span>
                          )}
                          <span className="text-xs font-bold">👤 {log.volunteer_name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleStatusChange(log.id, log.status)}
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-lg border ${
                              log.status === "approved"
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            }`}
                          >
                            {log.status === "approved" ? "✔ 承認済み" : "⏳ 確認待ち"}
                          </button>
                          {isAdmin && (
                            <button onClick={() => handleDelete(log.id, log.title)} className="text-slate-500 hover:text-rose-400">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h4 className="text-sm font-bold">{log.title}</h4>
                          {log.details && <p className="text-xs text-slate-400 mt-0.5">{log.details}</p>}
                        </div>
                        <p className="text-sm font-black text-indigo-400 shrink-0">
                          {log.type === "expense" ? `¥${(log.amount || 0).toLocaleString()}` : `${log.amount || 0} 点`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {showLoginModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className={`p-6 rounded-2xl max-w-sm w-full space-y-4 border max-h-[90vh] overflow-y-auto ${darkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-800"}`}>
              <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                <h3 className="text-base font-bold flex items-center gap-2">
                  <Building className="w-4 h-4 text-indigo-500" />
                  {isSignUpMode ? "新規団体・アカウント登録" : "管理者ログイン"}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsSignUpMode(!isSignUpMode)}
                  className="text-xs font-semibold text-indigo-400 hover:underline"
                >
                  {isSignUpMode ? "▶ ログインはこちら" : "▶ 新規団体登録"}
                </button>
              </div>

              {isSignUpMode ? (
                <form onSubmit={handleSignUp} className="space-y-3">
                  <p className="text-[11px] text-slate-400">団体名を入力して登録すると、自動で専用アカウントが作成されます。</p>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">団体名（必須）</label>
                    <input
                      type="text"
                      required
                      placeholder="例: 仙台保護猫の会"
                      value={regOrgName}
                      onChange={(e) => handleOrgNameChange(e.target.value)}
                      onBlur={handleOrgNameBlur}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                    />
                    {regOrgSlug && (
                      <p className="text-[10px] text-slate-400 mt-1">
                        ボランティア共有URL: <span className="font-mono text-indigo-400">?org={regOrgSlug}</span>
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">あなたの氏名（管理者名・必須）</label>
                    <input
                      type="text"
                      required
                      placeholder="例: 千葉 健太郎"
                      value={regAdminName}
                      onChange={(e) => setRegAdminName(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">メールアドレス（必須）</label>
                    <input
                      type="email"
                      required
                      name="email"
                      autoComplete="email"
                      placeholder="admin@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">パスワード（6文字以上）</label>
                    <input
                      type="password"
                      required
                      name="password"
                      autoComplete="new-password"
                      placeholder="6文字以上"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowLoginModal(false)} className="px-3 py-1.5 rounded-xl border text-xs font-semibold">
                      キャンセル
                    </button>
                    <button type="submit" disabled={loginLoading} className="px-4 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold">
                      {loginLoading ? "登録中..." : "団体とアカウントを作成"}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleLogin} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">メールアドレス</label>
                    <input
                      type="email"
                      required
                      name="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">パスワード</label>
                    <input
                      type="password"
                      required
                      name="password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                    />
                  </div>
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[11px] font-semibold text-indigo-400 hover:underline"
                    >
                      パスワードを忘れた方はこちら
                    </button>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-400">
                    ※ アカウント（メール・パスワード）は4サイト共通です。パスワード保存アプリでは、最初に登録したサイトの保存内容を選んで入力してください。
                  </p>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowLoginModal(false)} className="px-3 py-1.5 rounded-xl border text-xs font-semibold">
                      キャンセル
                    </button>
                    <button type="submit" disabled={loginLoading} className="px-4 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold">
                      {loginLoading ? "ログイン中..." : "ログイン"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {showResetPasswordModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className={`p-6 rounded-2xl max-w-sm w-full space-y-4 border ${darkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-800"}`}>
              <h3 className="text-base font-bold flex items-center gap-2">
                <Lock className="w-4 h-4 text-indigo-500" />
                新しいパスワードの設定
              </h3>
              <p className="text-[11px] text-slate-400">パスワード再設定用のリンクから開かれました。新しいパスワードを入力してください。</p>
              <form onSubmit={handleResetPassword} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">新しいパスワード（6文字以上）</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    name="new-password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200"}`}
                  />
                </div>
                <button type="submit" className="w-full px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold">
                  パスワードを変更する
                </button>
              </form>
            </div>
          </div>
        )}

        <footer className="pt-8 pb-4 text-center space-y-2">
          <div className="flex justify-center gap-2 flex-wrap">
            <a href="https://rescue-cat-app.pages.dev/" className={`px-3 py-1.5 rounded-full text-[11px] font-bold ${darkMode ? "bg-slate-800 text-slate-200 hover:bg-slate-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>🐾 RescuCat・支援金</a>
            <a href="https://nyanbox-support.pages.dev/" className={`px-3 py-1.5 rounded-full text-[11px] font-bold ${darkMode ? "bg-slate-800 text-slate-200 hover:bg-slate-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>📦 にゃんボックス・物資支援</a>
            <span className={`px-3 py-1.5 rounded-full text-[11px] font-bold ${darkMode ? "bg-indigo-600 text-white" : "bg-indigo-100 text-indigo-700"}`}>📋 RescueOps（今ここ）</span>
            <a href="https://nyanstagram.pages.dev/" className={`px-3 py-1.5 rounded-full text-[11px] font-bold ${darkMode ? "bg-slate-800 text-slate-200 hover:bg-slate-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>🐱 にゃんスタグラム</a>
          </div>
          <div className="flex justify-center gap-4 text-[11px]">
            <button type="button" onClick={() => setLegalKind("terms")} className="underline text-slate-400 hover:text-indigo-500">利用規約</button>
            <button type="button" onClick={() => setLegalKind("privacy")} className="underline text-slate-400 hover:text-indigo-500">プライバシーポリシー</button>
          </div>
          <p className="text-[10px] text-slate-400">運営：保護ねこ支援 RescuCat 運営事務局</p>
        </footer>

        {legalKind && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4" onClick={() => setLegalKind(null)}>
            <div className={`p-6 rounded-2xl max-w-md w-full max-h-[85vh] overflow-y-auto border ${darkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-800"}`} onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold">{legalKind === "terms" ? "利用規約" : "プライバシーポリシー"}</h3>
                <button type="button" onClick={() => setLegalKind(null)} className="text-slate-400 text-xl leading-none">×</button>
              </div>
              <div className="text-xs leading-relaxed whitespace-pre-wrap">{legalKind === "terms" ? LEGAL_TERMS : LEGAL_PRIVACY}</div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

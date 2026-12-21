import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { downloadRecord } from './recordExport'

const books = [
  ['I', '열두 개의 기억', '질문 12개', '#2F4858', '#FBF8EE', 12, 226],
  ['II', '단어 엮기', '우연히 만난 단어들', '#C8553D', '#231711', 1, 203],
  ['III', '한 해의 이름', '이름 · 봉투', '#E9D8A6', '#30251D', 3, 238],
  ['IV', '올해의 기록', 'GOOD · BAD · LEARNT', '#5B8E7D', '#1B251D', 3, 213],
  ['V', '가치 카드', '중요도 · 에너지', '#7D4E57', '#FFF6E6', 2, 244],
  ['VI', '인생 그래프', '10세부터 90세', '#F2F0E9', '#30251D', 1, 202],
  ['VII', '2027년의 방향', 'GOAL · HOW · THEN · SO', '#33415C', '#FFF6E6', 1, 229],
  ['VIII', '한 해의 앞뒤', '내 카드', '#D4B16C', '#30251D', 1, 215],
] as const
const questions = [
  '올해 가장 자주 혼자라고 느낀 순간, 나는 어떤 상태였을까?', '올해 가장 오래 머물고 싶었던 순간은?', '나를 편안하게 해 준 장소는?', '아직도 마음에 남아 있는 말은?', '내가 조용히 지켜 낸 것은?', '올해 자주 떠올린 사람은?', '나를 버티게 한 작은 습관은?', '미처 말하지 못한 마음은?', '올해의 나에게 어울리는 색은?', '올해를 떠올리게 하는 소리는?', '올해 내려놓은 것은?', '올해의 나에게 남겨 주고 싶은 단어는?',
]
const examples = [['창가', '안전', '말하지 않음'], ['옅은 초록', '잔잔한 파랑', '따뜻한 회색']]
const values = [
  ['호기심', '모르는 것을 탐색하고 새로운 가능성을 발견해요.', '꽃밭 위의 금테 돋보기', '#546546', '#cba975'],
  ['전문성', '연습과 경험을 통해 내 분야에서 실력을 키워요.', '흉상을 깎는 조각가', '#7b4b47', '#d6a98c'],
  ['목표', '내가 하는 일에서 의미와 방향을 찾아요.', '별이 뜬 설산 봉우리', '#34445f', '#a9b6bd'],
  ['지위', '내가 속한 곳에서 내 위치와 역할을 인정받아요.', '폭포 위의 궁전', '#386667', '#c4cfad'],
  ['질서', '예측 가능한 규칙과 안정된 환경을 만들어요.', '천문 시계와 톱니', '#785b30', '#d9ba77'],
  ['인정', '사람들이 내 모습과 기여를 알아봐 줘요.', '두 손에 든 빛나는 심장 보석', '#744057', '#d3a097'],
  ['명예', '내가 소중히 여기는 원칙에 맞게 행동해요.', '월계수에 둘러싸인 금메달', '#676638', '#dac17e'],
  ['자유', '무엇을 어떻게 할지 스스로 선택해요.', '구름 위를 나는 제비', '#466783', '#c7c7b4'],
  ['힘', '주변에서 일어나는 일과 결정에 영향력을 발휘해요.', '후광을 두른 사자', '#895339', '#deb077'],
  ['관계', '함께하는 사람들과 유대와 신뢰를 쌓아요.', '손을 맞잡은 두 사람', '#575076', '#c4a7b6'],
] as const
const chronica = [['GOOD','올해 가장 좋았던 일은?'], ['BAD','힘들거나 아쉬웠던 일은?'], ['LEARNT','올해 새롭게 알게 된 것은?']]
const directions = [['GOAL','어떤 삶을 살고 싶나요?'], ['HOW','그 삶에 가까워지려면 어떤 경험이 필요할까요?'], ['THEN','그렇다면 어떤 일에 도전할까요?'], ['SO','2027년, 구체적으로 무엇을 할까요?']]
const age = (i: number) => (i + 1) * 10
const empty = (length: number) => Array<string>(length).fill('')
const fresh = () => ({
  intro: false, finished: 0, pages: Array<number>(8).fill(0), lastBook: -1, visited: Array<boolean>(8).fill(false),
  memories: empty(36), dealt: [] as string[], picks: [] as number[], joins: empty(7), name: '', slow: '', sealed: false,
  records: empty(9), scores: [Array<number>(10).fill(5), Array<number>(10).fill(5)], life: Array<number>(9).fill(5), notes: empty(9), direction: empty(4),
})
type RecordData = ReturnType<typeof fresh>
const storageKey = 'annus-2026-record-v1'
const replace = <T,>(items: T[], i: number, value: T) => items.map((item, index) => i === index ? value : item)
const noMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const btnBase = 'inline-flex min-h-11 items-center justify-center gap-3 rounded-[3px] px-4 py-2.5 text-center text-sm font-semibold leading-snug transition-colors focus-visible:outline-seal disabled:cursor-not-allowed disabled:bg-[#ded5c5] disabled:text-soft'
const buttonStyle = (kind: 'primary' | 'outline' | 'text') => `${btnBase} ${kind === 'primary' ? 'border border-ink bg-ink text-paper hover:bg-seal hover:border-seal' : kind === 'outline' ? 'border border-[#a99a81] bg-transparent text-ink hover:bg-deep' : 'text-soft underline decoration-[#a69880] underline-offset-4 hover:text-seal'}`
function Button({ children, onClick, kind = 'outline', className = '', disabled = false }: {children: ReactNode; onClick: () => void; kind?: 'primary' | 'outline' | 'text'; className?: string; disabled?: boolean}) {
  return <button type="button" disabled={disabled} onClick={onClick} className={`${buttonStyle(kind)} ${className}`}>{children}</button>
}
function Icon({name, size = 18}: {name: 'book' | 'shelf' | 'lock' | 'arrow' | 'back' | 'download'; size?: number}) {
  const paths = {book:'M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v13', shelf:'M3 20h18M5 16V5h4v11m2 0V3h4v13m2-11 3 10', lock:'M7 11V8a5 5 0 0 1 10 0v3m-11 0h12v9H6z', arrow:'M4 12h15m-6-6 6 6-6 6', back:'M20 12H5m6-6-6 6 6 6', download:'M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4'}
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={paths[name]}/></svg>
}
function Flourish({ className = '' }: {className?: string}) {
  return <svg aria-hidden="true" className={className} width="54" height="22" viewBox="0 0 54 22" fill="none"><path d="M0 11h15c5 0 7-4 12-8 5 4 7 8 12 8h15M15 11c5 0 7 4 12 8 5-4 7-8 12-8" stroke="currentColor"/><path d="m27 7 4 4-4 4-4-4z" fill="currentColor"/></svg>
}
function Corners() {
  return <div aria-hidden="true" className="pointer-events-none absolute inset-2.5">{['top-0 left-0','top-0 right-0 rotate-90','bottom-0 right-0 rotate-180','bottom-0 left-0 -rotate-90'].map(p => <svg key={p} className={`absolute ${p} text-gold`} width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M1 19V1h18M4 13V4h9M4 8c2 0 4-2 4-4" stroke="currentColor"/></svg>)}</div>
}
function Paper({children, className = ''}: {children: ReactNode; className?: string}) {
  return <section style={{backgroundImage: `linear-gradient(118deg,#b891571c,transparent 48%,#c4a16d24), ${grain}`}} className={`relative rounded-[3px] border border-[#c4ab81] bg-paper shadow-[2px_4px_0_#dac9a8,0_12px_22px_#47351c27] ${className}`}><Corners/>{children}</section>
}
const grain = `url("${import.meta.env.BASE_URL}notebook-grain.svg")`
function Notebook({kind, chapter, folio, children, left}: {kind: 'loose' | 'bound' | 'letter'; chapter: string; folio: string; children: ReactNode; left?: ReactNode}) {
  const bound = kind === 'bound', loose = kind === 'loose'
  return <article className={`relative isolate ${bound ? 'ml-2 rounded-[5px_12px_13px_6px] border border-[#aa9270] bg-[#f3e5c9] shadow-[0_2px_0_#bba47f,0_5px_0_#e0cda7,0_7px_0_#ad9570,0_16px_26px_#50321635] sm:ml-3' : loose ? 'drop-shadow-[0_7px_9px_#5c432933]' : 'rounded-[3px] border border-[#c4ab81] bg-[#f7ead1] shadow-[2px_4px_0_#dcc9a2,0_13px_24px_#50321622]'}`}>
    <div aria-hidden="true" style={{backgroundImage: `${bound ? 'linear-gradient(90deg,#8d613044,transparent 12%,transparent 84%,#b489541f),' : 'linear-gradient(125deg,#b98e4b22,transparent 37%,transparent 65%,#a9794424),'} ${grain}`}} className={`pointer-events-none absolute inset-0 -z-10 rounded-[inherit] ${loose ? 'bg-[#f7ecd4] [clip-path:polygon(0_1%,7%_0%,19%_.6%,32%_0%,53%_.5%,80%_0%,99.5%_.5%,100%_14%,99.65%_33%,100%_56%,99.6%_77%,100%_99%,94%_99.45%,81%_99%,71%_100%,54%_99.6%,35%_100%,14%_99.5%,0_100%)] [mask-image:radial-gradient(circle_at_5px_20px,transparent_0_5.6px,#000_6px)] [mask-size:100%_34px]' : ''}`}/>
    {loose && <div aria-hidden="true" className="pointer-events-none absolute inset-y-2 left-5 w-px bg-[#bd625e73] sm:left-[38px]"/>}
    {bound && <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-2 w-6 overflow-hidden bg-[repeating-linear-gradient(to_bottom,transparent_0_26px,#402b2166_26px_27px,#593e2c_27px_29px,#c9ad80_29px_30px,#402b21_30px_32px,transparent_32px_39px)] [mask-image:linear-gradient(90deg,transparent,#000_22%,#000_86%,transparent)]"/>}
    <div className={`grid ${left ? 'lg:grid-cols-[.82fr_1.18fr]' : ''}`}>
      {left && <div className="min-w-0 pt-7 pb-1 pl-7 pr-5 sm:pl-11 sm:pr-9 lg:border-r lg:border-[#b79a70] lg:bg-[linear-gradient(90deg,transparent_95%,#88633738)] lg:py-10">{left}</div>}
      <div className={`min-w-0 ${loose ? 'pl-8 pr-5 sm:pl-14 sm:pr-10' : bound ? 'pl-7 pr-5 sm:pl-11 sm:pr-9' : 'px-5 sm:px-11'} ${left ? 'pt-3 lg:bg-[linear-gradient(90deg,#8b66312c,transparent_12%)] lg:pt-10' : 'pt-7 sm:pt-10'} pb-5 sm:pb-7`}>
        {children}
        <div aria-hidden="true" className="mt-6 flex items-center justify-between gap-3 border-t border-[#a5875c6b] pt-2 text-soft"><span className="text-sm font-medium">{chapter}</span><span className="font-latin text-[18px] font-semibold italic tabular-nums">{folio}</span></div>
      </div>
    </div>
  </article>
}
function Plank({className = ''}: {className?: string}) {
  return <div aria-hidden="true" className={`relative z-10 h-[13px] rounded-b-[1px] border-t-2 border-[#f4e6ca] bg-[linear-gradient(180deg,#dbc7a4_0%,#bd9f77_85%,#91704e_100%),repeating-linear-gradient(0deg,transparent_0_2px,#72553c3b_2px_3px)] bg-blend-multiply shadow-[0_4px_7px_#42301d55] ${className}`}/>
}
function Spine({id, state = 'display', onClick, pulling = false}: {id: number; state?: 'display' | 'locked' | 'current' | 'done'; onClick?: () => void; pulling?: boolean}) {
  const [roman, title, sub, color, text, , height] = books[id]
  const style = {'--spine': color, '--book-ink': text, '--book-height': `calc(${height / 244} * var(--shelf-book))`, '--book-small': `calc(${height / 244} * var(--shelf-book))`, '--book-mini': `${Math.round(height * .56)}px`, width: state === 'display' ? undefined : `clamp(44px,${[13,11,12,14,12,11,14,12][id]}%,70px)`} as CSSProperties
  const inner = <><span className="absolute inset-x-[2px] -top-[5px] h-[6px] origin-bottom border-y border-[#3c301f50] bg-[repeating-linear-gradient(0deg,#c1b49a_0_1px,#f8f1dc_1px_2px)] [transform:skewX(-36deg)]"/><span className="absolute inset-y-0 right-0 w-[3px] bg-black/23"/><span className="absolute inset-x-1 top-[6px] bottom-[22px] flex items-center justify-center gap-1 leading-none"><span className="whitespace-nowrap font-title text-[14px] font-extrabold tracking-[-.04em] [writing-mode:vertical-rl] md:text-[16px]">{title}</span>{state !== 'display' && <span className="hidden max-h-full overflow-hidden whitespace-nowrap text-[12px] [writing-mode:vertical-rl] md:block">{sub}</span>}</span><span className="absolute inset-x-[5px] bottom-[22px] border-t border-current opacity-45"/><span className="absolute inset-x-0 bottom-0.5 text-center font-latin text-[17px] font-bold leading-none md:text-[20px]">{roman}</span>{state === 'done' && <span className="absolute -top-2 right-2 h-6 w-2 bg-seal [clip-path:polygon(0_0,100%_0,100%_100%,50%_76%,0_100%)]"/>}</>
  const base = `relative isolate min-w-0 shrink-0 rounded-t-[3px] border-x border-[#30251d46] bg-(--spine) bg-[linear-gradient(90deg,#0005_0%,#fff3_7%,transparent_17%,transparent_80%,#fff2_88%,#0005_100%),repeating-linear-gradient(0deg,#130d0a12_0px,transparent_1px,transparent_3px),repeating-linear-gradient(90deg,#fbf8ee12_0px,transparent_1px,transparent_3px)] text-(--book-ink) shadow-[inset_0_-4px_5px_#1d120f32,2px_2px_5px_#30251d40] transition-transform duration-300 motion-reduce:transform-none ${state === 'display' ? 'h-(--book-mini) w-[11.1%] sm:h-(--book-small)' : 'h-(--book-small) w-[clamp(44px,15%,87px)] md:h-(--book-height)'} ${pulling ? '-translate-y-16 scale-105' : state === 'current' ? '-translate-y-3 shadow-[2px_9px_8px_#30251d55] hover:-translate-y-5' : state === 'locked' ? 'saturate-[.68] brightness-[1.055] hover:-translate-y-1' : onClick ? 'hover:-translate-y-2' : ''}`
  return onClick ? <button style={style} className={`${base} ${pulling ? 'z-20' : ''}`} onClick={onClick} aria-label={`${roman}권 ${title}${state === 'locked' ? ', 잠김' : state === 'done' ? ', 읽음' : ', 차례'}`}><span aria-hidden="true" className={`absolute inset-x-0 ${id % 3 === 0 ? 'bottom-0 h-[36%] bg-black/17' : id % 3 === 1 ? 'top-0 h-[23%] bg-[#fbefd92b]' : 'bottom-0 h-[24%] bg-[#fbefd937]'}`}/>{inner}<span aria-hidden="true" className="absolute inset-x-[4px] bottom-[2px] flex h-[19px] items-center justify-center gap-[2px] rounded-[1px] border border-[#bdaf93] bg-[#f5efd9] text-ink shadow-[0_1px_2px_#3b2f2c60]"><span className="font-latin text-[14px] leading-none font-bold">{roman}</span>{state === 'locked' && <Icon name="lock" size={9}/>}</span></button> : <div style={style} className={base}>{inner}</div>
}
const decorative = ['#ac9b7b','#dad1b6','#9caa9f','#b98a75','#536962','#c2ab85','#a3a8ae','#c3b6a2','#91837f','#7c8991','#d0c4a0','#978d6d','#ac928b','#749087','#c9ad8b','#e0d9c6','#aa9cab','#8b7767']
function Filler({index}: {index: number}) {
  const tile = (index * 7 + Math.floor(index / 12) * 3) % 18
  const ratio = [.74,.86,.90,.81,.96,.78,.87,.90,.82,.74,.85,.77,.91][index % 13]
  return <div aria-hidden="true" className="relative h-[calc(var(--book-ratio)*var(--shelf-book))] min-w-0 flex-1 rounded-t-[1px] border-x border-[#362c2355] shadow-[2px_1px_4px_#30251d37] after:pointer-events-none after:absolute after:inset-0 after:bg-[linear-gradient(90deg,#24180855,transparent_14%,transparent_83%,#24180861)]" style={{'--book-ratio': ratio, backgroundColor: decorative[tile], backgroundImage:`url("${import.meta.env.BASE_URL}book-spines.webp")`, backgroundSize:'600% 300%', backgroundPosition:`${(tile % 6) * 20}% ${Math.floor(tile / 6) * 50}%`, flexGrow:[.83,.56,1.42,.98,.67,1.65][index % 6]} as CSSProperties}>
    <span className="absolute inset-x-0 -top-[4px] h-[5px] origin-bottom border-t border-[#6d5f4566] bg-[repeating-linear-gradient(0deg,#cbbb9b_0_1px,#f9f0d8_1px_2px)] [transform:skewX(-31deg)]"/>
    {index % 4 !== 0 && <span className="absolute inset-x-[2px] bottom-[3px] h-[11px] rounded-[1px] border-y border-[#b5a789] bg-[#eee7cf]"><span className="absolute inset-x-0.5 top-1 h-[3px] bg-[repeating-linear-gradient(90deg,#8c7968_0_1px,transparent_1px_2px)] opacity-75"/></span>}
  </div>
}
function Header({location, progress, onHome}: {location: string; progress: number; onHome: () => void}) {
  return <header className="relative z-10 border-b border-[#c9b99b70]"><div className="mx-auto flex min-h-11 max-w-[1080px] items-center justify-between gap-2 px-4 sm:min-h-14 sm:px-7"><button onClick={onHome} aria-label="한 해의 앞뒤 2026, 서가로" className="flex min-h-11 min-w-11 shrink-0 items-center gap-2 text-left focus-visible:outline-seal"><Icon name="shelf" size={19}/><span className="font-title text-sm font-extrabold sm:text-base">한 해의 앞뒤 <span className="font-latin text-[17px] font-bold text-seal">2026</span></span></button><span className="max-w-[52%] truncate text-right text-sm font-medium text-soft" title={location}>{location}</span></div><span aria-hidden="true" className="absolute bottom-[-1px] left-0 h-px bg-seal transition-[width]" style={{width: `${progress}%`}}/></header>
}
const privacy = '한 번에 끝내지 않아도 돼요. 적은 내용은 이 브라우저에만 저장되고 어디로도 보내지 않아요. 같은 기기와 같은 브라우저로 다시 열면 이어서 쓸 수 있어요.'
function Intro({enter}: {enter: () => void}) {
  const [imageFailed, setImageFailed] = useState(false)
  return <main className="relative isolate flex min-h-svh flex-1 items-center justify-center bg-[radial-gradient(ellipse_at_30%_18%,#f9f4e8,#e0d6c2)] md:px-9 md:py-8">
    <div className="grid min-h-svh w-full max-w-[1040px] grid-cols-1 md:min-h-0 md:grid-cols-[1.1fr_.9fr] md:items-center md:gap-x-[clamp(36px,7vw,108px)]">
      <figure className="relative col-start-1 row-start-1 min-w-0 bg-[#4e493d] md:aspect-[3/4] md:w-[min(100%,58svh)] md:justify-self-end md:border md:border-[#b9a98e] md:bg-paper md:p-2 md:shadow-[0_15px_40px_#4f3d2630]">
        {imageFailed ? <p className="absolute inset-x-5 top-[max(60px,env(safe-area-inset-top))] text-center text-sm text-paper md:text-ink">도서관 사진을 불러오지 못했어요.</p> : <img src={`${import.meta.env.BASE_URL}library-entry.webp`} width={387} height={516} alt="좁은 책장 사이로 작은 창과 햇빛이 보이는 도서관" onError={() => setImageFailed(true)} fetchPriority="high" className="absolute inset-0 size-full object-cover object-center md:static"/>}
      </figure>
      <div className="z-10 col-start-1 row-start-1 mt-[14svh] w-[min(calc(100%_-_32px),330px)] self-center justify-self-center border border-[#fff7df] bg-[#fbf8eeed] px-5 py-4 text-ink shadow-[0_9px_26px_#20170f42] backdrop-blur-[5px] md:col-start-2 md:mt-0 md:w-full md:justify-self-start md:border-none md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none">
        <div className="flex items-center gap-2.5">
          <span className="font-latin text-[19px] leading-none font-semibold italic text-seal md:text-[24px]">Prologus</span>
          <span aria-hidden="true" className="h-px w-7 bg-[#a58451]"/>
        </div>
        <h1 className="mt-1 font-title text-[clamp(25px,7vw,31px)] leading-tight font-extrabold tracking-[-.06em] md:mt-3 md:text-[clamp(37px,4.3vw,62px)]">한 해의 앞뒤 <span className="whitespace-nowrap font-latin text-[1.14em] leading-[.9] font-semibold text-seal md:mt-2 md:block">2026</span></h1>
        <button type="button" onClick={enter} className={`${buttonStyle('primary')} mt-3 w-full justify-between md:mt-7 md:w-auto md:min-w-[178px]`}>서가로 들어가기 <Icon name="arrow" size={17}/></button>
      </div>
    </div>
  </main>
}
const shelfRows = [
  ['Pars Prima', 'Part 1 · 혼자 보는 기록', [null, null, 0, null, null, 1, null, null, 2, null, null, null]],
  ['Pars Secunda', 'Part 2 · 나누는 기록', [null, 3, null, null, null, 4, null, null, null, 5, null, null]],
  ['Finis', 'Part 2 · 방향과 내 카드', [null, null, 6, null, null, null, null, 7, null, null, null, null]],
] as const
function Shelf({data, pulling, select, notice}: {data: RecordData; pulling: number | null; select: (id: number) => void; notice: string}) {
  return <main className="relative mx-auto w-full max-w-[648px] px-2 pt-1 pb-2 [--shelf-book:clamp(118px,18svh,172px)] sm:px-7 sm:pt-3 sm:pb-5 sm:[--shelf-book:clamp(142px,18svh,194px)]">
    <div className="relative isolate rounded-t-[2px] border border-[#aa8c63] bg-[#d8c1a0] px-[9px] pt-[6px] pb-[7px] shadow-[0_16px_27px_-12px_#533c2a7d,inset_2px_1px_0_#f2dfbf,inset_-3px_0_0_#a17f56] sm:px-4">
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[repeating-linear-gradient(91deg,transparent_0_3px,#8364441a_4px,transparent_5px_11px)]"/>
      <div className="relative z-10 flex min-h-8 items-center justify-between gap-2 border-b border-[#af9169] bg-[linear-gradient(90deg,#ddc6a3,#edddc0_42%,#d6bb92)] px-2.5 sm:px-3.5">
        <h1 className="font-title text-sm font-extrabold tracking-tight">2026년의 서가</h1>
        <span className="text-xs font-semibold tracking-[.07em] text-[#5a4634]">열람실 01</span>
      </div>
      <div role="status" className={notice ? 'absolute inset-x-3 top-10 z-30 rounded-sm border border-rule bg-paper px-3 py-2 text-sm text-ink shadow-md' : 'sr-only'}>{notice}</div>
      {shelfRows.map(([latin, label, row], shelf) => <section aria-label={label} key={latin} className="relative">
        <div className="relative isolate flex h-[calc(var(--shelf-book)+15px)] items-end gap-px border-x border-[#987d5d] bg-[linear-gradient(177deg,#9c84683d,transparent_31%),linear-gradient(90deg,#5944316e,transparent_7%,transparent_86%,#614a335e),linear-gradient(133deg,#ede0c6_0%,#ede0c6_38%,#f5e7cd_38.5%,#e6d2af_61%,#c5aa84_61.6%,#d8c3a2_100%)] px-1 pr-[6.5%] shadow-[inset_0_8px_10px_-7px_#42301dcc] sm:gap-[2px] sm:pl-3">
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[16%] bg-[linear-gradient(180deg,#94755140,#cfb58c)]"/>
          {row.map((id, i) => id === null ? <Filler key={i} index={i + shelf * 12}/> : <Spine key={i} id={id} state={id < data.finished ? 'done' : id === data.finished ? 'current' : 'locked'} onClick={() => select(id)} pulling={pulling === id}/>)}
        </div>
        <Plank/>
        <span aria-hidden="true" className="pointer-events-none absolute right-1 bottom-0 z-10 border-x border-[#91724e7a] bg-[#eddec0] px-1.5 font-latin text-[12px] font-bold leading-[12px] text-[#503a27] tabular-nums">0{shelf+1}</span>
      </section>)}
    </div>
  </main>
}
function Heading({latin, title, help, children}: {latin: string; title: string; help?: string; children?: ReactNode}) {
  return <div><p className="flex items-center gap-2.5 font-latin text-[21px] leading-none font-semibold italic text-seal">{latin}<span aria-hidden="true" className="h-px w-7 bg-gold"/></p>{children}<h1 className="mt-2 break-keep font-title text-[23px] leading-[1.4] font-extrabold tracking-[-.045em] sm:text-[31px]">{title}</h1>{help && <p className="mt-3 break-keep text-base leading-[1.7] text-soft">{help}</p>}</div>
}
const fieldClass = 'w-full min-h-11 rounded-[3px] border border-[#c9bda5] bg-deep px-3 py-2.5 text-base leading-relaxed text-ink placeholder:text-soft focus-visible:outline-seal'
const ruledField = 'block w-full min-h-11 rounded-none border-0 bg-transparent bg-[repeating-linear-gradient(transparent_0_31px,#719da49c_31px_32px)] px-1.5 pt-0 pb-0 text-base leading-[32px] text-ink placeholder:text-soft focus-visible:bg-[#fff8e66b] focus-visible:outline-seal'
function Triple({items, setItem, placeholders, multiline = false}: {items: string[]; setItem: (i: number, v: string) => void; placeholders?: string[]; multiline?: boolean}) {
  return <div className="mt-4 space-y-1.5">{items.map((v, i) => <label key={i} className="flex items-start gap-2"><span className="mt-1 w-4 shrink-0 text-center font-latin text-[22px] font-semibold italic text-seal">{['ⅰ','ⅱ','ⅲ'][i]}</span>{multiline ? <textarea className={`${ruledField} min-h-16`} aria-label={`${i + 1}번째 기록`} rows={2} value={v} onChange={e => setItem(i, e.target.value)}/> : <input className={`${ruledField} border-b border-[#719da49c] bg-none`} aria-label={`${i + 1}번째 단어`} value={v} placeholder={placeholders?.[i]} onChange={e => setItem(i, e.target.value)}/>}</label>)}</div>
}
function Ribbon({children}: {children: ReactNode}) {
  return <p className="my-4 border-l-2 border-seal bg-deep px-3 py-2.5 text-sm leading-relaxed text-soft">{children}</p>
}
function Lily() {
  return <svg aria-hidden="true" width="34" height="42" viewBox="0 0 34 42" fill="none"><path d="M17 2c-7 8-8 12 0 23 8-11 7-15 0-23ZM14 25C10 9 1 13 3 20c1 4 5 5 8 4-2-3-5-5-3-5 2 0 4 2 6 6Zm6 0c4-16 13-12 11-5-1 4-5 5-8 4 2-3 5-5 3-5-2 0-4 2-6 6ZM11 27h12m-10 3h8m-4 0c0 4-2 6-4 7l4 3 4-3c-2-1-4-3-4-7Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/></svg>
}
function Words({data, change, toMemory}: {data: RecordData; change: (p: Partial<RecordData>) => void; toMemory: () => void}) {
  const max = Math.min(6, data.dealt.length)
  return <><Heading latin="Fortuna" title="우연히 만난 단어들" help={max ? '내용을 보지 않고 한 장씩 골라 보세요. 뽑은 순서는 그대로 남아요.' : undefined}/>
    {!max ? <div className="mt-6 border-y border-rule py-7"><p className="mb-3 text-soft">아직 적어 둔 단어가 없어요.</p><Button onClick={toMemory}>기억으로 돌아가기</Button></div> : <>
      <p className="mt-5 text-sm text-soft" aria-live="polite">선택 <span className="font-latin text-[23px] font-bold text-ink">{data.picks.length} / {max}</span></p>
      <div aria-label="단어 카드 줄" className="mt-1 flex snap-x gap-2.5 overflow-x-auto px-1 pt-1 pb-3">{data.dealt.map((word, i) => {
        const order = data.picks.indexOf(i)
        return <button key={i} disabled={order < 0 && data.picks.length >= max} aria-pressed={order >= 0} aria-label={order < 0 ? `닫힌 단어 카드 ${i + 1}` : `${order + 1}번째로 뽑은 단어: ${word}`} onClick={() => order < 0 && change({picks: [...data.picks, i]})} className={`relative flex h-[124px] w-[84px] shrink-0 snap-start flex-col items-center justify-center gap-1 overflow-hidden rounded-md border px-2 shadow-sm ${order < 0 ? 'border-gold bg-verdigris text-gold' : 'border-rule bg-paper text-ink'}`}>
          <span aria-hidden="true" className="pointer-events-none absolute inset-1 rounded border border-gold/65"/>{order < 0 ? <Lily/> : <><span className="font-latin text-[23px] font-semibold italic text-seal">{String(order + 1).padStart(2,'0')}</span><span className="max-w-full overflow-y-auto text-sm break-all">{word}</span></>}
        </button>
      })}</div>
      <h2 className="mt-5 font-title text-lg font-extrabold">단어를 이어 보세요</h2>
      <div className="mt-3 flex min-h-20 flex-wrap items-center gap-2 border-y border-[#a98a624f] py-2">{Array.from({length: data.picks.length + 1}, (_, i) => <div key={i} className="flex min-w-0 flex-wrap items-center gap-2"><input className="min-h-11 w-[102px] border-b border-dashed border-soft px-1 focus-visible:outline-seal" aria-label={`${i + 1}번째 이음 자리`} value={data.joins[i]} onChange={e => change({joins: replace(data.joins, i, e.target.value)})}/>{i < data.picks.length && <span className="max-w-full rounded-[2px] bg-seal px-2 py-1.5 text-sm break-all text-paper">{data.dealt[data.picks[i]]}</span>}</div>)}</div>
      <p className="mt-3 text-sm leading-relaxed text-soft">색이 칠해진 단어는 바꿀 수 없어요. 단어 앞, 사이, 뒤의 점선 자리에 조사와 문장부호, 꾸밈말을 자유롭게 넣어 보세요.</p>
      <div className="mt-5 border-t border-rule pt-4"><h2 className="font-title text-lg font-extrabold">지금까지의 글</h2><p aria-live="polite" className="mt-2 whitespace-pre-wrap break-words text-soft">{woven(data) || '아직 이어진 글이 없어요.'}</p></div>
    </>}
  </>
}
function woven(data: RecordData) {
  return data.picks.map((n, i) => data.joins[i] + (data.dealt[n] ?? '')).join('') + (data.joins[data.picks.length] ?? '')
}
function Envelope({sealed}: {sealed: boolean}) {
  return <svg role="img" aria-label={sealed ? '붉은 인장으로 봉한 봉투' : '편지가 담긴 열린 봉투'} className="mx-auto my-7 w-full max-w-[320px] drop-shadow-[0_9px_7px_#442c2021]" viewBox="0 0 320 208">
    {!sealed && <><path d="M24 96 160 13l136 83v95H24z" fill="#d9c499" stroke="#ac9064"/><g transform="rotate(-6 160 103)"><rect x="64" y="38" width="192" height="133" rx="4" fill="#fbf8ee" stroke="#bda168"/><path d="M93 69h134M93 78h105M93 98h123M93 108h114" stroke="#d3c3a4"/></g></>}
    <rect x="24" y="96" width="272" height="95" rx="4" fill="#efe1bd" stroke="#ac9064"/><path d="M24 97l136 80 136-80M24 190l81-58m191 58-81-58" fill="none" stroke="#b8a077"/>
    {sealed && <><path d="M25 98h270l-132 71q-3 2-6 0Z" fill="#e2cda1" stroke="#ac9064"/><circle cx="160" cy="157" r="20" fill="#913e31"/><circle cx="160" cy="157" r="15" fill="none" stroke="#e8bb83"/><path d="m160 147 7 10-7 10-7-10z" fill="none" stroke="#e8bb83"/></>}
  </svg>
}

function ValueArt({index}: {index: number}) {
  const gradient = useId()
  const [, , subject, dark, light] = values[index]
  const art = [
    <g transform="rotate(-28 100 142)"><path d="M100 156v84" stroke="#473421" strokeWidth="20"/><path d="M100 157v81" stroke="#d8aa62" strokeWidth="12"/><circle cx="100" cy="122" r="45" fill="#abc4ae" fillOpacity=".55" stroke="#f2d798" strokeWidth="8"/><path d="M70 117q8-26 34-28" stroke="#fff1cc" strokeWidth="4" fill="none"/><path d="M85 145q13-19 32-27m-19 10q-8-23-23-15m23 16q13 2 20-1" fill="none" stroke="#45624c" strokeWidth="3"/></g>,
    <g><path d="M52 226h105v15H52z" fill="#68433c"/><path d="M67 222q5-27 28-31l7-25q-21-9-20-32l-7-7 9-8q0-30 27-37 28-1 35 22 7 25-8 44l-1 40q11 5 13 34Z" fill="#e4c5a3" stroke="#795065" strokeWidth="3"/><path d="M86 110q14-25 47-16m-47 13q-1-13 13-20m-11 46 16 2m8 54 13-31m-12-40 8-1" fill="none" stroke="#9a6f63" strokeWidth="2"/><path d="m42 185 48-32 8 8-49 42z" fill="#bc945d" stroke="#654337" strokeWidth="3"/></g>,
    <g><path d="m14 219 43-59 23 17 41-83 64 125z" fill="#536780" stroke="#e5cda0" strokeWidth="2"/><path d="m80 177 41-83 20 40-14-6-5 14-10-11-15 27 6 20-15-8-24 49H20l37-59 10 10-7 9 13-2z" fill="#ede2c9"/><path d="m121 94 8 43 23 42 33 40m-62-53-15 28-5 25" fill="none" stroke="#d9cbc0" strokeWidth="2"/><path d="m111 66 5 10 10 4-10 4-5 10-4-10-10-4 10-4z" fill="#f6e0a6"/></g>,
    <g><path d="M40 179h120v47H40z" fill="#777758"/><path d="M81 174h38l-8 86H73z" fill="#8dc2b9" stroke="#e4d9aa" strokeWidth="2"/><path d="M78 107h44v70H78zM49 126h26v51H49zM125 126h26v51h-26z" fill="#edd5a5" stroke="#645e49" strokeWidth="2"/><path d="M72 107l28-31 28 31zm-28 19 18-25 19 25zm75 0 19-25 18 25z" fill="#9d6149" stroke="#dfbc82"/><path d="M62 142v24m38-39v37m38-22v24" stroke="#477571" strokeWidth="6"/></g>,
    <g><circle cx="100" cy="151" r="58" fill="#5b4c33" stroke="#f5d69a" strokeWidth="6"/><circle cx="100" cy="151" r="46" fill="#8a6f47" stroke="#f5d69a"/><ellipse cx="100" cy="151" rx="23" ry="46" fill="none" stroke="#e0b86e" transform="rotate(35 100 151)"/><path d="M100 142v-28m9 37h19m-28 9v28m-8-37H72m28 0 17-20" stroke="#f6dfa2" strokeWidth="3"/><circle cx="100" cy="151" r="8" fill="#d8ad57"/>{Array.from({length:12},(_,i) => <path key={i} d="M100 82v13" stroke="#edca85" strokeWidth="7" transform={`rotate(${i*30} 100 151)`}/>)}</g>,
    <g><path d="M100 184c-9-10-43-30-47-52-6-29 29-36 47-11 18-25 53-18 47 11-4 22-38 42-47 52Z" fill="#a24356" stroke="#f2d3a1" strokeWidth="3"/><path d="m100 121-22 25 22 38 23-38zM53 132l25 14 69-14m-24 14 24-14" fill="none" stroke="#f1b1ab"/><path d="M47 228q-8-29-9-55 1-8 8-1l13 20 24 12q9 7 10 25m60-1q8-29 9-55-1-8-8-1l-13 20-24 12q-9 7-10 25" fill="#d6a78a" stroke="#7a5054" strokeWidth="3"/></g>,
    <g><path d="m80 172-17 70 24-14 13 15 8-56 12 54 14-16 20 11-32-65" fill="#8b4c45" stroke="#d5ac6e" strokeWidth="2"/><circle cx="100" cy="143" r="46" fill="#ddb664" stroke="#f0d8a2" strokeWidth="5"/><circle cx="100" cy="143" r="37" fill="none" stroke="#966f3b"/><path d="m100 116 7 17 18 3-13 13 3 19-15-9-15 9 3-19-13-13 18-3z" fill="#f4df9b" stroke="#ad8246"/></g>,
    <g><path d="M15 207q12-16 30-8 17-28 37-4 22-14 40 8 23-16 41 4l23 4H18z" fill="#e9dfbf"/><path d="M44 97q34 8 63 49 13-5 26-2l31-30-15 34 15 5-35 8q-7 21-37 19l-30 15 15-23q-29-14-49-44l28 16z" fill="#293d50" stroke="#e7d3ab" strokeWidth="2"/><path d="M64 126q20 18 42 36m39-7 7-1" fill="none" stroke="#bd8e72" strokeWidth="3"/></g>,
    <g><path d="M100 92q26-9 43 15l8 22 17 12-9 26 5 21-25 14-16 30-23-11-23 11-16-30-25-14 5-21-9-26 17-12 8-22q17-24 43-15Z" fill="#a27043" stroke="#f3cf8f" strokeWidth="3"/><path d="m69 127 14-10 17 9 17-9 14 10 3 30-11 28-23 17-23-17-11-28z" fill="#e5ba78" stroke="#583d35" strokeWidth="2"/><path d="m76 146 14 4m34-4-14 4m-15 17h10l-5 7zm5 7v8m-18 1 18-2 18 2" fill="none" stroke="#583d35" strokeWidth="3"/></g>,
    <g><path d="M25 160q22-17 40-27l23 4 20 18-13 9-15-9-7 9 45 27-10 15-39-15-30-17-14 6z" fill="#e0b79a" stroke="#6d4b55" strokeWidth="3"/><path d="M176 152q-23-13-42-25l-26 8-15 12 15 11 14-8 16 14-33 35 11 7 41-29 19 4z" fill="#be876f" stroke="#6d4b55" strokeWidth="3"/><path d="M70 170l30 20m-36-11 27 17m25-27 25-13" fill="none" stroke="#8c605e" strokeWidth="2"/></g>,
  ][index]
  return <svg role="img" aria-label={subject} className="absolute inset-0 size-full" viewBox="0 0 200 333" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id={gradient} x2=".7" y2="1"><stop stopColor={dark}/><stop offset="1" stopColor={light}/></linearGradient></defs><path d="M0 0h200v333H0z" fill={`url(#${gradient})`}/><path d="M8 8h184v317H8zM13 13h174v307H13z" fill="none" stroke="#f2d59b" strokeOpacity=".8"/><ellipse cx="100" cy="152" rx="71" ry="98" fill={light} fillOpacity=".30" stroke="#efd19a" strokeWidth="2"/><ellipse cx="100" cy="152" rx="64" ry="91" fill="none" stroke="#efd19a" strokeOpacity=".65"/>
    {[0,1].map(side => <g key={side} transform={side ? 'translate(200 0) scale(-1 1)' : undefined}><path d="M9 279Q50 222 19 169 4 130 23 99T16 42M13 236q36-49 38-11M19 177Q43 146 38 114M19 117q14-29 8-55" fill="none" stroke="#efcf92" strokeWidth="1.4"/>{[67,101,146,185,225,253].map((y,i) => <g key={y} transform={`translate(${16+i%2*10} ${y})`}><path d="M0 0q-11-11-10-20Q2-15 0 0m1 0q6-17 14-15Q15-5 1 0" fill={i%2 ? '#c5a878' : '#ede0ad'} stroke={dark} strokeWidth=".6"/><circle cy="2" r="2.5" fill="#f2d398"/></g>)}</g>)}
    {[48,66,134,152].map((x,i) => <path key={x} d={`M${x} ${76+i%2*15}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z`} fill="#f8e3ae"/>)}{art}
  </svg>
}
function ValueCard({index, value, update}: {index: number; value: number; update: (v: number) => void}) {
  const [name, description] = values[index]
  return <div className="relative isolate aspect-[3/5] min-w-0 overflow-hidden rounded-[10px] border border-gold bg-verdigris shadow-[0_5px_10px_#3c2a2025]"><ValueArt index={index}/>
    <div className="absolute top-[5%] left-1/2 w-[83%] -translate-x-1/2 bg-[#e9ce92] px-2 py-1.5 text-center font-title text-[15px] font-extrabold [clip-path:polygon(7%_0,93%_0,100%_50%,93%_100%,7%_100%,0_50%)] sm:text-base">{name}</div>
    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#221b16] via-[#221b16] to-[#221b16cf] px-1.5 pt-1.5 sm:px-2.5"><p className="mx-auto max-w-[185px] text-center text-[12.5px] leading-[1.25] break-keep text-[#f5e8cb]">{description}</p>
      <div className="flex h-11 items-center gap-2"><label className="relative block h-11 min-w-0 flex-1"><span className="sr-only">{name} 점수</span><span aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-1/2 h-px bg-[#ecd6a2]"><span className="absolute -top-1 left-1/2 h-2 w-px bg-[#ecd6a2]"/></span><input aria-valuetext={`${value}점`} type="range" min={0} max={10} step={1} value={value} onChange={e => update(Number(e.target.value))} className="absolute inset-0 h-11 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-paper [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rotate-45 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-gold [&::-moz-range-thumb]:bg-seal [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:rotate-45 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-gold [&::-webkit-slider-thumb]:bg-seal"/></label><output className="min-w-[20px] text-right font-latin text-[23px] font-bold leading-none text-[#f5db9d]">{value}</output></div>
    </div>
  </div>
}
function Graph({life, notes, interactive, update, open}: {life: number[]; notes: string[]; interactive?: boolean; update?: (i: number, value: number) => void; open?: (i: number) => void}) {
  const plot = useRef<HTMLDivElement>(null)
  const drag = useRef<{i: number; y: number; moved: boolean} | null>(null)
  const getY = (v: number) => 100 - (v * 8 + 10)
  return <div className={`border border-[#a59373] ${interactive ? 'mt-5 bg-[#fbf1d5] bg-[linear-gradient(#789e9b36_1px,transparent_1px),linear-gradient(90deg,#789e9b36_1px,transparent_1px)] bg-size-[16px_16px] p-2 sm:p-5' : 'bg-deep p-1.5'}`}>
    <div ref={plot} className={`relative mx-[5.55%] ${interactive ? 'h-[185px] sm:h-[225px]' : 'h-[105px]'}`}>
      <svg aria-hidden="true" className="absolute inset-0 size-full overflow-visible" viewBox="0 0 800 100" preserveAspectRatio="none"><path d="M0 10h800M0 90h800" stroke="#d2c5ad" fill="none" vectorEffect="non-scaling-stroke"/><path d="M0 50h800" stroke="#ae9b83" vectorEffect="non-scaling-stroke"/><polyline points={life.map((v,i) => `${i * 100},${getY(v)}`).join(' ')} fill="none" stroke="#913e31" strokeWidth="2" vectorEffect="non-scaling-stroke"/></svg>
      {life.map((v, i) => interactive ? <button type="button" key={i} aria-label={`${age(i)}세, ${v}점${notes[i] ? ', 메모 있음' : ''}. 방향키로 조절, Enter로 메모`} style={{left: `${i * 12.5}%`, top: `${getY(v)}%`}} className="absolute flex h-11 w-[max(26px,calc(100%/8))] -translate-x-1/2 -translate-y-1/2 touch-none items-center justify-center rounded focus-visible:outline-seal active:cursor-ns-resize sm:w-11"
        onPointerDown={e => {drag.current = {i, y: e.clientY, moved: false}; e.currentTarget.setPointerCapture(e.pointerId)}}
        onPointerMove={e => {const d = drag.current; const r = plot.current?.getBoundingClientRect(); if (!d || d.i !== i || !r) return; if (Math.abs(e.clientY - d.y) > 3) d.moved = true; if (d.moved) update?.(i, Math.max(0, Math.min(10, Math.round((90 - (e.clientY - r.top) / r.height * 100) / 8))))}}
        onPointerUp={() => {const d = drag.current; drag.current = null; if (d && !d.moved) open?.(i)}}
        onPointerCancel={() => {drag.current = null}}
        onClick={e => {if (e.detail === 0) open?.(i)}}
        onKeyDown={e => {if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {e.preventDefault(); update?.(i, Math.max(0, Math.min(10, v + (e.key === 'ArrowUp' ? 1 : -1))))}}}
      ><span className="relative size-3 shrink-0 rounded-full border-2 border-paper bg-seal ring-1 ring-seal">{notes[i] && <span className="absolute -top-3 left-0 size-2 rotate-45 border border-soft bg-gold"/>}</span></button> : <span aria-hidden="true" key={i} style={{left:`${i * 12.5}%`,top:`${getY(v)}%`}} className="absolute size-2 -translate-1/2 rounded-full border border-paper bg-seal">{notes[i] && <span className="absolute -top-2 size-1.5 rotate-45 bg-gold"/>}</span>)}
    </div><div aria-hidden="true" className="grid grid-cols-9 text-center font-latin text-[13px] font-semibold text-soft">{life.map((_,i) => <span key={i}>{age(i)}</span>)}</div>
  </div>
}
function Modal({title, children, close}: {title: string; children: ReactNode; close: () => void}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const dialog = ref.current
    const prior = document.activeElement as HTMLElement | null
    dialog?.showModal()
    return () => {dialog?.close(); prior?.focus()}
  }, [])
  return <dialog ref={ref} onCancel={e => {e.preventDefault(); close()}} aria-labelledby={id} className="m-auto w-[calc(100%-32px)] max-w-[420px] rounded-md border border-rule bg-paper p-5 text-ink shadow-xl backdrop:bg-[#30251d55] sm:p-6"><h2 id={id} className="mb-3 font-title text-xl font-extrabold">{title}</h2>{children}</dialog>
}
function Result({data, back, setBack, edit, reset}: {data: RecordData; back: boolean; setBack: (b: boolean) => void; edit: (id: number) => void; reset: () => void}) {
  const [exportStatus, setExportStatus] = useState('')
  const runExport = async (format: 'png' | 'pdf', privateCopy = false) => {
    setExportStatus('파일을 준비하고 있어요.')
    try {
      await downloadRecord({records: data.records, values: values.map(v => v[0]), scores:data.scores, life:data.life, notes:data.notes, direction:data.direction, name: privateCopy ? data.name : '', woven: privateCopy ? woven(data) : ''}, format, privateCopy)
      setExportStatus('파일을 내려받았어요.')
    } catch {setExportStatus('파일을 만들지 못했어요. 다시 시도해 주세요.')}
  }
  return <><div className="mb-5 flex flex-wrap items-end justify-between gap-4"><Heading latin="Recto et Verso" title="한 해의 앞뒤"/><div role="group" aria-label="카드의 면" className="inline-flex rounded-[3px] border border-ink">{[false,true].map((side,i) => <button key={i} aria-pressed={back === side} onClick={() => setBack(side)} className={`min-h-11 px-2.5 text-sm font-semibold sm:px-4 ${back === side ? 'bg-ink text-paper' : 'text-ink'}`}>{side ? '뒷면 · Part 1' : '앞면 · Part 2'}</button>)}</div></div>
    <Paper className="px-[18px] py-7 sm:px-10 sm:py-9">
      {back ? <div className="mx-auto min-h-[320px] max-w-[650px] py-7 text-center"><p className="font-latin text-[21px] font-semibold italic text-seal">Part 1 · 봉투 속 글</p><Flourish className="mx-auto my-4 text-[#9d8055]"/><h2 className="font-title text-[clamp(25px,5vw,46px)] font-extrabold break-words">{data.name || '비워 둠'}</h2><p className="mt-7 whitespace-pre-wrap break-words text-base leading-loose text-soft">{woven(data) || '비워 둠'}</p></div>
      : <><div className="mb-5 flex items-center justify-between border-b border-rule pb-2"><h2 className="font-latin text-[58px] leading-none font-semibold text-ink">2026</h2><Flourish className="text-[#9d8055]"/></div>
        <div className="grid gap-3 sm:grid-cols-3 sm:gap-5">{chronica.map(([label],i) => <section key={label} className="min-w-0 border-b border-rule pb-2"><h3 className="font-latin text-[23px] font-bold">{label}</h3><ul className="mt-1 space-y-1 text-sm break-words text-soft">{data.records.slice(i*3,i*3+3).filter(Boolean).length ? data.records.slice(i*3,i*3+3).filter(Boolean).map((v,n) => <li key={n} className="whitespace-pre-wrap">{v}</li>) : <li>비워 둠</li>}</ul></section>)}</div>
        <div className="my-5 grid gap-5 md:grid-cols-2"><section className="min-w-0"><h3 className="font-latin text-[23px] font-bold">VALUES</h3><div className="my-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-soft"><span><i className="mr-1 inline-block size-2 bg-seal"/>지금의 중요도</span><span><i className="mr-1 inline-block size-2 bg-verdigris"/>올해 쓴 시간과 에너지</span></div><div className="space-y-1">{values.map(([label], i) => <div key={label} className="grid grid-cols-[60px_minmax(0,1fr)] items-center gap-2 text-sm"><span>{label}</span><div role="img" aria-label={`중요도 ${data.scores[0][i]}, 시간과 에너지 ${data.scores[1][i]}`} className="space-y-1"><div className="h-[4px] bg-deep"><div className="h-full bg-seal" style={{width:`${data.scores[0][i]*10}%`}}/></div><div className="h-[4px] bg-deep"><div className="h-full bg-verdigris" style={{width:`${data.scores[1][i]*10}%`}}/></div></div></div>)}</div></section><section className="min-w-0"><h3 className="mb-2 font-latin text-[23px] font-bold">LIFE</h3><Graph life={data.life} notes={data.notes}/><ul className="mt-2 space-y-1 text-sm break-words text-soft">{data.notes.some(Boolean) ? data.notes.map((n,i) => n && <li key={i} className="whitespace-pre-wrap">{age(i)}세 · {n}</li>) : <li>메모 · 비워 둠</li>}</ul></section></div>
        <section className="border-t border-rule pt-3"><h3 className="font-latin text-[37px] leading-none font-semibold">2027</h3><dl className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{directions.map(([label],i) => <div key={label} className="min-w-0"><dt className="font-latin text-xl font-bold">{label}</dt><dd className="whitespace-pre-wrap break-words text-sm text-soft">{data.direction[i] || '비워 둠'}</dd></div>)}</dl></section>
      </>}
    </Paper>
    <p className="mt-5 text-sm leading-relaxed text-soft">다른 사람에게는 ‘공유용 앞면’ 파일을 보내세요. 개인 소장용에는 봉투 속 글이 담겨요.</p>
    <div className="mt-3 grid gap-3 md:grid-cols-2"><section className="rounded border border-rule bg-paper p-3 sm:p-4"><h2 className="mb-2 font-title text-base font-extrabold">공유용 · 앞면만</h2><div className="flex flex-wrap gap-2"><Button kind="primary" onClick={() => void runExport('png')}><Icon name="download" size={15}/>공유용 앞면 PNG</Button><Button kind="primary" onClick={() => void runExport('pdf')}><Icon name="download" size={15}/>공유용 앞면 PDF</Button></div></section><section className="rounded border border-[#b8a388] bg-deep p-3 sm:p-4"><h2 className="mb-2 flex items-center gap-2 font-title text-base font-extrabold"><Icon name="lock" size={15}/>개인 소장용 · 앞뒷면</h2><Button onClick={() => void runExport('pdf',true)}>개인 소장용 양면 PDF</Button></section></div>
    <p role="status" className={exportStatus ? 'mt-2 text-sm text-soft' : 'sr-only'}>{exportStatus}</p>
    <div className="mt-3 flex flex-wrap gap-1"><Button kind="text" onClick={() => edit(0)}>Part 1 고치기</Button><Button kind="text" onClick={() => edit(3)}>Part 2 고치기</Button><Button kind="text" onClick={reset}>전체 초기화</Button></div><p className="mt-1 text-sm leading-relaxed text-soft">{privacy}</p>
  </>
}
function shuffleWords(words: string[]) {
  const shuffled = words.map(w => w.trim()).filter(Boolean)
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}
export default function App() {
  const [data, setData] = useState<RecordData>(() => {
    try {const saved = localStorage.getItem(storageKey); return saved ? {...fresh(), ...JSON.parse(saved)} : fresh()} catch {return fresh()}
  })
  const [view, setView] = useState<'intro' | 'shelf' | 'book'>('intro')
  const [book, setBook] = useState(0)
  const [pulling, setPulling] = useState<number | null>(null)
  const [notice, setNotice] = useState('')
  const [saved, setSaved] = useState(true)
  const [back, setBack] = useState(false)
  const [memo, setMemo] = useState<number | null>(null)
  const [draft, setDraft] = useState('')
  const [confirm, setConfirm] = useState<'reset' | 'graph' | null>(null)
  const page = data.pages[book] ?? 0
  const last = page === books[book][5] - 1
  const change = (patch: Partial<RecordData>) => setData(d => ({...d, ...patch}))
  useEffect(() => {try {localStorage.setItem(storageKey, JSON.stringify(data)); setSaved(true)} catch {setSaved(false)}}, [data])
  const content = useRef<HTMLDivElement>(null)
  const firstRender = useRef(true)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    if (firstRender.current) {firstRender.current = false; return}
    window.scrollTo(0,0)
    content.current?.focus({preventScroll:true})
  }, [view, book, page])
  const shelf = () => {window.clearTimeout(timer.current); setPulling(null); setNotice(''); setView('shelf'); if (!data.intro) change({intro:true})}
  function open(id: number, start = false) {
    if (pulling !== null) return
    if (id > data.finished) {setNotice(`앞의 책을 먼저 읽어야 꺼낼 수 있어요. 지금은 ${data.finished + 1}권 차례예요.`); return}
    const next = () => {
      setData(d => ({...d, lastBook:id, visited:replace(d.visited,id,true), pages: start ? replace(d.pages,id,0) : d.pages, dealt: id === 1 && !d.picks.length && !d.dealt.length ? shuffleWords(d.memories) : d.dealt}))
      setBook(id); setBack(false); setView('book'); setPulling(null); setNotice('')
    }
    if (view === 'shelf' && !noMotion()) {setPulling(id); timer.current = window.setTimeout(next, 300)} else next()
  }
  const goPage = (n: number) => change({pages:replace(data.pages,book,n)})
  const forward = () => {
    if (book === 2 && page === 2 && !data.sealed) {change({sealed:true}); return}
    if (!last) {goPage(page + 1); return}
    change({finished: Math.max(data.finished, book+1), pages:replace(data.pages,book,0), ...(book === 0 && !data.picks.length ? {dealt:shuffleWords(data.memories)} : {})}); shelf()
  }
  const shelfTarget = data.finished < 8 ? data.finished : data.lastBook >= 0 ? data.lastBook : 7
  const shelfButton = data.finished === 8 ? '이 책 다시 읽기' : data.visited[shelfTarget] ? '이어서 읽기' : data.finished ? '다음 책 꺼내기' : '첫 책 꺼내기'
  const location = `${books[book][0]}권 · ${books[book][5] > 1 ? `${page+1}/${books[book][5]}` : books[book][1]}`
  const spread = book === 3 || book === 6
  let bookContent: ReactNode = null
  let notebookLeft: ReactNode = null
  if (view === 'book') {
    if (book === 0) bookContent = <><Heading latin={`Memoria ${String(page+1).padStart(2,'0')} / 12`} title={questions[page]} help="언제, 왜, 어떻게 끝났는지 설명하지 않아도 돼요. 그때의 나에게 떠오르는 단어나 짧은 어구를 한 칸에 하나씩 적어 보세요."/><Triple items={data.memories.slice(page*3,page*3+3)} placeholders={page === 0 ? examples[0] : page === 8 ? examples[1] : undefined} setItem={(i,v) => change({memories:replace(data.memories,page*3+i,v)})}/><p className="mt-4 text-sm text-soft">칸을 비워 두고 넘어가도 괜찮아요.</p></>
    if (book === 1) bookContent = <Words data={data} change={change} toMemory={() => open(0,true)}/>
    if (book === 2) bookContent = page === 0 ? <><Heading latin="Nomen" title="한 해에 이름을 붙인다면" help="감정이나 교훈을 잠시 내려놓고 명사 하나를 골라 보세요."/><input aria-label="한 해의 이름" className={`${ruledField} mx-auto mt-6 max-w-sm border-b border-[#ac8959] bg-none text-center font-title text-[25px] font-extrabold`} placeholder="저수지" value={data.name} onChange={e => change({name:e.target.value})}/><p className="mt-2 text-center text-sm text-soft">유예 · 다리 · 저수지 · 중간</p>{woven(data) && <p className="mt-6 whitespace-pre-wrap break-words border-t border-rule pt-4 text-soft">{woven(data)}</p>}</> : page === 1 ? <><Heading latin="Mora" title={`${data.name.trim() || '저수지'}라는 한 해를 지나온 나는 앞으로 무엇을 서두르지 않아도 될까?`} help="소리 내어 읽어 보세요. 답이 떠오르지 않으면 비워 둬도 돼요. 이 메모는 어떤 파일에도 담기지 않아요."/><textarea aria-label="서두르지 않아도 되는 것" className={`${ruledField} mt-5 min-h-32`} rows={4} value={data.slow} onChange={e => change({slow:e.target.value})}/></> : <><Heading latin="Sigillum" title={data.sealed ? '2026년, 너무도 난 잘 통과했어.' : '오늘 적은 것을 봉투에 담아요'}/><Envelope sealed={data.sealed}/><p className="mx-auto max-w-[480px] break-keep text-center text-base leading-[1.7] text-soft">{data.sealed ? '당신의 2026년은 이해받을 필요도, 이해할 필요도 없는 한 해예요. 봉투 속 글은 마지막 카드의 뒷면에서 다시 만날 수 있어요.' : '올해의 이름과 직접 이은 글이 봉투에 들어가요. 아래 버튼을 누르면 봉투가 닫혀요.'}</p></>
    if (book === 3) {
      notebookLeft = <><Heading latin={`Chronica ${page+1} / 3`} title={chronica[page][1]}><p className="mt-3 font-latin text-[36px] leading-none font-semibold text-seal">{chronica[page][0]}</p></Heading>{page === 0 && <Ribbon>이제 사람들과 나누고 싶은 기록을 적어 보세요. 이 파트의 내용은 공유용 앞면에 담겨요.</Ribbon>}<p className="mt-3 text-sm leading-relaxed text-soft">짧은 기록을 최대 세 개까지 적어 보세요. 비워 둬도 넘어갈 수 있어요.</p></>
      bookContent = <Triple multiline items={data.records.slice(page*3,page*3+3)} setItem={(i,v) => change({records:replace(data.records,page*3+i,v)})}/>
    }
    if (book === 4) bookContent = <><Heading latin={page ? 'Vires' : 'Valores'} title={page ? '올해 내 시간과 에너지는 어디에 쓰였을까?' : '지금 나에게 얼마나 중요한가요?'} help={page ? '카드마다 보석을 움직여 0에서 10 사이로 정해 보세요. 많이 썼을수록 높은 점수를 주세요. 건드리지 않은 카드는 5로 남아요.' : '카드마다 보석을 움직여 0에서 10 사이로 정해 보세요. 0은 중요하지 않음, 5는 보통, 10은 아주 중요함이에요. 건드리지 않은 카드는 5로 남아요.'}/><div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">{values.map(([name],i) => <ValueCard key={name} index={i} value={data.scores[page][i]} update={v => change({scores:replace(data.scores,page,replace(data.scores[page],i,v))})}/>)}</div></>
    if (book === 5) bookContent = <><Heading latin="Via" title="인생 그래프" help="열 살부터 아흔 살까지, 지나온 삶과 상상하는 삶을 그려 보세요. 점을 위아래로 끌면 높이가 바뀌고, 점을 누르면 그때의 이야기를 남길 수 있어요."/><Ribbon>남긴 메모도 공유용 앞면에 담겨요.</Ribbon><Graph interactive life={data.life} notes={data.notes} update={(i,v) => change({life:replace(data.life,i,v)})} open={i => {setDraft(data.notes[i]); setMemo(i)}}/><div className="mt-3"><Button onClick={() => setConfirm('graph')}>선 다시 그리기</Button></div></>
    if (book === 6) {
      notebookLeft = <Heading latin="Iter 2027" title="2027년의 방향"/>
      bookContent = <div className="space-y-3">{directions.map(([label,question],i) => <label key={label} className="block"><span className="flex flex-wrap items-baseline gap-x-2"><span className="font-latin text-xl font-bold text-seal">{label}</span><span className="text-base font-medium">{question}</span></span><textarea className={`${ruledField} min-h-16`} rows={2} value={data.direction[i]} onChange={e => change({direction:replace(data.direction,i,e.target.value)})}/></label>)}</div>
    }
    if (book === 7) bookContent = <Result data={data} back={back} setBack={setBack} edit={id => open(id,true)} reset={() => setConfirm('reset')}/>
  }
  return <div className={`flex min-h-svh flex-col ${view === 'intro' ? '' : 'bg-[radial-gradient(ellipse_at_50%_0%,#f6efdd55_0%,transparent_68%)] pt-[max(52px,env(safe-area-inset-top))] sm:pt-[env(safe-area-inset-top)]'}`}>
    {view === 'book' && <Header location={location} progress={(book + (page+1)/books[book][5]) * 12.5} onHome={shelf}/>}
    <div ref={content} tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
      {view === 'intro' ? <Intro enter={shelf}/> : view === 'shelf' ? <Shelf data={data} pulling={pulling} select={open} notice={notice}/> : <main className={`mx-auto w-full flex-1 px-3 pt-4 pb-5 sm:px-6 sm:pt-7 ${book === 4 || book === 7 ? 'max-w-[1168px]' : spread ? 'max-w-[940px]' : 'max-w-[768px]'}`}>{book === 4 || book === 7 ? bookContent : <Notebook kind={book === 0 || book === 2 && page === 1 ? 'loose' : book === 2 ? 'letter' : 'bound'} chapter={books[book][1]} folio={`${String(page+1).padStart(2,'0')} / ${String(books[book][5]).padStart(2,'0')}`} left={notebookLeft}>{bookContent}</Notebook>}</main>}
    </div>
    {view !== 'intro' && <footer className={`sticky bottom-0 z-20 bg-wall pb-[env(safe-area-inset-bottom)] ${view === 'book' ? 'border-t border-rule shadow-[0_-4px_15px_#30251d0c]' : ''}`}><div className={`mx-auto flex min-h-[54px] items-center gap-2 px-3 py-1.5 sm:px-6 ${view === 'shelf' ? 'max-w-[660px] justify-between' : 'max-w-[940px] justify-between'}`}>
      {view === 'shelf' ? <><button type="button" onClick={() => setView('intro')} aria-label="이 기록실 소개 다시 보기" title="기록실 소개" className="grid size-11 shrink-0 place-items-center rounded-full bg-paper/65 text-ink"><Icon name="book" size={19}/></button><p className="text-center text-sm leading-tight text-soft">{saved ? <><span className="hidden sm:inline">이 브라우저에 </span>저장됨</> : '저장할 수 없어요'}<span className="block font-latin text-base leading-none font-semibold tabular-nums">{data.finished} / 8</span></p><Button kind="primary" disabled={pulling !== null} onClick={() => open(shelfTarget)}>{shelfButton}<Icon name="arrow" size={15}/></Button></> : <><Button onClick={() => page ? goPage(page-1) : shelf()}><Icon name="back" size={15}/>{page ? '이전' : '서가로'}</Button><Button kind="primary" onClick={forward}>{book === 2 && page === 2 && !data.sealed ? '봉투에 담기' : last ? '책 덮기' : '다음'}<Icon name="arrow" size={15}/></Button></>}
    </div></footer>}
    {memo !== null && <Modal title={`${age(memo)}세의 메모`} close={() => setMemo(null)}><textarea autoFocus aria-label={`${age(memo)}세의 메모`} rows={4} className={fieldClass} value={draft} onChange={e => setDraft(e.target.value)}/><div className="mt-3 flex flex-wrap justify-end gap-2">{data.notes[memo] && <Button kind="text" onClick={() => {change({notes:replace(data.notes,memo,'')}); setMemo(null)}}>메모 삭제</Button>}<Button onClick={() => setMemo(null)}>취소</Button><Button kind="primary" onClick={() => {change({notes:replace(data.notes,memo,draft)}); setMemo(null)}}>저장</Button></div></Modal>}
    {confirm && <Modal title={confirm === 'reset' ? '전체 기록을 초기화할까요?' : '선을 다시 그릴까요?'} close={() => setConfirm(null)}><p className="text-sm leading-relaxed text-soft">{confirm === 'reset' ? '이 브라우저에 저장된 답과 진행 상태가 모두 지워져요. 이 작업은 되돌릴 수 없어요.' : '모든 점을 가운데로 돌려요. 나이별 메모는 그대로 남아요.'}</p><div className="mt-4 flex justify-end gap-2"><Button onClick={() => setConfirm(null)}>취소</Button><Button kind="primary" onClick={() => {if (confirm === 'reset') {setData(fresh()); setView('intro'); setBook(0)} else change({life:Array<number>(9).fill(5)}); setConfirm(null)}}>{confirm === 'reset' ? '전체 초기화' : '선 다시 그리기'}</Button></div></Modal>}
  </div>
}

import { Link } from 'react-router-dom'
import { TopicPage } from '../components/TopicPage'
import { useLanguage, Language } from '../lib/translations'

// Per-language content for the Home Repairs topic page. English is the source
// of truth; es/zh/tl/vi are machine-drafted and PENDING NATIVE-SPEAKER REVIEW.
// Program names and dollar amounts stay verbatim; descriptors are translated.
// Updated Dec 2026: HAFHR and SARFS are closed; HRAP is up to $50,000 (IHDA
// Round 2); referral is now the Chicago Department of Housing.

interface FAQ { q: string; a: string; source: string }
interface Program { name: string; amount: string; meta: string; body: string; cta: string; meta2: string }
interface Step { title: string; body: string }
interface Referral {
  sticker: string; title: string; orgName: string; orgSub: string; orgDesc: string
  websiteLabel: string; website: string; hoursLabel: string; hours: string
  bringLabel: string; bring: string[]; startBtn: string; otherBtn: string
}
interface TopicContent {
  parentLabel: string; eyebrow: string; title: string; sub: string
  quickNav: { id: string; label: string }[]
  summary: string; faqs: FAQ[]; programs: Program[]; steps: Step[]; referral: Referral
}

const CONTENT: Record<'en', TopicContent> & Partial<Record<Language, TopicContent>> = {
  en: {
    parentLabel: 'Home Repairs',
    eyebrow: 'Home repairs',
    title: 'Grants to fix up your *home*.',
    sub: 'Free and low-cost programs for roof, heating, plumbing, accessibility, and emergency repairs in Illinois.',
    quickNav: [
      { id: 'summary', label: 'Summary' },
      { id: 'questions', label: 'Common questions' },
      { id: 'programs', label: 'Programs' },
      { id: 'action', label: 'What to do' },
      { id: 'help', label: 'Get help' },
    ],
    summary: 'Many Illinois homeowners, especially elderly homeowners and those on fixed incomes, live in deteriorating homes because they cannot afford essential repairs. Federal, state, city, and nonprofit programs offer grants and zero-interest loans to fix roofs, replace furnaces, repair plumbing, and add accessibility features. These programs are scattered across many agencies, so this guide brings them together.',
    faqs: [
      { q: "I am 65 and need to fix my porch but cannot afford it. Are there programs that help?", a: "Yes. In Chicago, the Department of Housing's Home Repair Program pays for roof and porch repairs for income-eligible homeowners, and you do not pay it back. Registration opens once a year, so call 311 or 312-744-3653 to ask when the next one starts. The city's old senior repair program (SARFS) closed in late 2024, and small repairs for seniors are now part of the Home Repair Program.", source: "City of Chicago Department of Housing" },
      { q: "My furnace broke in winter. What emergency help is available?", a: "In Chicago, the Emergency Heating Repair Program repairs or replaces a broken furnace or boiler for income-eligible owners who live in a 1 to 4 unit building. Applications usually open November 1 and close April 1. Funds are limited, so apply as soon as you can.", source: "City of Chicago Department of Housing" },
      { q: "I use a wheelchair and need a ramp at my home. Can the city help?", a: "Yes. Chicago's HomeMod program, run by the Mayor's Office for People with Disabilities, makes homes accessible for low-income residents with disabilities, with changes like ramps, lifts, grab bars, and accessible bathrooms. Renters can apply with their landlord's permission, and applications are open all year. Call 312-743-5767.", source: "Chicago Mayor's Office for People with Disabilities" },
      { q: "Is the HAFHR home repair program still open?", a: "No. The Illinois Homeowner Assistance Fund Home Repair Program (HAFHR), which offered up to $60,000 for repairs, is closed to new applicants. Local city and nonprofit home repair programs may still have openings. Check with your city or a housing counseling agency.", source: "Illinois Housing Development Authority" },
    ],
    programs: [
      { name: "Chicago Home Repair Program (HRP)", amount: "Grant", meta: "Chicago · Homeowners", body: "Formerly the Roof and Porch Repair Program. Pays for roof, porch, and small accessibility repairs for income-eligible homeowners. You do not pay it back. Registration opens once a year.", cta: "Register via DOH", meta2: "Chicago residents only" },
      { name: "Emergency Heating Repair Program (EHRP)", amount: "Grant", meta: "Chicago · Nov 1 to Apr 1", body: "Repairs or replaces a broken furnace or boiler for income-eligible owners who live in a 1 to 4 unit building. Funds are limited, so apply early in the season.", cta: "Apply via DOH", meta2: "Chicago residents only" },
      { name: "IHDA Home Repair and Accessibility Program (HRAP)", amount: "Up to $50,000", meta: "Statewide · IHDA", body: "Forgivable loans for health, safety, accessibility, and roof repairs for low and very low income homeowners. You apply through a local agency that IHDA funds, not through IHDA directly.", cta: "Find a local agency", meta2: "Where a local agency is funded" },
      { name: "Chicago HomeMod Program", amount: "No cost", meta: "Chicago · Disability", body: "Accessibility changes for low-income Chicago residents with disabilities, like ramps, lifts, grab bars, and accessible bathrooms. Renters and homeowners can apply all year.", cta: "Apply via MOPD", meta2: "Chicago residents only" },
      { name: "USDA Section 504 Home Repair Program", amount: "Up to $50,000", meta: "Federal · Rural areas", body: "Loans up to $40,000 at 1% interest for very low income homeowners in rural areas. Grants up to $10,000 are for homeowners 62 and older and must fix health and safety hazards.", cta: "Apply via USDA", meta2: "Rural Illinois only" },
    ],
    steps: [
      { title: "If you live in Chicago, start with the city.", body: "Call 311 or the Department of Housing at 312-744-3653. Ask which repair programs are open now and when the next registration starts." },
      { title: "Apply for more than one program.", body: "Programs can often be combined. Funds run out, so apply as early as you can." },
      { title: "Get a written estimate.", body: "Most programs require at least one contractor estimate. Pick licensed contractors and keep all paperwork." },
      { title: "Document the need.", body: "Take photos of the problem before any work starts. Save any inspector reports or letters from your utility company." },
      { title: "Outside Chicago, ask about HRAP.", body: "IHDA pays local agencies to run HRAP. If no agency serves your area, a HUD-approved housing counselor can tell you what else is available." },
    ],
    referral: {
      sticker: "Start here", title: "Chicago Department of Housing",
      orgName: "City home repair programs", orgSub: "Home Repair Program and Emergency Heating Repair Program",
      orgDesc: "The Department of Housing runs the city's main home repair programs. Call to ask what is open now, when registration starts, and what to send with your application.",
      websiteLabel: "Website", website: "chicago.gov/housing", hoursLabel: "Phone", hours: "312-744-3653",
      bringLabel: "Have these ready", bring: ["Deed to your home", "Proof of income", "Homeowner's insurance", "Photo ID", "Photos of repairs needed"],
      startBtn: "Visit the Department of Housing →", otherBtn: "Find another program",
    },
  },

  es: {
    parentLabel: 'Reparaciones del hogar',
    eyebrow: 'Reparaciones del hogar',
    title: 'Ayudas para arreglar tu *casa*.',
    sub: 'Programas gratuitos y de bajo costo para techo, calefacción, plomería, accesibilidad y reparaciones de emergencia en Illinois.',
    quickNav: [
      { id: 'summary', label: 'Resumen' },
      { id: 'questions', label: 'Preguntas comunes' },
      { id: 'programs', label: 'Programas' },
      { id: 'action', label: 'Qué hacer' },
      { id: 'help', label: 'Busca ayuda' },
    ],
    summary: 'Muchos propietarios de Illinois, especialmente los adultos mayores y quienes tienen ingresos fijos, viven en casas que se deterioran porque no pueden pagar reparaciones esenciales. Programas federales, estatales, municipales y sin fines de lucro ofrecen ayudas y préstamos sin interés para arreglar techos, reemplazar calefacciones, reparar plomería y agregar accesibilidad. Estos programas están dispersos en muchas agencias, así que esta guía los reúne.',
    faqs: [
      { q: "Tengo 65 años y necesito arreglar mi porche pero no puedo pagarlo. ¿Hay programas que ayuden?", a: "Sí. En Chicago, el Programa de Reparación de Casas (Home Repair Program) del Departamento de Vivienda paga reparaciones de techos y porches para propietarios que califican por ingresos, y no tienes que devolver el dinero. La inscripción abre una vez al año, así que llama al 311 o al 312-744-3653 para preguntar cuándo empieza la próxima. El antiguo programa de reparaciones para personas mayores (SARFS) cerró a fines de 2024, y las reparaciones pequeñas para mayores ahora son parte del Programa de Reparación de Casas.", source: "City of Chicago Department of Housing" },
      { q: "Mi calefacción se descompuso en invierno. ¿Qué ayuda de emergencia hay?", a: "En Chicago, el Programa de Reparación de Calefacción de Emergencia repara o reemplaza una calefacción o caldera descompuesta para propietarios que califican por ingresos y viven en un edificio de 1 a 4 unidades. Las solicitudes suelen abrir el 1 de noviembre y cerrar el 1 de abril. Los fondos son limitados, así que solicita lo antes posible.", source: "City of Chicago Department of Housing" },
      { q: "Uso silla de ruedas y necesito una rampa en mi casa. ¿La ciudad puede ayudar?", a: "Sí. El programa HomeMod de Chicago, dirigido por la Oficina del Alcalde para Personas con Discapacidades, adapta viviendas para residentes de bajos ingresos con discapacidades, con cambios como rampas, elevadores, barras de apoyo y baños accesibles. Los inquilinos pueden solicitar con permiso del dueño, y las solicitudes están abiertas todo el año. Llama al 312-743-5767.", source: "Chicago Mayor's Office for People with Disabilities" },
      { q: "¿El programa de reparaciones HAFHR sigue abierto?", a: "No. El Programa de Reparación del Hogar del Fondo de Asistencia para Propietarios de Illinois (HAFHR), que ofrecía hasta $60,000 para reparaciones, ya no acepta solicitudes nuevas. Los programas de reparación de tu ciudad o de organizaciones sin fines de lucro pueden tener cupos. Consulta con tu ciudad o con una agencia de asesoría de vivienda.", source: "Illinois Housing Development Authority" },
    ],
    programs: [
      { name: "Chicago Home Repair Program (HRP)", amount: "Ayuda", meta: "Chicago · Propietarios", body: "Antes se llamaba Roof and Porch Repair Program. Paga reparaciones de techos, porches y pequeñas reparaciones de accesibilidad para propietarios que califican por ingresos. No se devuelve. La inscripción abre una vez al año.", cta: "Inscríbete con DOH", meta2: "Solo residentes de Chicago" },
      { name: "Emergency Heating Repair Program (EHRP)", amount: "Ayuda", meta: "Chicago · 1 nov. a 1 abr.", body: "Repara o reemplaza una calefacción o caldera descompuesta para propietarios que califican por ingresos y viven en un edificio de 1 a 4 unidades. Los fondos son limitados, así que solicita temprano en la temporada.", cta: "Solicita con DOH", meta2: "Solo residentes de Chicago" },
      { name: "IHDA Home Repair and Accessibility Program (HRAP)", amount: "Hasta $50,000", meta: "Estatal · IHDA", body: "Préstamos condonables para reparaciones de salud, seguridad, accesibilidad y techos para propietarios de bajos y muy bajos ingresos. Se solicita a través de una agencia local financiada por IHDA, no directamente con IHDA.", cta: "Busca una agencia local", meta2: "Donde haya una agencia local" },
      { name: "Chicago HomeMod Program", amount: "Sin costo", meta: "Chicago · Discapacidad", body: "Cambios de accesibilidad para residentes de Chicago de bajos ingresos con discapacidades, como rampas, elevadores, barras de apoyo y baños accesibles. Inquilinos y propietarios pueden solicitar todo el año.", cta: "Solicita con MOPD", meta2: "Solo residentes de Chicago" },
      { name: "USDA Section 504 Home Repair Program", amount: "Hasta $50,000", meta: "Federal · Zonas rurales", body: "Préstamos de hasta $40,000 al 1% de interés para propietarios de muy bajos ingresos en zonas rurales. Las ayudas de hasta $10,000 son para propietarios de 62 años o más y deben usarse para corregir riesgos de salud y seguridad.", cta: "Solicita con USDA", meta2: "Solo zonas rurales de Illinois" },
    ],
    steps: [
      { title: "Si vives en Chicago, empieza con la ciudad.", body: "Llama al 311 o al Departamento de Vivienda al 312-744-3653. Pregunta qué programas de reparación están abiertos ahora y cuándo empieza la próxima inscripción." },
      { title: "Solicita más de un programa.", body: "Muchas veces los programas se pueden combinar. Los fondos se acaban, así que solicita lo antes posible." },
      { title: "Consigue un presupuesto por escrito.", body: "La mayoría de los programas requieren al menos un presupuesto de un contratista. Elige contratistas con licencia y guarda todos los documentos." },
      { title: "Documenta la necesidad.", body: "Toma fotos del problema antes de que empiece cualquier trabajo. Guarda los informes de inspectores o cartas de tu compañía de servicios." },
      { title: "Fuera de Chicago, pregunta por HRAP.", body: "IHDA financia agencias locales para manejar HRAP. Si ninguna agencia atiende tu zona, un asesor de vivienda aprobado por HUD puede decirte qué más hay disponible." },
    ],
    referral: {
      sticker: "Empieza aquí", title: "Departamento de Vivienda de Chicago",
      orgName: "Programas de reparación de la ciudad", orgSub: "Home Repair Program y Emergency Heating Repair Program",
      orgDesc: "El Departamento de Vivienda maneja los principales programas de reparación de la ciudad. Llama para preguntar qué está abierto ahora, cuándo empieza la inscripción y qué enviar con tu solicitud.",
      websiteLabel: "Sitio web", website: "chicago.gov/housing", hoursLabel: "Teléfono", hours: "312-744-3653",
      bringLabel: "Ten esto listo", bring: ["Escritura de tu casa", "Comprobante de ingresos", "Seguro de la vivienda", "Identificación con foto", "Fotos de las reparaciones necesarias"],
      startBtn: "Visita el Departamento de Vivienda →", otherBtn: "Buscar otro programa",
    },
  },

  zh: {
    parentLabel: '房屋维修',
    eyebrow: '房屋维修',
    title: '修缮房屋的补助。',
    sub: '伊利诺伊州为屋顶、供暖、管道、无障碍和紧急维修提供的免费及低成本项目。',
    quickNav: [
      { id: 'summary', label: '摘要' },
      { id: 'questions', label: '常见问题' },
      { id: 'programs', label: '项目' },
      { id: 'action', label: '该做什么' },
      { id: 'help', label: '获取帮助' },
    ],
    summary: '许多伊利诺伊州房主，尤其是老年房主和固定收入者，由于负担不起必要的维修而住在日益破败的房屋中。联邦、州、市和非营利项目提供补助和零利息贷款，用于修屋顶、更换炉子、修管道和增加无障碍设施。这些项目分散在许多机构中，因此本指南将它们汇集在一起。',
    faqs: [
      { q: "我今年 65 岁，需要修门廊但负担不起。有什么项目可以帮忙吗？", a: "有。在芝加哥，住房局的房屋维修项目（Home Repair Program）为符合收入条件的房主支付屋顶和门廊维修费用，而且不用偿还。登记每年开放一次，请拨打 311 或 312-744-3653 询问下一次何时开始。原来的老年人维修项目（SARFS）已于 2024 年底关闭，老年人的小型维修现在归入房屋维修项目。", source: "City of Chicago Department of Housing" },
      { q: "冬天我的暖气坏了。有什么紧急帮助？", a: "在芝加哥，紧急暖气维修项目为住在 1 至 4 户建筑内、符合收入条件的房主维修或更换损坏的暖气炉或锅炉。申请通常在 11 月 1 日开放，4 月 1 日截止。资金有限，请尽早申请。", source: "City of Chicago Department of Housing" },
      { q: "我使用轮椅，家里需要一个坡道。市里能帮忙吗？", a: "可以。由市长残障人士办公室运营的芝加哥 HomeMod 项目为低收入残障居民改造住房，包括坡道、升降机、扶手和无障碍浴室。租户在房东同意后也可申请，全年接受申请。请拨打 312-743-5767。", source: "Chicago Mayor's Office for People with Disabilities" },
      { q: "HAFHR 房屋维修项目还开放吗？", a: "不开放。伊利诺伊州房主援助基金房屋维修项目（HAFHR）曾提供最高 $60,000 的维修资助，现已停止接受新申请。当地市政府和非营利组织的房屋维修项目可能仍有名额。请咨询您所在的城市或住房咨询机构。", source: "Illinois Housing Development Authority" },
    ],
    programs: [
      { name: "Chicago Home Repair Program (HRP)", amount: "补助", meta: "芝加哥 · 房主", body: "前身为屋顶和门廊维修项目。为符合收入条件的房主支付屋顶、门廊和小型无障碍维修费用，无需偿还。登记每年开放一次。", cta: "通过住房局登记", meta2: "仅限芝加哥居民" },
      { name: "Emergency Heating Repair Program (EHRP)", amount: "补助", meta: "芝加哥 · 11月1日至4月1日", body: "为住在 1 至 4 户建筑内、符合收入条件的房主维修或更换损坏的暖气炉或锅炉。资金有限，请在季初尽早申请。", cta: "通过住房局申请", meta2: "仅限芝加哥居民" },
      { name: "IHDA Home Repair and Accessibility Program (HRAP)", amount: "最高 $50,000", meta: "全州 · IHDA", body: "为低收入和极低收入房主提供可免除的贷款，用于健康、安全、无障碍和屋顶维修。需通过 IHDA 资助的当地机构申请，而不是直接向 IHDA 申请。", cta: "寻找当地机构", meta2: "限有当地机构的地区" },
      { name: "Chicago HomeMod Program", amount: "免费", meta: "芝加哥 · 残障", body: "为芝加哥低收入残障居民进行无障碍改造，例如坡道、升降机、扶手和无障碍浴室。租户和房主全年均可申请。", cta: "通过 MOPD 申请", meta2: "仅限芝加哥居民" },
      { name: "USDA Section 504 Home Repair Program", amount: "最高 $50,000", meta: "联邦 · 农村地区", body: "为农村地区极低收入房主提供最高 $40,000、利率 1% 的贷款。最高 $10,000 的补助面向 62 岁及以上房主，必须用于消除健康和安全隐患。", cta: "通过 USDA 申请", meta2: "仅限伊利诺伊州农村地区" },
    ],
    steps: [
      { title: "如果您住在芝加哥，先找市政府。", body: "拨打 311 或住房局电话 312-744-3653。询问现在有哪些维修项目开放，以及下一次登记何时开始。" },
      { title: "申请不止一个项目。", body: "很多项目可以同时使用。资金会用完，请尽早申请。" },
      { title: "取得书面估价。", body: "大多数项目要求至少一份承包商估价。请选择有执照的承包商并保留所有文件。" },
      { title: "记录维修需求。", body: "在任何工程开始前拍下问题的照片。保存检查员报告或公用事业公司的信件。" },
      { title: "在芝加哥以外，询问 HRAP。", body: "IHDA 资助当地机构运营 HRAP。如果您所在地区没有机构，HUD 认可的住房咨询师可以告诉您还有哪些选择。" },
    ],
    referral: {
      sticker: "从这里开始", title: "芝加哥住房局",
      orgName: "市政府房屋维修项目", orgSub: "房屋维修项目和紧急暖气维修项目",
      orgDesc: "住房局负责芝加哥主要的房屋维修项目。请致电询问现在开放哪些项目、登记何时开始，以及申请时需要提交哪些材料。",
      websiteLabel: "网站", website: "chicago.gov/housing", hoursLabel: "电话", hours: "312-744-3653",
      bringLabel: "请准备好这些", bring: ["房屋房契", "收入证明", "房屋保险", "带照片的身份证件", "需维修部位的照片"],
      startBtn: "访问住房局网站 →", otherBtn: "寻找其他项目",
    },
  },

  tl: {
    parentLabel: 'Pag-aayos ng bahay',
    eyebrow: 'Pag-aayos ng bahay',
    title: 'Mga tulong para ayusin ang iyong bahay.',
    sub: 'Libre at murang programa para sa bubong, pampainit, tubo, accessibility, at emergency na pag-aayos sa Illinois.',
    quickNav: [
      { id: 'summary', label: 'Buod' },
      { id: 'questions', label: 'Karaniwang tanong' },
      { id: 'programs', label: 'Mga programa' },
      { id: 'action', label: 'Ano ang gagawin' },
      { id: 'help', label: 'Humingi ng tulong' },
    ],
    summary: 'Maraming may-ari ng bahay sa Illinois, lalo na ang mga matatanda at may takdang kita, ay nakatira sa sumisirang bahay dahil hindi nila kayang bayaran ang mahahalagang pag-aayos. Ang mga programang pederal, pang-estado, pang-lungsod, at nonprofit ay nag-aalok ng tulong at walang-interes na pautang para ayusin ang bubong, palitan ang pampainit, ayusin ang tubo, at magdagdag ng accessibility. Nakakalat ang mga programang ito sa maraming ahensya, kaya tinitipon sila ng gabay na ito.',
    faqs: [
      { q: "Ako ay 65 taong gulang at kailangan kong ayusin ang aking porch pero hindi ko kaya ang gastos. May mga programang makakatulong ba?", a: "Oo. Sa Chicago, ang Home Repair Program ng Department of Housing ay nagbabayad para sa pag-aayos ng bubong at porch para sa mga may-ari ng bahay na kwalipikado ayon sa kita, at hindi mo ito babayaran pabalik. Isang beses bawat taon nagbubukas ang pagpaparehistro, kaya tumawag sa 311 o 312-744-3653 para itanong kung kailan ang susunod. Sarado na mula huling bahagi ng 2024 ang dating programa para sa mga nakatatanda (SARFS), at bahagi na ng Home Repair Program ang maliliit na pag-aayos para sa mga nakatatanda.", source: "City of Chicago Department of Housing" },
      { q: "Nasira ang aking heater ngayong taglamig. Anong tulong pang-emergency ang mayroon?", a: "Sa Chicago, ang Emergency Heating Repair Program ay nag-aayos o nagpapalit ng sirang furnace o boiler para sa mga may-ari na kwalipikado ayon sa kita at nakatira sa gusaling may 1 hanggang 4 na unit. Karaniwang nagbubukas ang aplikasyon sa Nobyembre 1 at nagsasara sa Abril 1. Limitado ang pondo, kaya mag-apply agad.", source: "City of Chicago Department of Housing" },
      { q: "Gumagamit ako ng wheelchair at kailangan ko ng rampa sa bahay. Makakatulong ba ang lungsod?", a: "Oo. Ang HomeMod program ng Chicago, na pinapatakbo ng Mayor's Office for People with Disabilities, ay nag-aayos ng bahay para sa mga residenteng may kapansanan at mababang kita, gaya ng rampa, lift, grab bar, at accessible na banyo. Maaaring mag-apply ang mga umuupa kung may pahintulot ng may-ari, at bukas ang aplikasyon buong taon. Tumawag sa 312-743-5767.", source: "Chicago Mayor's Office for People with Disabilities" },
      { q: "Bukas pa ba ang HAFHR na programa sa pagkukumpuni ng bahay?", a: "Hindi na. Ang Illinois Homeowner Assistance Fund Home Repair Program (HAFHR), na nagbigay ng hanggang $60,000 para sa pagkukumpuni, ay sarado na sa mga bagong aplikante. Maaaring may bukas pa sa mga programa sa pagkukumpuni ng iyong lungsod o ng mga nonprofit. Magtanong sa iyong lungsod o sa isang housing counseling agency.", source: "Illinois Housing Development Authority" },
    ],
    programs: [
      { name: "Chicago Home Repair Program (HRP)", amount: "Gawad", meta: "Chicago · May-ari ng bahay", body: "Dating Roof and Porch Repair Program. Nagbabayad para sa pag-aayos ng bubong, porch, at maliliit na pag-aayos para sa accessibility para sa mga may-ari na kwalipikado ayon sa kita. Hindi ito binabayaran pabalik. Isang beses bawat taon ang pagpaparehistro.", cta: "Magparehistro sa DOH", meta2: "Para lang sa taga-Chicago" },
      { name: "Emergency Heating Repair Program (EHRP)", amount: "Gawad", meta: "Chicago · Nob 1 hanggang Abr 1", body: "Nag-aayos o nagpapalit ng sirang furnace o boiler para sa mga may-ari na kwalipikado ayon sa kita at nakatira sa gusaling may 1 hanggang 4 na unit. Limitado ang pondo, kaya mag-apply nang maaga sa season.", cta: "Mag-apply sa DOH", meta2: "Para lang sa taga-Chicago" },
      { name: "IHDA Home Repair and Accessibility Program (HRAP)", amount: "Hanggang $50,000", meta: "Buong estado · IHDA", body: "Mga loan na maaaring mapatawad para sa pag-aayos na pangkalusugan, pangkaligtasan, accessibility, at bubong para sa mga may-ari na mababa at napakababa ang kita. Nag-a-apply ka sa lokal na ahensyang pinopondohan ng IHDA, hindi direkta sa IHDA.", cta: "Maghanap ng lokal na ahensya", meta2: "Kung may lokal na ahensya" },
      { name: "Chicago HomeMod Program", amount: "Libre", meta: "Chicago · Kapansanan", body: "Mga pagbabago para sa accessibility para sa mga taga-Chicago na may kapansanan at mababang kita, gaya ng rampa, lift, grab bar, at accessible na banyo. Maaaring mag-apply ang umuupa at may-ari buong taon.", cta: "Mag-apply sa MOPD", meta2: "Para lang sa taga-Chicago" },
      { name: "USDA Section 504 Home Repair Program", amount: "Hanggang $50,000", meta: "Pederal · Mga rural na lugar", body: "Mga loan na hanggang $40,000 sa 1% na interes para sa mga may-ari na napakababa ang kita sa mga rural na lugar. Ang mga gawad na hanggang $10,000 ay para sa mga may-ari na 62 taong gulang pataas at dapat gamitin para ayusin ang mga panganib sa kalusugan at kaligtasan.", cta: "Mag-apply sa USDA", meta2: "Rural na Illinois lamang" },
    ],
    steps: [
      { title: "Kung nakatira ka sa Chicago, magsimula sa lungsod.", body: "Tumawag sa 311 o sa Department of Housing sa 312-744-3653. Itanong kung aling mga programa sa pag-aayos ang bukas ngayon at kailan ang susunod na pagpaparehistro." },
      { title: "Mag-apply sa higit sa isang programa.", body: "Madalas puwedeng pagsamahin ang mga programa. Nauubos ang pondo, kaya mag-apply agad." },
      { title: "Kumuha ng nakasulat na estimate.", body: "Karamihan sa mga programa ay nangangailangan ng kahit isang estimate mula sa kontratista. Pumili ng lisensyadong kontratista at itago ang lahat ng papeles." },
      { title: "Idokumento ang pangangailangan.", body: "Kunan ng litrato ang problema bago magsimula ang anumang trabaho. Itago ang mga ulat ng inspektor o sulat mula sa iyong utility company." },
      { title: "Sa labas ng Chicago, magtanong tungkol sa HRAP.", body: "Pinopondohan ng IHDA ang mga lokal na ahensya para patakbuhin ang HRAP. Kung walang ahensya sa inyong lugar, masasabi ng isang housing counselor na aprubado ng HUD kung ano pa ang mayroon." },
    ],
    referral: {
      sticker: "Magsimula rito", title: "Chicago Department of Housing",
      orgName: "Mga programa ng lungsod sa pag-aayos ng bahay", orgSub: "Home Repair Program at Emergency Heating Repair Program",
      orgDesc: "Ang Department of Housing ang nagpapatakbo ng mga pangunahing programa ng lungsod sa pag-aayos ng bahay. Tumawag para itanong kung ano ang bukas ngayon, kailan magsisimula ang pagpaparehistro, at ano ang ipapadala kasama ng aplikasyon.",
      websiteLabel: "Website", website: "chicago.gov/housing", hoursLabel: "Telepono", hours: "312-744-3653",
      bringLabel: "Ihanda ang mga ito", bring: ["Titulo ng iyong bahay", "Patunay ng kita", "Insurance ng bahay", "ID na may litrato", "Mga litrato ng kailangang ayusin"],
      startBtn: "Bisitahin ang Department of Housing →", otherBtn: "Maghanap ng ibang programa",
    },
  },

  vi: {
    parentLabel: 'Sửa chữa nhà',
    eyebrow: 'Sửa chữa nhà',
    title: 'Trợ cấp để sửa sang nhà của bạn.',
    sub: 'Các chương trình miễn phí và chi phí thấp cho mái nhà, sưởi, ống nước, tiếp cận, và sửa chữa khẩn cấp ở Illinois.',
    quickNav: [
      { id: 'summary', label: 'Tóm tắt' },
      { id: 'questions', label: 'Câu hỏi thường gặp' },
      { id: 'programs', label: 'Chương trình' },
      { id: 'action', label: 'Việc cần làm' },
      { id: 'help', label: 'Nhận trợ giúp' },
    ],
    summary: 'Nhiều chủ nhà ở Illinois, đặc biệt là người cao tuổi và người có thu nhập cố định, sống trong những ngôi nhà xuống cấp vì không đủ khả năng sửa chữa thiết yếu. Các chương trình liên bang, bang, thành phố và phi lợi nhuận cung cấp trợ cấp và khoản vay không lãi để sửa mái, thay lò sưởi, sửa ống nước, và bổ sung tính năng tiếp cận. Các chương trình này nằm rải rác ở nhiều cơ quan, nên hướng dẫn này tập hợp chúng lại.',
    faqs: [
      { q: "Tôi 65 tuổi và cần sửa hiên nhà nhưng không đủ tiền. Có chương trình nào giúp không?", a: "Có. Ở Chicago, Chương trình Sửa chữa Nhà (Home Repair Program) của Sở Gia cư trả tiền sửa mái nhà và hiên nhà cho chủ nhà đủ điều kiện về thu nhập, và bạn không phải hoàn trả. Việc đăng ký mở mỗi năm một lần, nên hãy gọi 311 hoặc 312-744-3653 để hỏi khi nào đợt tiếp theo bắt đầu. Chương trình sửa chữa cũ dành cho người cao tuổi (SARFS) đã đóng vào cuối năm 2024, và các sửa chữa nhỏ cho người cao tuổi nay thuộc Chương trình Sửa chữa Nhà.", source: "City of Chicago Department of Housing" },
      { q: "Lò sưởi của tôi bị hỏng vào mùa đông. Có trợ giúp khẩn cấp nào không?", a: "Ở Chicago, Chương trình Sửa chữa Hệ thống Sưởi Khẩn cấp sửa hoặc thay lò sưởi hay nồi hơi bị hỏng cho chủ nhà đủ điều kiện về thu nhập và đang sống trong tòa nhà từ 1 đến 4 căn. Đơn thường mở vào ngày 1 tháng 11 và đóng vào ngày 1 tháng 4. Ngân quỹ có hạn, nên hãy nộp đơn càng sớm càng tốt.", source: "City of Chicago Department of Housing" },
      { q: "Tôi dùng xe lăn và cần một lối dốc ở nhà. Thành phố có giúp được không?", a: "Có. Chương trình HomeMod của Chicago, do Văn phòng Thị trưởng về Người Khuyết tật điều hành, cải tạo nhà cho cư dân khuyết tật có thu nhập thấp, như lối dốc, thang nâng, tay vịn và phòng tắm tiếp cận được. Người thuê nhà có thể nộp đơn nếu chủ nhà đồng ý, và nhận đơn quanh năm. Gọi 312-743-5767.", source: "Chicago Mayor's Office for People with Disabilities" },
      { q: "Chương trình sửa nhà HAFHR còn mở không?", a: "Không. Chương trình Sửa chữa Nhà của Quỹ Hỗ trợ Chủ nhà Illinois (HAFHR), từng hỗ trợ đến $60,000 cho việc sửa chữa, đã ngừng nhận đơn mới. Các chương trình sửa nhà của thành phố hoặc tổ chức phi lợi nhuận có thể vẫn còn chỗ. Hãy hỏi thành phố của bạn hoặc một cơ quan tư vấn nhà ở.", source: "Illinois Housing Development Authority" },
    ],
    programs: [
      { name: "Chicago Home Repair Program (HRP)", amount: "Trợ cấp", meta: "Chicago · Chủ nhà", body: "Trước đây là Roof and Porch Repair Program. Trả tiền sửa mái nhà, hiên nhà và các sửa chữa nhỏ về tiếp cận cho chủ nhà đủ điều kiện về thu nhập. Không phải hoàn trả. Đăng ký mở mỗi năm một lần.", cta: "Đăng ký qua DOH", meta2: "Chỉ cư dân Chicago" },
      { name: "Emergency Heating Repair Program (EHRP)", amount: "Trợ cấp", meta: "Chicago · 1/11 đến 1/4", body: "Sửa hoặc thay lò sưởi hay nồi hơi bị hỏng cho chủ nhà đủ điều kiện về thu nhập và sống trong tòa nhà từ 1 đến 4 căn. Ngân quỹ có hạn, nên hãy nộp đơn sớm trong mùa.", cta: "Nộp đơn qua DOH", meta2: "Chỉ cư dân Chicago" },
      { name: "IHDA Home Repair and Accessibility Program (HRAP)", amount: "Đến $50,000", meta: "Toàn tiểu bang · IHDA", body: "Khoản vay có thể được xóa nợ cho các sửa chữa về sức khỏe, an toàn, tiếp cận và mái nhà dành cho chủ nhà thu nhập thấp và rất thấp. Bạn nộp đơn qua một cơ quan địa phương được IHDA tài trợ, không nộp trực tiếp cho IHDA.", cta: "Tìm cơ quan địa phương", meta2: "Nơi có cơ quan địa phương" },
      { name: "Chicago HomeMod Program", amount: "Miễn phí", meta: "Chicago · Khuyết tật", body: "Cải tạo tiếp cận cho cư dân Chicago khuyết tật có thu nhập thấp, như lối dốc, thang nâng, tay vịn và phòng tắm tiếp cận được. Người thuê và chủ nhà có thể nộp đơn quanh năm.", cta: "Nộp đơn qua MOPD", meta2: "Chỉ cư dân Chicago" },
      { name: "USDA Section 504 Home Repair Program", amount: "Đến $50,000", meta: "Liên bang · Vùng nông thôn", body: "Khoản vay đến $40,000 với lãi suất 1% cho chủ nhà thu nhập rất thấp ở vùng nông thôn. Trợ cấp đến $10,000 dành cho chủ nhà từ 62 tuổi trở lên và phải dùng để khắc phục nguy cơ về sức khỏe và an toàn.", cta: "Nộp đơn qua USDA", meta2: "Chỉ vùng nông thôn Illinois" },
    ],
    steps: [
      { title: "Nếu bạn sống ở Chicago, hãy bắt đầu với thành phố.", body: "Gọi 311 hoặc Sở Gia cư theo số 312-744-3653. Hỏi chương trình sửa nhà nào đang mở và khi nào đợt đăng ký tiếp theo bắt đầu." },
      { title: "Nộp đơn nhiều chương trình.", body: "Các chương trình thường có thể kết hợp. Ngân quỹ sẽ hết, nên hãy nộp đơn càng sớm càng tốt." },
      { title: "Lấy bảng báo giá bằng văn bản.", body: "Hầu hết các chương trình yêu cầu ít nhất một bảng báo giá của nhà thầu. Chọn nhà thầu có giấy phép và giữ lại mọi giấy tờ." },
      { title: "Ghi lại nhu cầu sửa chữa.", body: "Chụp ảnh vấn đề trước khi bắt đầu bất kỳ công việc nào. Giữ lại báo cáo của thanh tra viên hoặc thư từ công ty tiện ích." },
      { title: "Ngoài Chicago, hãy hỏi về HRAP.", body: "IHDA tài trợ cho các cơ quan địa phương điều hành HRAP. Nếu không có cơ quan nào phục vụ khu vực của bạn, một chuyên viên tư vấn nhà ở được HUD chấp thuận có thể cho bạn biết còn những lựa chọn nào." },
    ],
    referral: {
      sticker: "Bắt đầu tại đây", title: "Sở Gia cư Chicago",
      orgName: "Các chương trình sửa nhà của thành phố", orgSub: "Home Repair Program và Emergency Heating Repair Program",
      orgDesc: "Sở Gia cư điều hành các chương trình sửa nhà chính của thành phố. Hãy gọi để hỏi chương trình nào đang mở, khi nào bắt đầu đăng ký và cần gửi gì kèm theo đơn.",
      websiteLabel: "Trang web", website: "chicago.gov/housing", hoursLabel: "Điện thoại", hours: "312-744-3653",
      bringLabel: "Chuẩn bị sẵn những thứ này", bring: ["Giấy chủ quyền nhà", "Bằng chứng thu nhập", "Bảo hiểm nhà", "Giấy tờ tùy thân có ảnh", "Ảnh các chỗ cần sửa"],
      startBtn: "Truy cập Sở Gia cư →", otherBtn: "Tìm chương trình khác",
    },
  },
}

export default function Repairs() {
  const { language } = useLanguage()
  const c = CONTENT[language] ?? CONTENT.en

  return (
    <TopicPage
      parentLabel={c.parentLabel}
      eyebrow={c.eyebrow}
      title={c.title}
      sub={c.sub}
      iconName="wrench"
      quickNav={c.quickNav}
      summary={<>{c.summary}</>}
      faqs={c.faqs}
      programs={c.programs}
      steps={c.steps}
      referral={<ReferralCard r={c.referral} />}
    />
  )
}

function ReferralCard({ r }: { r: Referral }) {
  return (
    <section className="referral" aria-label="Featured referral">
      <div className="referral-sticker" aria-hidden="true">{r.sticker}</div>
      <h3 className="serif referral-title">{r.title}</h3>
      <div className="referral-org">
        <div className="org-head">
          <div className="org-badge" aria-hidden="true">DOH</div>
          <div>
            <p className="serif org-name">{r.orgName}</p>
            <p className="org-sub">{r.orgSub}</p>
          </div>
        </div>
        <p className="org-desc">{r.orgDesc}</p>
      </div>
      <div className="org-stats">
        <div className="stat"><p className="stat-label">{r.websiteLabel}</p><p className="stat-val">{r.website}</p></div>
        <div className="stat"><p className="stat-label">{r.hoursLabel}</p><p className="stat-val">{r.hours}</p></div>
      </div>
      <p className="bring-label">{r.bringLabel}</p>
      <ul className="bring-list">
        {r.bring.map((item, i) => <li key={i} className="bring-chip">{item}</li>)}
      </ul>
      <div className="referral-buttons">
        <a href={`https://${r.website}`} className="btn btn-burgundy external" target="_blank" rel="noopener noreferrer">
          {r.startBtn}
        </a>
        <Link to="/resources" className="btn btn-outline">{r.otherBtn}</Link>
      </div>
    </section>
  )
}

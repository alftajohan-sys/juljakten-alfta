/* Juljakten i Alfta — v3.79 End Credits Data (easily editable).
   Update logos, sponsorships, acknowledgements, and the final family photograph here.
   Empty extraSections are hidden automatically until items are supplied. */

export const CREDITS_AUDIO = {
 ogg: './assets/music-v1/interflora.ogg',
 mp3: './assets/music-v1/interflora.mp3',
 volume: 0.24,
 fadeMs: 900,
};

export const CREDITS_TITLE = {
 heading: 'Juljakten i Alfta',
 subtitle: 'En julklapp till Alfta',
 creatorRole: 'Idé, design och spelutveckling',
 creatorName: 'Johan Åslund',
 companiesHeading: 'Medverkande företag och verksamheter',
};

// Equal visual prominence for all 16 verified participating organizations.
// logo: null renders neutral elegant typography where no authentic separate logo exists.
// logoPlate: 'light' adds a soft cream badge backing solely for dark-ink or white-ground logos.
export const CREDITS_COMPANIES = [
 {
  id: 'ica',
  name: 'ICA Alftahallen',
  logo: './assets/credits-v1/logos/ica.svg',
  logoPlate: 'none',
  logoAlt: 'ICA Alftahallen logotyp',
  logoSource: 'https://www.ica.se/butiker/supermarket/alfta/',
  thanks: 'Tack för att ni alltid välkomnar oss och låter julhandeln vara en del av äventyret.',
 },
 {
  id: 'ekmans',
  name: 'Ekmans Hem & Färg',
  logo: './assets/credits-v1/logos/ekmans.webp',
  logoPlate: 'light',
  logoAlt: 'Ekmans Hem & Färg logotyp',
  logoSource: 'https://www.ekmanshem.se/',
  thanks: 'Tack för er lokala charm, era varma leenden och för hjälpen med snöskyffeln.',
 },
 {
  id: 'rek',
  name: 'Rekonomerna',
  logo: './assets/credits-v1/logos/rekonomerna.svg',
  logoPlate: 'none',
  logoAlt: 'Rekonomerna logotyp',
  logoSource: 'owner-supplied-photograph',
  thanks: 'Tack för att ni fick ordning på julens viktigaste papper och bidrog till spelet.',
 },
 {
  id: 'school',
  name: 'Alftaskolan',
  logo: './assets/credits-v1/logos/ovanaker.png',
  logoPlate: 'none',
  logoAlt: 'Ovanåkers kommun logotyp',
  logoSource: 'https://www.ovanaker.se/',
  thanks: 'Tack till vår skola – hjärtat för våra barn, deras trygghet och deras nyfikenhet.',
 },
 {
  id: 'grill',
  name: 'Grillhuset',
  logo: './assets/credits-v1/logos/grill.webp',
  logoPlate: 'light',
  logoAlt: 'Grillhuset logotyp',
  logoSource: 'https://www.grillhusetalfta.se/',
  thanks: 'Tack för god mat, härlig stämning och för att ni är en självklar mötesplats i Alfta.',
 },
 {
  id: 'pizza',
  name: 'Alfta Restaurang & Pizzeria',
  logo: './assets/credits-v1/logos/pizza.webp',
  logoPlate: 'none',
  logoAlt: 'Alfta Restaurang & Pizzeria logotyp',
  logoSource: 'https://www.pizzeriaalfta.se/',
  thanks: 'Tack för värmen, doften av nygräddad pizza och för att ni gör kvällarna lite godare.',
 },
 {
  id: 'apotek',
  name: 'Apoteket',
  logo: './assets/credits-v1/logos/apotek.svg',
  logoPlate: 'none',
  logoAlt: 'Apoteket logotyp',
  logoSource: 'https://www.apoteket.se/',
  thanks: 'Tack för omtanke, hjälp när det behövs som mest och en viktig roll i vår vardag.',
 },
 {
  id: 'lin',
  name: 'Linbageriet',
  logo: './assets/credits-v1/logos/lin.webp',
  logoPlate: 'light',
  logoAlt: 'Linbageriet logotyp',
  logoSource: 'https://www.linbageriet.se/',
  thanks: 'Tack för nybakat bröd, juldoft och för att ni gör Alfta lite mysigare varje dag.',
 },
 {
  id: 'flora',
  name: 'Interflora',
  logo: './assets/credits-v1/logos/flora.webp',
  logoPlate: 'light',
  logoAlt: 'Interflora / Trädgården Alfta logotyp',
  logoSource: 'https://www.tradgardenalfta.se/hem',
  thanks: 'Tack för all grönska, julstämning och för att ni sprider skönhet året runt.',
 },
 {
  id: 'wash',
  name: 'Woxnadalens Bilservice',
  logo: './assets/credits-v1/logos/wash.webp',
  logoPlate: 'light',
  logoAlt: 'Woxnadalens Bilservice logotyp',
  logoSource: 'https://woxnadalensbilservice.se/',
  thanks: 'Tack för ert hantverk, ert goda humör och för att ni ställde upp i Juljakten.',
 },
 {
  id: 'permia',
  name: 'Permia',
  logo: './assets/credits-v1/logos/permia.png',
  logoPlate: 'light',
  logoAlt: 'Permia logotyp',
  logoSource: 'repo:minigames/assets/permia/logo.png',
  thanks: 'Tack för lokal skaparglädje och för att ni fick vara en del av vårt vinteräventyr.',
 },
 {
  id: 'napoli',
  name: 'Pizzeria Napoli',
  logo: './assets/credits-v1/logos/napoli.webp',
  logoPlate: 'none',
  logoAlt: 'Pizzeria Napoli logotyp',
  logoSource: 'owner-supplied-photograph',
  thanks: 'Tack för gästfriheten, de glada stunderna och för att ni hör hemma på Långgatan.',
 },
 {
  id: 'sport',
  name: 'ALFTA IBK',
  logo: './assets/credits-v1/logos/alfta-ibk.png',
  logoPlate: 'none',
  logoAlt: 'ALFTA IBK logotyp',
  logoSource: 'owner-supplied-screenshot',
  thanks: 'Tack för alla matcher, träningar och för den gemenskap och idrottsglädje ni skapar för barn och unga i bygden.',
 },
 {
  id: 'ok',
  name: 'OKQ8',
  logo: './assets/credits-v1/logos/ok.svg',
  logoPlate: 'light',
  logoAlt: 'OKQ8 logotyp',
  logoSource: 'https://www.okq8.se/',
  thanks: 'Tack för att ni håller Alfta rullande och lyser upp även de mörkaste vinterkvällarna.',
 },
 {
  id: 'gnutt',
  name: 'Bobo & Gnuttarna',
  logo: './assets/credits-v1/logos/gnutt.webp',
  logoPlate: 'none',
  logoAlt: 'Bobo & Gnuttarna logotyp',
  logoSource: 'https://boboochgnuttarna.se/',
  thanks: 'Tack för fantasi, skratt och magisk julstämning som får både barn och vuxna att le.',
 },
 {
  id: 'hem',
  name: 'Hemköp',
  logo: './assets/credits-v1/logos/hemkop.svg',
  logoPlate: 'none',
  logoAlt: 'Hemköp logotyp',
  logoSource: 'https://www.hemkop.se/',
  thanks: 'Tack för hjälpen längs vägen och för att ni alltid finns nära i vår vardag.',
 },
];

// Separate, easily editable sections — automatically hidden while items is empty.
export const CREDITS_EXTRA_SECTIONS = [
 { id: 'prizeSponsors', heading: 'Prissponsorer', items: [] },
 { id: 'partners', heading: 'Samarbetspartners', items: [] },
 {
  id: 'specialThanks',
  heading: 'Särskilt tack',
  items: [
   {
    id: 'maxim',
    name: 'Restaurang Maxim',
    logo: './assets/credits-v1/logos/maxim.png',
    logoPlate: 'none',
    logoAlt: 'Restaurang Maxim logotyp',
    logoSource: 'owner-supplied-photograph',
    thanks: 'Tack för er omtanke och generositet. Genom att bjuda familjer som har det svårt på pizza visar ni vad gemenskap och medmänsklighet verkligen betyder. Era fina insatser gör skillnad i vårt Alfta.',
   },
   {
    id: 'projektbanken',
    name: 'Projektbanken',
    logo: './assets/credits-v1/logos/projektbanken.svg',
    logoPlate: 'light',
    logoAlt: 'Projektbanken logotyp',
    logoSource: 'owner-supplied-photograph',
    thanks: 'Ett varmt tack för ert engagemang, ert stöd och all praktisk hjälp med Juljakten. Genom att ställa upp och hjälpa till gör ni det möjligt att förverkliga något fint för barnen och hela vår bygd.',
   },
   {
    id: 'smastadsliv',
    name: 'Småstadsliv',
    logo: './assets/credits-v1/logos/smastadsliv.png',
    logoPlate: 'light',
    logoAlt: 'Småstadsliv logotyp',
    logoSource: 'owner-supplied-logo',
    thanks: 'Ett varmt tack till Småstadsliv för att vi fått låna era älskade karaktärer och låta dem bli en del av Juljakten. Tack för alla skratt, för er skaparglädje och för att ni med värme och humor har satt vår fina bygd på kartan.',
   },
  ],
 },
 { id: 'production', heading: 'Musik, grafik och teknisk produktion', items: [] },
];

// EXACT approved wording — do not abbreviate, rewrite, or alter.
export const CREDITS_MESSAGE_HEADING = 'Ett budskap till Alfta';
export const CREDITS_MESSAGE_GROUPS = [
 [
  'Det viktigaste vi har är varandra.',
  'Att leva på en liten ort som Alfta är något alldeles speciellt.',
 ],
 [
  'Här är vi en del av något större än oss själva. En gemenskap som vi tillsammans har ett ansvar att vårda.',
 ],
 [
  'Våra barn är vår framtid. Låt oss finnas där för dem, tro på dem och ge dem tryggheten att växa upp till de människor de själva vill bli.',
 ],
 [
  'Låt oss lära dem att vänlighet är en styrka. Att våga stå upp för den som blir illa behandlad, att bjuda in den som står ensam och att visa kärlek och respekt för varandra, oavsett våra olikheter.',
  'Inget barn ska behöva känna att det inte hör hemma.',
 ],
 [
  'Tiden vi har tillsammans är en av livets finaste gåvor. Ta vara på den.',
  'Ge någon en extra kram. Ring den där personen du inte har pratat med på länge. Lyssna, skratta och skapa minnen tillsammans.',
 ],
 [
  'För när allt kommer omkring är det inte sakerna vi äger som betyder mest, utan människorna vi får dela livet med.',
 ],
 [
  'Juljakten skapades för att ge våra barn ett äventyr, våra familjer en stund tillsammans och vår lilla ort något att samlas kring.',
  'Tack för att ni är med och gör Alfta till den plats vi kallar hemma.',
  'Ta hand om varandra.',
 ],
];

// Final approved family photograph (Familjen Åslund, byte-identical original 1536x1024 PNG).
export const CREDITS_FAMILY_PHOTO = {
 src: './assets/credits-v1/family-photo.png',
 isPlaceholder: false,
 alt: 'Familjen Åslund',
 placeholderNote: '',
 captionLines: [
  'God jul och gott nytt år!',
  'Med kärlek, från vår familj till er.',
  'Familjen Åslund',
 ],
};

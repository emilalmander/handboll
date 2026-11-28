import type { Situation } from "./types";

const FALTSPELARE_FORSVAR = ["P1", "P2", "P3"] as const;

export const forsvar: Situation[] = [
  // ---------------------------------------------------------------- Position 1
  {
    slug: "p1-sexan-loper-in",
    title: "När sexan löper in till linjen",
    category: "forsvar-position-1",
    positions: ["P1"],
    description: "Spelaren på kanten löper in och blir en extra linjespelare.",
    questions: [
      "Följer du med eller lämnar du över?",
      "Vem behöver veta vad du gör?",
      "Vad händer med ytan på kanten om du följer med?",
    ],
    examples: [
      "Följ med en bit och lämna över till 2:an med tydlig kommunikation.",
      "Ropa tidigt så att medspelarna hinner reagera.",
      "Prata med 2:an före matchen om hur ni löser det.",
    ],
  },
  {
    slug: "p1-hjalpa-inat",
    title: "Hjälpa inåt mot nian",
    category: "forsvar-position-1",
    positions: ["P1"],
    description: "Nian angriper inåt och din medspelare behöver hjälp.",
    questions: [
      "När kan du lämna sexan för att hjälpa?",
      "Vad riskerar du när du hjälper?",
      "Hur kommer du tillbaka i tid?",
    ],
    examples: [
      "Ta ett steg inåt när nian angriper – och gå tillbaka direkt.",
      "Läs passningsvägen till sexan medan du hjälper.",
      "Var tydlig med 2:an om vem som tar vad.",
    ],
  },
  {
    slug: "p1-styra-sexan",
    title: "Styra sexan till ett svårt läge",
    category: "forsvar-position-1",
    positions: ["P1"],
    description: "Sexan har bollen och ska avsluta eller spela vidare.",
    questions: [
      "Hur står du för att påverka var sexan kan avsluta?",
      "Hur samarbetar du med målvakten?",
      "När ska du ta kontakt och när ska du vänta?",
    ],
    examples: [
      "Stå på insidan för att styra mot en snävare vinkel.",
      "Bestäm med målvakten vilket hörn du tar bort.",
      "Ha aktiva fötter så att du kan följa sexans rörelse.",
    ],
  },
  {
    slug: "p1-bryta-passning",
    title: "Bryta passningar ut till kanten",
    category: "forsvar-position-1",
    positions: ["P1"],
    description: "Du ser en möjlighet att bryta passningen mellan nia och sexa.",
    questions: [
      "När är det värt att chansa?",
      "Vad avslöjar att passningen kommer?",
      "Vad händer om du missar?",
    ],
    examples: [
      "Läs nians blick och kroppsriktning.",
      "Stå nära passningsvägen utan att tappa din position.",
      "Starta kontringen direkt om du vinner bollen.",
    ],
  },

  // ---------------------------------------------------------------- Position 2
  {
    slug: "p2-kliva-mot-nian",
    title: "Kliva mot nian",
    category: "forsvar-position-2",
    positions: ["P2"],
    description: "Nian tar emot bollen inom skotthåll och du behöver kliva.",
    questions: [
      "När kliver du – och hur långt?",
      "Vad händer bakom dig när du kliver?",
      "Vem täcker ytan du lämnar?",
    ],
    examples: [
      "Kliv när nian tar emot, inte innan.",
      "Gå tillbaka snabbt när bollen spelas vidare.",
      "Kliv med kontroll – så att nian inte kommer förbi.",
    ],
  },
  {
    slug: "p2-blocka-skott",
    title: "Blocka skott",
    category: "forsvar-position-2",
    positions: ["P2", "P3"],
    description: "En skytt tar sats för ett skott från distans.",
    questions: [
      "Var vill du att skytten ska skjuta?",
      "Hur samarbetar du med målvakten?",
      "När ska du blocka och när ska du ta kontakt?",
    ],
    examples: [
      "Kom upp med armarna i skottögonblicket – inte för tidigt.",
      "Ta bort ena hörnet och låt målvakten ta det andra.",
      "Ta kontakt innan skottet om skytten kommer nära.",
    ],
  },
  {
    slug: "p2-fotarbete-sidled",
    title: "Fotarbete i sidled",
    category: "forsvar-position-2",
    positions: [...FALTSPELARE_FORSVAR],
    description: "Motståndaren byter riktning och du behöver följa med.",
    questions: [
      "Hur rör sig dina fötter när motståndaren byter riktning?",
      "Var har du din tyngdpunkt?",
      "När tappar du balansen – och varför?",
    ],
    examples: [
      "Korta, snabba steg utan att korsa fötterna.",
      "Låg tyngdpunkt och aktiva fötter.",
      "Följ motståndarens höft snarare än bollen.",
    ],
  },
  {
    slug: "p2-mot-vansterhant-skytt",
    title: "Försvara mot en vänsterhänt skytt",
    category: "forsvar-position-2",
    positions: ["P1", "P2"],
    description: "Din motståndare är vänsterhänt, vilket påverkar var skottet och genombrottet kommer.",
    questions: [
      "Var har motståndaren sin skottarm?",
      "Vilken väg vill du stänga först?",
      "Hur påverkar det din placering?",
    ],
    examples: [
      "Placera dig så att skottarmen är under tryck.",
      "Styra mot den sida där du har hjälp.",
      "Prata med målvakten om var skotten brukar komma.",
    ],
  },

  // ---------------------------------------------------------------- Position 3
  {
    slug: "p3-linjespelaren",
    title: "Försvara mot linjespelaren",
    category: "forsvar-position-3",
    positions: ["P3"],
    description: "Linjespelaren rör sig runt dig och vill bli spelbar.",
    questions: [
      "Var står linjespelaren just nu?",
      "Hur vet du när du ska ta linjespelaren och när du ska lämna över?",
      "Hur håller du koll på både bollen och linjespelaren?",
    ],
    examples: [
      "Ha lätt kroppskontakt så att du känner var linjespelaren är.",
      "Kommunicera med 2:an när linjespelaren rör sig.",
      "Stå så att du ser både bollen och linjespelaren.",
    ],
  },
  {
    slug: "p3-stoppa-genombrott",
    title: "Stoppa genombrott centralt",
    category: "forsvar-position-3",
    positions: ["P3"],
    description: "Mittnian eller en annan anfallare angriper centralt.",
    questions: [
      "Hur samarbetar du med den andra 3:an?",
      "Vem tar bollhållaren och vem tar nästa?",
      "Vad gör du efter att du stoppat angreppet?",
    ],
    examples: [
      "Möt tidigt och styr mot din partner.",
      "Ropa vem som tar.",
      "Gå tillbaka direkt efter kontakten.",
    ],
  },
  {
    slug: "p3-nar-du-blir-sparrad",
    title: "När du blir spärrad",
    category: "forsvar-position-3",
    positions: ["P2", "P3"],
    description: "En anfallare ställer en spärr mot dig.",
    questions: [
      "Hur upptäcker du spärren i tid?",
      "Ska ni byta eller ska du gå runt?",
      "Vem behöver du prata med?",
    ],
    examples: [
      "Ropa \"byt\" tydligt om ni ska byta.",
      "Gå före spärren om du hinner.",
      "Bestäm i förväg hur ni löser spärrar.",
    ],
  },
  {
    slug: "p3-organisera-forsvaret",
    title: "Organisera försvaret",
    category: "forsvar-position-3",
    positions: ["P3"],
    description: "Som mittförsvarare ser du mycket av spelet och kan hjälpa laget att organisera sig.",
    questions: [
      "Vad ser du som dina medspelare inte ser?",
      "Hur kan du hjälpa dem utan att tappa din egen uppgift?",
      "Vilka ord gör kommunikationen snabb och tydlig?",
    ],
    examples: [
      "Ropa ut linjespelarens position.",
      "Påminn om försvarets plan efter time-out.",
      "Bekräfta medspelare som gör bra jobb.",
    ],
  },

  // ---------------------------------------------------------------- Målvaktsspel
  {
    slug: "mv-positionsspel-nia",
    title: "Positionsspel mot skott från distans",
    category: "forsvar-malvakt",
    positions: ["MV"],
    description: "En nia förbereder ett skott från distans.",
    questions: [
      "Var står du i förhållande till skytten och målet?",
      "Hur påverkar blocket din placering?",
      "När bestämmer du dig?",
    ],
    examples: [
      "Kom överens med blocket om vem som tar vilket hörn.",
      "Ha aktiva fötter fram till skottet.",
      "Tänk på din placering när skytten rör sig i sidled.",
    ],
  },
  {
    slug: "mv-avslut-fran-kanten",
    title: "Avslut från kanten",
    category: "forsvar-malvakt",
    positions: ["MV"],
    description: "En sexa hoppar in från kanten för att avsluta.",
    questions: [
      "Hur täcker du vinkeln?",
      "När går du ut och när väntar du?",
      "Vad brukar just den här skytten göra?",
    ],
    examples: [
      "Täck den korta vinkeln tidigt.",
      "Vänta ut skytten så länge som möjligt.",
      "Notera skyttens val under matchen.",
    ],
  },
  {
    slug: "mv-straffkast",
    title: "Straffkast (7 m)",
    category: "forsvar-malvakt",
    positions: ["MV"],
    description: "Motståndaren får ett straffkast.",
    questions: [
      "Vad vet du om skytten?",
      "Hur vill du påverka skytten?",
      "Hur förbereder du dig mentalt?",
    ],
    examples: [
      "Ha en egen rutin inför varje straff.",
      "Variera din placering för att påverka skytten.",
      "Använd information från matchgenomgången.",
    ],
  },
  {
    slug: "mv-ny-boll-efter-mal",
    title: "Nästa boll efter insläppt mål",
    category: "forsvar-malvakt",
    positions: ["MV"],
    description: "Du har släppt in ett mål och nästa anfall kommer snart.",
    questions: [
      "Vad säger du till dig själv efter ett insläppt mål?",
      "Hur släpper du det och fokuserar framåt?",
      "Finns det något att lära direkt – eller ska det vänta?",
    ],
    examples: [
      "Ha ett nyckelord som tar dig tillbaka till nuet.",
      "Gör en kort rutin – till exempel att ta i stolpen.",
      "Spara analysen till efter matchen.",
    ],
  },

  // ---------------------------------------------------------------- Samarbete och kommunikation
  {
    slug: "overlamning-vid-kryss",
    title: "Överlämning när anfallarna kryssar",
    category: "forsvar-samarbete",
    positions: [...FALTSPELARE_FORSVAR],
    description: "Två anfallare kryssar framför dig och din medspelare.",
    questions: [
      "Ska ni byta eller följa med?",
      "Vem bestämmer – och hur?",
      "Vad händer om ni inte är överens?",
    ],
    examples: [
      "Ropa tydligt och tidigt.",
      "Bestäm en princip ni använder hela matchen.",
      "Prata om situationen efter övningen.",
    ],
  },
  {
    slug: "hjalpa-och-ga-tillbaka",
    title: "Hjälpa och gå tillbaka",
    category: "forsvar-samarbete",
    positions: [...FALTSPELARE_FORSVAR],
    description: "Din medspelare blir utmanad och du hjälper till – men din egen spelare väntar.",
    questions: [
      "Hur länge kan du hjälpa?",
      "Hur vet du när du måste tillbaka?",
      "Vad behöver din medspelare höra från dig?",
    ],
    examples: [
      "Kort hjälp och snabbt tillbaka.",
      "Håll koll på din egen spelare med blicken.",
      "Kommunicera när du går ut och när du går tillbaka.",
    ],
  },
  {
    slug: "samarbete-med-malvakten",
    title: "Samarbete mellan block och målvakt",
    category: "forsvar-samarbete",
    positions: ["P1", "P2", "P3", "MV"],
    description: "Blocket och målvakten behöver dela upp målet mellan sig.",
    questions: [
      "Vilket hörn tar blocket och vilket tar målvakten?",
      "Hur kommer ni överens?",
      "Hur följer ni upp när det inte fungerar?",
    ],
    examples: [
      "Bestäm före matchen hur ni delar upp målet.",
      "Prata kort efter varje skott ni inte var överens om.",
      "Lyssna på målvaktens instruktioner under matchen.",
    ],
  },
  {
    slug: "kommunicera-i-forsvaret",
    title: "Kommunicera i försvaret",
    category: "forsvar-samarbete",
    positions: [...FALTSPELARE_FORSVAR, "MV"],
    description: "Ett försvar som pratar reagerar snabbare.",
    questions: [
      "Vad behöver dina medspelare veta av dig?",
      "Vilka ord är snabbast och tydligast?",
      "När blir du tyst – och varför?",
    ],
    examples: [
      "Säg namn när du pratar med någon.",
      "Använd korta ord som \"jag tar\", \"kliv\" och \"byt\".",
      "Prata även när det går bra.",
    ],
  },

  // ---------------------------------------------------------------- Försvar mot olika anfallsspel
  {
    slug: "forsvar-mot-rundgang",
    title: "Försvar mot rundgång",
    category: "forsvar-mot-anfallsspel",
    positions: [...FALTSPELARE_FORSVAR],
    description: "Motståndaren låter en kantspelare eller nia löpa in och bli extra linjespelare.",
    questions: [
      "Vem tar den inlöpande spelaren?",
      "Hur förändras din position när de blir två på linjen?",
      "Var kommer anfallen oftast när de spelar rundgång?",
    ],
    examples: [
      "Kommunicera tidigt när någon löper in.",
      "Lämna över i stället för att följa med hela vägen.",
      "Använd matchgenomgången för att veta var anfallen brukar komma.",
    ],
  },
  {
    slug: "forsvar-mot-tva-linjespelare",
    title: "Försvar mot två linjespelare",
    category: "forsvar-mot-anfallsspel",
    positions: [...FALTSPELARE_FORSVAR],
    description: "Motståndaren har två linjespelare som spärrar och rör sig.",
    questions: [
      "Vem ansvarar för vilken linjespelare?",
      "Hur påverkar det möjligheten att kliva?",
      "Var uppstår luckorna?",
    ],
    examples: [
      "Bestäm ansvar tidigt i varje anfall.",
      "Var försiktig med att kliva långt när linjen är belastad.",
      "Ha kontakt med linjespelaren nära dig.",
    ],
  },
  {
    slug: "forsvar-mot-skytt",
    title: "Försvar mot en farlig skytt",
    category: "forsvar-mot-anfallsspel",
    positions: [...FALTSPELARE_FORSVAR, "MV"],
    description: "Motståndaren har en skytt som är farlig från distans.",
    questions: [
      "Hur kan ni störa skytten innan bollen kommer?",
      "Vem tar skytten när den tar emot?",
      "Vad öppnas om ni fokuserar mycket på skytten?",
    ],
    examples: [
      "Kliv tidigt och störa mottagningen.",
      "Blocka med armarna högt i skottögonblicket.",
      "Prata om skytten i matchplanen.",
    ],
  },
  {
    slug: "forsvar-i-undertal",
    title: "Försvar i numerärt underläge",
    category: "forsvar-mot-anfallsspel",
    positions: [...FALTSPELARE_FORSVAR, "MV"],
    description: "Ni är färre försvarare än anfallare, till exempel efter en utvisning eller mot sju utespelare.",
    questions: [
      "Var finns motståndarens extra spelare?",
      "Vilka lägen kan ni tillåta och vilka måste ni stänga?",
      "Hur kommunicerar ni när ni är färre?",
    ],
    examples: [
      "Prioritera de farligaste lägena.",
      "Kommunicera mer än vanligt.",
      "Var tålmodig – låt inte motståndaren få det enkla läget.",
    ],
  },

  // ---------------------------------------------------------------- Hemjobb
  {
    slug: "hemjobb-direkt",
    title: "Springa hem direkt vid bolltapp",
    category: "forsvar-hemjobb",
    positions: [...FALTSPELARE_FORSVAR],
    description: "Laget tappar bollen och motståndaren vill kontra.",
    questions: [
      "Hur snabbt reagerar du när bollen tappas?",
      "Springer du direkt eller stannar du upp?",
      "Vad händer om du är sist hem?",
    ],
    examples: [
      "Vänd och spring direkt – reagera före du tänker.",
      "Spring mot mitten av eget målområde först.",
      "Släpp misstaget och fokusera på nästa uppgift.",
    ],
  },
  {
    slug: "hemjobb-narmaste-spelare",
    title: "Ta närmaste spelare i hemjobbet",
    category: "forsvar-hemjobb",
    positions: [...FALTSPELARE_FORSVAR],
    description: "När ni springer hem är det inte säkert att du hinner till din vanliga position.",
    questions: [
      "Ska du ta din vanliga spelare eller närmaste?",
      "Hur vet ni vem som tar vem?",
      "När byter ni tillbaka till ordinarie positioner?",
    ],
    examples: [
      "Ta den farligaste spelaren närmast dig.",
      "Ropa vem du tar.",
      "Byt tillbaka när bollen är lugn.",
    ],
  },
  {
    slug: "hemjobb-stora-forsta-passningen",
    title: "Störa den första passningen",
    category: "forsvar-hemjobb",
    positions: [...FALTSPELARE_FORSVAR],
    description: "Motståndarens kontring startar ofta med en snabb första passning.",
    questions: [
      "Vem är närmast den som ska ta emot första passningen?",
      "Hur kan du fördröja kontringen?",
      "Vad är risken med att störa?",
    ],
    examples: [
      "Ställ dig i passningsvägen en kort stund.",
      "Pressa den som tar emot för att vinna tid åt laget.",
      "Undvik onödiga utvisningar – störa utan att fälla.",
    ],
  },
  {
    slug: "mv-mot-kontring",
    title: "Målvakt mot kontring",
    category: "forsvar-hemjobb",
    positions: ["MV"],
    description: "En motståndare kommer ensam mot dig i en kontring.",
    questions: [
      "När går du ut och när stannar du?",
      "Hur påverkar du skyttens val?",
      "Vad vet du om den här skytten?",
    ],
    examples: [
      "Kom ut för att minska vinkeln – men vänta ut skytten.",
      "Var stor och lugn.",
      "Notera hur skyttarna avslutar i kontringar.",
    ],
  },
];

import type { Situation } from "./types";

const NIOR = ["V9", "M9", "H9"] as const;
const UTESPELARE = ["V6", "H6", "V9", "M9", "H9", "LS"] as const;

export const anfall: Situation[] = [
  // ---------------------------------------------------------------- Med boll
  {
    slug: "h9-forsvarare-kliver-hogt",
    title: "När försvararen kliver högt mot högernian",
    category: "anfall-med-boll",
    positions: ["H9"],
    description:
      "Din direkta försvarare kliver ut långt från sexmeterslinjen för att störa dig innan du hunnit få fart.",
    questions: [
      "Vad händer när försvararen kliver upp?",
      "Vilka möjligheter öppnas – för dig och för andra?",
      "Vilka alternativ har du?",
      "Vad avgör vilket alternativ du väljer?",
    ],
    examples: [
      "Ta emot bollen i fart och gå förbi på den sida försvararen lämnar öppen.",
      "Spela snabbt vidare till medspelaren som får mer yta när försvaret flyttar sig.",
      "Leta efter linjespelaren i ytan bakom den som klev.",
      "Backa ut ett steg innan mottagningen för att få startsträcka.",
    ],
  },
  {
    slug: "nia-forsvarare-kliver-hogt",
    title: "När försvararen kliver högt mot dig som nia",
    category: "anfall-med-boll",
    positions: ["V9", "M9"],
    description:
      "Försvaret möter dig långt ut. Du har mindre tid med bollen, men ytan bakom försvararen blir större.",
    questions: [
      "Vilken yta uppstår bakom försvararen?",
      "Hur kan du ta emot bollen så att du redan är i rörelse?",
      "Vem av dina medspelare gynnas av att din försvarare är högt?",
    ],
    examples: [
      "Ta emot bollen i rörelse framåt i stället för stillastående.",
      "Gå på försvararens svaga sida i första steget.",
      "Spela tidigt vidare innan försvararen hinner sätta tryck.",
    ],
  },
  {
    slug: "h9-vansterhant-skottlage",
    title: "Skapa skottläge som vänsterhänt högernia",
    category: "anfall-med-boll",
    positions: ["H9"],
    hand: "left",
    description:
      "Som vänsterhänt på högerkanten har du skottarmen på utsidan av försvararen. Hur använder du det?",
    questions: [
      "Var står försvararen i förhållande till din skottarm?",
      "När är det läge att skjuta direkt och när ska du utmana in mot mitten?",
      "Hur kan hotet från ditt skott skapa genombrott eller passningslägen?",
    ],
    examples: [
      "Skjut tidigt när försvararen ligger lågt och lämnar skottytan fri.",
      "Gör en skottfint och gå på insidan när försvararen kliver mot skottarmen.",
      "Dra till dig två försvarare och spela till högersexan.",
    ],
  },
  {
    slug: "h9-hogerhant-angrepp",
    title: "Angrepp som högerhänt högernia",
    category: "anfall-med-boll",
    positions: ["H9"],
    hand: "right",
    description:
      "Som högerhänt på högerkanten har du skottarmen mot mitten. Vinkeln utåt är mindre, men angrepp inåt kan binda flera försvarare.",
    questions: [
      "Hur skapar du skottläge när din skottarm är vänd mot mitten?",
      "Vilka försvarare påverkas när du angriper inåt?",
      "När är det bättre att spela vidare än att avsluta själv?",
    ],
    examples: [
      "Angrip luckan mellan 2:an och 3:an för att få två försvarare att reagera.",
      "Ta emot med fart inåt och spela ut till högersexan när försvaret drar sig inåt.",
      "Använd en riktningsförändring utåt för att öppna skottarmen.",
    ],
  },
  {
    slug: "angripa-luckan",
    title: "Angripa luckan mellan två försvarare",
    category: "anfall-med-boll",
    positions: [...NIOR],
    description: "Du har bollen och ser en lucka mellan två försvarare.",
    questions: [
      "Vad gör de två försvararna när du angriper luckan?",
      "Vem av dem tar dig – och vad öppnas då?",
      "Hur vet du om du ska avsluta själv eller spela vidare?",
    ],
    examples: [
      "Gå rakt på luckan och avsluta om ingen kliver.",
      "Spela till medspelaren vars försvarare kommer och hjälper.",
      "Stanna upp på rätt avstånd och läs försvaret innan du bestämmer dig.",
    ],
  },
  {
    slug: "vinna-en-mot-en",
    title: "Vinna en mot en",
    category: "anfall-med-boll",
    positions: ["V6", "H6", "V9", "M9", "H9"],
    description: "Du får möjlighet att utmana din försvarare en mot en.",
    questions: [
      "Vilken sida är försvararen svagast på?",
      "Vad gör du innan du får bollen för att skapa bättre förutsättningar?",
      "När avslutar du och när spelar du vidare?",
    ],
    examples: [
      "Ta emot bollen i rörelse så att du har fart in i utmaningen.",
      "Gör en tydlig riktningsförändring i hög fart.",
      "Använd en skottfint för att få försvararen att stanna upp.",
    ],
  },
  {
    slug: "skjuta-eller-spela",
    title: "Skjuta eller spela vidare?",
    category: "anfall-med-boll",
    positions: [...NIOR],
    description: "Du är i ett läge där både skott och passning är möjliga.",
    questions: [
      "Vad ser du som talar för skott?",
      "Vad ser du som talar för en passning?",
      "Hur tidigt kan du läsa situationen – redan innan du får bollen?",
    ],
    examples: [
      "Bestäm innan mottagningen vad du letar efter först.",
      "Titta på målvaktens placering och försvararens armar.",
      "Använd blicken för att få försvaret att tro på det andra alternativet.",
    ],
  },
  {
    slug: "m9-styra-tempot",
    title: "Styra tempot i anfallet",
    category: "anfall-med-boll",
    positions: ["M9"],
    description: "Som mittnia påverkar du när laget ska öka tempot och när ni behöver lugna ner.",
    questions: [
      "När behöver laget öka tempot och när behöver ni lugna ner?",
      "Hur kommunicerar du det till medspelarna?",
      "Hur märker du att försvaret inte är organiserat?",
    ],
    examples: [
      "Signalera spelstart tydligt och tidigt.",
      "Variera tempot i passningarna för att få försvaret i obalans.",
      "Starta anfallet med ett eget angrepp för att sätta försvaret i rörelse.",
    ],
  },
  {
    slug: "sexa-snav-vinkel",
    title: "Avsluta från snäv vinkel",
    category: "anfall-med-boll",
    positions: ["V6", "H6"],
    description: "Du får bollen ute på kanten och har en snäv vinkel mot målet.",
    questions: [
      "Hur kan du göra vinkeln större?",
      "Vad läser du av hos målvakten innan du avslutar?",
      "Vilka olika avslut har du – och vilket använder du minst?",
    ],
    examples: [
      "Hoppa in mot planen för att öka vinkeln.",
      "Vänta in målvaktens rörelse och avsluta mot den yta som öppnas.",
      "Variera mellan långa hörnet, korta hörnet och lobb.",
    ],
  },
  {
    slug: "h6-hogerhant-avslut",
    title: "Avslut som högerhänt högersexa",
    category: "anfall-med-boll",
    positions: ["H6"],
    hand: "right",
    description:
      "Som högerhänt på högerkanten har du skottarmen på insidan, vilket påverkar både vinkel och avslut.",
    questions: [
      "Hur påverkar din skottarm vilken vinkel du får?",
      "Hur kan du använda din fart in mot mitten?",
      "Vilka avslut fungerar bäst för dig från den här kanten?",
    ],
    examples: [
      "Ta emot bollen tidigt och hoppa in mot mitten.",
      "Använd kroppen för att skydda skottarmen mot försvararen.",
      "Testa olika avslut på träning och notera vad som fungerar.",
    ],
  },
  {
    slug: "ls-ta-emot-under-tryck",
    title: "Ta emot bollen på linjen under tryck",
    category: "anfall-med-boll",
    positions: ["LS"],
    description: "Du är tätt markerad men får ett läge att ta emot bollen på linjen.",
    questions: [
      "Hur gör du dig spelbar trots att försvararen har kontakt?",
      "Vad gör du direkt i ögonblicket du får bollen?",
      "Hur visar du passaren var du vill ha bollen?",
    ],
    examples: [
      "Skapa en liten yta med kroppen innan passningen kommer.",
      "Vänd upp mot målet direkt i mottagningen.",
      "Visa tydligt med händerna var du vill ha bollen.",
    ],
  },

  // ---------------------------------------------------------------- Utan boll
  {
    slug: "gora-sig-spelbar",
    title: "Göra dig spelbar",
    category: "anfall-utan-boll",
    positions: [...UTESPELARE],
    description: "Du är inte bollhållare men vill bli ett tydligt alternativ för passaren.",
    questions: [
      "När behöver du vara redo att ta emot?",
      "Var finns ytan just nu?",
      "Hur visar du att du är spelbar?",
    ],
    examples: [
      "Rör dig in i ytan i rätt ögonblick – inte för tidigt.",
      "Söka ögonkontakt med bollhållaren.",
      "Visa händerna som ett tydligt mål för passningen.",
    ],
  },
  {
    slug: "ta-emot-i-fart",
    title: "Timing – ta emot bollen i fart",
    category: "anfall-utan-boll",
    positions: [...NIOR],
    description: "Skillnaden mellan att ta emot bollen stillastående och i fart är ofta avgörande.",
    questions: [
      "När startar du din löpning i förhållande till passningen?",
      "Vad händer om du står still när bollen kommer?",
      "Vad behöver du göra innan du får bollen för att skapa bättre förutsättningar?",
    ],
    examples: [
      "Backa ut för att få startsträcka.",
      "Starta när passaren vänder sig mot dig.",
      "Ta emot bollen med blicken framåt mot försvaret.",
    ],
  },
  {
    slug: "sexa-inlopning",
    title: "Löpa in från kanten till linjen",
    category: "anfall-utan-boll",
    positions: ["V6", "H6"],
    description: "Du löper in från kanten och blir en extra linjespelare (rundgång).",
    questions: [
      "När är rätt tillfälle att löpa in?",
      "Vilka försvarare påverkas av din löpning?",
      "Vad händer med ytan du lämnar ute på kanten?",
    ],
    examples: [
      "Löp in bakom försvararens rygg där du är svår att se.",
      "Ställ en spärr för en nia när du kommit in.",
      "Fortsätt ut på andra sidan om ingen följer med.",
    ],
  },
  {
    slug: "stalla-sparr",
    title: "Ställa spärr för en medspelare",
    category: "anfall-utan-boll",
    positions: ["LS", "V9", "M9", "H9"],
    description: "Du hjälper en medspelare att komma förbi sin försvarare genom att ställa en spärr.",
    questions: [
      "Var behöver spärren stå för att verkligen hjälpa?",
      "Vad gör du direkt efter spärren?",
      "Hur märker du om försvaret byter?",
    ],
    examples: [
      "Spärra på den sida medspelaren vill gå.",
      "Rulla mot målet efter spärren om din försvarare följer bollhållaren.",
      "Prata med medspelaren om när spärren kommer.",
    ],
  },
  {
    slug: "ls-hitta-ytan",
    title: "Hitta ytan mellan försvararna",
    category: "anfall-utan-boll",
    positions: ["LS"],
    description: "Som linjespelare letar du efter ytan som uppstår när försvararna rör sig.",
    questions: [
      "Vilka försvarare drar sig mot bollen?",
      "Var uppstår luckan när en nia angriper?",
      "Hur rör du dig utan att försvararen märker det?",
    ],
    examples: [
      "Flytta dig bort från bollen när en försvarare kliver.",
      "Ställ dig i luckan precis när nian angriper.",
      "Var tålmodig och rör dig på försvararens rygg.",
    ],
  },
  {
    slug: "sexa-bredd-och-djup",
    title: "Hålla bredd och hota djupet som sexa",
    category: "anfall-utan-boll",
    positions: ["V6", "H6"],
    description: "Din placering på kanten påverkar hur mycket ytterförsvararen kan hjälpa inåt.",
    questions: [
      "Hur påverkar din position försvararens möjlighet att hjälpa inåt?",
      "När är det läge att röra sig mot djupet?",
      "Hur håller du dig aktiv även när bollen är långt bort?",
    ],
    examples: [
      "Stå brett nära sidlinjen för att sprida försvaret.",
      "Rör dig mot djupet när ytterförsvararen hjälper inåt.",
      "Följ bollen med blicken och var redo att starta.",
    ],
  },
  {
    slug: "efter-passningen",
    title: "Vad gör du efter din passning?",
    category: "anfall-utan-boll",
    positions: [...UTESPELARE],
    description: "Det som händer efter passningen kan skapa nya möjligheter – eller ingenting.",
    questions: [
      "Vad skapar ditt nästa steg efter passningen?",
      "Blir du stående eller fortsätter du att påverka?",
      "Hur kan du göra dig spelbar igen?",
    ],
    examples: [
      "Följ efter passningen och bli spelbar igen.",
      "Löp in mot en lucka som uppstår.",
      "Ställ en spärr för medspelaren som fick bollen.",
    ],
  },

  // ---------------------------------------------------------------- Samarbete
  {
    slug: "tvamannaspel-nia-linje",
    title: "Tvåmannaspel nia – linjespelare",
    category: "anfall-samarbete",
    positions: ["V9", "M9", "H9", "LS"],
    description: "Du och en medspelare skapar ett tvåmannaspel mellan nia och linjespelare.",
    questions: [
      "Vem läser du – försvararen eller din medspelare?",
      "Hur signalerar ni för varandra?",
      "Vad gör ni om försvaret byter?",
    ],
    examples: [
      "Spärr och rulla – linjespelaren rullar mot målet efter spärren.",
      "Inspel till linjen när 3:an kliver mot nian.",
      "Skott bakom spärren om försvararen fastnar.",
    ],
  },
  {
    slug: "kryss",
    title: "Kryss mellan två spelare",
    category: "anfall-samarbete",
    positions: ["V9", "M9", "H9", "V6", "H6"],
    description: "Du och en medspelare kryssar för att skapa förvirring i försvaret.",
    questions: [
      "Hur reagerar försvaret på krysset?",
      "När ska du ta bollen själv och när ska du lämna?",
      "Vad händer i ytan ni lämnar?",
    ],
    examples: [
      "Låtsas ta bollen och lämna – eller tvärtom.",
      "Angrip luckan direkt efter krysset om försvaret lämnar över sent.",
      "Prata om signalen innan ni kör.",
    ],
  },
  {
    slug: "nia-sexa-samspel",
    title: "Samspel mellan nia och sexa",
    category: "anfall-samarbete",
    positions: ["V9", "H9", "V6", "H6"],
    description: "Nian och sexan på samma sida kan skapa ytor åt varandra.",
    questions: [
      "Hur kan nian binda ytterförsvararen för att skapa yta åt sexan?",
      "När ska sexan röra sig?",
      "Hur kan sexan hjälpa nian?",
    ],
    examples: [
      "Nian angriper utåt och spelar till sexan i rätt ögonblick.",
      "Sexan rör sig in i ytan när ytterförsvararen hjälper inåt.",
      "Bestäm en gemensam signal.",
    ],
  },
  {
    slug: "tva-mot-en",
    title: "Två mot en – binda och spela",
    category: "anfall-samarbete",
    positions: [...UTESPELARE],
    description: "Ni är två anfallare mot en försvarare i ett avgränsat område.",
    questions: [
      "När har du bundit försvararen?",
      "Hur vet du att din medspelare är fri?",
      "Vad händer om du spelar för tidigt?",
    ],
    examples: [
      "Gå mot försvararens inre axel för att tvinga ett beslut.",
      "Spela i det ögonblick försvararen bestämmer sig.",
      "Avsluta själv om försvararen stannar kvar hos din medspelare.",
    ],
  },
  {
    slug: "samarbete-med-position",
    title: "Utveckla samspelet med en viss position",
    category: "anfall-samarbete",
    description: "Välj en medspelare eller position och utveckla ert samspel över tid.",
    questions: [
      "Vilka situationer uppstår ofta mellan er?",
      "Vad vill ni kunna skapa tillsammans?",
      "Hur kan ni prata om det utanför träningen?",
    ],
    examples: [
      "Prata efter träningen om en situation som uppstod.",
      "Testa en ny lösning i en övning.",
      "Titta på en sekvens tillsammans på video.",
    ],
  },

  // ---------------------------------------------------------------- Spelstarter
  {
    slug: "forsta-spelstarten",
    title: "Förstå din roll i en spelstart",
    category: "anfall-spelstarter",
    positions: [...UTESPELARE],
    description: "Laget kör en spelstart. Vet du vad den ska skapa – och vad din uppgift är?",
    questions: [
      "Vad är syftet med spelstarten?",
      "Vilka situationer ska den skapa?",
      "Vad gör du om försvaret svarar annorlunda än ni tänkt?",
    ],
    examples: [
      "Fråga tränaren om syftet med spelstarten.",
      "Rita upp spelstarten själv och beskriv varje spelares uppgift.",
      "Fundera på två alternativ om det första är stängt.",
    ],
  },
  {
    slug: "lasa-forsvarets-svar",
    title: "Läsa försvarets svar på spelstarten",
    category: "anfall-spelstarter",
    positions: [...UTESPELARE],
    description: "Spelstarten går inte som planerat eftersom försvaret har ett svar.",
    questions: [
      "Vilket alternativ öppnas när det första stängs?",
      "Vem i försvaret var det som gjorde skillnaden?",
      "Hur kan ni fortsätta utan att anfallet stannar?",
    ],
    examples: [
      "Fortsätt till nästa alternativ i spelstarten.",
      "Bryt och starta om lugnt.",
      "Ta med dig iakttagelsen till nästa anfall.",
    ],
  },
  {
    slug: "mot-offensivt-forsvar",
    title: "Anfall mot offensivt försvar (5–1, 3–2–1)",
    category: "anfall-spelstarter",
    positions: [...UTESPELARE],
    description: "Motståndaren spelar ett offensivt försvar med en eller flera spelare högt upp.",
    questions: [
      "Var uppstår ytorna mot ett offensivt försvar?",
      "Hur påverkar det din roll?",
      "Vad behöver du göra annorlunda jämfört med mot 6–0?",
    ],
    examples: [
      "Använd djupled – rör dig bakom de höga försvararna.",
      "Snabba, korta passningar för att flytta försvaret.",
      "Ta emot bollen närmare försvaret för att få det att backa.",
    ],
  },
  {
    slug: "tva-linjespelare",
    title: "Övergång till två linjespelare",
    category: "anfall-spelstarter",
    positions: [...UTESPELARE],
    description: "Laget går över till två linjespelare under anfallet.",
    questions: [
      "Hur förändras ytorna när ni är två på linjen?",
      "Vilken roll har du efter övergången?",
      "Vilka försvarare blir mest belastade?",
    ],
    examples: [
      "Angrip försvararen som måste ta hand om två spelare.",
      "Var tydlig med vem som går in och när.",
      "Hitta linjespelaren som blir fri när försvaret flyttar.",
    ],
  },
  {
    slug: "snabbt-frikast",
    title: "Frikast och snabba omstarter",
    category: "anfall-spelstarter",
    positions: [...UTESPELARE],
    description: "Efter ett frikast är försvaret ibland inte organiserat.",
    questions: [
      "Hur kan ni utnyttja att försvaret inte är på plats?",
      "Vem tar ansvar för att snabbt starta igen?",
      "När är det bättre att lugna ner?",
    ],
    examples: [
      "Ta frikastet snabbt när försvaret vänder bort.",
      "Ha en förberedd variant ni kan köra direkt.",
      "Titta upp innan du lägger bollen till rätta.",
    ],
  },
  {
    slug: "anfall-overtal",
    title: "Anfall i numerärt överläge",
    category: "anfall-spelstarter",
    positions: [...UTESPELARE],
    description: "Ni är fler anfallare än försvarare, till exempel 6 mot 5.",
    questions: [
      "Var finns den extra spelaren?",
      "Hur hittar ni den så snabbt som möjligt?",
      "Vad är din uppgift för att skapa överläget?",
    ],
    examples: [
      "Bind två försvarare innan du spelar.",
      "Flytta bollen snabbt så att försvaret inte hinner med.",
      "Ta det läge som uppstår – vänta inte på det perfekta.",
    ],
  },

  // ---------------------------------------------------------------- Andrafas och omställning
  {
    slug: "kontring-forsta-vagen",
    title: "Kontring – första vågen",
    category: "anfall-andrafas",
    positions: ["V6", "H6", "V9", "H9"],
    description: "Laget vinner bollen och du har chansen att springa först.",
    questions: [
      "Hur snabbt startar du?",
      "Var springer du för att bli spelbar?",
      "Vem tittar du på för att få passningen?",
    ],
    examples: [
      "Starta direkt i ögonblicket laget vinner bollen.",
      "Spring brett längs sidlinjen för att få bättre passningsväg.",
      "Titta bakåt mot målvakten eller passaren under löpningen.",
    ],
  },
  {
    slug: "andra-vagen",
    title: "Andra vågen – fatta beslut i fart",
    category: "anfall-andrafas",
    positions: ["V9", "M9", "H9", "LS"],
    description: "Första vågen är stoppad men försvaret är fortfarande inte organiserat.",
    questions: [
      "Hur ser försvaret ut när du kommer i fart?",
      "Vilka luckor finns innan det har organiserat sig?",
      "När ska ni fortsätta i fart och när går ni över i spelstart?",
    ],
    examples: [
      "Angrip direkt det oorganiserade försvaret.",
      "Spela till kantspelaren som har fått yta.",
      "Gå in i en förberedd spelstart utan att stanna.",
    ],
  },
  {
    slug: "snabbt-mittkast",
    title: "Snabbt mittkast",
    category: "anfall-andrafas",
    positions: [...UTESPELARE],
    description: "Efter insläppt mål kan laget starta snabbt från mitten.",
    questions: [
      "Vilken roll har du i ett snabbt mittkast?",
      "Hur snabbt kan du komma på plats?",
      "Vad letar ni efter i försvaret?",
    ],
    examples: [
      "Spring direkt till din position efter insläppt mål.",
      "Var spelbar tidigt.",
      "Titta efter motståndare som byter eller springer hem sent.",
    ],
  },
  {
    slug: "mv-snabb-utpassning",
    title: "Snabb utpassning efter räddning",
    category: "anfall-andrafas",
    positions: ["MV"],
    description: "Du räddar eller får bollen och kan starta lagets anfall direkt.",
    questions: [
      "Vem är fri tidigast?",
      "Vad kan du se redan innan räddningen?",
      "När är en lång passning värd risken?",
    ],
    examples: [
      "Titta upp direkt efter räddningen.",
      "Slå en lång passning till kantspelaren som startat.",
      "Spela kort till en medspelare i mitten om det långa är stängt.",
    ],
  },
  {
    slug: "mv-styra-omstallningen",
    title: "Styra lagets omställning med rösten",
    category: "anfall-andrafas",
    positions: ["MV"],
    description: "Som målvakt ser du hela planen när laget vinner bollen. Det kan du använda.",
    questions: [
      "Vad ser du som dina medspelare inte ser?",
      "Vilka korta ord gör att de reagerar direkt?",
      "När är det bättre att lugna ner än att skynda?",
    ],
    examples: [
      "Ropa namnet på den som är fri.",
      "Signalera tydligt när ni ska gå i kontring.",
      "Kom överens med kantspelarna om vad dina signaler betyder.",
    ],
  },
  {
    slug: "mv-snabbt-mittkast",
    title: "Hjälpa laget till ett snabbt mittkast",
    category: "anfall-andrafas",
    positions: ["MV"],
    description: "Efter insläppt mål kan du snabbt få bollen till mitten så att laget kan starta direkt.",
    questions: [
      "Hur snabbt kan du hämta och spela bollen efter ett insläppt mål?",
      "Vem ska du spela till?",
      "Hur släpper du målet mentalt samtidigt?",
    ],
    examples: [
      "Ha en reservboll-rutin om bollen hamnar långt bort.",
      "Spela direkt till den som ska ta mittkastet.",
      "Fokusera på nästa handling – inte på målet du släppte in.",
    ],
  },
  {
    slug: "mv-sju-utespelare",
    title: "När laget spelar med sju utespelare",
    category: "anfall-spelstarter",
    positions: ["MV"],
    description: "Laget byter ut dig mot en extra utespelare i anfallet. Bytena behöver gå snabbt åt båda hållen.",
    questions: [
      "När ska du gå av och hur får du veta det?",
      "Hur kommer du snabbt tillbaka om laget tappar bollen?",
      "Vad gör du medan du väntar vid bänken?",
    ],
    examples: [
      "Kom överens om en tydlig signal för bytet.",
      "Stå redo vid bytesplatsen och följ bollen hela tiden.",
      "Öva bytena på träning så att de sitter i matchen.",
    ],
  },
  {
    slug: "omstallning-efter-bollvinst",
    title: "De första sekunderna efter bollvinst",
    category: "anfall-andrafas",
    positions: [...UTESPELARE],
    description: "Laget vinner bollen. Vad du gör de första sekunderna påverkar om ni får ett bra läge.",
    questions: [
      "Vad är din första reaktion när laget vinner bollen?",
      "Springer du framåt eller gör du dig spelbar för första passningen?",
      "Hur vet du vilken roll du ska ha?",
    ],
    examples: [
      "Ropa och visa dig direkt.",
      "Spring framåt i en egen löpväg så att ni sprider er.",
      "Var nära bollhållaren om första passningen behöver hjälp.",
    ],
  },
];

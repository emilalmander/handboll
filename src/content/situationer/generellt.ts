import type { Situation } from "./types";

// Mentala, beteendemässiga och fysiska fokusområden. Fungerar på varje
// träning – oavsett vilka handbollssituationer som dyker upp.

export const generellt: Situation[] = [
  // ---------------------------------------------------------------- Mentalt
  {
    slug: "reagera-efter-misstag",
    title: "Reagera snabbare efter ett misstag",
    category: "mentalt",
    description: "Ett misstag händer. Det viktiga är vad du gör de närmaste sekunderna.",
    questions: [
      "Vad gör du direkt efter ett misstag?",
      "Hur lång tid tar det innan du är tillbaka i spelet?",
      "Vad hjälper dig att släppa det?",
    ],
    examples: [
      "Ha ett nyckelord eller en rörelse som betyder \"nästa\".",
      "Fokusera direkt på nästa uppgift – till exempel att springa hem.",
      "Spara analysen till efter träningen.",
    ],
  },
  {
    slug: "behalla-koncentrationen",
    title: "Behålla koncentrationen",
    category: "mentalt",
    description: "Att vara fokuserad hela träningen – inte bara i de roliga övningarna.",
    questions: [
      "När tappar du koncentrationen?",
      "Vad märker du hos dig själv när det händer?",
      "Hur tar du dig tillbaka?",
    ],
    examples: [
      "Välj en sak att fokusera på i varje övning.",
      "Använd pauser till att ladda om – inte till att tappa fokus.",
      "Lägg märke till när du blir passiv och starta om.",
    ],
  },
  {
    slug: "vaga-utmana",
    title: "Våga utmana",
    category: "mentalt",
    description: "Att våga ta lägen och testa saker även när det finns risk att misslyckas.",
    questions: [
      "I vilka situationer avstår du från att utmana?",
      "Vad håller dig tillbaka?",
      "Vad skulle hända om du vågade lite mer?",
    ],
    examples: [
      "Bestäm dig för att utmana minst ett par gånger per övning.",
      "Se misslyckade försök som en del av att utvecklas.",
      "Prata med tränaren om vad du vill testa.",
    ],
  },
  {
    slug: "hantera-press",
    title: "Hantera press i avgörande lägen",
    category: "mentalt",
    description: "Slutminuter, viktiga straffar och tuffa lägen – hur är du då?",
    questions: [
      "Hur känns det i kroppen när det är avgörande?",
      "Vad hjälper dig att göra ditt bästa då?",
      "Vad fokuserar du på – resultatet eller nästa handling?",
    ],
    examples: [
      "Ha en kort rutin som lugnar, till exempel ett djupt andetag.",
      "Fokusera på nästa konkreta handling.",
      "Skapa avgörande lägen på träning och öva på dem.",
    ],
  },
  {
    slug: "eget-sjalvprat",
    title: "Styra ditt eget självprat",
    category: "mentalt",
    description: "Det du säger till dig själv påverkar hur du spelar.",
    questions: [
      "Vad säger du till dig själv när det går dåligt?",
      "Vad säger du när det går bra?",
      "Vad skulle du säga till en medspelare i samma läge?",
    ],
    examples: [
      "Byt ut \"inte igen\" mot något som hjälper dig framåt.",
      "Ha ett par egna nyckelord.",
      "Lägg märke till ditt självprat efter träningen.",
    ],
  },

  // ---------------------------------------------------------------- Beteende och inställning
  {
    slug: "ta-fler-initiativ",
    title: "Ta fler initiativ",
    category: "beteende",
    description: "Att själv ta ansvar för att saker händer – i spelet och i laget.",
    questions: [
      "I vilka situationer väntar du på att någon annan ska göra något?",
      "Vilket initiativ skulle göra störst skillnad?",
      "Hur märks det när du tar initiativ?",
    ],
    examples: [
      "Kräv bollen när du har ett läge.",
      "Föreslå en lösning i en övning.",
      "Var först till nästa övning.",
    ],
  },
  {
    slug: "kommunicera-tydligare",
    title: "Kommunicera tydligare",
    category: "beteende",
    description: "Tydlig kommunikation hjälper hela laget att agera snabbare.",
    questions: [
      "När pratar du – och när är du tyst?",
      "Vad behöver dina medspelare veta?",
      "Hur kan du göra det kortare och tydligare?",
    ],
    examples: [
      "Säg namn och en tydlig instruktion.",
      "Prata även när det går bra.",
      "Använd samma ord som resten av laget.",
    ],
  },
  {
    slug: "aktiv-mellan-situationerna",
    title: "Vara aktiv mellan situationerna",
    category: "beteende",
    description: "Mycket av spelet avgörs av vad du gör när du inte har bollen.",
    questions: [
      "Vad gör du när bollen är långt bort?",
      "Hur förbereder du dig för nästa situation?",
      "När blir du stillastående?",
    ],
    examples: [
      "Håll fötterna igång och följ bollen med blicken.",
      "Läs vad som kan hända härnäst.",
      "Positionera dig innan situationen uppstår.",
    ],
  },
  {
    slug: "hjalpa-medspelare",
    title: "Hjälpa medspelare",
    category: "beteende",
    description: "Att bidra till att andra blir bättre – med ord, handling och energi.",
    questions: [
      "Hur kan du hjälpa en medspelare idag?",
      "Vem behöver stöd just nu?",
      "Hur vill du själv bli hjälpt?",
    ],
    examples: [
      "Ge en konkret positiv kommentar.",
      "Hjälp en ny spelare att förstå en övning.",
      "Lyft energin när det går tungt.",
    ],
  },
  {
    slug: "kvalitet-i-varje-repetition",
    title: "Kvalitet i varje repetition",
    category: "beteende",
    description: "Att göra varje övning med fullt fokus, även enkla och upprepade moment.",
    questions: [
      "I vilka övningar gör du mindre än ditt bästa?",
      "Vad skulle hända om du höjde kvaliteten där?",
      "Hur vet du att du gjort en repetition med kvalitet?",
    ],
    examples: [
      "Välj en detalj att göra perfekt i varje övning.",
      "Gör uppvärmningen med samma fokus som spelet.",
      "Fråga dig själv efter övningen: blev det som jag ville?",
    ],
  },
  {
    slug: "be-om-aterkoppling",
    title: "Be om återkoppling",
    category: "beteende",
    description: "Att själv söka information om hur du utvecklas.",
    questions: [
      "Vad vill du veta om ditt spel?",
      "Vem kan ge dig den informationen?",
      "Hur ställer du en fråga som ger ett konkret svar?",
    ],
    examples: [
      "Fråga tränaren om en specifik situation.",
      "Be en medspelare säga vad den ser.",
      "Skriv ner det du fått höra och vad du vill göra med det.",
    ],
  },

  // ---------------------------------------------------------------- Fysiskt (längre perspektiv – minst en månad)
  {
    slug: "fysiskt-acceleration",
    title: "Acceleration",
    category: "fysiskt",
    description: "Snabbheten i de första stegen – i kontring, genombrott och hemjobb.",
    questions: [
      "I vilka situationer skulle bättre acceleration göra störst skillnad?",
      "Hur märker du att du kommer iväg snabbt?",
      "Vad kan du påverka i varje träning?",
    ],
    examples: [
      "Lägg märke till din första reaktion i kontringar.",
      "Prata med en fystränare eller tränare om lämpliga övningar.",
      "Följ upp under minst en månad innan du utvärderar.",
    ],
  },
  {
    slug: "fysiskt-explosivitet",
    title: "Explosivitet",
    category: "fysiskt",
    description: "Kraften i hopp, riktningsförändringar och skott.",
    questions: [
      "Var i ditt spel behöver du mer explosivitet?",
      "Hur skulle det påverka dina val på planen?",
      "Hur kan du följa din utveckling över tid?",
    ],
    examples: [
      "Koppla det fysiska målet till en konkret spelsituation.",
      "Ta hjälp av en fystränare eller tränare för upplägg.",
      "Utvärdera efter minst en månad.",
    ],
  },
  {
    slug: "fysiskt-styrka",
    title: "Styrka",
    category: "fysiskt",
    description: "Styrka för närkamper, kroppskontakt och skadeförebyggande.",
    questions: [
      "I vilka situationer känner du att styrkan begränsar dig?",
      "Vad vill du kunna göra som du inte kan idag?",
      "Hur kopplar du styrketräningen till ditt spel?",
    ],
    examples: [
      "Beskriv en konkret närkamp där du vill bli starkare.",
      "Prata med en fystränare om ett lämpligt upplägg.",
      "Ge det tid – minst en månad.",
    ],
  },
  {
    slug: "fysiskt-rorlighet",
    title: "Rörlighet",
    category: "fysiskt",
    description: "Rörlighet påverkar skott, fotarbete och skaderisk.",
    questions: [
      "Var i kroppen känner du dig stel?",
      "Hur påverkar det ditt spel?",
      "När kan du lägga in rörlighet regelbundet?",
    ],
    examples: [
      "Koppla rörligheten till en rörelse i ditt spel.",
      "Gör det till en del av uppvärmningen.",
      "Följ upp efter minst en månad.",
    ],
  },
  {
    slug: "fysiskt-uthallighet",
    title: "Uthållighet",
    category: "fysiskt",
    description: "Att orka hålla kvalitet i besluten hela matchen.",
    questions: [
      "När i matcher eller träningar börjar du tappa?",
      "Vad händer med dina beslut när du blir trött?",
      "Hur kan du följa din utveckling?",
    ],
    examples: [
      "Lägg märke till när kvaliteten sjunker.",
      "Prata med tränaren om hur du kan utveckla uthålligheten.",
      "Utvärdera efter minst en månad.",
    ],
  },
  {
    slug: "fysiskt-fotarbete-kroppskontroll",
    title: "Fotarbete och kroppskontroll",
    category: "fysiskt",
    description: "Balans, landningar och snabba fötter – i både anfall och försvar.",
    questions: [
      "I vilka situationer tappar du balansen?",
      "Hur landar du efter hopp och skott?",
      "Hur kan du träna detta i vanliga övningar?",
    ],
    examples: [
      "Fokusera på landningarna under en hel träning.",
      "Ha fötterna aktiva i försvarsövningar.",
      "Följ upp under minst en månad.",
    ],
  },
];

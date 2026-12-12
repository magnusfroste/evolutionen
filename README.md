# Evolutionen

Evolution i biologi åk 7–9: simulera naturligt urval, sortera arv och miljö, se hur arter uppstår och lägg livets historia på en tidslinje.

![Evolutionen](https://www.skolappar.org/images/e33c1eda183f41b191638f2702e2f936.png)

**Spela:** https://evolutionen.skolappar.org · **På Skolappar:** [skolappar.org/app/evolutionen](https://www.skolappar.org/app/evolutionen) · öppen källkod (MIT)

## Om appen

I Evolutionen gissar du först vad som händer med björkmätarens färg. Sedan är du själv fågeln som jagar fjärilarna, och till sist ser du i ett diagram hur populationen förändras under åtta generationer. Du sorterar vad som styrs av arv, av miljö eller av båda (gener, DNA, mutationer) och bygger artbildningens steg, från isolering till två arter, med Darwinfinkarna som ett av exemplen. På tidslinjen drar du in livets historia, från de första bakterierna och dinosauriernas utdöende till människans evolution, och ser vad klockan vore om jordens historia var ett dygn. Bevisen för evolutionen (fossil, kroppens byggnad, DNA och resistenta bakterier) sorteras, och slutprovet tar upp vanliga missuppfattningar, som giraffens hals och att vi skulle härstamma från schimpansen.

## Läroplanen

Evolutionen följer Lgr22 och tränar det här centrala innehållet:

- **Biologi, åk 7–9 – Natur och miljö:** Livets uppkomst, utveckling och mångfald samt evolutionens mekanismer. Arvsmassans egenskaper och förhållandet mellan arv och miljö. (BI.7-9.1.1)
- **Biologi, åk 7–9 – Systematiska undersökningar och granskning av information:** Fältstudier och experiment med såväl analoga som digitala verktyg. Formulering av undersökningsbara frågor, planering, utförande, värdering av resultat samt dokumentation med bilder, tabeller, diagram och rapporter. (BI.7-9.3.1)
- **Biologi, åk 7–9 – Systematiska undersökningar och granskning av information:** Sambandet mellan biologiska undersökningar och utvecklingen av begrepp och förklaringsmodeller. De biologiska förklaringsmodellernas historiska framväxt, användbarhet och föränderlighet. (BI.7-9.3.2)

## Om Skolappar

Evolutionen är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Evolutionen körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

## Stationerna

1. **Urvalet** – en modell av björkmätaren. Gissa först vad som händer med fjärilarnas färg, var sedan fågeln
   och fånga sex fjärilar på stammen, kör åtta generationer och se medelfärgen i ett diagram. 5 uppgifter av 18
   scenarier (ljus, grå eller sotig bark × ljus, blandad eller mörk population × med eller utan fåglar).
2. **Arv eller miljö?** – dra egenskapen till arv, miljö eller båda. 6 av 19; fel kort kommer tillbaka i slutet.
3. **Nya arter** – bygg artbildningens kedja i rätt ordning (ett kort är en vanlig missuppfattning), och avgör om
   två djur är samma art. 6 uppgifter av 6 kedjor och 12 par.
4. **Tidslinjen** – dra markören till när något hände, på tre skalor (hela jordens historia, 600 miljoner år,
   4 miljoner år). Svaret visas också som klockslag om jordens historia var ett dygn. 6 av 20.
5. **Bevisen** – sortera bevis: fossil, kroppens byggnad, DNA eller sådant som ses i dag. 6 av 18.
6. **Slutprovet** – 8 av 26 frågor, ett försök, förklaring efter varje svar (också om missuppfattningar).

Varje station slutar med ett resultat, stjärnor och en rad "Det här kan du nu".

## Så lär appen ut

- **Modellen först:** Urvalet börjar med att eleven utforskar modellen med reglage (barkens färg,
  fjärilarnas färg, fåglar på/av) och ser åtta generationer direkt i ett diagram, innan
  utmaningen ber om förutsägelser.
- **Klar-gräns:** en station är klar vid minst 80 % rätt på första försöket i en omgång; startsidan
  visar vilka stationer som är klara, och under omgången syns ✔ och ✘ för varje uppgift.
- **Fel kommer tillbaka:** fel kort, tidpunkter och frågor kommer tillbaka en gång i slutet av omgången
  (räknas inte igen).
- **Förklaring av just misstaget:** i Slutprovet förklarar appen tankefällan bakom det valda felsvaret
  (ärvda förvärvade egenskaper, "starkast vinner", att evolutionen har ett mål, "vi kommer från schimpansen").
- **Ledtråd:** på Tidslinjen visar en ledtråd vilka händelser som kom närmast före och efter.
- **Fråga till klassen:** varje resultat har en diskussionsfråga.

## Fakta

Simuleringen är en förenklad modell och visar inga riktiga mätdata. Åren på tidslinjen är avrundade
(liv minst 3,5 miljarder år, kambriska explosionen ca 540, dinosauriernas utdöende 66 miljoner år,
Homo sapiens ca 300 000 år).

## Integritet

Inget konto, inga externa anrop utom Skolappars kodsnutt `kotten.js` (anonyma räkningar). Stjärnor och ljudval sparas bara på enheten.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).

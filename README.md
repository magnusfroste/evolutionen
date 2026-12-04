# Evolutionen

Biologi för åk 7–9: naturligt urval som en simulering du själv är med i, arv och miljö,
artbildning, livets historia på en tidslinje och bevisen för evolutionen.
Ren HTML, CSS och JavaScript utan byggsteg, byggd på Skolappars startmall "stationer"
(`core.js` är motorn, innehållet ligger i `app.js`).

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

## Läroplanen (Lgr22, biologi 7–9)
- **BI.7-9.1.1** – Livets uppkomst, utveckling och mångfald samt evolutionens mekanismer. Arvsmassans egenskaper och förhållandet mellan arv och miljö.
- **BI.7-9.3.1** – Fältstudier och experiment med såväl analoga som digitala verktyg. Formulering av undersökningsbara frågor, planering, utförande, värdering av resultat samt dokumentation med bilder, tabeller, diagram och rapporter.
- **BI.7-9.3.2** – Sambandet mellan biologiska undersökningar och utvecklingen av begrepp och förklaringsmodeller. De biologiska förklaringsmodellernas historiska framväxt, användbarhet och föränderlighet.

Samma id står i `curriculum.json` och i appens lärarvy.

## Fakta
Simuleringen är en förenklad modell och visar inga riktiga mätdata. Åren på tidslinjen är avrundade
(liv minst 3,5 miljarder år, kambriska explosionen ca 540, dinosauriernas utdöende 66 miljoner år,
Homo sapiens ca 300 000 år).

## Integritet
Inget konto, inga externa anrop utom Skolappars kodsnutt `kotten.js` (anonyma räkningar). Stjärnor och ljudval sparas bara på enheten.

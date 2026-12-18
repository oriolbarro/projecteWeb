# Loop 02 — Scroll del mapa de rutes

## Objectiu
Mostrar recorreguts quotidians des de Vallcarca i permetre comparar-ne el mitjà i la sostenibilitat sense perdre la lectura de la pàgina.

## Decideix Oriol
- Demana un mapa interactiu en una pàgina separada, amb rutes des de Vallcarca.
- Demana que cada recorregut es vegi com una línia contínua amb dos punts diferenciats, un a cada extrem.
- Demana més rutes, filtres per mitjà, temps per trajecte i una indicació comparativa de sostenibilitat.
- Especifica alguns recorreguts i mitjans concrets, inclosos Vallcarca–Sarrià amb H4 i trajectes en cotxe per Ronda de Dalt o les Costes del Garraf.

## Canvi implementat
`mapa.html`, `mapa.css` i `mapa.js` construeixen el scroll del panell de rutes al costat del mapa. Les targetes permeten seleccionar rutes i veure traçat i extrems al mapa; hi ha filtres per mode, durades orientatives i una escala comparativa amb font citada.

## Qui verifica i com
- **Codex:** revisa el codi de selecció de rutes, el traçat, els marcadors, els filtres i la presentació dels temps i de l'escala.
- **Oriol:** comprova visualment el panell i el mapa en el navegador, selecciona diversos modes i confirma que les línies i els dos extrems es veuen. Aquesta validació queda pendent de registrar quan es realitzi.
- **TMB / serveis de ruta:** són les referències externes que cal consultar per confirmar horaris, combinacions i traçats actuals; la web ja avisa que aquests valors són orientatius.

## Resultat / pendent
La implementació dibuixa els recorreguts sobre el mapa quan els serveis cartogràfics externs carreguen. Cal registrar el resultat de la comprovació visual i confirmar cada trajecte real abans de presentar-lo com a òptim o actualitzat.

## Ajust 2026-12-14 — Scroll ordenat al panell i en mòbil
- **Decideix Oriol:** demana que cada scroll quedi ben posat a cada pàgina.
- **Canvi:** els filtres queden fixos a dalt del panell mentre es fa scroll per les rutes, i en canviar de filtre la llista es recol·loca just sota els filtres. En mòbil, el mapa queda fix a dalt (42% de la pantalla) i la llista fa scroll a sota, de manera que en tocar una ruta es veu al mapa sense haver de baixar. El títol del panell s'alinea a l'esquerra i la llegenda del mapa ja no tapa el botó "Obrir mapa" en mòbil.
- **Revisió:** captures automàtiques a 1440×900 i 390×844 (inici, scroll i filtre «A peu»). La comprovació visual al navegador d'Oriol queda pendent.

## Ajust 2026-12-14 — Estètica TERRA
- **Decideix Oriol:** aplicar a tota la web l'estètica i les tipografies de myterra.ai.
- **Canvi:** panell, filtres, targetes, llegenda i botons del mapa en crema i tinta, amb serif fina i grotesca en majúscules. Els colors de les rutes es mantenen perquè es distingeixin al mapa.
- **Revisió:** captures automàtiques a 1440×900 i 390×844. Comprovació visual d'Oriol pendent.

## Ajust 2026-12-15 — El mapa amb l'estètica de la web
- **Decideix Oriol:** el mapa i la web semblaven massa diferents; vol que el mapa segueixi l'estètica general. Accepta combinar totes les propostes.
- **Canvi:**
  - Mapa base repintat amb la paleta de la web (terra crema, carrers en gris càlid, aigua i parcs en tons suaus), sense icones ni etiquetes del servei; només etiquetes pròpies de barris i llocs en la serif de la web.
  - Recorreguts en tinta, distingits pel patró: punts (a peu, com els del globus), línia gruixuda (metro), discontínua (bus) i fina (cotxe). Inici: cercle ple; destinació: cercle amb contorn i punt. Llegenda al mapa (en ordinador) i el mateix patró a les targetes.
  - Controls +/− rodons amb contorn fi; crèdits i etiquetes en grotesca majúscula.
  - Transició des de la web: en clicar la boleta del món, el globus de punts creix, gira fins a Barcelona i hi entra; el mapa apareix des d'una vista llunyana i s'acosta fins a la ruta.
  - Botó Dia/Nit a la capçalera del mapa: de nit s'intercanvien crema i tinta a tota la pàgina i al mapa base. Es recorda la tria.
- **Revisió:** captures automàtiques (amb el mapa de reserva, perquè a l'entorn de proves el servei de mapes no carrega) i comprovació del mapa real a la web publicada. Comprovació visual d'Oriol pendent.

## Ajust 2026-12-15 — Nou apartat «El teu mapa»
- **Decideix Oriol:** vol un altre apartat amb un mapa personal, en blanc, on qui visita la web escrigui d'on surt, on va i com hi va, i el mapa li ho dibuixi igual que el seu.
- **Canvi:** nova pàgina `el-teu-mapa.html` (+ `el-teu-mapa.js`). Formulari amb origen i destinació (suggeriments mentre s'escriu, amb Photon/OpenStreetMap), mitjà (a peu, bici, metro, bus, cotxe) i freqüència (cada dia, cada setmana, puntual). Cada recorregut es dibuixa amb el mateix patró de línies que «Els meus recorreguts» (la bici és una línia de ratlla i punt) i genera una targeta amb temps, distància i la mateixa escala de sostenibilitat; es pot seleccionar o treure. Resum amb el nombre de recorreguts, la sostenibilitat mitjana i el % de km setmanals a peu, en bici o en metro. A peu, en bici i en cotxe el camí es calcula amb OSRM; el bus segueix els carrers amb temps orientatiu i el metro es dibuixa en línia recta, amb enllaç a TMB. No es guarda res: en tancar la pàgina desapareix (coherent amb `SOUL.md`). La paleta, les etiquetes i el botó Dia/Nit es comparteixen amb el meu mapa a `mapa-comu.js`. Enllaços nous: menú de la web, menú mòbil, tancament de la portada i panell del meu mapa.
- **Revisió:** proves a la web publicada amb el mapa i els serveis reals. Comprovació visual d'Oriol pendent.

## Ajust 2026-12-16 — La web s'adapta a cada pantalla
- **Decideix Oriol:** vol que la web s'adapti al tipus de pantalla des d'on es mira.
- **Revisió prèvia:** s'ha mirat la web en mòbils (360, 390 i 430 px, en vertical i en horitzontal), tauletes (vertical i horitzontal), portàtils (1280 × 720, 1366 × 768) i pantalles grans (1920 × 1080, 2560 × 1440). No hi havia desbordaments horitzontals. Problemes trobats: en pantalles grans tot es quedava amb la mida d'un portàtil (textos i panell petits enmig de molt espai buit) i, amb el mòbil en horitzontal, el mapa fix ocupava gairebé tota l'alçada i no deixava veure la llista.
- **Canvi:**
  - A partir de 1600 px d'amplada, la portada i els mapes escalen amb la pantalla: amplada del contingut, capçalera, títols, menú, botons, peu, boleta del món (dibuixada a la resolució de la seva mida real), panell del mapa (fins a 720 px) i els seus textos. Per sota de 1600 px no canvia res.
  - Mòbil en horitzontal (pantalla baixa): els dos mapes passen a panell a l'esquerra i mapa a la dreta, com a l'ordinador.
- **Revisió posterior:** captures automàtiques a totes les mides anteriors; sense desbordaments ni errors. Comprovació d'Oriol pendent.

## Ajust 2026-12-18 — Barra de desplaçament amb l'estètica de la web
- **Decideix Oriol:** vol la barra central per pujar i baixar diferent, més d'acord amb l'estètica de la web, i que segueixi el color de dia i de nit.
- **Canvi:** a «El mapa» i «El teu mapa», la barra de desplaçament és una línia fina del color de les línies de la web amb un tirador arrodonit de tinta, sense fletxes; en passar-hi el cursor s'eixampla una mica. Fa servir els colors de la pàgina, així que en mode nit el tirador és crema. A Firefox es fa servir la barra fina del sistema amb els mateixos colors.
- **Revisió:** captures a 1440 × 800 en mode dia i nit.

## Ajust 2026-12-18 — Canvi dia/nit optimitzat
- **Decideix Oriol:** vol optimitzar el canvi de color entre dia i nit al mapa.
- **Problema:** cada part (capçalera, panell, targetes, mapa base, rutes) canviava amb el seu propi temps; el mapa base saltava de cop mentre el panell es fonia en 0,6 s, i a mig canvi es veien zones de dia i de nit barrejades.
- **Canvi:** el botó Dia/Nit fa el canvi d'un sol cop amb una transició de vista del navegador: el color nou s'obre en un cercle des del botó i en 0,9 s cobreix tota la pàgina, panell i mapa alhora. El mapa base i les rutes es pinten sense transició pròpia i l'animació comença quan el mapa ja està dibuixat amb els colors nous. Si el navegador no té transicions de vista, o hi ha «reduir el moviment», canvia sense animació de cercle.
- **Revisió:** captures a 1440 × 800 durant i després del canvi, en totes dues direccions; sense errors a la consola.

## Ajust 2026-12-18 — Interruptor Dia/Nit
- **Decideix Oriol:** vol un interruptor per canviar entre dia i nit que segueixi l'estètica.
- **Canvi:** el botó és ara un interruptor (`role=switch`): «Dia» a l'esquerra, una pastilla amb vora de tinta i «Nit» a la dreta; la paraula activa es veu plena i l'altra apagada. A dins, una bola mig plena (com el dia i la nit del globus) llisca d'un costat a l'altre i fa mitja volta. El cercle del canvi de color surt de la bola.
- **Revisió:** captures a 1440 × 800 en dia i en nit; l'atribut `aria-checked` canvia correctament; sense errors a la consola.

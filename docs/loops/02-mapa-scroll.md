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

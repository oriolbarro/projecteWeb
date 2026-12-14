# Loop 01 — Scroll de la portada

## Objectiu
Presentar la recerca de mobilitat amb una portada clara, amb aire i lectura vertical senzilla.

## Decideix Oriol
- Demana una web més senzilla, amb fons #FFFDF8 i títols verd #2E7D5B.
- Demana més espai, tipografia moderna i títols principals alineats a l'esquerra.
- Demana treure la imatge inicial i continguts que carregaven la pàgina.
- Decideix mantenir el header fix amb enllaços als apartats i un globus rodó persistent que obre el mapa.

## Canvi implementat
La portada (`index.html`, `style.css`, `script.js`) s'organitza en seccions verticals amb navegació fixa, títol a l'esquerra, espai ampli i accés al mapa des del globus. El gir del globus respon al sentit del scroll.

## Qui verifica i com
- **Codex:** revisa l'estructura de les seccions, els enllaços d'àncora, els estils i la interacció descrita al codi.
- **Oriol:** fa la comprovació visual final al navegador, pujant i baixant pel scroll i provant els enllaços del header i el globus. Aquesta validació queda pendent de registrar quan es realitzi.

## Resultat / pendent
La implementació és al codi de la portada. Cal registrar qualsevol ajust que aparegui en la comprovació visual real; no es declara aquesta comprovació com a feta en aquesta fitxa.

## Ajust 2026-12-14 — Una pantalla per secció
- **Decideix Oriol:** demana que cada scroll quedi ben posat a cada pàgina.
- **Canvi:** cada secció de la portada (inici, recerca, preguntes) ocupa exactament una pantalla sota el header, amb el contingut centrat en vertical; conclusió i peu comparteixen l'última pantalla. El scroll s'encaixa a cada secció (`scroll-snap`, obligatori en escriptori i suau en mòbil o pantalles baixes; desactivat amb moviment reduït). Els enllaços del header aterren just sota el header. Les quatre preguntes passen a dues columnes en escriptori perquè hi càpiguen, i els títols s'ajusten a l'alçada de la pantalla. El peu deixa lloc al globus en mòbil.
- **Revisió:** captures automàtiques a 1440×900, 1280×720 i 390×844: cap secció desborda la pantalla. La comprovació visual al navegador d'Oriol queda pendent.

## Ajust 2026-12-14 — Sense imant i dia/nit
- **Decideix Oriol:** demana treure l'imant entre scrolls i que, d'un scroll a l'altre, els colors s'inverteixin sincronitzats amb el globus, com si es fes de dia i de nit.
- **Canvi:** s'ha tret el `scroll-snap`; les seccions mantenen l'alçada d'una pantalla però el scroll és lliure. Les seccions alternen dia (inici, preguntes) i nit (recerca, conclusió). En passar de secció, una franja de nit (capa amb `backdrop-filter: invert + hue-rotate`) escombra la pàgina d'esquerra a dreta, i la mateixa franja enfosqueix el globus i hi encén llums de ciutats. El globus queda per sobre de la capa i no s'inverteix. Amb moviment reduït, el canvi és instantani.
- **Revisió:** captures automàtiques a 1440×900 i 390×844 a meitat i al final de cada transició, sense errors de JavaScript. La comprovació visual al navegador d'Oriol queda pendent.

## Ajust 2026-12-14 — Nit des del centre, colors intercanviats i imant
- **Decideix Oriol:** vol una transició més gradual que surti del mig de la pantalla, que la nit sigui el contrari del dia i tornar a posar l'imant del scroll.
- **Canvi:** el `scroll-snap` torna a estar actiu (obligatori en escriptori, suau en mòbil). La nit intercanvia els colors del dia: fons verd #2E7D5B i textos crema #FFFDF8 (dues capes: una inverteix i l'altra suma el verd, de manera que crema ↔ verd exactament). El canvi surt del centre de la pantalla com un cercle difuminat que creix durant 2,2 s; el globus s'enfosqueix també des del seu centre i hi apareixen llums de ciutats.
- **Revisió:** captures automàtiques a 1440×900 i 390×844 a meitat i al final de cada transició, sense errors de JavaScript. La comprovació visual al navegador d'Oriol queda pendent.

# LOG del procés

## 2026-12-18 — Barra de progrés amb dia i nit
- La barra fina de la part superior de la portada ara canvia de color amb la nit (crema sobre tinta) i és una mica més gruixuda. Vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-18 — Interruptor Dia/Nit
- Als dos mapes, el botó «Nit» és ara un interruptor amb l'estètica de la web: Dia · pastilla · Nit, amb una bola mig plena que llisca i gira. Vegeu `docs/loops/02-mapa-scroll.md`.

## 2026-12-18 — Cursor rodó que inverteix el color
- A les tres pàgines, el cursor és un cercle que inverteix el color del que té a sota; creix sobre enllaços i botons. Només amb ratolí o trackpad. Vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-18 — Canvi dia/nit del mapa d'un sol cop
- Al mapa, el canvi entre dia i nit ja no fa cada element pel seu compte: el color nou s'obre en un cercle des del botó i cobreix panell i mapa alhora. Vegeu `docs/loops/02-mapa-scroll.md`.

## 2026-12-18 — Barra de desplaçament del mapa
- La barra per pujar i baixar del panell del mapa és ara una línia fina amb un tirador de tinta, sense fletxes, i canvia de color amb el mode Dia/Nit. Vegeu `docs/loops/02-mapa-scroll.md`.

## 2026-12-18 — Títol que es desfà en punts
- En passar el cursor pel títol principal, les lletres que hi ha a prop es desfan en punts com els del globus i tornen a lloc quan el cursor marxa. Vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-18 — Capçalera a les cantonades
- El nom de la web i el menú van a les cantonades de la pantalla (abans seguien l'amplada del contingut). Igual a la portada i als dos mapes. Vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-16 — Adaptació a cada pantalla
- Revisada la web en mòbils, tauletes, portàtils i pantalles grans. En pantalles de més de 1600 px tot escala amb l'amplada; amb el mòbil en horitzontal els mapes posen el panell al costat. Vegeu `docs/loops/02-mapa-scroll.md`.

## 2026-12-16 — Difuminat suau i imant de seccions
- Junta dia/nit més ampla i amb corba suau. L'imant sempre col·loca una secció segons la direcció del gest. Vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-16 — Scroll fluid amb inèrcia
- La roda del ratolí mou la pàgina amb inèrcia i l'imant forma part del mateix moviment. Vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-16 — Imant propi més fluid
- Imant entre seccions fet amb JavaScript: només llisca suaument quan s'està a prop d'una secció i s'atura amb qualsevol gest. Vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-16 — Imant més subtil
- L'imant del scroll passa d'obligatori a proximitat també en escriptori. Vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-16 — Dia i nit lligats al scroll
- El canvi dia/nit segueix la pàgina: la nit va enganxada a les seves seccions i avança exactament amb el scroll, amb la junta difuminada. Vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-15 — Dia i nit en la direcció del scroll
- El canvi dia/nit ja no surt del centre: entra per sota en baixar i per dalt en pujar, i el globus el segueix. Vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-15 — Transició sense salts amb scroll ràpid
- El degradat dia/nit ja no salta si es canvia de secció abans que acabi: s'inverteix suaument des d'on era. Vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-15 — Boleta del món de punts
- La boleta de la cantonada és ara la mateixa esfera de punts que l'entrada, en petit, i gira a poc a poc. Vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-15 — Apartat «El teu mapa»
- Nova pàgina on qui visita la web dibuixa els seus recorreguts (origen, destinació, mitjà i freqüència) amb el mateix estil i escala de sostenibilitat que el meu mapa. No es guarda res. Vegeu `docs/loops/02-mapa-scroll.md`.

## 2026-12-15 — Mapa amb l'estètica de la web
- Mapa base en crema i tinta, etiquetes en serif, rutes en tinta amb patró per mitjà, controls rodons, transició del globus a Barcelona i mode nit al mapa. Vegeu `docs/loops/02-mapa-scroll.md`.

## 2026-12-15 — Girar el món i tornar a l'entrada
- La roda del ratolí i arrossegar fan girar el globus de l'entrada. Es pot tornar a l'entrada des de la capçalera, el peu, el menú mòbil i el mapa. Vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-15 — Pàgina d'entrada amb el globus
- Abans de la portada apareix una pantalla crema amb un globus gran de punts que gira a poc a poc. En clicar-lo, el globus s'acosta fins a omplir la pantalla i s'obre la web. Només surt un cop per sessió del navegador, i no surt si s'entra amb un enllaç a una secció. Vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-15 — Transició més subtil
- El canvi dia/nit entre seccions és més lent i amb la vora molt més difuminada; vegeu `docs/loops/01-portada-scroll.md`.

## 2026-12-14 — Estètica TERRA
- Portada i mapa redissenyats amb l'estètica de myterra.ai: crema i tinta, serif fina (Newsreader) i grotesca en majúscules (Inter Tight), composició centrada. Les fonts originals (TimesNow, Neue Montreal) són de pagament i no s'han copiat. Vegeu `docs/loops/`.
- Actualitzats `SOUL.md` i `INSTRUCTIONS.md` amb la nova identitat visual.

## 2026-12-14 — Nit des del centre i imant
- Torna l'imant del scroll. La nit ara és el dia amb els colors intercanviats (fons verd, text crema) i surt del centre de la pantalla, més gradual; vegeu `docs/loops/01-portada-scroll.md`.
- Revisió registrada: captures automàtiques en escriptori i mòbil. La validació visual final queda pendent d'Oriol.

## 2026-12-14 — Dia i nit a la portada
- Tret l'imant del scroll. Cada secció alterna dia i nit amb una franja que escombra la pàgina i el globus alhora; vegeu `docs/loops/01-portada-scroll.md`.
- Revisió registrada: captures automàtiques en escriptori i mòbil. La validació visual final queda pendent d'Oriol.

## 2026-12-14 — Scroll per pantalles
- Portada: cada secció ocupa una pantalla i el scroll s'hi encaixa; vegeu `docs/loops/01-portada-scroll.md`.
- Mapa: filtres fixos al panell i, en mòbil, mapa fix a dalt amb la llista a sota; vegeu `docs/loops/02-mapa-scroll.md`.
- Revisió registrada: captures automàtiques en escriptori, portàtil i mòbil. La validació visual final queda pendent d'Oriol.

## 2026-11-24 — Documentació del procés d'entrega
- S'han afegit els documents de propòsit, context i instruccions perquè el projecte es pugui continuar amb criteris consistents.
- S'han preparat dues fitxes de loop: una per al scroll de portada i una per al scroll del mapa.
- Decisió de contingut: reflectir les peticions conegudes i separar les comprovacions del codi de la validació visual pendent d'Oriol.
- Revisió registrada: lectura de l'estructura HTML/CSS/JS i dels textos de les dues pàgines. La comprovació visual final en navegador queda pendent d'Oriol.

## Historial de treball conegut
- Portada: simplificació editorial, més aire, paleta crema i verda, títols a l'esquerra, navegació fixa i globus interactiu cap al mapa.
- Mapa: línia de ruta amb dos marcadors diferenciats, filtres per mitjà, durades orientatives i escala comparativa de sostenibilitat.
- Les fitxes de `docs/loops/` descriuen decisions, canvis i comprovació per pàgina. Aquest registre no substitueix la validació del servei extern ni de les rutes reals.

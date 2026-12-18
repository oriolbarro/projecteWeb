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

## Ajust 2026-12-14 — Estètica TERRA
- **Decideix Oriol:** vol canviar la web amb les tipografies i l'estètica de https://myterra.ai/.
- **Referència observada:** fons crema #FFFCF5, tinta #1C1917, serif fina (TimesNow SemiLight) per a titulars i text, grotesca en majúscules (Neue Montreal) per a títols i etiquetes, composició centrada, botó amb contorn arrodonit i crèdits al peu.
- **Canvi:** com que les dues fonts originals són de pagament, s'usen les alternatives lliures més properes: Newsreader (serif) i Inter Tight (grotesca), carregades de Google Fonts; els noms originals queden primers a la pila per si s'afegeixen amb llicència. Portada reescrita amb composició centrada, etiquetes petites en serif majúscula, títols de secció en grotesca majúscula, preguntes en quatre columnes, botó «Explora els recorreguts» i peu amb crèdits. El globus passa a ser una esfera fosca amb continents crema. La nit intercanvia crema ↔ tinta. El mapa adopta la mateixa paleta i tipografia.
- **Revisió:** captures automàtiques a 1440×900 i 390×844. A l'entorn de proves les fonts web no carreguen; es comprova la càrrega real a la web publicada. La comprovació visual d'Oriol queda pendent.

## Ajust 2026-12-15 — Transició més subtil
- **Decideix Oriol:** vol que la transició de pàgina a pàgina sigui més subtil.
- **Canvi:** el canvi dia/nit dura 3,2 s (abans 2,2 s), la vora del cercle és molt més difuminada (gairebé tota la pantalla en degradat) i l'animació segueix una corba sinusoïdal, més suau a l'inici i al final. El globus fa el mateix amb una vora més ampla.
- **Revisió:** captures automàtiques a 1440×900 i 390×844 a meitat i al final de la transició, sense errors. Comprovació visual d'Oriol pendent.

## Ajust 2026-12-15 — Pàgina d'entrada amb globus gran
- **Decideix Oriol:** abans d'entrar a la web hi ha d'haver una primera pàgina amb una bola del món gran que gira a poc a poc; en clicar dins la bola s'entra a la web.
- **Canvi:** capa d'entrada a sobre de la portada (`gate.js`), amb el nom del projecte a dalt, «Clica el món per entrar» a baix i un globus de punts (uns 3.300 punts de terra generats a partir de Natural Earth 1:50m, domini públic) que fa una volta cada minut aproximadament, amb Barcelona entrant pel centre. En clicar-lo, el globus s'apropa fins a omplir la pantalla i es fon amb la portada (1,7 s). Es pot entrar també amb el teclat (Tab + Retorn). Mentre és visible, el scroll de la pàgina queda bloquejat. Només es mostra un cop per sessió i no es mostra si l'adreça porta a una secció (#recerca, etc.). Amb moviment reduït, entra sense zoom.
- **Revisió:** captures automàtiques a 1440×900 i 390×844 abans, durant i després d'entrar, sense errors de JavaScript; en recarregar dins la mateixa sessió ja no apareix. Comprovació visual d'Oriol pendent.

## Ajust 2026-12-15 — Girar el món i tornar a l'entrada
- **Decideix Oriol:** vol que la roda del ratolí faci girar el món de l'entrada i poder tornar a la primera pàgina des de la web.
- **Canvi:** a l'entrada, la roda del ratolí (i arrossegar amb el dit o el ratolí) fa girar el globus amb inèrcia; un toc o clic curt hi entra. Per tornar a l'entrada: el nom «Camins de cada dia» de la capçalera, l'enllaç «Torna a l'entrada» del peu, l'opció «Entrada» del menú mòbil i, al mapa, el text de la dreta de la capçalera (index.html#entrada). En tornar, el món s'allunya des de pantalla completa fins a ser una bola (zoom invers).
- **Revisió:** proves automàtiques a 1440×900 i 390×844: gir amb roda i amb arrossegament, entrada, tornada des de la capçalera i des del menú mòbil, tornada des del mapa i recàrrega normal sense entrada; sense errors de JavaScript. Comprovació visual d'Oriol pendent.

## Ajust 2026-12-15 — Boleta del món igual que la gran
- **Decideix Oriol:** la boleta petita del món ha de ser com la de la pàgina d'entrada però en petit.
- **Canvi:** la boleta de la cantonada ara és la mateixa esfera fosca de punts (mateixos punts de Natural Earth, un de cada dos perquè es llegeixi en petit, mateixa inclinació i brillantor). Gira a poc a poc com la gran (una volta cada minut aprox.) i el scroll l'empeny una mica. Es manté la nit sincronitzada amb les llums de ciutats.
- **Revisió:** captures de la boleta de dia, durant la transició i de nit, sense errors. Comprovació visual d'Oriol pendent.

## Ajust 2026-12-15 — Transició de baix a dalt i scroll ràpid
- **Decideix Oriol:** provar el degradat d'un scroll a l'altre anant de baix a dalt.
- **Revisió:** de baix a dalt i a poc a poc funcionava bé. Amb scroll ràpid, si es canviava de secció abans d'acabar la transició, l'anterior es completava de cop (pantalla sencera crema o tinta) i en començava una de nova: es veia un parpelleig.
- **Canvi:** la transició guarda on és. Si es canvia de sentit a mig camí, el cercle torna a encongir-se cap al centre des d'on era, i si es torna a canviar, continua creixent; la durada és proporcional al que falta.
- **Revisió posterior:** proves automàtiques pujant a poc a poc, pujant ràpid, i baixant i pujant de seguida; sense salts ni errors. Comprovació visual d'Oriol pendent.

## Ajust 2026-12-15 — El dia i la nit entren en la direcció del scroll
- **Decideix Oriol:** no vol que el canvi surti del mig, sinó de la mateixa manera que es fa scroll.
- **Canvi:** el degradat és ara una franja horitzontal amb la vora molt difuminada. En baixar, el nou color entra per sota i puja; en pujar, entra per dalt i baixa. Si es canvia de sentit a mitja transició, la franja torna per on ha vingut, sense salts. La boleta del món s'enfosqueix o s'aclareix en la mateixa direcció.
- **Revisió:** proves automàtiques baixant, pujant i baixant-pujant de seguida, amb captures a mitja transició; sense errors. Comprovació visual d'Oriol pendent.

## Ajust 2026-12-16 — El dia i la nit segueixen el scroll
- **Decideix Oriol:** vol que el canvi flueixi més amb el scroll, que segueixi la pàgina.
- **Canvi:** el canvi ja no és una animació amb temps propi. La nit va enganxada a les seccions de nit (la recerca i la conclusió, que continua pel peu): la capa que intercanvia els colors dibuixa exactament on són aquestes seccions a la pantalla en cada moment del scroll. La junta entre el dia i la nit és difuminada i el difuminat és més ample com més a prop del mig de la pantalla és la junta; quan la secció està quieta, el color queda net (també al menú). Si t'atures a mig camí, el canvi es queda a mig camí. La boleta del món reprodueix la mateixa franja en petit, i les llums de les ciutats s'encenen on hi ha nit.
- **Revisió:** captures automàtiques a deu alçades de scroll i amb la roda del ratolí (amb imant), en escriptori i mòbil; colors nets a les quatre seccions en repòs i sense errors. Comprovació visual d'Oriol pendent.

## Ajust 2026-12-16 — Imant més subtil
- **Decideix Oriol:** vol que l'imant entre secció i secció sigui més subtil.
- **Canvi:** en escriptori l'imant era obligatori (sempre portava a la secció següent). Ara és de proximitat, com ja era en mòbil: només encaixa la secció quan ja hi ets a prop; si et quedes a mig camí, la pàgina respecta on t'atures.
- **Revisió:** prova automàtica amb la roda: desplaçaments petits tornen a la secció, i a partir d'uns 300 px la pàgina es queda on es deixa. Comprovació d'Oriol pendent.

## Ajust 2026-12-16 — Imant propi, més subtil i fluid
- **Decideix Oriol:** l'imant encara ha de ser més subtil i més fluid.
- **Canvi:** es treu el `scroll-snap` del navegador, que no deixa ajustar ni la força ni la velocitat, i es fa un imant amb JavaScript. Només actua quan deixes de fer scroll i la pàgina ha quedat a menys d'un 18 % de la pantalla de l'inici d'una secció (o del final de la pàgina): hi llisca amb una corba que frena molt suau (0,5–1,1 s segons la distància). Lluny de les seccions no fa res. Qualsevol gest nou (roda, tecla, tocar la pantalla) l'atura. Amb «reduir el moviment» no actua.
- **Revisió:** proves automàtiques seguint la posició cada 100 ms: un moviment petit torna a la secció lliscant, a mig camí es queda quiet i a prop de la secció següent hi llisca. Sense errors. Comprovació d'Oriol pendent.

## Ajust 2026-12-16 — Scroll fluid amb inèrcia
- **Decideix Oriol:** el scroll ha de fluir més.
- **Canvi:** amb ratolí o trackpad, la roda ja no mou la pàgina a salts: cada moviment fixa un objectiu i la pàgina hi arriba amb inèrcia, frenant a poc a poc. L'imant forma part del mateix moviment: quan pares (320 ms sense roda), si l'objectiu ha quedat a prop d'una secció, la inèrcia l'hi porta. Els enllaços del menú fan servir el mateix moviment. Teclat, barra de desplaçament i pantalles tàctils mantenen el scroll natiu, amb l'imant suau en aturar-se. Amb «reduir el moviment», scroll natiu sense imant.
- **Revisió:** proves automàtiques amb clics de roda seguits, seguint la posició cada 90 ms: avança i frena suau, es queda a mig camí quan és lluny d'una secció i encaixa sense un segon moviment quan és a prop; menú i tecla Inici funcionen. Sense errors. Comprovació d'Oriol pendent.

## Ajust 2026-12-16 — Difuminat més suau i imant que sempre col·loca una secció
- **Decideix Oriol:** vol el difuminat més suau i transitori, i que les pàgines tinguin un imant que funcioni bé.
- **Canvi:**
  - Difuminat: la junta dia/nit pot ocupar fins al 95 % de l'alçada quan passa pel mig de la pantalla (abans un 45 %) i segueix una corba suau (smoothstep) en lloc d'una línia recta. Amb la secció quieta, el color continua net.
  - Imant: en acabar el gest, sempre col·loca una secció. Si t'has mogut més d'un 10 % de la pantalla, va a la secció següent en aquella direcció (la més propera a on anaves); si gairebé no t'has mogut, torna a la d'on has sortit. Ho fa amb la mateixa inèrcia de la roda. Les posicions es calculen sense l'animació d'aparició, així que l'encaix és exacte.
- **Revisió:** proves automàtiques: mig clic torna a la secció, un clic avall o amunt va a la següent o l'anterior, un gest llarg acaba a la més propera, AvPàg funciona; captures del degradat a cinc alçades. Sense errors. Comprovació d'Oriol pendent.

## Ajust 2026-12-18 — Capçalera a les cantonades
- **Decideix Oriol:** vol la capçalera a les cantonades.
- **Canvi:** el nom de la web va a la cantonada esquerra i el menú a la dreta, amb un marge petit que creix amb la pantalla (de 20 a 56 px). S'aplica també a la capçalera del mapa i d'«El teu mapa».
- **Revisió:** posicions mesurades a 390, 1440 i 2560 px a les tres pàgines: marge igual als dos costats i igual entre pàgines.

## Ajust 2026-12-18 — Títol que es desfà en punts
- **Decideix Oriol:** vol que el títol principal es descompongui parcialment en boletes, com les del globus, quan hi passa el cursor.
- **Canvi:** `hero-dots.js` converteix les lletres en una graella de punts. Al voltant del cursor el text s'esvaeix i apareixen els punts, que s'aparten i tornen a lloc amb una molla suau quan el cursor marxa. Només afecta una zona petita del títol. Amb «reduir el moviment» no s'activa.
- **Revisió:** captures a 1440 × 900 abans, durant i després del pas del cursor; sense errors a la consola. La comprovació al navegador d'Oriol queda pendent.

## Ajust 2026-12-18 — Cursor rodó que inverteix el color
- **Decideix Oriol:** vol un cursor rodó que inverteixi el color en passar per sobre de les coses.
- **Canvi:** `cursor.js` substitueix la fletxa per un cercle de 22 px amb `mix-blend-mode: difference`: sobre crema es veu fosc i sobre tinta, clar, i el text que travessa s'inverteix. Sobre enllaços, botons i targetes creix fins a 58 px; en clicar s'encongeix una mica; als camps de text torna el cursor de text normal. Funciona a la portada, a l'entrada i als dos mapes, de dia i de nit. En pantalles tàctils no s'activa.
- **Revisió:** captures a 1440 × 900 sobre el títol i sobre el menú; sense errors a la consola.

## Ajust 2026-12-18 — Barra de progrés amb dia i nit
- **Decideix Oriol:** vol que la barra de càrrega de dalt canviï de color amb el dia i la nit.
- **Problema:** la barra estava per sobre de les capes que fan la nit, així que de nit es quedava de color tinta sobre fons tinta i no es veia.
- **Canvi:** la barra passa a estar just per sota de les capes de dia/nit (com la capçalera), de manera que de nit s'inverteix a crema i segueix exactament la transició del scroll. Passa d'1 a 2 px perquè es llegeixi millor.
- **Revisió:** captures a 1440 × 900 a la portada (dia), la recerca (nit) i les preguntes (dia).

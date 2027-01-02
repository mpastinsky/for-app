// Fairway Live: offline vyrovnávacia pamäť appky (mapové dlaždice sa necachujú).
// v755 (Martin 30.12.): nápis na tričku nezávisle od čiapky
// v751 (Martin 30.12.): vlastný nápis: 6 druhov písma a farba
// v750 (Martin 2.1.): brušné svaly vyšportovanej postavy ako mäkké pásy podľa fotky (nie kruhy), zmizol šev uprostred trička a trojuholníky pri pazuche
// v749 (Martin 2.1.): kratšia brada postavy, čistý nos bez škvŕn, krajší strih mužov na bokoch a vzadu, tvár nepridáva fúzy, správne názvy strniska
// v748 (Martin 2.1.): Báč – cedula jamky 10 späť na skutočnom mieste za cestou podľa fotky
// v747 (Martin 2.1.): prechytávanie palice – ruka ju najprv pustí a znova chytí, palica cez ňu neprejde; hladké prúžky a kosoštvorce, pútka opaska, okraj rukavice
// v746 (Martin 2.1.): vozík vyskočí na strechu (kôlne, chatky, prístrešky, kaštieľ, domy) – skok tesne pred budovou; po streche sa dá jazdiť a z okraja spadne na zem (3d/lib/roof.js)
// v745 (Martin 2.1.): Báč – cedule jamiek už nie sú za cestou, ale pred ňou pri žltom odpalisku (jamky 2, 3, 4, 5, 9, 10, 13, 18)
// v744 (Martin 2.1.): driving range bez výberu farby odpaliska
// v743 (Martin 2.1.): postavy – nové uši, rovná šiltovka podľa fotky, vlasy nejdú cez tvár, sukňa bez diery, chodidlá pri dlhých nohaviciach, hodinky a rukavica na zápästí, obe ruky na palici
// v742 (Martin 2.1.): šípky na otáčanie kamery krúžia vždy okolo hráča; sklo z rozbitých dverí už neostane visieť ako sivý obdĺžnik
// v741 (Martin 2.1.): kusy vecí rozbitých vozíkom pri klubovni sa už neobjavia na odpalisku driving range
// v740 (Martin 2.1.): loptička od tyčky občas padne do jamky – čím nižšie ju trafí, tým častejšie
// v739 (Martin 2.1.): akadémia jamka 2 – namiesto hustého lesa skutočné stromy po jednom podľa leteckej snímky
// v738 (Martin 31.12.): ↶ ↷ nad joystickom – kamera krúži dokola okolo vozíka (stred je vozík), nie okolo vlastnej osi
// v737 (Martin 31.12.): súťaž na driving range (TV) – odštartuje ju správca, najďalej na 3 loptičky, čakajúci najprv pokojne sleduje súpera; z range rovno na prehľad ihriska
// v736 (Martin 31.12.): z pohľadu vodiča ostáva dlhý rukáv na rukách; ovládač jazdy a odpalu sa zmestí na malý mobil (na výšku aj naležato)
// v735 (Martin 31.12.): ↶ ↷ otáčanie kamery tesne nad joystickom vozíka (aplikácia aj mobil pri TV) a pri mierení tesne nad ovládaním smeru
// v733 (Martin 31.12.): po ▶ Štart na TV najprv prehľad jamiek (nie vozíky) – správca vyberie jamku, vozíky alebo driving range
// v732: mimic.js a seat.js v zozname súborov (aj bez internetu)
// v731 (Martin 30.12.): smiech hneď po minutí jamky, najprv sa nafúknu líca, potom vyprskne pivo (len ak sa práve napil), pri smiechu otvorí ústa; pri zásahu loptičkou leží ruka na tele
// v730 (Martin 30.12.): kto pije a pozerá sa, ostáva na jednom mieste a len sa otáča
// v729 (Martin 30.12.): tanček s bruchom len občas
// v728 (Martin 30.12.): zvuk pitia, smiechu a rozbitého pohára (nahrávky CC0)
// v727 (Martin 30.12.): po dohratí akadémie alebo 18-ky ponuka „Nové kolo“ namiesto zopakovania jamky (mobil, počítač, TV)
// v726 (Martin 30.12.): zásah pijúceho hráča loptičkou, rozbitý pohár, vyprsknuté pivo, pijúci stojí pri súperovi
// v725 (Martin 30.12.): loptička pri hrane bunkra sa už nezacyklí; 🚫 nehrateľná loptička (+2 rany, drop 2 palice ďalej od jamky); ↶ ↷ otáčanie kamery
// v724 (Martin 30.12.): vozík neprejde cez súpera, ktorý odpaľuje (ani cez pijúceho) – plynulo ho obíde bez zastavenia
// v723 (Martin 30.12.): tučný víťaz si pri tanci pobúcha brucho
// v722 (Martin 30.12.): užšie rukávy, správny úchop palice, vrkoč na hrudi a gumičky na copoch
// v721: žltá šípka k jamke ostáva dlhšie, keď je green plný stôp od vozíkov; letiaca a kotúľajúca sa loptička bez krúžku
// v720 (Martin 30.12.): súťaž bližšie k jamke – jamka je striedavo raz blízko (40–75 m), raz ďaleko (100–130 m)
// v719 (Martin 30.12.): tričko: pazucha a vnútro rukáva už nie sú takmer čierne (softShade), vzor nejde na vnútornú stranu rukáva a lem
// v718: oprava zoznamu súborov (aktualizácia sa od v716 nenainštalovala)
// v717 (Martin 30.12.): driving range na TV – 🔍 na mobile prepína pohľad: za hráčom → na jamku / dopad → zhora; pri mierení už nie je čiarkovaná čiara letu
// v716 (Martin 30.12.): TV – vozíkom sa dá z akadémie (aj z každej jamky) ísť ďalej po celom areáli, hra ostatných sa nepreruší
// v715 (Martin 30.12.): mobil hráča, ktorý nie je na rade, neukazuje patovanie toho druhého (od v710); víťazný tanec sa ukáže, aj keď uprostred jamky vyjde nová verzia; loptička sa od vozíka odráža len tam, kde naozaj je (presné plochy modelu vrátane bagov, náklon na svahu)
// v714 (Martin 30.12.): nitro vo vozíku má zvuk – zážih, hukot počas držania, odfuk po pustení
// v713 (Martin 30.12.): TV – kto dopije pri súperovom patte, sleduje loptičku očami a pri netrafení sa zasmeje; hrubé kolesá platia do konca jamky
// v712 (Martin 30.12.): driving range na TV – súťaž „kto bližšie k jamke“: dočasná jamka na náhodnom mieste, každý 3 loptičky (3d/lib/rangepin.js, rangemulti.js)
// v711 (Martin 30.12.): trafený hráč zagestikuluje „čo to má byť?!“ – na range aj vo vozíku
// v710 (Martin 30.12.): TV – obchod za tokeny (nitro, hrubé kolesá, litrové pivo); kto pije, je stále otočený k súperovi
// v708: súťaž na driving range (TV) – netrpezlivo čakajúci hráč sleduje súpera telom aj hlavou
// v707 (Martin 30.12.): TV – ďalšia jamka hneď ukáže hráča, ktorý začína (bez preblikávania); na odpalisku idú muži pred ženami
// v706 (Martin 30.12.): TV – kto je na rade, ukazuje už len pás hore, hlásenie v strede zmizlo
// v705 (Martin 30.12.): vrkoč a vlasy sa v predklone už nekrútia
// v704 (Martin 30.12.): druhý víťazný tanec boogie podľa videa
// v703 (Martin 30.12.): nový víťazný tanec shuffle podľa videa
// v702 (Martin 30.12.): pivo alebo voda s citrónom aj vo vozíku (dá sa pri tom jazdiť); postojačky stojí hráč v zábere súpera a pitie trvá dlhšie
// v701 (Martin 30.12.): TV – vždy hrá ten, kto je ďalej od jamky; ak je ešte vo vozíku, po odpočte (odpalisko 20 s, inak 45 s) vystúpi sám. „Hrať hneď“ zrušené
// v700 (Martin 30.12.): kôlňa pri jazere (jamky 9/18) má omietku, vlnitú plechovú strechu so žľabmi, drevené dvere a okná (3d/lib/courseobj.js; odhad, fotka nie je)
// v699 (Martin 30.12.): remíza = podanie rúk; pripojenie v dvoch krokoch; náhodná celá postava
// v698 (Martin 30.12.): výhra 2 tokeny, remíza každému 1; stav tokenov stále na TV aj na mobile
// v697 (Martin 30.12.): pohrabaný bunker vyzerá presne tak, ako ho hráč pohrabal prstom na mobile; mobil ukazuje skutočný tvar bunkra a stopy (3d/lib/bunkertrace.js, 3d/lib/rakepaint.js)
// v696 (Martin 30.12.: „nie je možné jamku odohrať“): TV – na odpalisku odpaľuje, kto už vystúpil z vozíka; pri ďalších úderoch má čakajúci tlačidlo „Hrať hneď“
// v695: súťaž na driving range (TV) – kto minul všetky loptičky, netrpezlivo čaká na súpera (3d/lib/impatient.js)
// v694 (Martin 30.12.): tokeny aj za vyhraté celé kolo (3) a za súťaž 5 loptičiek na driving range (1); ostávajú aj do ďalšej hry
// v693 (Martin 30.12.): bez dier v podpazuší pri rukách hore
// v692 (Martin 30.12.): po pripojení cez QR mobil hneď ukáže, za koho hrám, s voľbou muž/žena; odpalisko sa na TV nevyberá, je podľa postavy
// v691 (Martin 30.12.): päť postáv podľa obrázka (odmerané tvary, guľaté brucho), vlasy pod šiltovkou plynule okolo ucha
// v690 (Martin 30.12.: „na vozíkoch ostali pôvodné postavy“): TV prijme celý kód vlastnej postavy z mobilu (predtým len 24 položiek zo 28)
// v689 (Martin 30.12.): tváre podľa obrázka (plynulé líca, obočie, oči), pod tričkom nevidno tehličky ani prsia, vlasy pod šiltovkou nepadajú na ucho
// v688 (Martin 30.12.): multiplayer na TV – kto čaká na súpera, môže si za token (výhra jamky) kúpiť pivo alebo vodu s citrónom a vypije ich vo svojom okne (3d/lib/drinks.js)
// v687 (Martin 30.12.): štyri štýly tričiek (shirts.js) a štyri opasky (belts.js) podľa obrázkov
// v686 (Martin 30.12.): päť typov postavy, štyri tváre, striedanie úchopov, okuliare na uchu, vyvážené svetlo
// v685 (Martin 30.12.): štyri typy okuliarov (eyewear.js) a pokrývok hlavy (hats.js) s voliteľnou farbou
// v684 (Martin 30.12.): štyri nohavice, zvesená ruka, usporiadané menu postavy
// v683 (Martin 30.12.): pevný úchop palice vo výbere postavy, širšie zápästia, prirodzenejšie obrysy tváre
// v682 (Martin 30.12.): tri typy topánok s dvoma farbami (shoes.js), ostré prúžky, kosoštvorce a bodky na tričku (pattern.js)
// v681 (Martin 30.12.): multiplayer na TV – po údere do vody hrá hneď ten, kto je na rade (miesto po vode si hráč vyberie na mobile); kto ešte neodpálil, ide prvý; počas letu už nesvieti „na rade“
// v680 (Martin 30.12.): TV hra – mobil sa už nepýta muž či žena, vyberá sa v úprave postavy
// v679 (Martin 30.12.): výber postavy – ruka palicu naozaj drží, horný aj dolný chrup (teeth.js), kratšia čeľusť pri dlhej tvári, svetlá pleť bez ružových škvŕn
// v678 (Martin 30.12.): polokošeľa – 3D gombíky, dierky, léga, lem goliera a prešívanie (polo.js)
// v676 (Martin 30.12.): hra viacerých na TV – po každej jamke a po súťaži 5 loptičiek na driving range víťaz oslavuje: radosť, krátky tanec, rozlúčka, zakaždým inak (3d/lib/cheer.js)
// v675 (Martin 30.12.: „tento nahraď nejakým iným“): golfistka má namiesto vrstveného účesu polovičný cop (hairf.js n === 4)
// v674 (Martin 30.12.): mužské účesy nanovo z jemných prameňov (hairm.js), strih do stratena vo farbe vlasov, hladká hlava bez šiltovky; golfistka: vlasy za uchom; šiltovka v ponuke pred vlasmi
// v673 (Martin 30.12., fotka): vikingská brada – dlhá plná brada s dvoma vrkôčikmi a bronzovými korálkami namiesto fúzov so strniskom (beard.js longBeard, plait)
// v672 (Martin 30.12.): vikingské fúzy namiesto krátkej brady (beard.js viking(), visia na kostiach), golfistka má namiesto kučier vrkoč cez plece (hairf.js)
// v671: nové súbory brady a vlasov (beard.js, hairf.js) sú aj v zozname na hranie bez signálu
// v670 (Martin 30.12.): 8 brád a fúzov zo skutočných chĺpkov podľa obrázka (3d/lib/beard.js, hladká tvár muža), vlasy golfistky nanovo z jemných prameňov s leskom (3d/lib/hairf.js),
// nižšia línia vlasov na zátylku, hladký vrch rukavice, topánky bez namaľovaných šnúrok a so súvislými prechodmi, rovný prúžok na golieri
// v669 (Martin 30.12., poznámky k obrázku): prerobená ofina, polodlhé a dlhé vlasy z hladkých prameňov, muži majú fúzy, jemné strnisko a krátku bradu;
// ponožka je na nohe, náušnice na ušnom lalôčiku, vrkoče a voľné vlasy visia podľa tiaže (golfer.js hairHang), účesy zozadu bez vzhľadu parochne, nová ofina golfistky
// v668 (Martin 30.12., obrázky „sprav to takto“): účesy zo samostatných prameňov a strih do stratena, pravá ruka v postoji voľne pri tele, rovnejšie nohavice muža
// v667: postava – preč ryha na brade, užšie ramená muža, bez šiltovky, účesy, figúry (chudá, svalnatá, tučná, obézna), postoj s palicou vo výbere (3d/lib/hair.js, stance.js)
// v666: krajšie tváre hráčov podľa predlôh – nový tvar a textúra tváre muža a ženy, zuby a úsmev priamo v modeli, platí pre všetky podoby aj vlastnú postavu
// v665: vlastná postava – tlačidlo 👕 Postava v prehľade (pred výberom jamky a vozíka), v hre aj na mobile pri TV: tričko, nohavice, topánky, okuliare, hodinky, rukavica, tvár, vlasy, šiltovka (3d/lib/wardrobe.js, looks.js)
// v664: nový vzhľad menu a ovládania (návrh č. 2) – tmavé sklo, biele hlavné tlačidlá, jednoduché ikony; ovládanie sa nemení (3d/lib/skin.js)
// v663: podoby hráčov – muž v červenom má svetlé okuliare s priehľadnými sklami miesto tmavých (3d/lib/looks.js)
// v662: spoločná hra – hráči rovnakého pohlavia sa líšia: 4 podoby muža a 4 ženy (oblečenie, vlasy, pleť, brada, okuliare, náušnice; 3d/lib/looks.js)
// v661: driving range na TV – pri mierení je späť ukazovateľ, kam asi pôjde loptička (žltý čiarkovaný oblúk a značka dopadu)
// v660: multiplayer – pri výbere loptičky v mobile skutočné golfové loptičky s jamôčkami, leskom a tieňom (airconsole/controller.html)
// v659: multiplayer na TV – z menu správcu preč „Hrať jamku odznova“ a „Predošlá“; tabuľka jamky až pri hre na jamke, nie pri jazde z klubovne
// v658: gestá vodiča vozíka – prirodzená poloha zápästia, zovretá päsť podľa fotky, ruka golfistu v správnej veľkosti (3d/lib/wave.js)
// v657: driving range na TV – pred úderom bez čiary letu, mieriť sa dá dookola; loptička sa odrazí aj od hráčov a trafený hráč zareaguje (3d/lib/bonk.js)
// v656: vozík – doladené gestá vodiča (3d/lib/wave.js)
// v655: delená TV – vodič vozíka s pohľadom od volantu má v oknách ostatných hráčov (aj v odraze) hlavu; vlastný vozík sa na TV odráža vo výklade predajne pri Kaštieli (3d/lib/percam.js, glassrefl.js)
// v654: driving range na TV – každý hráč má vlastné okno (nápriah, let aj dopad jeho loptičky) aj vlastný košík s loptičkami v jeho farbe, bez mapky vpravo hore; mobil so starou stránkou sa sám obnoví
// v653: multiplayer na TV – kým letí loptička jedného hráča, ďalší si už na mobile volí palicu a mieri (na TV vidí svoj pohľad); vozík zablokuje aj cudziu loptičku; správca prepne jamku, aj keď všetci nedohrali; mapka zmizne, keď sú všetky loptičky na greene
// v652: požičanie vozíkov pre viac hráčov – všetci dostanú vozík z prvého radu pri klubovni, nikto zo zadného (3d/ihrisko.html)
// v651: vozík – tlačidlo 👋 (kláves M, aj na mobilnom ovládači TV): vodič vystrie ľavú ruku do strany, zamáva a usmeje sa (3d/lib/wave.js)
// v650: hrabanie bunkra na mobile (hra na TV) – stačí pohrabať vlastné stopy a jamku po loptičke, nie celý bunker (airconsole/controller.html)
// v649: multiplayer na TV – spoločný driving range: každý hráč má vlastnú podložku a loptičku vo svojej farbe a odpaľuje, kedy chce; rebríček najdlhších úderov a súťaž na 5 loptičiek (3d/lib/rangemulti.js)
// v648: multiplayer na TV – po nečinnosti (uspatý mobil alebo TV) má každý hráč stále svoj vozík a svoje okno; jeden vozík už neovládajú dvaja
// v647: multiplayer na TV – postava naprahuje už počas ťahania na mobile, loptičky ostatných majú skutočnú veľkosť, v delenej obrazovke sú všetky stromy, namiesto mapy ihriska mapka jamky ako pri hre jedného hráča (všetky loptičky a vozíky)
// v646: multiplayer – tlačidlo „Kopírovať odkaz“ na obrazovke s QR kódom (odkaz obsahuje kód hry), v hre stačí ťuknúť na malý kód vpravo dole; na mobilnom ovládači je skok vozíka nad pedálom PLYN
// v645: driver, 3-drevo, hybrid a železá vymodelované podľa fotiek skutočných palíc (ryhované čelo, panely, skrutky, vložka, loft na podošve)
// v644: cedule jamiek na Apexe stoja čelom k hráčom na odpaliskách (napr. pri jamke 1 boli opačne)
// v643: rozbité stoly a stoličky sa už netrasú na mieste, trosky na ceste neblikajú; na driving range bez šípky k loptičke
// v642: aj prevrátený na suchu a zničený vozík má už len voľbu „Nový vozík / Hrať pešo“
// v641: po utopení vozíka ostane len voľba „Nový vozík / Hrať pešo“ – vystúpiť, pohľad, skok a „Vyskúšať jamku“ zmiznú
// v640: vozík na driving range a v hre jamky sa správa rovnako ako vozík z klubovne (chodníky, greeny, stromy, brány, odtláčanie zaparkovaných vozíkov); odstavený vozík ostáva presne tam, kde ho necháš
// v639: vozík na driving range má tlačidlo „Trénovať“ namiesto „Vystúpiť a hrať“
// v638: oprava – loptička na driving range sa zastavila hneď pred podložkou (vybavenie klubovne malo zlú polohu)
// v637: loptička prevráti alebo rozbije aj ľahké vybavenie – stolíky, koše, stojany s košíkmi, stĺpiky, cedule, lampy; od ťažkého sa odrazí ; vozík z driving range už neprejde do budovy klubovne (3d/lib/breakall.js, 3d/index.html)
// v636: driving range – prevrátený košík aj vysypané loptičky ostanú ležať (aj po návrate), pribudne nový plný košík; loptičky, košíky a vozík na seba stále reagujú (3d/lib/rangebasket.js, rangegame.js, 3d/index.html)
// v635: hráč na driving range stojí na podložke a loptička je pri jej kraji; pri prvom údere driverom, 3-drevom a hybridom je loptička na teečku, ktoré po údere odletí; vozík na range ostane tam, kde ho hráč nechal, bez vozíka sa pristaví za prvou podložkou vpravo (3d/lib/teepeg.js, rangegame.js, golfer.js, 3d/index.html)
// v634: vozík aj na driving range (🚗 pri podložke) – jazda po lúke, odráža odohrané loptičky; košík sa po zásahu loptičkou alebo vozíkom rozkotúľa aj s loptičkami (3d/index.html, 3d/lib/rangegame.js, rangebasket.js)
// v633: podávač – loptičky padajú zospodu spod klapky, namiesto krúžku háčik na košík podľa fotky (3d/lib/rangeset.js, rangeballs.js); pri podložke na range košík s 36 loptičkami, ktorý sa míňa (3d/lib/rangebasket.js); golfistka má dostrel palíc o 10 % kratší (z červených o 5 %); klik na podávač loptičiek (alebo tlačidlo pri jazde okolo) spustí tréning na driving range, návrat pokračuje v jazde (3d/lib/rangeclick.js)
// v632: iPhone z ikony na ploche – obraz siaha až po spodok displeja, bez zeleného pásu pod tlačidlami (3d/index.html, 3d/ihrisko.html)
// v631: driving range – hráč ostane na podložke, odohrané loptičky ostávajú ležať a narážajú do seba; mapka vľavo je vždy celá vyplnená (3d/index.html, 3d/lib/rangegame.js)
// v630: tréning na driving range – údery z podložky, výmena palíc, najdlhší úder pre každú palicu (3d/?c=apex&range=1, 3d/lib/rangegame.js)
// v629: názov strediska podľa ihriska (3d/lib/brand.js) – Hrubá Borša má BORŠA na vlajkách v prehľade, putteri, bagoch, šiltovke a tričku
// v628: palice majú skutočné dĺžky (driver najdlhší, s najväčšou hlavou), hráč stojí pri kratšej palici bližšie; detailný putter (3d/lib/clubs.js, 3d/lib/golfer.js, 3d/index.html)
// v627: prehľad ihriska a jazda vozíkom – menej pamäte, posledný záber namiesto bielej, po páde na iPhone pokračuje jazda (3d/ihrisko.html, 3d/index.html, 3d/lib/fence.js)
// v626: vozík prejde cez malé tuje – nahnú sa a lístie šuchoce (3d/lib/cart.js, 3d/lib/sfx.js, 3d/index.html, 3d/ihrisko.html)
// v625: pat potiahnutím loptičky dole aj v oddialenom pohľade zhora, pohľad pritom ostane (3d/index.html)
// v624: čiara patu sa dá chytiť aj po oddialení dvoma prstami (3d/index.html)
// v623: golfista aj golfistka stoja na svahu nohami na zemi, topánky sa neponoria ani v bunkri
// v622: jedna mapka vľavo (ťuknutím sa zväčší, ukazuje aj vozík); pat: čiara sa dá ťahať z prvej osoby, potiahnutie dole funguje kdekoľvek, vzdialenosť len raz (3d/index.html)
// v621: vozík pri skoku plynule nadskočí a ide ďalej, bez hlásenia; ten istý skok ho vyslobodí, keď sa zasekne (3d/lib/cart.js)
// v620: Báč – lavičky pri jamkách 8, 13 a 17 a stolíky pri 13 a 17 podľa leteckej snímky
// v619: cedule jamiek v Báči na skutočných miestach podľa leteckých snímok (15 z 18), pri jamke 10 aj kôš a stĺpik
// v618: cedule jamiek v Báči stoja tesne vedľa žltého odpaliska čelom k hráčom; pri jamke 10 kôš, stĺpik, lavička a stolík na rozšírenom chodníku (Martinove fotky)
// v617: Báč – pri každej jamke cedula s plánom jamky, parom, HCP a dĺžkami (3d/signs/, lib/fence.js holesign)
// v616: Hrubá Borša – dĺžky jamiek podľa oficiálnej skórkarty (6691 m z čiernych)
// v615: Hrubá Borša na iPhone – „Maximum call stack size exceeded“: Math.min(...HS) mal priveľa bodov terénu naraz, teraz cyklus
// v614: Hrubá Borša sa na iPhone zasekla na „Zametám bunkre…“ – cache už neblokuje načítanie, dáta sa skúšajú znova, chyba sa ukáže na obrazovke
// v613: nové ihrisko Hrubá Borša (18 jamiek, prvý nástrel) – 3d/?c=borsa, 3d/ihrisko.html?c=borsa, dáta borsa*.json, domy lib/houses.js
// v612: putter pri pomalom pate nepredbehne loptičku (rýchlosť aj dotiahnutie podľa sily), marker len pri hre viacerých
// v611: po vystúpení z vozíka ukazuje šípka jamku so vzdialenosťou (mimo záberu na okraji obrazovky)
// v610: vozík: skok ide dopredu, nová ikonka batérie so štartovacími káblami
// v609: vozík: malá mapka vpravo hore sa ťuknutím zväčší, tlačidlo skoku hneď nad plynom
// v608: chip: krátky úder do 40 m s 9ž, P a S (nie z bunkra), golfista aj golfistka
// v607: vrkoč golfistky visí popri krku a chrbte, už neplachtí
// v606: volant, pedále a vodič sú vľavo, vrkoč sa hýbe jemnejšie, pravá ruka ide v dokončení švihu popred hlavu
// v605: nový športový volant vozíka podľa predlohy (koža, karbón, kovové ramená), ruky ho držia ako predtým
// v604: golfistka má ženskú tvár (pleť, pery, oči, obočie) a na konci švihu majú obe postavy ruky pred ramenami
// v603: golfistka (models/golferka.bin) a výber postavy; na TV má každý hráč postavu podľa profilu v mobile, pri údere aj vo vozíku
// v602: vozík, pohľad od volantu – otáča sa len v rozsahu hlavy a nevidno dovnútra tela vodiča
// v601: golfista má pri držaní palice rovnejšie pravé zápästie (models/golfer.bin)
// v600: golfista má detailnú rukavicu, chronograf na ľavej ruke a presnejší úchop palice (lib/golfer.js, models/golfer.bin); bez značiek
// v599: vozík, pohľad od volantu je oddialený (širší záber)
// v598: vozík neprejde cez zvodidlá pri ceste – sú pevné, aj zo svahu, na koncoch a pri rýchlej jazde (3d/lib/fence.js, cart.js)
// v597: po výpadku grafiky alebo obnovení stránky sa hrá ďalej tým istým úderom (for.live), dôvod sa krátko ukáže
// v596: vodič vozíka naozaj zviera volant (prsty okolo venca, ruky idú s ním)
// v595: vozík, pohľad od volantu – vidno ruky vodiča, ako točia volantom
// v594: mierenie aj potiahnutím žltej čiary do strán (dĺžka úderu ostáva)
// v593: pat očami golfistu – loptička v strede, ruky rovnomerne; potiahnutie dole kdekoľvek = úder, do strán = mierenie
// v592: ďalšia jamka sa po načítaní už nenačíta druhýkrát s bielou obrazovkou (menej pamäte pri prechode, pri obnovení ostane záber)
// v591: pat z prvej osoby = kamera v očiach golfistu celý čas (pri zameriavaní zdvihne hlavu k jamke)
// v590: pohľad z prvej osoby len pri patovaní (👁), pri ostatných úderoch zrušený
// v589: tenšia žltá čiara, bez krúžku okolo loptičky, kamera bližšie ku golfistovi, 👁 aj pohľad z prvej osoby (S.view 4, pamätá sa)
// v588: golfista sa vo vozíku netrasie, mapka jamky sa počas jazdy obnovuje, kreslené textúry (palice) nezaberajú grafickú pamäť telefónu
// v587: golfista – odpaľuje, hrá z bunkra, patuje a sedí za volantom vozíka (3d/lib/golfer.js, 3d/models/golfer.bin); ťahanie loptičky = nápriah, loptička vyletí pri zásahu palicou
// v586: po „Vyskúšať jamku“ sa pri jazde neukáže druhý, zaparkovaný vozík, ktorým sa dalo prejsť (index.html RIDE1)
// v585: vozík sa na prudkom kopci neprevráti, na strmom bočnom svahu sa zošmykne (lib/cart.js)
// v584: vozík má priestor na nohy (otvorená podlaha s rohožou) a 2 pedále; loptička tadiaľ preletí (lib/clubhouse.js cartModel, index.html CSH)
// v582: hrkanie palíc podľa pravidla – dopad z výšky a prevrátenie jeden zvuk, náraz druhý, nič náhodné (lib/sfx.js BAGK)
// v581: palice na vozíku sa počas jazdy hýbu len veľmi jemne (lib/golfbag.js RIDE)
// v580: palice na vozíku hrkajú len pri silnejšom dopade a náraze, pridaná druhá Martinova nahrávka (SFX.bagRattle z lib/cart.js)
// v579: hrkanie palíc na vozíku = Martinova nahrávka (3d/snd/bag-rattle.wav, SFX.bagRattle)
// v578: pri jazde vozíkom za okraj jamky sa farby nezmenia – prehľad areálu má rovnakú oblohu s oblakmi, slnko a farby trávy ako hra (3d/lib/sky.js)
// v577: palice v bagoch sa hýbu a jemne zahrkajú pri skoku, dopade, zákrutách a nárazoch (lib/golfbag.js bagMotion, SFX.bagRattle)
// v576: kopec pri jamke 17 = zásobáreň piesku s navozenými kopami (3d/lib/sandstore.js, apex.json objects t:"sandstore"), 6 falošných bunkrov preč, stromy podľa leteckej snímky
// v575: vozík sa po dopade z výšky neprevráti, zostane na kolesách (lib/cart.js)
// v574: vozík sa na moste nad podjazdom neprepadne do podchodu (v hre ani po vyslobodení pri zvodidlách) – úroveň si drží lib/cart.js; zvodidlá na moste držia; škrípavá nahrávka z v573 zrušená
// v573: náraz vozíka do zvodidiel škrípe – Martinova nahrávka (3d/snd/rail-scrape.wav, SFX.rail)
// v572: dva cartbagy s palicami na vozíku podľa Martinovej predlohy (3d/lib/golfbag.js)
// v571: živé ploty a stromy pri hlavnej ceste podľa leteckej snímky 2023, falošné bunkre (hromady piesku) pri ceste preč
// v570: oceľové zvodidlá pri hlavnej ceste nad podjazdom k jamke 11 (buildGuardrail v 3d/lib/fence.js, apex.json guardrails)
// v569: mapka pri jazde vozíkom je SVG (na iPhone ostávala prázdna), rýchlosť a miesto sa pod ňu neschovajú (3d/lib/coursemap.js)
// v568: náhradná cesta cez signalizačný server z v567 zrušená (server ju odmieta); TV skúša aj adresu iPhone v jeho hotspote (172.20.10.1), mobil po neúspechu poradí, čo spraviť
// v567: mobil, ktorý zdieľa dáta (hotspot) pre TV, sa pripojí aj keď priame spojenie nejde – náhradná cesta cez signalizačný server (tvbridge.js, controller.html)
// v566: rozbitá stolička znie Martinovou nahrávkou (3d/snd/chair-break.wav, SFX.chairBreak)
// v565: medzi stĺpikmi za clubhousom je lano, nie retiazka – po náraze klesne na zem alebo sa roztrhne (3d/lib/rope.js), nový zvuk lana (SFX.ropeHit, postHit)
// v564: starý plechový zvuk (SFX.metal) zrušený v celej hre – hrable znejú ako železo, brány/značky/billboard/koše podľa materiálu (SFX.iron, brk.snd)
// v563: pri bočnom vchode kaštieľa ostal v trávniku len jeden zelený poklop (pri živom plote)
// v562: nový zvuk nárazu vozíka do stĺpikov s retiazkou za clubhousom – plastový nárazník o železo + krátky hrkot reťaze (SFX.chainHit, brk.snd); ostatné zvuky bez zmeny
// v561: guľaté tabule na driving range väčšie (1 m) a posunuté spoza kopca, aby ich bolo vidno z odpaliska; dláždený chodník končí rovno na začiatku zeleného koberca (apex.json paths src range)
// v560: bočný vchod kaštieľa podľa Martinových fotiek – biele presklené zádverie so sklenou strechou, tvarovaný živý plot, chodníček pri stene, dláždený príjazd (clubhouse.porch v apex.json)
// v559: dva vysoké strieborné smreky so šiškami a dve dopravné značky pri zadnom parkovisku podľa Martinových fotiek (druh „i“ v 3d/lib/species.js, roadside t:"sign")
// v558: tabule vzdialeností na driving range = žlté kruhy na stĺpiku podľa Martinových fotiek (7 ks do V: 2× 50, 2× 100, 2× 150, 200; rozmiestnenie z fotiek), dávkovač loptičiek v drevenom prístrešku, stojan s košíkmi, modré košíky, kôš, kohútik, lavičky, lampa a podložky s miskami (3d/lib/rangeset.js)
// v557: stĺpiky s retiazkou pri chodníku k hospodárskemu domu, vozík ich zlomí (apex.json chains, lib/fence.js buildChain)
// v556: ďalších 6 platanov západne od troch pri cvičnom greene podľa Martinovej fotky a nákresu (dve tesné skupiny, naklonené kmene – apex.json trees[k][6])
// v555: dva drevené smerovníky podľa Martinových fotiek – križovatka pri jamke 10 (1st TEE / 10th TEE / CLUBHOUSE) a pri hospodárskom dome (CLUBHOUSE / 1st TEE / DRIVING RANGE, naklonený); apex.json roadside t:"signpost", lib/fence.js
// v554: studňa pri Kaštieli podľa Martinových detailných fotiek – tehlový múrik, kamenná doska, kovaná mreža s obručou, šachta s pletivom (3d/lib/well.js)
// v553: oprava apex.json po zlúčení (konfliktné značky v súbore = 18-jamkové ihrisko sa nenačítalo)
// v552: murovaná garáž pri konci múra v zákrute, roztrapený brečtan a otvory na múre, naklonený kmeň (apex.json roadside garage/stub, fences ivyR/holes)
// v551: billboard s dvomi golfovými palicami pri ceste za jamkou 4 podľa Martinovej fotky (apex.json roadside t:"billboard", lib/fence.js); vozík ho pri rýchlom náraze prevráti
// v550: hospodársky dom – štít podľa dvoch fotiek (lamelové dvierka na povalu, jednokrídlové okná, okenice, svetlá omietka, zvody s kolenom, štrk popod štít)
// v549: hrable ležia vždy rúčkou na tráve a hlavou v piesku (aj na jamke 5); vozík odlomí len hlavu s kolíkmi, rúčka ostane celá (3d/lib/rakes.js)
// v548: sklo rozbije aj loptička – okná, sklá dverí, výklady, strešné okná a dopravné zrkadlo; slabý dotyk sa odrazí (3d/lib/breakall.js)
// v547: skok vozíka podľa držaného smeru – plyn = rovno dopredu, spiatočka = dozadu, nič = odskok na voľné miesto (počítač, dotyk, mobil pri TV)
// v546: glassrefl.js aj do offline zoznamu
// v545: okná, presklené dvere a pro shop pri kaštieli odrážajú skutočné okolie, idúce vozíky aj nábytok; rovnako dopravné zrkadlo v zákrute (3d/lib/glassrefl.js)
// v544: hrable v každom bunkri od 35 m² (18-ka, klubovňa, range, akadémia) podľa Martinových fotiek – loptička sa odrazí, vozík ich odsunie alebo rozbije (3d/lib/rakes.js)
// v543: tlačidlo vpravo pri jazde (aj H a mobil pri TV) = vozík odskočí z miesta na najbližšie voľné miesto namiesto presunu na odpalisko; 🗺️ ho už v hre neprekrýva
// v542: v hre jamky (1, 9, 18) vozík naráža do kaštieľa a rozbíja vybavenie okolo neho rovnako ako v prehľade
// v541: kopček pivnice v parku je z hliny, má plynulé svahy a dá sa naň vyjsť vozíkom; loptička sa po ňom kotúľa ako po teréne
// v540: vozíkom sa dá rozbiť všetko okrem stien domov a stromov – stoly, slnečníky, kvetináče, koše, umývanie palíc, bar, ploty, brány, značky, zábradlie, okná, dvere, lampy (3d/lib/breakall.js)
// v539: múr od brány kaštieľa až po zákrutu, javory pred ním, zrkadlo a smerové tabule v zákrute podľa Martinových fotiek (apex.json fences, roadside)
// v538: strihané živé ploty pri cvičnom greene pri drivingu podľa Martinovej fotky (apex.json boxHedges, lib/fence.js buildHedge)
// v537: chodník od kaštieľa až k ceste, umývanie palíc pri severnom rohu (pult s drezom, kefa, uteráky, vedro), bonsaj
// v536: tri mohutné platany pri greene pri drivingu podľa Martinovej fotky (nový druh "p" v lib/species.js: kmeň s koreňovými nábehmi, škvrnitá kôra)
// v535: hospodársky dom vedľa Garden roomu podľa dvoch fotiek (strmá strecha, brány na oboch stranách, okná s okenicami, biely štrk, kôš); oprava povrchu nádvoria kaštieľa
// v534: ovládač – ☰ Menu je späť aj pri čakaní na svoj ťah
// v533: po údere z bunkra ostane stopa, ktorú treba pohrabať (🧹 v hre, pri TV potieraním na mobile) – loptička v nej leží hlbšie (3d/lib/bunkertrace.js)
// v532: Garden room podľa dvoch fotiek (dvere z tabuliek aj na čele, lampy, krokvy, travertínová terasa, drevené stoličky, kvetináče s mandevillami)
// v531: prehľad – nadpis sa zmestí vedľa zvuku, Nahlásiť pod Vozíkom (nezakrýva A2), jamka 13 mimo farieb odpalísk
// v530: kaštieľ podľa leteckých fotiek (úzke hlavné krídlo, strecha, sála s provou, strešné okná, vedľajšie domy, svetlé plachty) a predný vchod podľa detailnej fotky
// v529: čísla jamiek v kruhoch v prehľade ako SVG text (text-box ich na iPhone posunul k hornému okraju)
// v528: jamka 5 podľa leteckej fotky: hladký bunker, pokosený pás medzi jazerami, hlinené/kamenné brehy, krovité vŕby, hríb pri odpalisku, červené kolíky a čiara
// v527: brány pri kaštieli sa z vozíka otvárajú a zatvárajú (tlačidlo, kláves E, telefón pri TV)
// v526: zadný výjazd pri kaštieli podľa fotiek: brána, betónová plocha, múr s brečtanom, značky; os cesty podľa leteckej snímky
// v525: vjazd od cesty pri kaštieli podľa fotky: asfalt, rozšírená dlažba s obrubníkom, zelená brána, múr s brečtanom, tabuľa, javory
// v524: pás pri ceste pri kaštieli = jedna široká zámková dlažba s rovným okrajom, obrubník, červené kocky, betónový plot s panelmi (lib/fence.js)
// v523: biele kruhy na lúke driving range odstránené
// v522: odpaliská v prehľade a pri jazde vozíkom sú rovné plošiny; čierne 3, čierne 7 a čierne/biele/žlté 11 posunuté na skutočné plochy podľa leteckej snímky a DMR
// v521: zámková dlažba na všetkých chodníkoch pre vozíky (18 jamiek, akadémia, range); vzor sleduje smer chodníka
// v520: prístrešky na vozíky pri kaštieli – rovnaké drevené oblúky ako pro shop (spoločný woodHoods)
// v519: pro shop pri kaštieli podľa Martinovej fotky a leteckej snímky (dva dlhé drevené prístrešky chrbtami k sebe, sklenená predajňa s 3 + 2 tabuľami, správna orientácia)
// v518: zvuk na dlažbách pri kaštieli a Halfway – vozík aj loptička znejú inak na zámkovej dlažbe a na travertíne (predtým ako tráva); v hre jamky aj betónové chodníky
// v517: dlažba podľa Martinových máp – sivá zámková (nádvorie, pás pri ceste, výjazd, chodníky pri chatách a parkom), travertín (aj okolo severného rohu, pod prístreškami a k nim)
// v516: dlažba pri kaštieli podľa fotiek – travertín (plocha pod hríbmi, chodník k vchodu, terasa pri fasáde), vzadu sivá zámková dlažba (chodníky, parkovisko)
// v515: kaštieľ – presklený vstup z nádvoria (štít, pilier s hranou, sklá, dvere, lampy, lucerny, kvetináče) a všetky okná podľa fotiek
// v514: bočný vchod na južnom krídle kaštieľa (chodník od parkoviska končil v stene), zub na styku chodníkov pri rohu odstránený
// v513: čísla jamiek v zelených kruhoch v prehľade presne na strede (font shorthand zhadzoval line-height; text-box trim)
// v512: priečny chodník pred dlažbou nádvoria spája 3 chodníky pred vchodom
// v511: stredný chodník pred vchodom až k parkovisku, šikmé chodníky súmerne k nemu
// v510: 2 smreky pred vchodom kaštieľa posunuté z chodníka do trávnika (odkryť tvar chodníkov pred vchodom)
// v509: parkovisko a chodníky za kaštieľom obkreslené z Martinovho výrezu zhora (pás parkoviska + pruh pri živom plote, chodníky popred krídla)
// v508: chodníky za kaštieľom podľa Martinovho výrezu zhora (šikmo z rohov nádvoria, popred krídla, stredná spojka na parkovisko)
// v507: smreky za kaštieľom zelenšie (Martin)
// v506: chodníky za kaštieľom podľa šikmého záberu 2026 (rovný chodník pred krídlami, spojka z nádvoria, šikmo na ľavý koniec parkoviska; trávnik k parkovisku bez chodníka)
// v505: 3 smreky za kaštieľom podľa Martinovej fotky – skutočný strom (holý kmeň, poschodia konárov s prevísajúcimi chochlami, modrozelené), druh „s“ v apex.json trees
// v504: parkovisko bez medzier, výjazd a cesta von na V, betón ako chodníky, stromy zo snímky 2017
// v503: akadémia – živý plot z tují aj v hre z lib/species.js (rovnaký model a kolízia vozíka ako v prehľade; predtým kry h1–h3 bez kolízie)
// v502: chodníky okolo nádvoria + smreky podľa mapy.com 2017, parkovisko posunuté o 3 m do rámca snímky 2017
// v501: tuje (druh „tuja“) rovné – vetvy boli v jednej skrutkovici okolo kmeňa (2π/n na vetvu) → pokrivené stĺpy; teraz zlatý uhol (whorl)
// v500: za kaštieľom len 3 vysoké smreky (podľa Martinových fotiek), 54 odhadnutých stromov z v498 odstránených
// v499: výsledok jamky v hre viacerých hráčov bez textového bloku (remíza/údery/Spolu) – to isté ukazuje modrý sumár a scorekarta (airconsole/tvbridge.js patchRes)
// v498: parkovisko za kaštieľom podľa záberov mapy.com (rovné okraje pri radoch áut, ostrovček „HU“ so zvýšeným trávnikom, odbočka okolo okrúhleho ostrovčeka) + 61 stromov v parku pri parkovisku
// v497: tabule vzdialeností (metrovníky) a stoličky sa opäť lámu vozíkom – v472 zošmyknutie po prekážke odklonilo vozík skôr, než sa náraz započítal (lib/cart.js)
// v496: dvere baru otočené na druhú stranu – k cvičným greenom (clubhouse.barDoor 195°, Martin)
// v495: náraz vozíka do zaparkovaného/iného vozíka = opäť Martinova nahrávka (ako budova/strom), bez syntetického „tok-tok“ a cinkania palíc
// v494: parkovisko za kaštieľom podľa snímky 2023 (betón 3D), výjazd popri bielej budove na ulicu, cestičky do zadného nádvoria
// v493: dvere baru presunuté podľa Martinovej značky (clubhouse.barDoor 136°)
// v492: príjazdová cesta predĺžená po križovatku v obci, parkovací pruh pri ceste a parkovisko za kaštieľom
// v491: bar pod hríbom pri klubovni = dutý pult z latiek, miesto pre barmana, dvierka + zdvíhacia doska (otvoria sa pri priblížení / klikom)
// v490: chodník pre vozíky pri príjazdovej ceste ide samostatne za radom stromov, s cestou sa spája až pri parkovisku kaštieľa
// v489: studňa pri kaštieli má na otvore kovovú mrežu (tmavá šachta, rám, mriežka)
// v488: vozík sa nezasekne zadkom v stene prístrešku, požičaný vozík o 35 cm vpred (palice nepresahujú), kamera spredu kým sa vozík nepohne
// v487: do prístreškov sa dá zaparkovať (kolízia len zadná stena), zaparkované vozíky sa dajú odtlačiť nárazom prenajatého vozíka
// v486: prenájom vozíka štartuje presne na mieste zaparkovaného vozíka v prístrešku (ten zmizne); viac hráčov vezme predné vozíky v poradí od klubovne (4 hráči = 4 predné)
// v485: vozík sa už nezabára pri driving range (obtlač range ide presne po teréne), falošný bunker pri greene pri range zmazaný, strom posunutý z greenu
// v484: pivnica v násype a plechová kôlňa s haraburdím v parku pri akadémii (podľa Martinových fotiek), stromy pri nich vynechané
// v483: les medzi Kaštieľom a akadémiou preriedený (Martin: v skutočnosti menej stromov, len veľké košaté) – park v465 98→34, les akadémie 130→40, rozostup ≥ 9 m
// v482: bez zásekov po požičaní vozíka (bunkre prehľadu sa nestavajú všetky naraz, tieňovanie bunkra 4× rýchlejšie, TV tabuľka len pri zmene)
// v481: menej citlivé riadenie vozíka (krivka joysticku, menší uhol, pomalšie natáčanie)
// v480: počas rozohranej jamky (už odpálil) vozík neponúka „Vyskúšať jamku M“ inej jamky
// v479: tabuľka skóre na TV v štýle PGA TOUR (názov ihriska, pás s jamkou a parom, poradie, MENÁ, biely box so skóre, hráč na rade zlatý) – Martin.
// v478: hra (3d/index.html) sa po prevzatí novej verzie service workera už neobnoví uprostred jamky – predtým občas „sekla“ a jamka sa načítala znova (Martin).
// v477: po dohraní jamky skóre na TV len raz (tabuľka sa skryje pod oknom výsledku); 🔍/👁 má navyše pohľad „Celá jamka zhora“; tyčku lámu aj vozíky delenej TV a vlastná tyčka sa zlomí aj pri pomalej jazde (Martin).
// v474: žltý krúžok a šípka nad jamkou (šmyky/zlomená vlajka) plynulo zmiznú, keď je kamera bližšie ako ~25 m – jamku už vidno (Martin).
// v473: hra viacerých na TV – 1 správca hry 👑 (štart, jamky, prehľad, kvalita), hráč pri minimalizovaní/odpojení drží miesto 30 min a mobil sa sám pripojí, skóre (jamka + súčet voči paru, kto vedie) na TV aj mobile, stály pás „Na rade“, šípka + krúžok nad jamkou pri šmykoch/zlomenej vlajke (Martin).
// v472: vozík sa nezasekáva pri tribúne a Halfway (kolízie po dieloch, kĺzanie po stene, vyslobodenie); po schodoch tribúny sa dá vyjsť na pódium a z okraja zoskočiť; schody až po trávu (Martin).
// v471: minimapa na TV ukazuje loptičky aj vozíky VŠETKÝCH hráčov (farba + písmeno/číslo), oddiali sa, aby boli vidieť všetci (Martin).
// v470: zvuk kolies vozíka zreteľne podľa povrchu (cesta, tráva, piesok, voda, green); dopad vozíka = tupý dopad kolies bez cinkania (Martin).
// v469: po jamke bez potlesku (Martin: škrípavý zvuk po nahrávke jamky).
// v468: šípka na okraji obrazovky k vlastnej loptičke aj pri jazde vozíkom na delenej TV (každé okno k loptičke svojho hráča), ako v hre jedného hráča (Martin).
// v467: TV – žena predvolene červené odpalisko aj v hre viacerých (hráč na rade dostal odpalisko stránky = čierne), odpalisko sa dá v mobile zvoliť ručne
// v465: park pri Kaštieli (medzi prístreškami na vozíky, cestou k range a lesíkom akadémie) doplnený o 98 stromov podľa leteckej snímky – predtým tam bola prázdna tráva (Martin).
// v464: zvuk vozíka pri rýchlej jazde hrubší a nižší, bez pulzovania a počuteľnej slučky (Martin).
// v463: v jamke len jeden zvuk (nahrávka), bez ďalších zvukov odrazov/krúženia (Martin: zvláštny zvuk po zvuku jamky).
// v462: loptička v jamke rachotí o vložku/tyčku, krúži a točí sa (podľa Martinovho videa), kamera pri páde strmšie zhora.
// v461: vtáčia búdka na javore pri chodníku medzi jamkami 7 a 9 (podľa Martinovej fotky), v prehľade aj v hre (lib/courseobj.js, DATA.objects t:"birdbox").
// v460: tribúna bez bočného zábradlia (Martin).
// v459: tribúna – čelné zábradlie končí pri schodoch, pódium predĺžené na juh o 1,4 m so schodmi na konci, bez zábradlia tam , lamelový barový pult posunutý bližšie k stene , terasa na juh len po schody (Martin).
// v458: tribúna – schody vpredu (k divákom), bez južného bočného zábradlia a terasa na juh len ~2,5 m za pódium (Martin).
// v457: tribúna pri jamke 9/10 = javisko s mušľou podľa Martinových fotiek (čierne rebrá, béžový vnútrajšok, svietidlá, stožiar), pódium so zábradlím, lamelovým panelom a schodmi, oblúková drevená terasa na kopčeku.
// v456: občerstvenie Halfway pri green 9 / odpaliskách 10 podľa Martinových fotiek – zrubová chatka s hnedou plechovou škridlou, dvere, 2 menu, okienko, mriežka, okno, žalúzia, terasa z dlažby (rybia kosť) až k ceste, 2 sklenené stolíky, stohy stoličiek, zložený slnečník; cesta pri chatke posunutá podľa leteckej snímky.
// v419: TV – odpalisko podľa pohlavia aj keď profil príde počas jazdy, špendlík nad loptičkou každého hráča, nižší let (v410 zdvih len pri skutočnej hrane), kto odpálil, jazdí vozíkom, kým druhý odpaľuje; prevrátenie vozíka nárazom len zo svahu dolu.
// v417: zásah súperovej loptičky = +2 trestné rany kdekoľvek (nielen na greene), súperova loptička sa vráti na pôvodné miesto, hláška aj na mobile; marker loptičky aj pre hráča na rade a v hre jedného hráča (🪙 v hre aj na mobile, pri ďalšom pate sa loptička vráti).
// v416: vozík sa ničí omnoho pomalšie (~14 tvrdých nárazov, dym od ~8.), čelné sklo od nárazu praskne len keď silno dymí (inak len od loptičky); TV: zásah súperovej loptičky na greene patom z greenu = +2 trestné rany; loptičku na greene si hráč môže označiť markerom (mobil), na rade sa vráti.
// v415: delená TV – obloha sa centruje na kameru, ktorá práve kreslí (predtým na kameru druhého hráča → biela kupola nad horizontom, keď sa vozíky vzdialili).
// v412: vozík sa poškodzuje (dym, zničenie, tvrdý čelný náraz praskne sklo) aj pri náraze do budovy, stromu, tuje, stĺpa, plotu či steny – rovnaká škála ako náraz vozíkov; kry a pomalé ťuknutie nie.
// v411: náraz vozíka do vozíka už nezamrazí hru (od v399 bol kód nárazu omylom v komentári → chyba v snímke); ▶ Štart na TV = nová hra od klubovne (vozíky z minulej hry zabudnuté), požičanie vozíka vždy pri klubovni.
// v410: vždy všetky palice (aj na par 3 driver/3 drevo/hybrid); úder spod strmej hrany bunkra – výletový uhol sa zdvihne, aby loptička prešla ponad hranu (jamka 8 sa zasekávala).
// v409: vrátený vozík („↩ Vrátiť vozík“) → ďalší prenájom = nový, nepoškodený vozík (celé sklo) vždy pri klubovni, nie z poslednej polohy ani od greenu dohranej jamky; aj TV.
// v408: loptička a vozík podľa Club Car – čelo/strecha/zadok pevné, otvorené boky kabíny preletí; tvrdý zásah čelného skla = prasknuté sklo (vidno aj od volantu, ostáva do nového vozíka).
// v407: kamene na brehu jazier = kolízne telesá – loptička sa od nich odrazí podľa plôšky kameňa (nevyspytateľne), potom voda / tráva / ostane na kameni.
// v406: skúšanie jamky nie je viazané – vozíkom pri inej jamke „⛳ Vyskúšať jamku M“ (aj Vystúpiť tam), pôvodná jamka sa nedohráva; aj TV (jeden hráč).
// v400: TV sa po nasadení novej verzie uprostred hry neobnoví (predtým skok na začiatok s vozíkom).
// v399: vozík sa ničí pomalšie; viac sa poškodí ten, do ktorého niekto narazí (útočník ~3× menej).
// v398: poškodenie vozíka nárazmi do iného vozíka – dym, zničenie, nový vozík na začiatku jamky; tvrdý bočný náraz ľahšie prevráti.
// v397: prevrátený/utopený vozík na TV – „Nový vozík / Hrať pešo“ ako tlačidlá na mobile (aj v delenej TV).
// v396: TV hra viacerých hráčov – po odpale oboch jazdia naraz každý svojím vozíkom k svojej loptičke (delená TV v hre jamky).
// v395: html/js network-first (TV nemala zmiešané verzie); delená TV – „Vyskúšať jamku“ z mobilu, po jamke 2 vozíky od greenu.
// v394: TV lobby – minimapa neprekrýva QR; ?cart=2 štartuje vozíky až po ▶ Štart; „Požičať vozík“ počas delenej TV vráti vozík hráčovi bez vozíka.
// v393: TV hra viacerých hráčov – každý hráč má na jamke svoj vozík a jazdí k loptičke ako pri hre jedného (vozíky ostatných zaparkované, dá sa do nich naraziť).
// v392: delená TV – stromy už neblikajú (viditeľnosť stromov pre oba pohľady naraz).
// v391: delená TV pre 2 hráčov – každý svoj vozík a polovica obrazovky (jedna scéna, dve kamery), vozíky do seba fyzikálne narážajú (lib/cartduo.js); PC test ?cart=2 (WASD / šípky).
// v368: TV/projektor – prepínač kvality (Nízka = ~540 riadkov, bez tieňov, 30 fps; Stredná; Vysoká), na TV aj z mobilu (⚙); hlásenie „Chyba 3D“ ukáže, ktorý súbor sa nenačítal.
// v367: TV + mobil bez AirConsole – for-app/tv ukáže QR kód, mobil ho naskenuje (alebo for-app/m + 4-miestny kód) a ovláda hru (PeerJS/WebRTC).
// v366: krátky odkaz pre TV/projektor for-app/tv → AirConsole s hrou (+ upozornenie, keď sa prehliadač hlási ako mobil).
// v365: prototyp pre AirConsole – airconsole/screen.html (3D jamka na TV/PC) + airconsole/controller.html (mobil = úder, smer, palica, vozík); hra sa nemení.
// v364: vozík – predné sklo cez celú prednú konštrukciu (stĺpik po stĺpik, kapota po strechu), z pohľadu od volantu bez hrany.
// v363: vozík – predné sklo rovné (obdĺžnik naklonený ako stĺpiky, nie pootočený šikmo).
// v362: vozík – tretí pohľad od volantu (🎥 / C dokola: za vozíkom → z diaľky → od volantu, volant sa točí); prehľad/vozík – ostrý detail trávy a piesku zblízka (lib/grounddetail.js, ako v hre); čísla jamiek presne v strede krúžku.
// v361: prehľad/vozík bez zjednodušení – všetky stromy vždy v plnej verzii (bez LOD), bunkre ako 3D jamy s valom ako v hre, hustý pás stromov a hájiky akadémie ako v hre, ostrá zem na telefóne rovnako ako na počítači.
// v360: prehľad/vozík – všetko hneď: kôlne, patio a tribúna pri jamke 9, slnečník, kamene pri jazerách a trstina (lib/courseobj.js, spoločné s hrou); skutočné stromy sa pripravia hneď po otvorení prehľadu a ostrá zem okolo vozíka pri prenájme.
// v358: stoličky na terase pri klubovni sa dajú vozíkom alebo loptičkou prevrátiť a rozbiť – slabý náraz ju len zakníše/odsunie, stredný prevráti, silný rozbije na sedák, operadlo a nohy (lib/chairbreak.js; prehľad aj hra).
// v357: hra – nápoveda „Potiahni loptičku dole“ sa skryje, kým svieti správa (prekrývali sa); v hlavičke medzera medzi „277 m“ a „úder 1“.
// v356: text načítavania „Načítavam…“ (aj „Načítavam ihrisko/terén…“) nahradený „Zametám bunkre…“.
// v355: prehľad ihriska – tlačidlo 📼 Kolo nahradené 🚗 Vozík (prenájom, štart pri klubovni); vozík z hlavného menu a spodnej lišty odstránený.
// v354: „🚗 Prenajať si vozík“ – tlačidlo v hlavnom menu pod Apex Golf (3d/ihrisko.html?cart=1) a v lište prehľadu vedľa Hrať kolo (rent("club")).
// v353: tabule vzdialeností na driving range (50/100/150/200) sa po silnom náraze vozíka alebo zásahu loptičkou zlomia – stĺpiky sa nalomia pri zemi, doska sa prevráti a ostane ležať; slabý náraz tabuľou len zatrasie (lib/rangesigns.js).
// v414: 🗺️ prehľad počas jazdy + návrat do rozohranej jamky, „Vystúpiť a hrať“ dohrá rozohranú jamku, kvalitné vlajky všade (lib/flags.js), pešo na začiatku = jamka 1.
// v352: vozík zlomí každú vlajkovú tyčku na ihrisku (prehľad aj ostatné jamky v hre) – pahýľ ostane, vrch so zástavou leží; pomalý vozík tyčku vytlačí celú (lib/stickbreak.js).
// v351: terasa Garden roomu = ostrý pás tesne pri fasáde (predtým rozmazaná maľovaná plocha); chodník od križovatky sa na ňu plynulo rozšíri, oblúk bez čapice.
// v350: dávkovač loptičiek na driving range – po náraze vozíka alebo zásahu loptičkou z neho vypadne 3–6 loptičiek (lib/rangeballs.js).
// v349: vozík v hre jamky (napr. Akadémia) už nezastaví na okraji jamky – plynule pokračuje po celom areáli v prehľade na tom istom mieste.
// v348: chodník od križovatky pri kôlňach napojený na terasu Garden roomu (podľa fotky; predtým končil v tráve pri štíte).
// v347: bažanta vyplaší loptička / vozík len do 2 m od kríkov (predtým 6 / 40 / 12 m).
// v346: bažant je len jeden – po odlete sa v relácii už neukáže (ani na inej jamke / pri vozíku).
// v345: bažanta na Akadémii vyplaší aj vozík (v hre aj v prehľade); kód bažanta v lib/pheasant.js.
// v344: bažant na Akadémii už nebeží na green ani nezobe – vzlietne z kríkov a odletí preč od ihriska vpravo od greenu 1.
// v342: bažant na Akadémii presunutý do kríkov vpravo od greenu 1 (podľa Martina), vybehne aj pri dopade do 6 m a občas sám, keď loptička zastane blízko.
// v325: prehľad/vozík – stromy akadémie zblízka ako skutočné stromy (mali chýbajúci druh); zem už neostane čierna po strate GPU kontextu (iPhone); telefón max 1,5× rozlíšenie.
// v311: oprava – zatáčanie vozíka (šípky/◀ ▶/A D) nefungovalo od v310 (komentár pohltil riadok).
// v310: vozík aj v hre jamky – pri odpalisku „Vyskúšať jamku“, po údere jazda k loptičke; ~1,5× rýchlejší; skutočné palice v bagoch; klik na kaštieľ zavrie „Ďakujeme za hru“.
// v309: chodník od kôlní pri kaštieli plynulo pokračuje až k driving range (úsek pod stromami odhadnutý).
// v308: vozík rýchlejší (chodník 40 km/h), vjazd do bunkra (pretáča kolesá, lieta piesok), stopy aj na odpalisku a v bunkri, pri náraze do stromu padá lístie.
// v307: vozík – krajší (návrh Martin), rýchlejší, jazda cez green so stopami, voda s utopením, bez bielych čiar počas jazdy, vidno ho hneď pri prenájme.
// v306: prenájom golfového vozíka – klik na kaštieľ alebo vozíky v 3D prehľade → voľná jazda po celom ihrisku (lib/cart.js).
// v305: napojenia chodníkov – rampa k podchodu končí rovno, užšie sa k nej plynulo rozšíria; ostré Y-napojenia bez zúbkov.
// v304: krúžok pri loptičke aj cieľový krúžok pri ťahu presne na strede (okraj už neposúva stred doprava/dole).
// v303: odpalový krúžok podľa skutočného plátna (lišty Safari na iPhone), poloha až po umiestnení loptičky.
// v302: krúžok presne na loptičke aj pri nízko položenej loptičke; pri pustení sa ručička číta s ohľadom na oneskorenie dotyku (~70 ms), rovný ťah = rovný úder.
// v294: odpal začína na loptičke – potiahni ju dole do krúžku; stred krúžku = sila na cieľ (zelená), nižšie = červená, ďalej a rýchlejšia ručička; ručička beží až v krúžku; potiahnutie doprava = let doľava (ako prak).
// v292: náhľad celého ihriska ostrý aj zblízka – podklad sa dokresľuje po dlaždiciach (8–10 px/m, kosenie, okraje bunkrov), blízke stromy podľa skutočných druhov, vlajky na greenoch.
// v291: odpal podľa videa vzoru – ručička vychádza z 3D loptičky, stopa od 3D loptičky k potiahnutej, krátky ťah (~55–70 px), väčšia loptička, žiarivý krúžok pod ňou (pri sile na cieľ zelené oblúky), oblúk sa plynulo objaví a po údere chvíľu ostane.
// v290: odpal – kratší ťah dole, loptička ide aj trochu do strany, detailná loptička (jamky, lesk, tieň, APEX), krúžok sa už neplní: bočné oblúky a stopa sa zafarbia (žltá → zelená pri sile na cieľ).
// v289: nový odpal podľa vzoru – potiahni loptičku dole = sila, ručička po oblúku kmitá tým rýchlejšie, čím silnejšie potiahnutie; pustenie = úder (stred = rovno). Krúžok okolo loptičky zozelenie pri sile na cieľ. PC: myš alebo drž Space. Pat rovnako.
// v288: jamka 9/10 – križovatka chodníkov pri prístrešku spojená (Y ako na snímke), prístrešok s tmavou strechou + betónová plocha so stolmi, oblúková betónová tribúna s drevenými schodmi namiesto 3 bielych striech (mapy.com 2023).
// v287: po páde do vody sa hra spýta na každej jamke (drop pri vode / opakovať úder; dropovacia zóna len na 5, 8, 14, 15).
// v277: kolízie chodníkov – 11 falošných bunkrov na chodníkoch/ceste zmazaných (pás sa už neprerušuje), 20 stromov posunutých z chodníkov, príjazd pri odpaliskách 10 podľa snímky + chýbajúci chodník k nemu, predĺžené chodníky pri odpaliskách 4, 12, 14 (mapy.com 2023).
// v276: chodníky ako sieť – napojenia na os iného chodníka (bez čapíc a presahov), rozšírené ústie, voľné konce sa zúžia a stratia v tráve, betón navrch cez lemy (plynulé križovatky); zmazaný duplicitný chodník pri clubhouse.
// v275: oválne odpaliská bez kruhových vložiek (kruh len pre pads mimo teeboxov), tvary odpalísk jamiek 1 a 2 podľa mapy.com; malé tlačidlá kamery aj pri mierení (PC).
// v274: jamka 18 Báč podľa mapy.com – 5 odpalísk (ovály v strednom stĺpci, dĺžky = karta), green ~2 m severnejšie, fairway mimo brehu rybníka, bunkre posunuté ~2 m, chodník pri odpaliskách.
// v273: jamka 17 – zmazaný úzky pás „fairwayu“ k odpaliskám (podľa Martina nie je fairway).
// v272: jamka 17 Báč podľa mapy.com – 3 odpaliská (severná okrúhla, ľadvinka, JV okrúhla), green s horným lalokom, bunkre posunuté ~2 m, fairway pred greenom, koniec chodníka, kríky a borovice vpravo, falošné bunkre zmazané.
// v271: jamka 16 Báč podľa mapy.com – 5 odpalísk pri strednom chodníku, fairway okolo lalokového bunkra, bunkre posunuté ~2 m (podľa snímok), chýbajúce chodníky, kríky pri rybníku.
// v270: jamka 15 Báč podľa mapy.com – 5 odpalísk (otočka s vozíkom), green, fairway medzi rybníkmi, bunkre, chodníky, drevená chatka s červenou strechou, kríky.
// v269: jamka 14 Báč podľa mapy.com – 5 odpalísk pri chodníku, green (hruška), fairway pri rybníku, bunkre pri greene.
// v268: jamka 13 Báč podľa mapy.com – odpaliská, green, fairway, bunkre, chodníky a rad stromov pri poli.
// v267: jamky sa otvárajú z cache hneď (aj pri slabom signáli na ihrisku); nová verzia sa na pozadí overí a uloží na ďalšie otvorenie.
// Pri novej verzii (zmena CACHE) sa appka stiahne nanovo; veľké dáta terénu sa len overia voči starej kópii (stiahnu sa iba zmenené).
// v312: vozík podľa Club Car z ihriska – biely, sivý nárazník a prahy, tmavé stĺpiky strechy, biele sedadlo, biele disky.
// v315: loptička sa odrazí od idúceho aj zaparkovaného vozíka, pomalým vozíkom ju vieš potlačiť (bez trestu; voda/mimo → späť).
// v317: chodník od kôlní pri clubhouse k jamke 1 (popri kôlni cez lesík, odbočka ku križovatke pri odpaliskách 10) podľa snímky Eurosense.
// v318: vozík rýchlejší (90 chodník / 68 tráva), skok (SKOK / J), prevrátenie v ostrej zákrute, na strmom svahu či po tvrdom dopade (nový vozík pri klubovni alebo pešo); nízka loptička prejde popod vozík, zastavia ju len kolesá.
// v319: náklon vozíka sa dá vyrovnať zatočením opačne (ukazovateľ náklonu), kolíky na všetkých odpaliskách (vozík cez ne nadskočí), skok aj medzerníkom.
// v320: tlačidlo skoku preč (medzerník = brzda), vozík odletí len prirodzene z hrebeňa kopca vo vysokej rýchlosti; „Hrať kolo“ rovno s vozíkom.
// v321: vozík sa po dopade odrazí ako loptička (podľa povrchu, odrazy slabnú), pruženie dosadne.
// v322: vozík po dopade neodskakuje – náraz zachytí pruženie (realistická fyzika).
// v323: vozík – po prevrátení „pešo“ = hra jamky (nie prehľad), menej odlepovania z kopcov (len prudký hrebeň, nie hneď po dopade), podchod pod cestou s rovným dnom a stenami, strom z hlavnej cesty preč.
// v324: pri jazde vozíkom ponuka „Vyskúšať jamku N“ kdekoľvek na ploche jamky (koridor odpalisko → zlom → green), nielen pri odpalisku.
// v326: pri jazde vozíkom šípka na okraji obrazovky k loptičke (keď nie je v zábere) so vzdialenosťou.
// v327: prevrátený vozík vo vode čľapne a klesne ku dnu (Utopený vozík, nový / pešo).
// v328: podchod pod cestou – terén v koridore zarovnaný (rovné dno, hladké rampy), most = úroveň cesty, steny pevné, poistka pri zaseknutí vozíka; vozík v hre jamky vždy (aj pri priamom spustení jamky).
// v329: krúžok okolo vzdialenej loptičky (kde dopadla) výraznejší.
// v330: krátky úder pešo, po utopení nový vozík na odpalisku, vozík zlomí tyčku.
// v331: namiesto krúžku okolo vzdialenej loptičky šípka zhora (pri priblížení zmizne).
// v332: šípka nad loptičkou len pri jazde vozíkom, tenký obrys bez výplne.
// v333: zlomená tyčka na zemi – loptička sa od nej odrazí, vozík ju odtlačí.
// v334: šípka nad loptičkou plynulo zmizne, keď je vozík bližšie ako ~20 m.
// v335: zlomená tyčka pri jamke neblokuje loptičku (dá sa trafiť do jamky).
// v336: loptička prejde popod zlomenú tyčku, odrazí sa len od špičky a zástavy.
// v338: stopy vozíka (piesok, green, odpalisko) ostávajú aj po vystúpení, 6000 odtlačkov.
// v339: tyčka v strede jamky až na dno, zvislý pahýľ so zubatým lomom, loptička sa pri páde niekedy zatočí okolo tyčky.
// v340: tyčka (aj zlomený pahýľ) viditeľná vnútri jamky až po dno.
// v341: automat na loptičky na driving range presunutý do stredu línie, hneď za podložky, a zmenšený (podľa snímky).
// v359: pri jazde vozíkom (prehľad ihriska) sa zobrazujú aj živé ploty z tují (18-ka aj akadémia) a kríky akadémie vrátane kríkov pod hájikmi – ako v hre.
// v370: adresa bez lomky (for-app/tv → tv/) – GitHub presmeruje; presmerovaná odpoveď sa nesmie vrátiť navigácii (net::ERR_FAILED na projektore) ani uložiť do cache
// v401: TV – po štarte najprv každý na vozíku; kto vystúpi, hneď hrá (druhý ďalej šoféruje); skóre počas jamky; vozíky na ďalšej jamke tam, kde ostali; zrážky vozíkov pri nízkych fps
// v404: jamka 9 – odstránené 4 falošné stromy na fairwayi a 1 pri jazere (bez opory v leteckej snímke 2023)
// v420: zvuky hry (3d/lib/sfx.js – Web Audio, syntéza bez súborov), vypínač 🔊 v hornej lište, na TV mobil vibruje
// v421: zvuk na iPhone aj v tichom režime (audioSession playback)
// v422: elektrický zvuk vozíka (aj v stoji jemné bzučanie), syčanie pri dyme, prevrátenie = plast + sklo, hlasnejší úder a dopad (počuť aj z mobilu), bez vtákov, bez chipu obtiažnosti
// v423: zvuk vozíka = Martinova nahrávka elektrického vozíka (3d/snd/cart-loop.wav), výška/hlasitosť podľa rýchlosti
// v424: zvuk vozíka podľa povrchu (betón, tráva, green, odpalisko, piesok, voda, let), motor živo kolíše, hrbole a prechody
// v425: oprava – vozík sa nehýbal (komentár v cart.js pohltil kód pohybu)
// v426: odpal drivera = Martinova nahrávka (9 rôznych odpalov, 3d/snd/driver-hits.wav)
// v427: odpal železami a wedgami = Martinova nahrávka (10 odpalov, 3d/snd/iron-hits.wav)
// v428: pád loptičky do jamky = Martinova nahrávka (3d/snd/cup.wav)
// v429: pat = Martinova nahrávka (3d/snd/putt.wav)
// v430: dopad loptičky na betón/cestu/kameň = Martinova nahrávka (3d/snd/hard-bounce.wav)
// v431: pád loptičky do vody = Martinova nahrávka (3d/snd/water.wav)
// v432: dopad loptičky na trávu a green = Martinova nahrávka (3d/snd/turf.wav), green tlmenejší
// v439: odpal z piesku = Martinova nahrávka (3d/snd/sand-hit.wav)
// v433: nový zvuk vozíka (Martinova nahrávka el. golf cart Free), bez hučania
// v434: vlastný zvuk elektrického vozíka – tichý motor, hlavne kolesá podľa povrchu (škáry na betóne, šuchot trávy, chrumkanie piesku, čľapot), bez nahrávky
// v435: vozík znie ako elektromobil (mäkký plynulý tón, bez šumu „vysávača“), tichšie jemné kotúľanie loptičky
// v436: zvuk aj v tichom režime iPhonu, auto-obnova zvuku (vypínal sa po jamke), tichšie kotúľanie, náraz do vozíka = plech / plexisklo, motor vozíka ako elektromotor
// v583: smer úderu určuje len ručička – vľavo = vľavo, stred = rovno, vpravo = vpravo
// v709: hole in one zase vzácne – aj zelený stred má malú odchýlku na stranu ručičky
// v752 (Martin 2.1.): ruky sa pri držaní palice neprelínajú (stance.js), plešina v účesoch, žmurknutie a úsmev pri výbere postavy (liveface.js), rovná predná časť trička pod zipsom (front.js), jemnejšie brušné svaly, kratšie manžety
// v753 (Martin 2.1.): ľavé zápästie pri držaní palice oboma rukami takmer rovné (stance.js)
// v754 (Martin 2.1.): úchop oboma rukami podľa jeho fotky – prsty tesne vedľa seba, pravá ruka hneď pod ľavou, ruka sa neponára do sukne (stance.js)
// v756 (Martin 2.1.): akadémia načíta vždy celé ihrisko – zem okolo jamky sa predtým nekreslila (fairwaye, greeny, bunkre, jazerá, objekty), vozíkom sa dá prejsť až na 18-ku
// v757 (Martin 2.1.): kruhové náušnice prechádzajú lalôčikom (looks.js), za uchom bez svetlých úlomkov (ears.js), zadný šev dámskych nohavíc bez „dierky“ (trousers.js), tričko na zips bez farebných dielov (shirts.js)
const CACHE = "for-v757";
const CORE = ["./", "index.html", "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-192.png",
  "leaflet/leaflet.css", "leaflet/leaflet.js",
  "3d/", "3d/index.html", "3d/ihrisko.html",
  "3d/lib/three.module.min.js", "3d/lib/OrbitControls.js", "3d/lib/pcnav.js", "3d/lib/species.js", "3d/lib/sandstore.js",
  "3d/lib/areal.js", "3d/lib/roof.js", "3d/lib/carthit.js", "3d/lib/rakepaint.js", "3d/lib/teeth.js", "3d/lib/mimic.js", "3d/lib/liveface.js", "3d/lib/front.js", "3d/lib/seat.js", "3d/lib/shoes.js", "3d/lib/pattern.js", "3d/lib/trousers.js", "3d/lib/hats.js", "3d/lib/textfont.js", "3d/lib/shirts.js", "3d/lib/belts.js", "3d/lib/face.js", "3d/lib/muscle.js", "3d/lib/eyewear.js", "3d/lib/ears.js", "3d/lib/sky.js", "3d/lib/clubhouse.js", "3d/lib/golfbag.js", "3d/lib/steerwheel.js", "3d/lib/glassrefl.js", "3d/lib/treeshapes.js", "3d/lib/cart.js", "3d/lib/golfer.js", "3d/lib/wave.js", "3d/lib/handshake.js", "3d/lib/looks.js", "3d/lib/wardrobe.js", "3d/lib/hair.js", "3d/lib/hairf.js", "3d/lib/hairm.js", "3d/lib/beard.js", "3d/lib/badword.js", "3d/lib/polo.js", "3d/lib/stance.js", "3d/lib/percam.js", "3d/lib/clubs.js", "3d/lib/teepeg.js", "3d/lib/rangegame.js", "3d/lib/rangemulti.js", "3d/lib/bonk.js", "3d/lib/impatient.js", "3d/lib/cheer.js", "3d/lib/drinks.js", "3d/lib/rangeclick.js", "3d/lib/rangebasket.js", "3d/lib/brand.js", "3d/lib/pheasant.js", "3d/lib/rangeballs.js", "3d/lib/rangesigns.js", "3d/lib/rangeset.js", "3d/lib/stickbreak.js", "3d/lib/chairbreak.js", "3d/lib/breakall.js", "3d/lib/rope.js", "3d/lib/rakes.js", "3d/lib/well.js", "3d/lib/courseobj.js", "3d/lib/grounddetail.js", "3d/lib/coursemap.js", "3d/lib/fence.js", "3d/lib/cartduo.js", "3d/lib/flags.js", "3d/lib/sfx.js", "3d/lib/skin.js", "3d/menu-bg.jpg", "3d/fonts/figtree-latin-wght-normal.woff2", "3d/fonts/figtree-latin-ext-wght-normal.woff2", "3d/lib/splitlay.js", "3d/lib/bunkertrace.js", "3d/lib/houses.js", "3d/lib/cosa.js", "3d/lib/rangepin.js"];
// dáta ihriska a terénu (spolu ~3 MB) – stiahnu sa vopred pri inštalácii, aby ďalšia jamka nečakala na sieť
const DATA = ["3d/apex.json", "3d/akademia.json", "3d/areal-ter.json", "3d/apex-ter-n.json", "3d/apex-ter-s.json", "3d/borsa.json", "3d/borsa-ter.json", "3d/borsa-areal-ter.json", "3d/models/golfer.bin", "3d/models/golfer.jpg", "3d/models/golferka.jpg", "3d/signs/lo.jpg"];
const key = u => { const x = new URL(u, self.registration.scope); x.search = ""; x.hash = ""; return x.href; };
// stiahnuť / overiť zo siete do cache c; old = doterajšia kópia – ak sa súbor nezmenil (rovnaký ETag), použije sa tá (bez prepisovania)
// v614: zápis do cache nesmie zablokovať ani zhodiť načítanie (plné úložisko iPhonu: Apex išiel z cache, nová Hrubá Borša sa nenačítala nikdy).
// keep(p) = zápis dobehne na pozadí a súbor sa vráti hneď; bez keep sa na zápis čaká (inštalácia), najviac 10 s
const fresh = (c, u, old, keep) => fetch(new Request(u, { cache: "no-cache" })).then(r => {
  if (!c || !r.ok || r.type !== "basic" || r.redirected) return r;
  const et = r.headers.get("etag"), same = old && et && et === old.headers.get("etag"), copy = same ? null : r.clone();
  const put = (async () => { if (!same) return c.put(key(u), copy); if (!await c.match(key(u))) return c.put(key(u), old); })().catch(() => {});
  if (keep) { keep(put); return r; }
  return Promise.race([put, new Promise(f => setTimeout(f, 10000))]).then(() => r); });
// v686: hneď po nasadení mohol server vydať ešte starú kópiu niektorého skriptu (nové looks.js + starý golfer.js = hráč bez šiltovky) – skripty sa preto pýtajú s číslom verzie
const fr = u => /\.js$/.test(u) ? u + "?v=" + CACHE : u;
const chk = new Map();   // kedy sa súbor naposledy overoval (pri každom otvorení jamky stačí raz za 2 min)
const oldCopy = async u => { for (const k of await caches.keys()) if (k !== CACHE) { const r = await (await caches.open(k)).match(key(u)); if (r) return r; } return null; };
self.addEventListener("install", e => {
  // inštalácia beží, kým appku ešte obsluhuje stará verzia – nič nečaká. Appka sa stiahne nanovo,
  // dáta terénu sa len overia voči starej kópii (stiahnu sa iba zmenené)
  e.waitUntil(caches.open(CACHE).then(c => Promise.all([...CORE.map(u => fresh(c, fr(u))),
    ...DATA.map(async u => { const o = await oldCopy(u); try { await fresh(c, u, o); } catch (er) { if (o) await c.put(key(u), o).catch(() => {}); } })]))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== "GET" || u.hostname.includes("arcgisonline")) return;
  if (u.origin !== location.origin) {   // cudzie zdroje: sieť, pri výpadku cache
    e.respondWith(fetch(req).catch(() => caches.match(req)));
    return;
  }
  // v383: TV režim (ovládač mobilu, most TV↔mobil, krátke odkazy) vždy najprv zo siete – inak po nasadení bežala na TV a na mobile rôzna verzia
  // v395: aj stránky a skripty hry (html/js) najprv zo siete – na TV bežal nový most s starou hrou (zmiešané verzie); veľké dáta (terén, obrázky) ostávajú z cache
  if (/\/(airconsole|m|tv)\//.test(u.pathname) && !/\/lib\//.test(u.pathname) || req.mode === "navigate" || /\.(html|js)$/.test(u.pathname) && !/three\.module|OrbitControls/.test(u.pathname)) {
    e.respondWith(fetch(new Request(fr(req.url), { cache: "no-cache" })).then(r => { if (r.ok && !r.redirected) { const rc = r.clone(); caches.open(CACHE).then(c => c.put(key(req.url), rc)).catch(() => {}) } return r.redirected && req.mode === "navigate" ? Response.redirect(r.url, 302) : r })
      .catch(() => caches.match(key(req.url)).then(r => r || Response.error())));
    return;
  }
  // vlastné súbory: hneď z cache, zároveň na pozadí overiť novú verziu (stale-while-revalidate); prvýkrát zo siete
  const nav = r => r && r.redirected && req.mode === "navigate" ? Response.redirect(r.url, 302) : r;
  const keep = p => { try { e.waitUntil(p); } catch (_) {} };
  e.respondWith(caches.open(CACHE).catch(() => null).then(async c => {
    const hit = c && await c.match(key(req.url)).catch(() => null);
    if (hit) { const k = key(req.url), t = Date.now();
      if (!(t - (chk.get(k) || 0) < 120000)) { chk.set(k, t); e.waitUntil(fresh(c, req.url, hit).catch(() => {})); }
      return nav(hit); }
    return fresh(c, req.url, null, keep).then(nav).catch(() => caches.match(key(req.url)).then(r => nav(r) || Response.error()));
  }));
});

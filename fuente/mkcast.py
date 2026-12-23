import json
C=[]
def c(id,name,band,power,home,body,outfit,vox,lines,**k):
    C.append(dict(id=id,name=name,band=band,pw=power,home=home,body=body,o=outfit,v=vox,l=lines,**k))
F='female'
# o: suit, top/bot colores, sh zapatos, hair, hc color pelo, mou, bea, brow, skin, sc tono piel, hat, gla, extra
# ---- EL COMANDO
c('lily','El Capo Lily','El Comando','mando','cortijo',dict(age=.33,mus=.62,wt=.62,h=.56,t={'head/head-square':.5}),
  dict(s='ms1',top='#17181c',bot='#2a2c33',sh='sh3',hair='h2',hc='#1b1310',bea=1,skin='sk_my',sc='#f2d3bd',cigar=1),[.75,.95],
  ['¡En Mistery mando yo!','Somos inmortales, hombre.','Ya hablaré en serio contigo mañana o pasao.','La familia es lo primero.'])
c('randy','Randy Manteka','El Comando','vision','cortijo',dict(age=.36,mus=.55,wt=1.0,h=.86,t={'stomach/stomach-tone-decr':1,'stomach/stomach-pregnant-incr':.95,'measure/measure-waist-circ-incr':.75,'measure/measure-hips-circ-incr':.55,'measure/measure-thigh-circ-incr':.6,'measure/measure-upperarm-circ-incr':.6,'torso/torso-scale-depth-incr':.5,'torso/torso-scale-horiz-incr':.35,'measure/measure-bust-circ-incr':.3,'measure/measure-neck-circ-incr':.5,'head/head-fat-incr':1.0,'head/head-round':.7,'neck/neck-double-incr':.8,'cheek/l-cheek-volume-incr':.7,'cheek/r-cheek-volume-incr':.7}),
  dict(s='ms6',top='#d33b2c',bot='#3d4f6e',sh='sh5',hair='h4',hc='#241811',bea=1,skin='sk_my',sc='#f5d2ba'),[.55,.95],
  ['¡Corred!','¡Ay omaíta de mis entrañas!','Donde hay grasa mejor te lo pasas.','Tú eres un león, niño.'])
c('blacky','Blacky','El Comando','fuerza','cortijo',dict(age=.3,mus=.72,wt=.52,h=.6),
  dict(s='ms4',top='#20242b',bot='#7d8aa0',sh='sh5',hair='h4',hc='#120d0b',bea=1,skin='sk_my',sc='#e6bfa5'),[.8,1],
  ['¡Segundones!','Valiente chivato.','Esta noche me bebo mi primer cubata del verano.','¡A mí que me aguante!'])
c('vary','Vary "El Colitas"','El Comando','correr','cortijo',dict(age=.28,mus=.6,wt=.32,h=.58),
  dict(s='ms2',top='#2f7d5b',bot='#5e7396',sh='sh5',hair='hpo',hc='#2b1c12',skin='sk_my',sc='#efcbb0'),[1,1.05],
  ['Ojú, ojú.','Mañana quiero entrenar por los carriles.','¡Y nuestras familias qué!','Ya veremos la manera de escapar.'])
c('saky','Saky','El Comando','correr','cortijo',dict(age=.12,mus=.75,wt=.42,h=.4),
  dict(s='ms4',top='#f2c230',bot='#3c5072',sh='sh5',hair='h3',hc='#2c1b11',skin='sk_my',sc='#f3cfb6'),[1.15,1.1],
  ['¡Que se jodan, primo!','¿Qué pasa, chavales?','Me la suda, en verdad.','¡Por fin, primo!'])
c('franky','Franky "Lagartijo 1"','El Comando','corona','cortijo',dict(age=.1,mus=.45,wt=.42,h=.55),
  dict(s='ms3',top='#4f8f3c',bot='#6a6f63',sh='sh5',hair='h4',hc='#3a2415',cap='#2d6b35',skin='sk_my',sc='#f4d3bd'),[1.1,1.05],
  ['¡Ahora se va a enterar la gente de quién soy yo!','¡Te voy a dar un carajo!','Casco no, corona.','¡Cómo cruje este bicho!'])
c('alber','Alber Tito','El Comando','sigilo','ensaimada',dict(age=.42,mus=.4,wt=.86,h=.45,t={'stomach/stomach-pregnant-incr':.4,'head/head-round':.6}),
  dict(s='ms1',top='#8c9fb4',bot='#4a4038',sh='sh1',hair='h2',hc='#4a3626',mou=1,skin='sk_mm',sc='#f3cdb6'),[.95,.95],
  ['¡Que estoy harto de aventuras!','Yo no soy ningún hombre blandengue.','Este es mi último baile.','Me ha entrao un apretón.'])
c('estresy','Estresy Brenes','El Comando','mando','cortijo',dict(g=F,age=.28,mus=.5,wt=.45,h=.55),
  dict(s='fs1',top='#b13b6a',bot='#33486b',sh='sh5',hair='hlo',hc='#2a1710',skin='sk_fy',sc='#f3d2be'),[1.35,1.05],
  ['Estamos ya hartas de vuestras historias.','Cuando no es una cosa es la otra.','¡La coronita de las narices!'])
# ---- VEGADORES Y CEREALIA
c('caballo','Caballo (Papaolo)','Los Vegadores','coz','cerealia',dict(age=.62,mus=.72,wt=.55,h=.68,t={'head/head-scale-vert-incr':.9,'chin/chin-height-incr':.7}),
  dict(s='mw1',sh='sh1',hair='h1',hc='#6d5a48',skin='sk_mm',sc='#f2c9af'),[.6,.85],
  ['Muchachooo.','¡Iiiiih, que me pongo a galope!','A mí el cuerpo me pide guerra, niño.','¿Quieres nabo fresco?'])
c('mariqui','Mariqui','Los Vegadores','curar','cerealia',dict(g=F,age=.22,wt=.45,h=.55),
  dict(s='fd2',top='#7bbf6a',sh='sh1',hair='hbun',hc='#c79a55',skin='sk_fy'),[1.4,1],['Tú sabe.','Bueno venga, me da igual.','¡Empanada de champiñones!'])
c('vega','Vega','Los Vegadores','curar','cerealia',dict(g=F,age=.15,wt=.4,h=.5),
  dict(s='fs2',top='#e7e0c8',bot='#5b7a3a',sh='sh5',hair='hcu',hc='#6b3a1f',skin='sk_fy',sc='#f7dccb'),[1.5,1.05],['¡Mucha suerte, papi!','Hemos madurado, nena.'])
c('dorotea','Doña Dorotea','Los Vegadores','grito','ensaimada',dict(g=F,age=.7,wt=.78,h=.42),
  dict(s='fe1',top='#7a2d58',bot='#2b2430',sh='sh3',hair='hbun',hc='#8a5f3c',skin='sk_fm'),[1.15,1.1],['¡Que te calles, coño!','¡Ay omaíta de mis entrañas!','¡Desagradecidas!'])
c('xavi','Xavi del Pub','Los Vegadores','quimica','cerealia',dict(age=.3,wt=.35,h=.6),
  dict(s='ms5',top='#3a4a3c',bot='#58504a',sh='sh1',hair='h1',hc='#23170f',gla=1,skin='sk_my'),[.95,1],['¡Mira que te advertimos!','Siempre a su servicio, majestad.'])
c('ruly','Ruly del Pub','Los Vegadores','quimica','cerealia',dict(age=.22,wt=.4,h=.5),
  dict(s='ms3',top='#7a5a2a',bot='#3a4358',sh='sh5',hair='h3',hc='#59351b',skin='sk_my'),[1.05,1],['¡Esos macarras se han reído de ti!','Tenemos novedades.'])
# ---- RIO, SELVA E ISLAS
c('tono','Toño el Barquero','El Mamazo y las islas','barco','casatono',dict(age=.55,mus=.6,wt=.6,h=.5),
  dict(s='mw1',sh='sh1',skin='sk_mm',sc='#f0c2a4'),[.85,.95],['¡Los patitos no, shico!','Yo soy de los primitos, shico.','¡Te cogí, shicooo!'])
c('pelito','Pelito Meado','El Mamazo y las islas','mono','pelito',dict(age=.08,mus=.55,wt=.25,h=.42,t={'ears/l-ear-scale-incr':1,'ears/r-ear-scale-incr':1,'mouth/mouth-scale-horiz-incr':.8}),
  dict(s='sj',bot='#6b5436',hair='hcu',hc='#4b2b14',skin='sk_my',sc='#e2b593',plume=1),[1.3,1.1],['¡Hostia, qué peazo monte!','Os debo una y gorda.','¡Si sois mis ídolos!'])
c('horacio','Horacio el Orangután','El Mamazo y las islas','mono','pelito',dict(age=.45,mus=.95,wt=.9,h=.5,t={'stomach/stomach-pregnant-incr':.6,'torso/torso-scale-horiz-incr':.8,'torso/torso-scale-depth-incr':.8,'measure/measure-upperarm-circ-incr':.7,'mouth/mouth-scale-horiz-incr':1,'mouth/mouth-scale-vert-incr':1,'head/head-scale-horiz-incr':1,'nose/nose-scale-horiz-incr':1,'nose/nose-volume-decr':1,'forehead/forehead-scale-vert-decr':1,'cheek/l-cheek-volume-incr':1,'cheek/r-cheek-volume-incr':1,'armslegs/l-lowerarm-scale-vert-incr':1,'armslegs/r-lowerarm-scale-vert-incr':1,'armslegs/l-upperarm-scale-vert-incr':1,'armslegs/r-upperarm-scale-vert-incr':1}),
  dict(ape='#a4501c',s='sj',bot='#4a5a33',hair='h1',hc='#a4501c',bea=1,skin='sk_mo'),[.45,.85],['¡Horacio, me llamo Horacio!','Será un placer acompañaros.','Culmínalo, no tengas piedad.'])
c('matilde','Matilde la Orangutana','El Mamazo y las islas','mono','pelito',dict(g=F,age=.5,mus=.6,wt=.85,h=.35,t={'mouth/mouth-scale-horiz-incr':1,'mouth/mouth-scale-vert-incr':1,'nose/nose-scale-horiz-incr':1,'nose/nose-volume-decr':1}),
  dict(ape='#8c3f16',s='fb1',top='#d0586a',hair='hlo',hc='#8c3f16',skin='sk_fo'),[.9,.95],['¡Pelitooo, a comer!','Qué orgullosa estoy de mi niño.'])
c('topo','El Topo de la Charca','El Mamazo y las islas','bichos','charca',dict(age=.45,mus=.75,wt=.45,h=.6),
  dict(s='camo',vest='#5a5136',hair='hpo',hc='#6f5a3c',bea=1,hat='fhat',skin='sk_mm',sc='#eebb98'),[.7,1.05],['Aquí estamos en tierra de nadie.','¡No te muevas, niño!','Te he salvado la vida, atontao.'])
c('kuki','Big Kuki','El Mamazo y las islas','fuerza','isla',dict(age=.35,mus=.8,wt=.9,h=.7,t={'measure/measure-waist-circ-incr':.4,'head/head-scale-horiz-incr':.9,'head/head-scale-depth-incr':.6,'head/head-fat-incr':.7}),
  dict(s='camo',vest='#7c1f22',hair='h4',hc='#1c1410',bea=1,hat='band',skin='sk_mm',sc='#f3cbb0'),[.5,.9],['Mi querida Lusy...','¡Será un placer!','No me aguanta ni la tripulación.'])
c('lusy','Lusy','El Mamazo y las islas','guantazo','isla',dict(g=F,age=.2,mus=.6,wt=.35,h=.6),
  dict(s='tank',top='#cc2f45',pants='sj',bot='#c9c2b4',sh='sh5',hair='hlo',hc='#e6c77a',skin='sk_fy',sc='#f8ddcc'),[1.4,1.1],['¡Chulo, bajuno de mierda!','¡Eso lo decido yo sola!','Yo he dicho basta.'])
c('falky','Falky','El Mamazo y las islas','barco','atolon',dict(age=1,mus=.45,wt=.4,h=.5),
  dict(s='camo',vest='#c8bda1',hair='hlo',hc='#d9d6cf',bea=2.4,skin='sk_mo',sc='#f0c6aa'),[.65,.8],['¡Que gracias ni gracias!','Eah, es que no aprenderé nunca.','¿No os gustaba la flama?'])
c('chaky','Chaky, la de los dragones','El Mamazo y las islas','dragon','atolon',dict(g=F,age=.6,mus=.5,wt=.42,h=.55),
  dict(s='coat',hair='hlo',hc='#f2ecd9',skin='sk_fm',sc='#f7e0d2'),[1.25,1.05],['¡Dracaris!','¡Aquí mando yo ahora!','¡Candela, candelaaa!'])
# ---- AEROPUERTO / TIERRA
c('jefa','La Jefa de la BdE','Los de la BdE','volar','aeropuerto',dict(g=F,age=.42,wt=.42,h=.58),
  dict(s='fe1',top='#1f3d5c',bot='#20242c',sh='sh3',hair='hbob',hc='#5b2f1c',gla=1,skin='sk_fm'),[1.2,1.1],['¡A todos los indicativos, es la hora!','¡Subid conmigo, mamones!','¡Me tenéis harta!'])
c('piloto','El Piloto','Los de la BdE','volar','aeropuerto',dict(age=.4,wt=.55,h=.5),
  dict(s='ms5',top='#4a3a26',bot='#4d5a3a',sh='sh3',hair='h1',hc='#17100c',gla=1,skin='sk_mm'),[.9,1.05],['A mí me da igual quién vaya.','Siéntate ya, niña, que estamos llegando.'])
c('toni','Toni R. "Pepino"','Los de la BdE','volar','aeropuerto',dict(age=.35,wt=.62,h=.45),
  dict(s='ms4',top='#f6d313',bot='#274b9c',sh='sh5',hair='h4',hc='#1f150f',skin='sk_mm'),[1.05,1.1],['Esta tarde libraba yo, jefa.','¿Tú eres muy grande pa tener tanto miedo, no, picha?'])
c('ara','Ara, la prima','Los de la BdE','quimica','feria',dict(g=F,age=.18,mus=.55,wt=.35,h=.6),
  dict(s='fp1',top='#f0efe9',bot='#1b1b20',sh='sh5',hair='hcu',hc='#1a100b',skin='sk_fy',sc='#e6b898'),[1.35,1.1],['Yo me apunto a un bombardeo.','¡No hay coño!','Tengo armas secretas.'])
c('romano','Romano 5.0','Los de la BdE','laser','feria',dict(age=.5,mus=.78,wt=.45,h=.62,t={'chin/chin-prominent-incr':.7}),
  dict(s='ms4',top='#101114',bot='#24252b',sh='sh3',hair='h1',hc='#5d5852',robot=1,skin='sk_mm',sc='#efbf9f'),[.55,.9],['¡Vidaaa!','Yo no soy rencoroso.','Esnifa vida.'])
c('chuky','El Chuky','Los de la BdE','musica','feria',dict(age=.4,wt=.5,h=.5),
  dict(s='me1',top='#e9e4da',sh='sh3',hair='h3',hc='#0f0b0a',skin='sk_mm'),[1,1],['¡Algún día me veréis en grandes escenarios!','Yo prefiero cantar solo.'])
# ---- CENTAUROS Y ESCOLTAS
c('churumbel','Churumbel','Los Centauros','guantazo','chabolo',dict(age=.25,mus=.55,wt=.85,h=.45),
  dict(s='vest',vest='#d9d4c8',pants='camo',hair='h4',hc='#0d0a08',bea=1,skin='sk_my',sc='#e6b594'),[.8,1.1],['¡Puuum!','¡Os vuelo la cabeza!','Tranquilitos.'])
c('davilito','Davilito','Los Centauros','coz','chabolo',dict(age=.3,mus=.35,wt=.05,h=.5,t={'nose/nose-scale-vert-incr':1,'nose/nose-scale-depth-incr':1}),
  dict(s='tank',top='#16171a',pants='camo',hair='h2',hc='#a3402a',skin='sk_mm'),[1.3,1.2],['¡Nunca moriré!','¡Mirad lo fuerte que estoy!','¡No sabéis quién soy yo!'])
c('pajaro','Pájaro Azul','Los Centauros','volar','chabolo',dict(age=.85,wt=.45,h=.5),
  dict(s='ms6',top='#f1f1ee',bot='#4c5a4a',sh='sh5',hair='h2',hc='#7f97ad',bea=1,skin='sk_mo'),[.75,.9],['Tú estás mal de la cabeza, niño.','¡La vas a liar!'])
c('bobetan','Agente Bóbetan','Los Escoltas','disparo','campamento',dict(age=.42,mus=.65,wt=.5,h=.66),
  dict(s='camo',vest='#4d5b36',hair='h1',hc='#2a1c12',mou=1.5,skin='sk_mm'),[.65,.95],['Lo he estudiado en el plano.','Los comunicados, cortos y precisos.','En el punto a las veinte horas.'])
c('monas','Dieguito Moñas','Los Escoltas','disparo','campamento',dict(age=.3,mus=.2,wt=.3,h=.42),
  dict(s='ms3',top='#8b93a8',bot='#6e5f48',sh='sh1',hair='h3',hc='#5e3d22',gla=2,skin='sk_my',sc='#fbe0d0'),[1.3,1],['¡No me salpiques, que está muy fría!','Esto se pone interesante.'])
c('beronia','Pepe Beronia','Los Escoltas','disparo','campamento',dict(age=.55,wt=.88,h=.45,t={'stomach/stomach-pregnant-incr':.5,'nose/nose-volume-incr':.8}),
  dict(s='ms1',top='#6d2436',bot='#4a4238',sh='sh1',hair='h4',hc='#3d2c20',mou=1,skin='sk_mm',sc='#ffb7a4'),[.7,.85],['¿No tienes tinto, Toño?','Qué crack.'])
c('lua','Lua (Patrulla Malina)','Los Escoltas','mando','campamento',dict(age=.3,mus=.7,wt=.45,h=.55),
  dict(s='camo',vest='#39402e',hair='h4',hc='#15100c',hat='boina',skin='sk_my',sc='#eabd9d'),[.85,1],['Tengo una misión para vosotros.','Ellos sabrán.'])
# ---- JUBILANDIA / ENSAIMADA
c('piter','Piter el Chulo','Jubilandia y La Ensaimada','labia','jubilandia',dict(age=.65,wt=.6,h=.58),
  dict(s='me1',top='#ddd5c0',sh='sh1',hair='h1',hc='#b7afa3',mou=1,gla=1,hat='fed',skin='sk_mm',sc='#f0bfa0'),[.7,1],['Aquí lo que tú quieras.','¡Buen camino!','Eso te lo dejo yo fiado.'])
c('totogordo','La Totogordo','Jubilandia y La Ensaimada','guantazo','jubilandia',dict(g=F,age=.6,wt=.95,h=.5),
  dict(s='fd1',top='#8d1430',sh='sh3',hair='hbob',hc='#a02a1b',skin='sk_fm'),[1,1],['¡Hombre, tú por aquí!','A mí no me chilles.'])
c('trankas','El Trankas','Jubilandia y La Ensaimada','grito','jubilandia',dict(age=.95,wt=.35,h=.62),
  dict(s='ms3',top='#6b6154',bot='#4a463f',sh='sh1',hair='h2',hc='#cfcac0',skin='sk_mo'),[.6,.85],['¡También somos jubilados como vosotros!','¿Qué queréis de nosotros?'])
c('bastian','Bastian "El Viejo Cangrenas"','Jubilandia y La Ensaimada','palo','jubilandia',dict(age=1,wt=.5,h=.45),
  dict(s='ms5',top='#5a5a50',bot='#3f3d3a',sh='sh1',hair='h4',hc='#dcd9d2',mou=1,skin='sk_mo'),[.6,.8],['¡No nos chuflean más!','¡Justicia para los jubilados!'])
# ---- LA CORTE
c('grego','El Rey Grego I','La Corte de Lavalandia','corona','castillo',dict(age=.6,wt=.72,h=.45),
  dict(s='me1',top='#6a1d2c',sh='sh3',hair='h1',hc='#8d8478',bea=1,crown=1,cape='#8c1226',skin='sk_mm'),[.9,.95],['¡Dame mi corona!','¡Soy el rey del planeta Mercuriano entero!','¿Y mis moritas?'])
c('antonio','Antonio, el Consorte','La Corte de Lavalandia','curar','castillo',dict(age=.5,wt=.45,h=.55),
  dict(s='me1',top='#c9a24a',sh='sh1',hair='h3',hc='#d8a848',cape='#e8d9a6',skin='sk_mm',sc='#f9dccb'),[1.2,1.05],['¡Ay, qué susto!','¡Eso que ha sido!','¡No te escucho bien, cariño!'])
c('catalina','Catalina "la más guapa"','La Corte de Lavalandia','curar','castillo',dict(g=F,age=.12,wt=.3,h=.5,t={'eyes/l-eye-scale-incr':1,'eyes/r-eye-scale-incr':1}),
  dict(s='fb1',top='#d9b8e8',sh='sh5',hair='hlo',hc='#f0d58c',tiara=1,skin='sk_fy',sc='#ffffff',porc=1),[1.6,1],['¡Mira lo que ha dicho, papi!','¡Pelito! ¡Eres tú!'])
c('fali','Fali "el Capullo"','La Corte de Lavalandia','coz','castillo',dict(age=.25,mus=.8,wt=.4,h=.6),
  dict(s='me1',top='#23252b',sh='sh3',hair='h2',hc='#20140e',platino=1,skin='sk_my'),[.95,1.1],['¡Soy cinturón negro de karate!','A ver si estáis más alerta.'])
c('muo','El Árbitro de la Velada','La Corte de Lavalandia','mando','catedral',dict(age=.45,wt=.6,h=.42),
  dict(s='ms4',top='#111215',bot='#111215',sh='sh3',hair='h4',hc='#20160f',skin='sk_mm'),[.95,.95],['¡Nos vamos a los penales!','¡Tira ya, chiquillo!'])
# ---- EL CARTEL
c('patron','El Patrón del Cártel','El Cártel','disparo','catedral',dict(age=.55,mus=.5,wt=.95,h=.3,t={'stomach/stomach-pregnant-incr':.7,'measure/measure-waist-circ-incr':.5}),
  dict(s='ms1',top='#c7a15a',bot='#e8e2d4',sh='sh1',hair='h1',hc='#1a1a1a',mou=1,skin='sk_mm',sc='#e8b692'),[.8,1],['¡Quiero hasta el último hombre!','¡No hacéis nada bien del todo!'])
c('telera','Telera','El Cártel','disparo','catedral',dict(age=.35,mus=.3,wt=.02,h=.6),
  dict(s='tank',top='#d8d8d2',pants='camo',hair='h2',hc='#4a3727',skin='sk_mm',tatu=1),[1.05,.9],['Que me estoy quedando sin papel.','¡Pero si está ahí mi colega Pelito!'])
c('aceitunero','Aceitunero','El Cártel','disparo','catedral',dict(age=.45,mus=.6,wt=.5,h=.58),
  dict(s='ms5',top='#4d5630',bot='#3c352b',sh='sh1',hair='hcu',hc='#1a1310',bea=1,skin='sk_mm',sc='#e0ae8a'),[.7,.95],['Vamos a hablar un rato, amigo.','Se está quedando buena noche.'])
c('patito','Patito','El Cártel','sigilo','catedral',dict(age=.3,mus=.6,wt=.4,h=.08),
  dict(s='ms2',top='#f0c419',bot='#3a3f4d',sh='sh5',hair='h3',hc='#c69a4b',skin='sk_my'),[1.45,1.15],['¡Te pegué de chico, imagínate de grande!','¡Cuá!'])
# ---- extras (no elegibles)
EX=[('p1','ms3',{},'sk_my','h1'),('p2','ms4',{'wt':.7},'sk_mm','h4'),('p3','fs1',{'g':F},'sk_fy','hlo'),('p4','fd2',{'g':F,'age':.4},'sk_fm','hbob'),('p5','ms2',{'age':.9,'wt':.6},'sk_mo','h2'),('p6','fe1',{'g':F,'age':.85,'wt':.7},'sk_fo','hbun'),('p7','fs2',{'g':F,'wt':.4},'sk_fy','hpo'),('p8','ms1',{'wt':.4,'h':.65},'sk_my','h3')]
for i,s,b,k,h in EX:
    c(i,'Vecino','x','mando','mistery',dict({'age':.25,'mus':.5,'wt':.5,'h':.5},**b),dict(s=s,sh='sh1' if i in('p5','p1') else 'sh5',hair=h,hc='#2b1d13',skin=k),[1,1],[],x=1)
c('guard','Guardia Real','x','mando','castillo',dict(age=.3,mus=.8,wt=.5,h=.7),dict(s='ms1',top='#7d1420',bot='#15161b',sh='sh3',hair='h4',hc='#1a120d',helm=1,skin='sk_my'),[.7,1],[],x=1)
c('narco','Esbirro','x','mando','catedral',dict(age=.4,mus=.6,wt=.6,h=.55),dict(s='vest',vest='#1c1c20',pants='camo',hair='h2',hc='#120d0a',bea=1,skin='sk_mm',sc='#e6b793'),[.8,1],[],x=1)
for i,s,h,k,b in[('st1','me1','h1','sk_mm',{'age':.5}),('st2','ms1','h2','sk_mm',{'mus':.7}),('st3','ms4','h4','sk_my',{'mus':.8,'wt':.6})]:c(i,'Estatua','x','mando','x',dict({'age':.3,'mus':.5,'wt':.5,'h':.6},**b),dict(s=s,sh='sh1',hair=h,hc='#efe9dc',skin=k),[1,1],[],x=1)
json.dump(C,open('/home/claude/game/cast.json','w'),ensure_ascii=False)
print(len(C),sum('x' not in a for a in C))

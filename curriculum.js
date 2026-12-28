/* Évolu 2.0 — original learning activities, no network or AI. */
(function(C){
'use strict';
const level='Seconde', rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a, pick=a=>a[rand(0,a.length-1)], fr=n=>Number(n.toPrecision(10)).toString().replace('.',',');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=rand(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const step=(title,why,work)=>({title,why,work});
function num(prompt,formula,answer,unit,hint,guide,errors=[]){return {type:'number',prompt,formula,answer,unit,hint,context:'Pour un résultat non exact, un arrondi à quatre décimales est accepté (sauf s’il vaut zéro).',steps:guide.map(s=>s.work),guide,errors}}
function choice(prompt,correct,wrong,why,hint,extra=''){let options=shuffle([correct,...wrong]);return {type:'choice',prompt,options,answer:options.indexOf(correct),hint,steps:[why,correct],guide:[step('Identifier la notion',hint,extra||'Relis les données et distingue les notions.'),step('Justifier le choix',why,correct)],feedback:options.map(x=>x===correct?'Exact !':'Ce choix ne correspond pas au critère recherché. '+hint)}}
const S=(title,idea,terms,formulas,example,trap)=>({title,idea,terms,formulas,example,trap});
function register(id,subject,title,lesson,templates,kind='Entraînement'){
 let gen='v2-'+id;
 C.lessons[gen]=lesson; C.generators[gen]=(i,d)=>templates[i%templates.length](d);
 C.chapters.push({id:gen,subject,level,title,description:lesson.idea,missions:[{id:gen+'-practice',title:'Mission : '+title,kind,skills:subject==='math'?'Calculer · Raisonner':subject==='physics'?'Analyser · Réaliser':'Analyser · Communiquer',desc:lesson.idea,gen}]});
}
function numeric(id,subject,title,idea,terms,formulas,example,trap,templates){register(id,subject,title,S(title,idea,terms,formulas,example,trap),templates)}
const m='math', p='physics';
const N=(d,a=2,b=9)=>rand(a,b+3*d);
const calc=(prompt,formula,answer,unit,hint,work,why,errors=[])=>num(prompt,formula,answer,unit,hint,[step('Choisir la relation',hint,formula),step('Appliquer aux données',why,work),step('Vérifier le résultat','Contrôle le signe, l’ordre de grandeur et l’unité si nécessaire.',fr(answer)+(unit?' '+unit:''))],errors);
numeric('divisibility',m,'Arithmétique et divisibilité','Un multiple s’obtient en multipliant un entier par un autre. Un nombre premier possède exactement deux diviseurs positifs.',[['a, b','Entiers'],['q, r','Quotient et reste'] ],['a = bq + r, 0 ≤ r < b','b divise a si r = 0'],['35 = 6 × 5 + 5 : quotient 5, reste 5.','35 est divisible par 5 mais pas par 6.'],'Le reste doit être inférieur au diviseur.',[
d=>{let b=N(d),q=N(d),r=rand(1,b-1),a=b*q+r;return calc('Quel est le reste de la division euclidienne ?',a+' ÷ '+b,r,'','Cherche le plus grand multiple de '+b+' inférieur ou égal à '+a,a+' − '+b+' × '+q+' = '+r,'On retire les groupes complets. Le reste est ce qui ne forme pas un groupe entier.')},
d=>{let a=pick([2,3,5,7,11,13]),b=N(d);return calc('Quel multiple de '+a+' correspond à '+b+' groupes ?',a+' × '+b,a*b,'','Multiplie la taille du groupe par le nombre de groupes.',a+' × '+b+' = '+a*b,'Tous les groupes ont la même taille.')},
d=>{let a=pick([2,3,5,7,11]),b=pick([2,3,5,7]);return choice('Le nombre '+a*b+' est-il premier ?','Non, il possède un diviseur autre que 1 et lui-même.',['Oui, car il est entier.','Oui, car il est positif.'],a*b+' = '+a+' × '+b+' ; '+a+' est un diviseur propre.','Cherche une décomposition en produit.')}
]);
numeric('real',m,'Nombres réels, intervalles et valeur absolue','Un intervalle représente des réels compris entre des bornes. La valeur absolue mesure une distance à zéro.',[['ℝ','Ensemble des réels'],['|x|','Distance de x à zéro'],['[a ; b]','Bornes incluses']],['|a − b| = distance','[a ; b[ : a inclus, b exclu'],['|−7| = 7.','2 appartient à [2 ; 5[ mais 5 non.'],'Une distance ne peut pas être négative.',[
d=>{let a=-N(d),b=N(d);return calc('Quelle distance sépare ces nombres ?',a+' et '+b,b-a,'','Calcule la valeur absolue de leur différence.',b+' − ('+a+') = '+(b-a),'Soustraire un négatif revient à ajouter son opposé.')},
d=>{let a=-N(d),b=N(d);return choice('Le nombre '+b+' appartient-il à ['+a+' ; '+b+'[ ?','Non, la borne supérieure est exclue.',['Oui, les deux bornes sont incluses.','Non, les nombres positifs sont interdits.'],'Le crochet ouvert à droite exclut '+b+'.','Observe le sens du crochet.')},
d=>{let a=N(d);return choice('Dans quel ensemble se trouve √'+(a*a)+' ?','ℕ, donc aussi ℤ, ℚ et ℝ.',['ℝ mais pas ℚ.','ℤ mais pas ℕ.'],'La racine carrée positive de '+a*a+' vaut '+a+'.','Calcule la racine avant de classer.')}
]);
numeric('powers',m,'Puissances, racines et écriture scientifique','Les puissances condensent les produits répétés ; la notation scientifique facilite les grandes et petites mesures.',[['aⁿ','Produit de n facteurs a'],['√a','Racine non négative'],['10ⁿ','Facteur décimal']],['aᵐ × aⁿ = aᵐ⁺ⁿ','√(a²) = |a|','1 ≤ mantisse < 10'],['3² × 3³ = 3⁵.','0,0042 = 4,2 × 10⁻³.'],'Ne pas additionner les bases.',[
d=>{let a=N(d,2,5),b=rand(1,3);return calc('Calcule la puissance.',a+'^'+b,a**b,'','Multiplie '+a+' par lui-même '+b+' fois.',Array(b).fill(a).join(' × ')+' = '+a**b,'L’exposant compte les facteurs, pas une multiplication par l’exposant.')},
d=>{let a=N(d);return calc('Calcule la racine carrée.','√'+a*a,a,'','Cherche le nombre positif dont le carré vaut '+a*a,a+' × '+a+' = '+a*a,'La racine carrée est définie comme non négative.')},
d=>{let a=rand(1,9),b=rand(-3-d,4+d);return calc('Écris en décimal.',a+' × 10^'+b,a*10**b,'','Décale la virgule selon le signe de l’exposant.',a+' × '+fr(10**b)+' = '+fr(a*10**b),'Un exposant négatif divise par une puissance de dix.')}
]);
numeric('algebra',m,'Développement, factorisation et inéquations','Développer transforme un produit en somme ; factoriser fait l’inverse. Une inéquation indique les valeurs possibles.',[['x','Inconnue'],['a','Coefficient']],['a(b+c)=ab+ac','(a+b)²=a²+2ab+b²','Diviser par un négatif inverse l’inégalité.'],['3(x+2)=3x+6.','−2x > 6 donne x < −3.'],'Distribue à chaque terme.',[
d=>{let a=N(d),b=N(d);return calc('Quel est le terme constant après développement ?',a+'(x + '+b+')',a*b,'','Distribue '+a+' sur x et sur '+b,a+'x + '+a*b,'Le terme sans x vient du produit '+a+' × '+b+'.')},
d=>{let a=N(d),b=N(d);return calc('Quel est le coefficient de x dans (x + '+a+')² ?', '(x + '+a+')²',2*a,'','Utilise le double produit 2 × x × '+a,'x² + '+2*a+'x + '+a*a,'Le terme central provient des deux produits croisés.')},
d=>{let a=N(d),b=N(d);return choice('Résous −'+a+'x > '+a*b,'x < −'+b,['x > −'+b,'x < '+b],'En divisant par −'+a+', on inverse le signe de comparaison.','Diviser par un nombre négatif inverse l’inégalité.')}
]);
numeric('vectors',m,'Vecteurs et géométrie repérée','Un vecteur représente un déplacement horizontal et vertical ; les coordonnées permettent de calculer sans dessin précis.',[['A(xA ; yA)','Point de départ'],['AB','Déplacement de A vers B']],['AB = (xB−xA ; yB−yA)','M = ((xA+xB)/2 ; (yA+yB)/2)','AB = √((xB−xA)²+(yB−yA)²)'],['A(1;2), B(4;6) : AB=(3;4), distance 5.'],'Soustrais départ à arrivée.',[
d=>{let x=N(d),u=rand(-6,6);return calc('Calcule la composante horizontale de AB.','A('+x+' ; 1), B('+(x+u)+' ; 4)',u,'','Fais xB − xA.',(x+u)+' − '+x+' = '+u,'Un déplacement horizontal négatif va vers la gauche.')},
d=>{let a=N(d),b=N(d);return calc('Trouve l’abscisse du milieu.','A('+a+' ; 2), B('+b+' ; 8)',(a+b)/2,'','Fais la moyenne des abscisses.','('+a+' + '+b+') / 2 = '+fr((a+b)/2),'Le milieu partage le segment en deux parties égales.')},
d=>{let k=N(d,1,4);return calc('Calcule la distance AB.','A(0 ; 0), B('+3*k+' ; '+4*k+')',5*k,'','Utilise le théorème de Pythagore.','√('+3*k+'² + '+4*k+'²) = '+5*k,'Les déplacements horizontal et vertical forment les côtés perpendiculaires.')}
]);
numeric('lines',m,'Droites, parallélisme et intersection','Une droite non verticale s’écrit y = ax+b. Deux droites non verticales sont parallèles si leurs pentes sont égales.',[['a','Pente'],['b','Ordonnée à l’origine']],['y = ax+b','ax+b = cx+d à une intersection'],['y=2x+1 et y=3x−2 se croisent pour x=3.'],'Une droite verticale ne s’écrit pas y=ax+b.',[
d=>{let a=N(d),x=N(d),b=N(d);return calc('Quelle est l’ordonnée du point de la droite ?','y = '+a+'x + '+b+' ; x = '+x,a*x+b,'','Remplace x par son abscisse.',a+' × '+x+' + '+b+' = '+(a*x+b),'Un point appartient si ses coordonnées vérifient l’équation.')},
d=>{let a=N(d),b=N(d),x=N(d);return calc('Trouve l’abscisse de l’intersection.','y = '+a+'x + '+(b+x)+' ; y = '+(a+1)+'x + '+b,x,'','Égalise les deux expressions.',a+'x + '+(b+x)+' = '+(a+1)+'x + '+b+' ⇒ x = '+x,'Soustrais ax puis b aux deux membres.')},
d=>{let a=N(d);return choice('Les droites y = '+a+'x + 1 et y = '+a+'x − 3 sont-elles parallèles ?','Oui, elles ont la même pente.',['Non, leurs ordonnées à l’origine diffèrent.','Elles se croisent à x = 0.'],'Leurs pentes valent toutes deux '+a+' et leurs constantes diffèrent.','Compare les coefficients directeurs.')}
]);
numeric('reference-functions',m,'Fonctions de référence et variations','Les fonctions carré, inverse, cube et racine ont des domaines et comportements caractéristiques.',[['x','Antécédent'],['f(x)','Image'],['D','Domaine de définition']],['x² ≥ 0','1/x : x ≠ 0','√x : x ≥ 0'],['f(x)=x² : f(−3)=9 ; minimum 0 en x=0.'],'Deux antécédents peuvent donner la même image.',[
d=>{let x=-N(d);return calc('Calcule l’image par la fonction carré.','x = '+x,x*x,'','Multiplie le nombre par lui-même.','('+x+') × ('+x+') = '+x*x,'Le produit de deux négatifs est positif.')},
d=>{let x=N(d);return calc('Calcule l’image par la fonction cube.','x = −'+x,-(x**3),'','Multiplie trois facteurs identiques.','(−'+x+')³ = '+(-(x**3)),'Un nombre impair de facteurs négatifs donne un négatif.')},
d=>{let a=N(d);return choice('Sur quel intervalle x ↦ 1/x est-elle définie et décroissante ?','['+a+' ; +∞[',['[−'+a+' ; '+a+']','Sur tout ℝ.'],'Sur les réels positifs, le dénominateur croît et son inverse diminue.','L’inverse n’est pas défini en zéro.')}
]);
numeric('percent',m,'Proportions et évolutions','Un pourcentage rapporte une partie à cent. Une évolution compare la variation à la valeur initiale.',[['t','Taux sous forme décimale'],['Vi','Valeur initiale'],['Vf','Valeur finale']],['t = (Vf−Vi)/Vi','Vf = Vi × (1+t)','part = total × proportion'],['80 € augmentés de 25 % donnent 100 €.'],'Une hausse de 20 % puis une baisse de 20 % ne s’annulent pas.',[
d=>{let a=rand(2,10)*20,b=pick([5,10,15,20,25,30]);return calc('Calcule le nouveau prix.','Prix '+a+' € ; hausse '+b+' %',a*(1+b/100),'€','Multiplie par 1 + taux/100.',a+' × '+fr(1+b/100)+' = '+fr(a*(1+b/100)),'Le coefficient contient la valeur initiale et son augmentation.')},
d=>{let a=rand(2,10)*10,b=pick([10,20,30,40]);return calc('Quel est le prix après remise ?',a+' € ; réduction '+b+' %',a*(1-b/100),'€','Une baisse correspond à 1 − taux/100.',a+' × '+fr(1-b/100)+' = '+fr(a*(1-b/100)),'On conserve la part non retirée.')},
d=>{let a=rand(2,10)*10,b=pick([10,20,30,50]);return calc('Calcule le taux d’évolution en %.','De '+a+' à '+fr(a*(1+b/100)),b,'%','Divise la différence par la valeur de départ puis multiplie par 100.','('+fr(a*(1+b/100))+' − '+a+') / '+a+' × 100 = '+b,'Le taux mesure la variation relative au départ.')}
]);
numeric('stats',m,'Statistiques descriptives','Moyenne, médiane, quartiles et dispersion décrivent une série sans connaître chaque individu.',[['n','Effectif'],['x̄','Moyenne'],['Q1, Q3','Quartiles']],['x̄ = somme/n','Étendue = max−min','Écart interquartile = Q3−Q1'],['Série 2,4,6 : moyenne 4, médiane 4, étendue 4.'],'Trie les valeurs pour trouver la médiane.',[
d=>{let a=N(d),b=N(d),c=N(d);return calc('Calcule la moyenne.',[a,b,c].join(' ; '),(a+b+c)/3,'','Additionne les valeurs puis divise par trois.','('+[a,b,c].join(' + ')+') / 3 = '+fr((a+b+c)/3),'Chaque mesure a le même poids.')},
d=>{let a=N(d),b=a+N(d),c=b+N(d);return calc('Calcule la médiane.',shuffle([a,b,c]).join(' ; '),b,'','Trie puis prends la valeur centrale.',a+' ≤ '+b+' ≤ '+c,'Il reste une valeur de chaque côté du centre.')},
d=>{let a=N(d),b=a+N(d),c=b+N(d);return calc('Calcule l’étendue.',shuffle([a,b,c]).join(' ; '),c-a,'','Soustrais le minimum au maximum.',c+' − '+a+' = '+(c-a),'L’étendue mesure la distance entre les extrêmes.')}
]);
numeric('probability',m,'Probabilités et tableaux croisés','Une probabilité est entre 0 et 1. Un tableau croisé permet de comparer des catégories et leurs intersections.',[['P(A)','Probabilité de A'],['A∩B','A et B'],['A∪B','A ou B']],['P(A)=favorables/possibles (équiprobabilité)','P(A∪B)=P(A)+P(B)−P(A∩B)','P(non A)=1−P(A)'],['3 billes bleues sur 10 : P(bleue)=0,3.'],'N’additionne pas deux fois les événements communs.',[
d=>{let a=N(d),b=N(d);return calc('Probabilité de tirer une bille rouge ?','Sac : '+a+' rouges, '+b+' bleues',a/(a+b),'','Compte les issues favorables et le total.',a+' / '+(a+b),'Le tirage est uniforme entre les billes.')},
d=>{let a=rand(1,8);return calc('Probabilité de l’événement contraire ?','P(A) = '+fr(a/10),1-a/10,'','Soustrais P(A) à 1.','1 − '+fr(a/10)+' = '+fr(1-a/10),'A et son contraire couvrent toutes les issues.')},
d=>{let a=N(d),b=N(d),c=N(d),e=N(d);return calc('Parmi les élèves du groupe A, quelle proportion pratique le sport ?','Groupe A : '+a+' sportifs, '+b+' non ; groupe B : '+c+' sportifs, '+e+' non.',a/(a+b),'','Restreins le dénominateur au groupe A.',a+' / '+(a+b),'On compare aux seuls élèves du groupe demandé.')}
]);
numeric('algorithm',m,'Algorithmique et logique','Un algorithme suit des instructions ; une condition choisit une branche et une boucle répète une action.',[['x','Variable'],['range(n)','n répétitions de 0 à n−1'],['return','Valeur renvoyée']],['x = x + 1','if condition: action','for i in range(n): action'],['x=2 ; répéter 3 fois x=x+4 donne 14.'],'Une affectation Python n’est pas une équation.',[
d=>{let a=N(d),b=N(d),k=rand(2,5+d);return calc('Quelle valeur finale prend x ?','x = '+a+' ; répéter '+k+' fois : x = x + '+b,a+k*b,'','Ajoute '+b+' à chaque tour.',a+' + '+k+' × '+b+' = '+(a+k*b),'La boucle fait exactement '+k+' mises à jour.')},
d=>{let a=N(d),b=N(d);return calc('Que renvoie f('+a+') ?', 'def f(x): return 2*x + '+b,2*a+b,'','Remplace le paramètre par la valeur fournie.','2 × '+a+' + '+b+' = '+(2*a+b),'return renvoie le résultat calculé.')},
d=>{let a=N(d);return choice('Si x = '+a+', quelle expression logique est vraie ?','x > '+(a-1),['x < '+(a-1),'x == '+(a+1)],a+' est supérieur à '+(a-1)+'.','Compare les valeurs, pas les noms.')}
]);
numeric('density',p,'Corps purs, mélanges et masse volumique','La masse volumique compare la masse d’un échantillon à son volume. Elle aide à identifier une substance, sans suffire toujours à elle seule.',[['ρ','Masse volumique'],['m','Masse totale de l’échantillon'],['V','Volume de l’échantillon']],['ρ = m/V','m = ρV','V = m/ρ'],['Un solide de 54 g occupe 20 cm³ : ρ=2,7 g/cm³.'],'Ne confonds pas ρ (masse totale) et Cₘ (masse de soluté).',[
d=>{let r=pick([.8,1,2.7,7.8]),v=rand(2,15+d)*10;return calc('Calcule la masse volumique.','m = '+fr(r*v)+' g ; V = '+v+' cm³',r,'g/cm³','Divise la masse totale par le volume.',fr(r*v)+' / '+v+' = '+fr(r),'Le résultat exprime la masse d’un cm³.')},
d=>{let r=pick([.8,1,2.7]),v=rand(1,12+d)*10;return calc('Quelle est la masse ?', 'ρ = '+fr(r)+' g/cm³ ; V = '+v+' cm³',r*v,'g','Multiplie ρ par V.',fr(r)+' × '+v+' = '+fr(r*v),'Chaque cm³ possède la masse indiquée par ρ.')},
d=>{let r=pick([.8,2.7,7.8]),v=rand(2,12+d)*10;return calc('Quel est le volume ?', 'm = '+fr(r*v)+' g ; ρ = '+fr(r)+' g/cm³',v,'cm³','Isole V en divisant m par ρ.',fr(r*v)+' / '+fr(r)+' = '+v,'On divise la masse totale par la masse d’une unité de volume.')}
]);
numeric('atom',p,'Atomes, ions et structure électronique','Le noyau contient protons et neutrons ; les électrons occupent des couches. Un ion résulte d’un gain ou d’une perte d’électrons.',[['Z','Nombre de protons'],['A','Nombre de nucléons'],['q','Charge de l’ion en charges élémentaires']],['N = A − Z','Électrons = Z − q'],['²³Na : 11 protons, 12 neutrons ; Na⁺ possède 10 électrons.'],'Former un ion ne change pas le noyau.',[
d=>{let z=pick([6,8,11,12,17,20]),n=z+rand(0,3+d);return calc('Combien de neutrons contient ce noyau ?','A = '+(z+n)+' ; Z = '+z,n,'','Soustrais le nombre de protons aux nucléons.',(z+n)+' − '+z+' = '+n,'Les nucléons sont protons + neutrons.')},
d=>{let [z,q,s]=pick([[11,1,'Na⁺'],[12,2,'Mg²⁺'],[17,-1,'Cl⁻'],[8,-2,'O²⁻']]);return calc('Combien d’électrons possède '+s+' ?', 'Z = '+z+' ; charge '+q,z-q,'','Soustrais la charge algébrique à Z.',z+' − ('+q+') = '+(z-q),'Une charge positive correspond à une perte d’électrons.')},
d=>{let [z,s,e]=pick([[6,'C',4],[8,'O',6],[11,'Na',1],[17,'Cl',7]]);return calc('Nombre d’électrons de valence de '+s+' ?', 'Z = '+z,e,'','Remplis 1s (2), puis 2s/2p (8), puis la couche 3.',z<=10?'Couche externe : '+e:'Couche externe : '+e,'Les électrons de valence sont ceux de la couche occupée la plus externe.')}
]);
numeric('entities',p,'Quantité de matière et entités','La mole permet de compter un très grand nombre d’entités. Une mole correspond à environ 6,02 × 10²³ entités.',[['n','Quantité en mol'],['N','Nombre d’entités'],['Nₐ','Constante d’Avogadro']],['N = n × Nₐ','n = N/Nₐ'],['2 mol correspondent à 1,204 × 10²⁴ entités.'],'Une mole est un nombre d’entités, non une masse.',[
d=>{let a=N(d);return calc('Combien d’entités, en unités de 10²³ ?',a+' mol ; Nₐ = 6,02 × 10²³ mol⁻¹',a*6.02,'×10²³','Multiplie n par Nₐ.',a+' × 6,02 = '+fr(a*6.02),'Chaque mole comporte 6,02 × 10²³ entités.')},
d=>{let a=N(d);return calc('Calcule la quantité de matière.','N = '+fr(a*6.02)+' × 10²³',a,'mol','Divise N par Nₐ.',fr(a*6.02)+' / 6,02 = '+a,'Les facteurs 10²³ se simplifient.')},
d=>{let a=N(d);return choice('Deux échantillons contiennent chacun '+a+' mol, l’un de dioxygène et l’autre d’eau.','Ils contiennent le même nombre de molécules.',['Ils ont nécessairement la même masse.','L’eau contient zéro entité.'],'La quantité de matière compte les entités ; leur masse individuelle peut différer.','Ne confonds pas nombre de molécules et masse.')}
]);
numeric('physical-change',p,'Transformations physiques et énergie','Un changement d’état modifie l’organisation des molécules sans transformer leur nature. La fusion et la vaporisation nécessitent un apport énergétique.',[['m','Masse en kg'],['L','Énergie massique de changement d’état en J/kg'],['Q','Énergie transférée']],['Q = mL (fusion ou vaporisation, énergie reçue)'],['Faire fondre 0,10 kg de glace : Q=0,10×334000=33400 J.'],'La dissolution ne doit pas être confondue avec la fusion.',[
d=>{let a=rand(1,5+d)/10;return calc('Énergie pour faire fondre la glace à 0 °C ?', 'm = '+fr(a)+' kg ; L = 334 kJ/kg',a*334,'kJ','Multiplie la masse par l’énergie par kilogramme.',fr(a)+' × 334 = '+fr(a*334),'Chaque kg nécessite 334 kJ pour fondre.')},
d=>{let [x,y]=pick([['glace qui fond','fusion'],['eau qui bout','vaporisation'],['vapeur qui devient liquide','liquéfaction']]);return choice('Quel changement d’état décrit : '+x+' ?',y,['réaction nucléaire','dissolution'],'Il s’agit d’un changement d’organisation des mêmes molécules.','Identifie l’état initial et l’état final.')},
d=>{let a=N(d);return choice('On fait fondre '+a+' g de glace dans un récipient fermé : quelle masse d’eau liquide obtient-on ?',a+' g',[a*2+' g','0 g'],'La masse est conservée lors d’une transformation physique sans perte de matière.','Les molécules ne disparaissent pas.')}
]);
numeric('chemical-change',p,'Réactions chimiques et réactif limitant','Une réaction transforme des espèces en d’autres ; les atomes se conservent. Les coefficients d’une équation indiquent les proportions de réaction.',[['Réactif','Espèce consommée'],['Produit','Espèce formée'],['Coefficient','Nombre relatif d’entités']],['2 H₂ + O₂ → 2 H₂O','Conservation de chaque élément'],['4 molécules H₂ et 2 O₂ produisent 4 H₂O.'],'Ne change jamais les indices d’une formule pour équilibrer.',[
d=>{let k=N(d);return calc('Combien de molécules d’eau peuvent se former ?',2*k+' H₂ et '+k+' O₂ ; 2 H₂ + O₂ → 2 H₂O',2*k,'','Lis le rapport 2:1:2.',k+' × 2 = '+2*k,'Chaque groupe d’une molécule O₂ consomme deux H₂ et forme deux H₂O.')},
d=>{let k=N(d);return calc('Combien de molécules O₂ restent après réaction ?',2*k+' H₂ et '+(k+3)+' O₂',3,'','H₂ limite la réaction : 2 H₂ consomment 1 O₂.',(k+3)+' − '+k+' = 3','Seules '+k+' molécules O₂ peuvent réagir avec le H₂ disponible.')},
d=>{let k=N(d);return choice('Quel coefficient faut-il devant O₂ dans '+2*k+' H₂ + … O₂ → '+2*k+' H₂O ?',String(k),[String(2*k),String(k+1)],'Il faut '+2*k+' atomes O, soit '+k+' molécules O₂.','Compte les atomes d’oxygène des deux côtés.')}
]);
numeric('nuclear',p,'Transformations nucléaires','Une transformation nucléaire modifie les noyaux. Dans une équation nucléaire, les nombres de nucléons et les charges se conservent.',[['A','Nombre de masse'],['Z','Numéro atomique'],['α','Noyau d’hélium ⁴₂He']],['ΣA avant = ΣA après','ΣZ avant = ΣZ après'],['Un noyau A=238, Z=92 émet α : A=234, Z=90.'],'Ne confonds pas la transformation de noyaux avec la réaction entre molécules.',[
d=>{let [a,z]=pick([[238,92],[226,88],[210,84]]);return calc('Nombre de masse du noyau fils après émission alpha ?', 'A = '+a+' ; Z = '+z,a-4,'','Une particule alpha emporte quatre nucléons.',a+' − 4 = '+(a-4),'La somme des nombres de masse est conservée.')},
d=>{let [a,z]=pick([[238,92],[226,88],[210,84]]);return calc('Numéro atomique du noyau fils après émission alpha ?', 'A = '+a+' ; Z = '+z,z-2,'','Une particule alpha emporte deux protons.',z+' − 2 = '+(z-2),'La somme des charges nucléaires est conservée.')},
d=>choice('Quelle transformation change l’identité d’un noyau ?','Une désintégration radioactive.',['Une fusion de glace.','Une dissolution de sel.'],'La désintégration modifie le noyau atomique.','Demande-toi si le noyau change.')
]);
numeric('motion',p,'Décrire un mouvement','Une trajectoire est l’ensemble des positions occupées. La vitesse dépend du référentiel et du temps de parcours.',[['d','Distance'],['Δt','Durée'],['v','Vitesse moyenne']],['v = d/Δt','d = vΔt','1 m/s = 3,6 km/h'],['Un vélo parcourt 120 m en 20 s : v=6 m/s.'],'Convertis les unités avant calcul.',[
d=>{let v=N(d),t=N(d)*2;return calc('Calcule la vitesse moyenne.','d = '+v*t+' m ; Δt = '+t+' s',v,'m/s','Divise la distance par la durée.',v*t+' / '+t+' = '+v,'La vitesse représente les mètres parcourus par seconde.')},
d=>{let v=N(d),t=N(d);return calc('Distance parcourue à vitesse constante ?', 'v = '+v+' m/s ; Δt = '+t+' s',v*t,'m','Multiplie la vitesse par la durée.',v+' × '+t+' = '+v*t,'Chaque seconde ajoute '+v+' mètres.')},
d=>{let v=N(d);return calc('Convertis en km/h.','v = '+v+' m/s',v*3.6,'km/h','Multiplie par 3,6.',v+' × 3,6 = '+fr(v*3.6),'Une heure contient 3600 s et un km contient 1000 m.')}
]);
numeric('force',p,'Interactions, forces et principe d’inertie','Une force modélise une interaction. Si les forces se compensent, un objet immobile reste immobile ou poursuit un mouvement rectiligne uniforme dans un référentiel galiléen.',[['F','Force (N)'],['m','Masse (kg)'],['g','Intensité de pesanteur (N/kg)']],['P = mg','Fgrav = G mA mB / d²','ΣF = 0 ⇒ vitesse constante'],['m=2 kg, g≈10 N/kg : P≈20 N.'],'Le poids est une force, pas une masse.',[
d=>{let a=N(d);return calc('Calcule le poids sur Terre.', 'm = '+a+' kg ; g = 10 N/kg',10*a,'N','Multiplie la masse par g.',a+' × 10 = '+10*a,'Le poids dépend de la masse et de la pesanteur locale.')},
d=>{let a=N(d);return calc('Deux forces opposées valent '+a+' N et '+(a+3)+' N. Norme de la résultante ?', 'Forces colinéaires de sens opposés',3,'N','Soustrais les deux intensités.',(a+3)+' − '+a+' = 3','Les composantes opposées se compensent partiellement.')},
d=>{let a=N(d);return choice('Un palet glisse à '+a+' m/s en ligne droite sans variation. Que peut-on déduire dans un référentiel galiléen ?','Les forces se compensent.',['Sa masse est nulle.','Une force nette est nécessaire pour garder sa vitesse.'],'Le principe d’inertie relie la vitesse constante à une résultante nulle.','Observe si le vecteur vitesse varie.')}
]);
numeric('sound',p,'Sons, fréquence et propagation','Un son est une onde mécanique qui se propage dans un milieu matériel. Sa fréquence détermine la hauteur perçue.',[['f','Fréquence (Hz)'],['T','Période (s)'],['v','Vitesse de propagation']],['f = 1/T','d = vΔt'],['T=0,005 s : f=200 Hz.'],'Un son ne se propage pas dans le vide.',[
d=>{let f=pick([100,200,250,500,1000]);return calc('Calcule la fréquence.','T = '+fr(1000/f)+' ms',f,'Hz','Convertis les ms en s puis inverse T.','1 / '+fr(1/f)+' = '+f,'La fréquence compte les périodes par seconde.')},
d=>{let k=rand(1,8+d);return calc('Distance parcourue par un son ?', 'v = 340 m/s ; Δt = '+k+' s',340*k,'m','Utilise d=v×Δt.',340+' × '+k+' = '+340*k,'Le son parcourt environ 340 m par seconde dans l’air.')},
d=>{let f=rand(1,5)*100;return choice('Entre '+f+' Hz et '+2*f+' Hz, quel son est le plus aigu ?',2*f+' Hz',[f+' Hz','Ils ont nécessairement même hauteur.'],'Une fréquence supérieure correspond à un son plus aigu.','Compare les fréquences, non les amplitudes.')}
]);
numeric('light',p,'Lumière, spectres et réfraction','La lumière se propage dans le vide ; elle change de direction en passant entre deux milieux si l’incidence est oblique.',[['c','Vitesse de la lumière'],['n','Indice optique'],['i, r','Angles avec la normale']],['d = cΔt','n₁ sin(i) = n₂ sin(r)','i = angle de réflexion'],['Un rayon incident à 35° se réfléchit à 35° par rapport à la normale.'],'Les angles se mesurent par rapport à la normale, pas à la surface.',[
d=>{let i=rand(10,70);return calc('Angle de réflexion ?', 'i = '+i+'°',i,'°','La loi de réflexion donne r=i.',i+'° = '+i+'°','Le rayon réfléchi est symétrique par rapport à la normale.')},
d=>{let t=N(d);return calc('Distance parcourue par la lumière en millions de km ?', 'c = 300 000 km/s ; durée '+t+' s',.3*t,'millions de km','Multiplie par la durée puis divise par un million.',300000+' × '+t+' / 1 000 000 = '+fr(.3*t),'On convertit les kilomètres en millions de kilomètres.')},
d=>choice('Un rayon passe obliquement de l’air au verre (indice plus élevé).','Il se rapproche de la normale.',['Il s’éloigne toujours de la normale.','Sa fréquence devient nulle.'],'La loi de Snell-Descartes donne un sinus plus petit dans le verre.','Compare les indices optiques.')
]);
numeric('lens',p,'Lentilles convergentes et images','Une lentille convergente rassemble des rayons parallèles en son foyer. Le grandissement compare la taille orientée de l’image à celle de l’objet.',[['f′','Distance focale'],['γ','Grandissement'],['AB, A′B′','Tailles orientées']],['γ = A′B′ / AB','|γ| = taille image / taille objet'],['Un objet de 2 cm donnant une image renversée de 6 cm a γ=−3.'],'Le signe négatif indique une inversion.',[
d=>{let a=N(d),k=N(d,2,4);return calc('Calcule la valeur absolue du grandissement.','Objet '+a+' cm ; image '+a*k+' cm',k,'','Divise la taille image par taille objet.',a*k+' / '+a+' = '+k,'Le rapport indique le facteur d’agrandissement.')},
d=>{let a=N(d),k=N(d,2,4);return calc('Calcule la taille de l’image.','Objet '+a+' cm ; |γ| = '+k,a*k,'cm','Multiplie par le grandissement en valeur absolue.',a+' × '+k+' = '+a*k,'Le rapport définit le facteur multiplicateur.')},
d=>{let a=N(d);return choice('Une image sur un écran a un grandissement γ = −'+a+'.','Elle est renversée.',['Elle est droite.','Elle est nécessairement virtuelle.'],'Le signe négatif décrit une inversion de l’orientation.','Regarde le signe de γ.')}
]);
numeric('electric',p,'Signaux électriques et capteurs','Un capteur transforme une grandeur en signal électrique. La loi d’Ohm décrit un conducteur ohmique.',[['U','Tension (V)'],['I','Intensité (A)'],['R','Résistance (Ω)']],['U = RI','I = U/R','R = U/I'],['R=100 Ω et I=0,02 A : U=2 V.'],'Convertis les mA en A.',[
d=>{let r=rand(1,10)*100,i=rand(1,9+d)/100;return calc('Calcule la tension.', 'R = '+r+' Ω ; I = '+fr(i*1000)+' mA',r*i,'V','Divise les mA par 1000 puis multiplie par R.',r+' × '+fr(i)+' = '+fr(r*i),'La résistance est exprimée en ohms et le courant en ampères.')},
d=>{let r=rand(1,9)*100,i=rand(1,9+d)/100;return calc('Calcule l’intensité en mA.','U = '+fr(r*i)+' V ; R = '+r+' Ω',i*1000,'mA','Divise U par R, puis multiplie par 1000.',fr(r*i)+' / '+r+' × 1000 = '+fr(i*1000),'La division fournit des ampères, que l’on convertit en milliampères.')},
d=>{let r=rand(1,9)*100,i=rand(1,9)/100;return calc('Calcule la résistance.','U = '+fr(r*i)+' V ; I = '+fr(i)+' A',r,'Ω','Isole R en divisant U par I.',fr(r*i)+' / '+fr(i)+' = '+r,'La tension par ampère donne la résistance.')}
]);
// A concept bank contains authentic short situations, definitions and rationales.
// Questions alternate between applying the concept and retrieving its definition.
function concepts(id,subject,title,idea,items){
 const terms=items.map(a=>[a[0],a[1]]);
 const lesson=S(title,idea,terms,['Identifier les indices dans le document ou la situation.','Relier chaque indice à une notion ; justifier avec un fait.'],[items[0][2],items[0][3], 'Conclusion : '+items[0][0]+'.'],'Ne choisis pas seulement un mot familier : vérifie que les indices correspondent.');
 let templates=items.flatMap((a,j)=>[
 d=>choice(a[2],a[0],shuffle(items.filter(x=>x!==a).map(x=>x[0])).slice(0,d===2?3:2),a[3],d===0?a[1]:'Repère ce qui caractérise chaque notion.',a[2]),
 d=>choice('Quelle proposition décrit le mieux : '+a[0]+' ?',a[1],shuffle(items.filter(x=>x!==a).map(x=>x[1])).slice(0,d===2?3:2),a[3],'Cherche le critère essentiel.')
 ]);
 register(id,subject,title,lesson,templates);
}
for(const [id,name,icon,kind] of [
 ['svt','Sciences de la vie et de la Terre','🌱','science'],['fr','Français','Aa','language'],['hg','Histoire-Géographie','◎','humanities'],['ses','Sciences économiques et sociales','↗','humanities'],['en','Anglais','EN','language'],['snt','Sciences numériques et technologie','⌘','science'],['emc','Enseignement moral et civique','⚖','humanities']
])C.subjects.push({id,name,icon,kind,levels:[level]});
const sv='svt',f='fr',h='hg',s='ses',e='en',t='snt',v='emc';
concepts('cell',sv,'Organisation et métabolisme du vivant','Les organismes pluricellulaires comportent des cellules spécialisées qui coopèrent. Les réactions chimiques intracellulaires assurent leur fonctionnement.',[
['Cellule spécialisée','Cellule adaptée à une fonction précise.','Une cellule musculaire possède beaucoup de structures contractiles. Quelle notion illustre-t-elle ?','Sa structure est adaptée à la contraction.'],
['Métabolisme','Ensemble des réactions chimiques d’une cellule.','Une cellule transforme glucose et dioxygène en produits et libère de l’énergie utilisable. Quelle notion ?','Ce sont des réactions chimiques réalisées dans la cellule.'],
['ADN','Molécule portant une information génétique.','Deux cellules du même individu possèdent généralement le même patrimoine mais expriment différents gènes. Quel support contient cette information ?','L’information est portée par les séquences d’ADN.'],
['Photosynthèse','Production de matière organique à partir de matière minérale grâce à la lumière.','Une algue éclairée consomme du CO₂ et produit de la matière organique. Quel processus ?','Elle convertit l’énergie lumineuse en énergie chimique.']
]);
concepts('biodiversity',sv,'Biodiversité et évolution','La diversité du vivant s’observe à différentes échelles et change sous l’effet de mécanismes évolutifs.',[
['Diversité génétique','Variations des allèles au sein d’une population.','Dans une population de coccinelles, un gène existe en plusieurs versions. Quelle diversité ?','Les différences se trouvent au sein d’une même espèce.'],
['Sélection naturelle','Reproduction différentielle liée à des caractères héréditaires dans un milieu donné.','Des insectes héréditairement mieux camouflés laissent davantage de descendants. Quel mécanisme ?','Le caractère avantageux devient plus fréquent au fil des générations.'],
['Dérive génétique','Variation aléatoire de la fréquence des allèles, surtout dans les petites populations.','Une tempête laisse par hasard une petite population aux fréquences d’allèles différentes. Quel mécanisme ?','Le changement vient du hasard, non d’un avantage.'],
['Spéciation','Formation de nouvelles espèces.','Deux populations isolées divergent jusqu’à ne plus pouvoir échanger de gènes. Quel processus ?','L’isolement reproducteur caractérise une séparation évolutive.']
]);
concepts('landscape',sv,'Géosciences et paysages','Les roches sont altérées, les fragments transportés puis déposés. Ces processus façonnent les paysages.',[
['Altération','Transformation physique ou chimique des roches en place.','L’eau gèle dans une fissure et fragmente progressivement une roche. Quelle étape ?','La roche est transformée sur place.'],
['Érosion et transport','Enlèvement et déplacement des matériaux.','Une rivière emporte des particules issues de sa berge. Quelle étape ?','Les matériaux sont déplacés par le courant.'],
['Sédimentation','Dépôt de particules lorsque le transport ralentit.','Des grains se déposent au fond d’un lac calme. Quelle étape ?','La vitesse de l’eau ne suffit plus à les transporter.']
]);
concepts('agriculture',sv,'Agrosystèmes et agriculture durable','Un agrosystème produit de la biomasse sous gestion humaine, avec entrées et sorties de matière et d’énergie.',[
['Intrant','Ressource apportée au système de production.','Un agriculteur apporte de l’eau d’irrigation à la parcelle. Quelle catégorie ?','L’eau entre dans le système.'],
['Rendement','Quantité récoltée rapportée à une surface.','On compare 6 tonnes de récolte par hectare à 4 tonnes par hectare. Quelle grandeur ?','La surface sert de dénominateur.'],
['Durabilité','Préservation des ressources et des fonctions écologiques à long terme.','Une rotation de cultures limite l’épuisement du sol et réduit les besoins en intrants. Quel objectif ?','Le système maintient sa capacité de production dans le temps.']
]);
concepts('reproduction',sv,'Procréation et sexualité humaine','La reproduction humaine repose sur les gamètes, les hormones et la fécondation. La sexualité implique aussi la santé, le consentement et la responsabilité.',[
['Ovulation','Libération d’un ovocyte par un ovaire.','Au cours d’un cycle, un ovaire libère une cellule reproductrice. Quel événement ?','L’ovocyte quitte le follicule ovarien.'],
['Fécondation','Union de deux gamètes formant une cellule-œuf.','Un spermatozoïde et un ovocyte fusionnent. Quel événement ?','Les patrimoines génétiques des gamètes se réunissent.'],
['Hormone','Messager chimique transporté notamment par le sang.','Une substance produite par une glande modifie l’activité d’un organe distant. Quelle notion ?','Un signal chimique coordonne plusieurs organes.']
]);
concepts('microbes',sv,'Micro-organismes et santé','Les interactions avec les microbes peuvent être bénéfiques, neutres ou pathogènes. La prévention repose sur la compréhension des modes de transmission.',[
['Microbiote','Communauté de micro-organismes associée à un milieu ou organisme.','Des bactéries intestinales participent à la digestion. Quelle notion ?','Elles appartiennent à une communauté de microbes vivant dans l’intestin.'],
['Agent pathogène','Agent biologique pouvant provoquer une maladie.','Un virus se multiplie dans un organisme et provoque une infection. Quelle notion ?','Cet agent peut perturber le fonctionnement de l’organisme.'],
['Vecteur biologique','Organisme qui transmet un agent pathogène.','Un moustique transmet un parasite entre deux personnes. Quel rôle joue le moustique ?','Il transporte et transmet l’agent infectieux.']
]);
concepts('poetry',f,'Poésie du Moyen Âge au XVIIIe siècle','La poésie travaille les sonorités, le rythme et les images pour produire un sens sensible. Les formes et usages évoluent selon les siècles.',[
['Métaphore','Rapprochement implicite de deux réalités, sans outil de comparaison.','Dans « La ville est un océan de lumières », quelle figure domine ?','La ville est identifiée à un océan sans comme.'],
['Anaphore','Répétition d’un mot ou groupe en début de segments successifs.','« Je vois le jour, je vois la mer, je vois la route. » Quel procédé ?','Le même début crée un rythme et une insistance.'],
['Allitération','Répétition perceptible d’un son consonantique.','« Six serpents sifflent sous les saules. » Quel procédé sonore ?','Le son consonantique /s/ domine.']
]);
concepts('theatre',f,'Théâtre du XVIIe au XXIe siècle','Le texte théâtral est destiné à être joué. Dialogue, indications scéniques et conflits permettent de construire l’action.',[
['Didascalie','Indication de jeu, de geste ou de décor.','« (Elle recule, la voix tremblante.) » Quelle fonction textuelle ?','Ce passage oriente le jeu sans être une réplique.'],
['Aparté','Parole supposée entendue du public et non des autres personnages.','Un personnage se tourne vers le public pour révéler son secret ; ses partenaires ne l’entendent pas. Quel procédé ?','L’information est réservée au public.'],
['Quiproquo','Malentendu sur une identité ou une situation.','Deux personnages pensent parler de personnes différentes portant le même prénom. Quel ressort dramatique ?','Le conflit repose sur une interprétation erronée.']
]);
concepts('novel',f,'Roman et récit du XVIIIe au XXIe siècle','Un récit construit un monde avec une voix narrative, un ordre temporel et un point de vue.',[
['Focalisation interne','Le lecteur accède à la perception d’un personnage.','« Lina tremblait. Elle ignorait ce qui se cachait derrière la porte. » Le récit ne livre que ses perceptions. Quel point de vue ?','Le savoir du lecteur est limité à celui de Lina.'],
['Analepse','Retour narratif vers un événement antérieur.','En 2026, un personnage se souvient soudain de son enfance en 2015. Quel procédé ?','Le récit revient momentanément dans le passé.'],
['Narrateur externe','Voix narrative qui ne participe pas à l’histoire comme personnage.','Un récit à la troisième personne est raconté par une voix absente de l’action. Quel statut ?','Le narrateur ne figure pas comme personnage.']
]);
concepts('argument',f,'Littérature d’idées et presse du XIXe au XXIe siècle','Un texte argumentatif défend une position en s’appuyant sur des raisons et des exemples. La presse exige de distinguer faits et opinions.',[
['Thèse','Position que l’auteur défend.','« La bibliothèque devrait rester ouverte le dimanche. » Quel élément de l’argumentation ?','La phrase présente une position à défendre.'],
['Argument','Raison utilisée pour soutenir une thèse.','« Certains élèves ne disposent pas d’un lieu calme à la maison. » Pourquoi maintenir la bibliothèque ouverte ?','Cette raison soutient la proposition.'],
['Exemple','Cas concret qui illustre une idée ou un argument.','« Dans notre quartier, trois élèves ont utilisé la salle samedi. » Quel rôle ?','Le cas précis illustre un argument général.']
]);
concepts('grammar',f,'Grammaire, syntaxe et expression','La construction des phrases permet de préciser les relations entre les idées et d’assurer la cohérence du texte.',[
['Subordonnée relative','Proposition qui complète un nom ou pronom.','Dans « Le livre que tu lis est neuf », quelle est la nature de « que tu lis » ?','Elle complète le nom livre.'],
['Subordonnée circonstancielle','Proposition qui indique notamment une cause, un temps, une condition ou un but.','« Nous restons parce qu’il pleut. » Quelle nature a la proposition introduite par parce que ?','Elle exprime la cause.'],
['Accord sujet-verbe','Adaptation du verbe à la personne et au nombre du sujet.','Dans « Les élèves travaillent », pourquoi écrit-on travaillent ?','Le sujet est à la troisième personne du pluriel.']
]);
concepts('ancient',h,'Méditerranée antique et médiévale','Le bassin méditerranéen est un espace d’échanges et de conflits où se construisent des formes politiques et des héritages culturels.',[
['Citoyenneté athénienne','Statut politique réservé à une partie des habitants dans l’Athènes antique.','Une assemblée de citoyens décide des lois, mais femmes, esclaves et métèques en sont exclus. Quel modèle ?','La participation directe est réservée aux citoyens.'],
['Empire romain','Vaste ensemble gouverné depuis Rome, intégré par des institutions et des réseaux.','Des voies relient des villes, où le droit et la culture romaine se diffusent. Quel cadre ?','L’Empire organise des territoires étendus.'],
['Échanges médiévaux','Circulation de biens, savoirs et personnes entre sociétés méditerranéennes.','Des marchands et traducteurs relient ports chrétiens et musulmans. Quelle dynamique ?','Les échanges se poursuivent malgré les rivalités politiques et religieuses.']
]);
concepts('renaissance',h,'XVe-XVIe siècles : nouveaux horizons','Les explorations, l’humanisme et les ruptures religieuses transforment les sociétés européennes et leurs relations avec le monde.',[
['Humanisme','Courant intellectuel qui valorise les savoirs, les textes anciens et les capacités humaines.','Un érudit compare plusieurs manuscrits antiques et défend l’éducation. Quel courant ?','Il revient aux sources et exerce un regard critique.'],
['Réforme protestante','Mouvements de rupture avec l’autorité de l’Église catholique au XVIe siècle.','Des réformateurs contestent des pratiques religieuses et défendent de nouvelles doctrines. Quel processus ?','Ces contestations conduisent à des confessions distinctes.'],
['Colonisation','Domination et exploitation de territoires et de populations par une puissance extérieure.','Des conquérants imposent leur pouvoir et exploitent le travail des populations dans les Amériques. Quel phénomène ?','La conquête établit une domination durable et asymétrique.']
]);
concepts('state',h,'État à l’époque moderne','La construction des États européens s’accompagne de centralisation et de débats sur les limites du pouvoir.',[
['Monarchie absolue','Régime où le souverain revendique une autorité politique très étendue.','Sous Louis XIV, le roi concentre le gouvernement et organise sa cour. Quel modèle ?','Le pouvoir royal est central dans les institutions.'],
['Monarchie parlementaire','Régime monarchique où le Parlement limite et encadre le pouvoir royal.','En Angleterre, le Bill of Rights encadre la couronne et renforce le Parlement. Quel modèle ?','Le roi ne gouverne pas sans règles ni institutions de contrôle.'],
['Centralisation','Concentration des décisions administratives et politiques autour d’un centre.','Des représentants du roi contrôlent l’administration provinciale. Quelle dynamique ?','Le centre exerce un contrôle sur les territoires.']
]);
concepts('enlightenment',h,'Lumières et transformations du XVIIIe siècle','La critique rationnelle, la circulation des savoirs et la transformation des sociétés remettent en question des hiérarchies établies.',[
['Lumières','Courant privilégiant la raison, la critique et la diffusion des connaissances.','Des auteurs défendent la tolérance et critiquent les privilèges. Quel courant ?','La raison sert à discuter l’ordre social et politique.'],
['Esclavage atlantique','Système de traite, déportation et travail forcé dans l’espace atlantique.','Des plantations coloniales exploitent des personnes réduites en esclavage. Quel système ?','L’économie repose sur la coercition et la privation de liberté.'],
['Société d’ordres','Organisation sociale fondée sur des statuts juridiques et privilèges distincts.','Clergé, noblesse et tiers état ont des droits et obligations différents. Quel modèle ?','Les individus sont classés selon leur ordre.']
]);
concepts('geo-env',h,'Sociétés et environnements','Les sociétés exploitent des ressources, s’adaptent aux aléas et modifient leur environnement. Le risque dépend aussi des enjeux exposés.',[
['Aléa','Phénomène potentiellement dommageable.','Une rivière connaît une crue sans qu’aucune maison soit située dans la zone. Comment nommer le phénomène ?','La crue est un événement potentiellement dangereux.'],
['Vulnérabilité','Fragilité des populations et biens face à un aléa.','Des habitations sont peu résistantes et les habitants disposent de peu de moyens d’évacuation. Quelle notion ?','Les dommages potentiels dépendent de la fragilité et des capacités.'],
['Ressource','Élément mobilisé par une société pour répondre à ses besoins.','Un territoire utilise une nappe souterraine pour alimenter ses habitants en eau. Quelle notion ?','L’eau devient une ressource parce qu’elle est mobilisée.']
]);
concepts('geo-dev',h,'Population et développement','La croissance de la population, le vieillissement et les inégalités de développement se combinent différemment selon les territoires.',[
['Transition démographique','Passage de natalité et mortalité élevées à des taux faibles.','La mortalité baisse d’abord, puis la natalité diminue. Quel processus ?','Le décalage produit une phase de croissance rapide.'],
['IDH','Indicateur combinant santé, éducation et niveau de vie.','On compare espérance de vie, scolarisation et revenu de deux territoires. Quel indicateur ?','Ces trois dimensions composent l’indice de développement humain.'],
['Inégalités territoriales','Écarts d’accès aux ressources, services et opportunités entre espaces.','Deux régions ont des accès très différents aux hôpitaux et écoles. Quelle notion ?','La localisation influence les conditions de vie.']
]);
concepts('geo-mobility',h,'Mobilités et France','Les populations se déplacent pour travailler, habiter, étudier ou séjourner ; réseaux et frontières structurent les mobilités.',[
['Migration','Changement durable du lieu de résidence.','Une famille s’installe dans une autre région pour plusieurs années. Quelle mobilité ?','Le lieu de résidence change durablement.'],
['Mobilité pendulaire','Déplacement régulier entre domicile et lieu d’activité.','Chaque matin, une personne prend le train pour travailler et rentre le soir. Quelle mobilité ?','Le déplacement est quotidien et réversible.'],
['Tourisme','Déplacement temporaire hors de l’environnement habituel.','Un groupe séjourne une semaine dans une région pour visiter des sites culturels. Quelle mobilité ?','Il s’agit d’un séjour temporaire de loisir.']
]);
concepts('ses-method',s,'Méthodes des sciences sociales','Les sciences sociales construisent des hypothèses, recueillent des données et distinguent explication et jugement.',[
['Corrélation','Association statistique entre deux variables.','Dans une enquête, deux variables évoluent ensemble, sans preuve de cause. Quel lien ?','L’association ne démontre pas une causalité.'],
['Causalité','Lien par lequel un facteur contribue à produire un effet.','Une étude contrôlée identifie l’effet propre d’une intervention. Quel type de lien recherche-t-elle ?','Le protocole vise à isoler un effet causal.'],
['Échantillon','Sous-ensemble de la population étudiée.','Un sondage interroge 600 personnes parmi tous les habitants. Quelle notion ?','Les personnes interrogées forment un sous-ensemble.']
]);
numeric('wealth',s,'Création et mesure des richesses','La valeur ajoutée mesure la richesse créée par une organisation. Le PIB agrège les valeurs ajoutées et certains impôts nets sur les produits.',[['CA','Chiffre d’affaires'],['CI','Consommations intermédiaires'],['VA','Valeur ajoutée']],['VA = valeur de production − CI'],['Production 800 €, CI 300 € : VA=500 €.'],'La valeur ajoutée n’est pas le bénéfice.',[
d=>{let a=rand(5,20)*100,b=rand(1,4)*100;return calc('Calcule la valeur ajoutée.', 'Production '+a+' € ; CI '+b+' €',a-b,'€','Soustrais les consommations intermédiaires.',a+' − '+b+' = '+(a-b),'On retire les biens et services consommés dans la production.')},
d=>{let a=rand(1,8)*100,b=rand(1,8)*100;return calc('Calcule la valeur de production.', 'VA '+a+' € ; CI '+b+' €',a+b,'€','Réorganise VA=production−CI.',a+' + '+b+' = '+(a+b),'On ajoute les consommations intermédiaires à la richesse créée.')},
d=>choice('Quel indicateur ne mesure pas directement la qualité de vie ?','PIB',['Espérance de vie','Accès à l’éducation'],'Le PIB mesure une production économique et non toutes les dimensions du bien-être.','Distingue production et conditions de vie.')
]);
concepts('market',s,'Formation des prix sur un marché','Un marché met en relation offreurs et demandeurs. Le prix peut influencer les quantités proposées et demandées.',[
['Demande','Quantité que les acheteurs souhaitent acquérir à un prix donné.','À prix plus bas, davantage de ménages veulent acheter des vélos. Quelle courbe décrit leurs intentions ?','Ce sont les quantités souhaitées par les acheteurs.'],
['Offre','Quantité que les vendeurs souhaitent vendre à un prix donné.','Des producteurs proposent davantage de fruits lorsque le prix augmente. Quelle courbe ?','Ce sont les quantités mises en vente.'],
['Équilibre','Situation où quantité offerte et demandée coïncident.','Au prix de 5 €, vendeurs et acheteurs souhaitent échanger exactement 100 unités. Quelle situation ?','Il n’existe à ce prix ni excès d’offre ni excès de demande.']
]);
concepts('socialization',s,'Socialisation et acteurs sociaux','Les individus apprennent des normes, des valeurs et des comportements au cours de leur vie.',[
['Norme','Règle de comportement attendue dans un groupe.','Dans une classe, on attend que chacun lève la main avant de parler. Quelle notion ?','C’est une attente de comportement.'],
['Valeur','Idéal jugé souhaitable par un groupe ou une société.','Un club défend le respect et l’entraide. Quelle notion ?','Ce sont des principes considérés comme importants.'],
['Instance de socialisation','Groupe ou institution qui participe aux apprentissages sociaux.','La famille transmet des habitudes et l’école apprend des règles collectives. Quel rôle ?','Ces milieux contribuent à façonner des pratiques et des représentations.']
]);
concepts('politics',s,'Organisation de la vie politique','Les institutions organisent l’exercice du pouvoir et les acteurs participent de plusieurs façons à la vie politique.',[
['Pouvoir législatif','Fonction consistant à voter les lois.','Une assemblée débat puis adopte une proposition de loi. Quel pouvoir ?','Elle exerce la fonction législative.'],
['Parti politique','Organisation cherchant à conquérir ou exercer le pouvoir par un programme.','Des candidats se présentent aux élections avec un programme commun. Quel type d’organisation ?','L’objectif est la participation au pouvoir politique.'],
['Association','Organisation collective poursuivant un but commun sans partage de bénéfices.','Des citoyens créent un collectif de défense de l’environnement sans présenter de candidats. Quelle organisation ?','Elle poursuit un objectif collectif sans nécessairement conquérir le pouvoir.']
]);
concepts('employment',s,'Diplôme, emploi et salaire','La formation est liée aux chances d’emploi et aux rémunérations, mais d’autres facteurs jouent aussi.',[
['Capital humain','Connaissances, compétences et expériences productives.','Une formation améliore des compétences techniques. Quelle notion se développe ?','Les compétences peuvent contribuer à la productivité.'],
['Chômage','Situation d’une personne sans emploi, disponible et recherchant un emploi selon les critères statistiques.','Une personne disponible cherche activement un travail sans en avoir. Quelle situation ?','Elle remplit les conditions usuelles du chômage statistique.'],
['Qualification','Ensemble de compétences reconnues pour un emploi ou une personne.','Un poste demande un diplôme et une expérience technique précis. Quelle notion ?','Ces exigences décrivent des compétences reconnues.']
]);
concepts('english-identity',e,'Self-image and relationships','Pour se présenter et échanger, on mobilise le présent simple, le présent progressif et le lexique de l’identité.',[
['She plays tennis every week.','Habitude au présent simple, avec -s à la troisième personne.','Choisis la phrase correcte pour dire : elle joue au tennis chaque semaine.','Every week indique une habitude ; she exige plays.'],
['They are studying now.','Action en cours : be + verbe-ing.','Traduis : ils étudient en ce moment.','Now indique une action en cours ; they s’accorde avec are.'],
['I am interested in art.','Exprimer un centre d’intérêt avec interested in.','Comment dire : je m’intéresse à l’art ?','La préposition attendue est in.']
]);
concepts('english-generations',e,'Living between generations','On décrit le passé, les souvenirs et les changements entre générations grâce au prétérit et aux marqueurs chronologiques.',[
['Used to','Habitude passée qui n’est plus actuelle.','Grandpa ___ walk to school when he was young. Quel marqueur d’habitude révolue ?','Used to signale une habitude ancienne.'],
['Went','Prétérit irrégulier de go.','Yesterday, we ___ to the museum. Quel verbe ?','Yesterday indique un événement passé daté ; le prétérit de go est went.'],
['Have lived','Present perfect de live avec sujet pluriel ou I/you.','They ___ here since 2020, and still live here. Quelle forme ?','Since indique un point de départ ; la situation continue.']
]);
concepts('english-memory',e,'The past in the present','Les lieux et monuments permettent d’interroger la mémoire. La voix passive met l’accent sur ce qui reçoit l’action.',[
['Was built','Passif au prétérit, sujet singulier.','The bridge ___ in 1880. Quelle forme convient ?','Le pont reçoit l’action et la date est passée.'],
['Memorial','Lieu ou objet destiné à conserver le souvenir.','A monument commemorates a historical event. What is it?','A memorial commemorates people or events.'],
['Although','Conjonction de concession.','___ it is old, the building is still useful. Quel connecteur ?','Although introduit une opposition entre deux faits.']
]);
concepts('english-challenges',e,'Challenges and transitions','Pour discuter de défis sociaux et environnementaux, on formule des hypothèses, des conseils et des conséquences.',[
['Should','Auxiliaire modal pour conseiller.','You ___ save water if possible. Quel modal exprime un conseil ?','Should présente une recommandation.'],
['Will','Auxiliaire du futur.','If we recycle more, we ___ reduce waste. Quelle forme marque la conséquence future ?','La condition au présent peut être suivie du futur will.'],
['Must not','Interdiction forte.','You ___ share someone’s private information without permission. Quelle forme exprime une interdiction ?','Must not indique qu’une action est interdite.']
]);
concepts('english-art',e,'Creating and recreating','Décrire une œuvre, comparer des versions et exprimer une opinion nécessite des adjectifs, des comparatifs et des raisons.',[
['More colourful','Comparatif de supériorité de colourful.','This painting is ___ than the sketch. Quelle forme ?','Un adjectif long utilise généralement more.'],
['Because','Connecteur exprimant la cause.','I like the film ___ the story is original. Quel connecteur ?','Because introduit une justification.'],
['The most original','Superlatif de original.','Of these three designs, this is ___ . Quelle forme exprime le degré maximum ?','Le superlatif d’un adjectif long utilise the most.']
]);
concepts('english-commonwealth',e,'The Commonwealth','Le Commonwealth regroupe des États souverains aux histoires diverses, dont beaucoup ont des liens historiques avec l’ancien Empire britannique.',[
['Independence','Autonomie politique d’un État souverain.','A former colony becomes a sovereign state. Which concept?','Independence means political self-government.'],
['Cultural diversity','Coexistence de cultures et traditions variées.','A country uses several languages and celebrates varied traditions. Which concept?','Diversity describes the presence of distinct cultural practices.'],
['Heritage','Patrimoine transmis par les générations précédentes.','Communities preserve stories, buildings and traditions from the past. Which concept?','Heritage is passed from generation to generation.']
]);
concepts('internet',t,'Internet et réseaux','Internet relie des réseaux. Des protocoles permettent l’adressage, la transmission et l’acheminement des données.',[
['Adresse IP','Identifiant logique d’une interface sur un réseau.','Un paquet doit être dirigé vers une machine précise. Quelle information identifie sa destination réseau ?','Le routage s’appuie sur les adresses IP.'],
['Routeur','Équipement qui transmet des paquets entre réseaux.','Des paquets passent d’un réseau local à un réseau externe. Quel équipement choisit leur prochaine étape ?','Un routeur transfère les paquets entre réseaux.'],
['DNS','Service associant des noms de domaine à des informations dont les adresses IP.','Un navigateur doit résoudre le nom example.org. Quel service ?','Le DNS permet de trouver une adresse associée au nom.']
]);
concepts('web',t,'Le Web','Le Web utilise Internet pour accéder à des ressources reliées par des liens. Un navigateur envoie des requêtes aux serveurs.',[
['URL','Adresse d’une ressource Web.','On saisit https://example.org/page dans le navigateur. Quelle notion ?','Cette adresse désigne une ressource.'],
['HTTP','Protocole d’échange de requêtes et réponses Web.','Un navigateur demande au serveur une page. Quel protocole structure cet échange ?','HTTP définit la forme des requêtes et réponses.'],
['HTML','Langage de balisage structurant le contenu d’une page.','Des balises définissent titres, paragraphes et liens. Quel langage ?','HTML structure le document ; CSS décrit sa présentation.']
]);
concepts('social-net',t,'Réseaux sociaux et traces numériques','Un réseau social représente des relations et organise la circulation de contenus. Les traces et choix de confidentialité ont des conséquences.',[
['Graphe','Modèle composé de sommets et de liens.','On représente des comptes par des points et leurs relations par des traits. Quelle structure ?','Les comptes sont des sommets, les relations des arêtes.'],
['Trace numérique','Information laissée par une activité numérique.','Une plateforme conserve l’historique des pages consultées. Quelle notion ?','L’activité laisse une information enregistrée.'],
['Paramètres de confidentialité','Réglages limitant l’accès à des informations personnelles.','Un élève restreint ses publications à ses contacts. Quelle action ?','Il modifie les personnes qui peuvent accéder au contenu.']
]);
concepts('data',t,'Données structurées','Une table organise les informations en enregistrements et attributs. On peut filtrer et trier les données.',[
['Attribut','Caractéristique représentée par une colonne.','Dans une table de livres, la colonne auteur représente quoi ?','Elle décrit une propriété de chaque enregistrement.'],
['Enregistrement','Ensemble de valeurs décrivant un objet, souvent une ligne.','Une ligne contient titre, auteur et année d’un livre. Quelle notion ?','La ligne rassemble les valeurs d’un objet.'],
['Filtre','Sélection des lignes satisfaisant une condition.','On affiche uniquement les livres parus après 2020. Quelle opération ?','Les lignes qui ne satisfont pas la condition sont masquées.']
]);
concepts('location',t,'Localisation, cartographie et mobilité','Des satellites permettent d’estimer une position. Un itinéraire est calculé sur un réseau de voies à partir de critères.',[
['GNSS','Système de positionnement par satellites.','Un récepteur estime sa position grâce à des signaux de plusieurs satellites. Quel système ?','La combinaison des signaux permet d’estimer une position.'],
['Coordonnées géographiques','Latitude et longitude définissant une position terrestre.','Un point est défini par 14,6° N et 90,5° O. Quelle représentation ?','Les angles repèrent la position sur la Terre.'],
['Graphe routier','Modèle de carrefours et segments de routes reliés.','Un algorithme choisit un chemin minimisant la durée entre des intersections. Quel modèle ?','Les intersections et les voies forment les sommets et liens d’un graphe.']
]);
concepts('embedded',t,'Informatique embarquée et objets connectés','Un système embarqué traite des données issues de capteurs et commande des actionneurs selon un programme.',[
['Capteur','Composant convertissant une grandeur physique en signal.','Un thermomètre numérique détecte une variation de température. Quel composant ?','Il fournit au système une valeur liée à la température.'],
['Actionneur','Composant qui agit sur l’environnement.','Un moteur ouvre un volet sur ordre du programme. Quel rôle ?','Il transforme une commande en action physique.'],
['Microcontrôleur','Circuit programmable qui traite des entrées et commande des sorties.','Une petite carte lit un capteur et déclenche un moteur selon un seuil. Quel composant pilote ?','Elle exécute le programme de commande.']
]);
numeric('photo',t,'Photographie numérique','Une image matricielle contient des pixels. En RVB, trois composantes décrivent une couleur.',[['Pixel','Élément d’image'],['RVB','Rouge, vert, bleu'],['Octet','8 bits']],['Pixels = largeur × hauteur','RVB 8 bits par canal = 24 bits par pixel'],['100 × 100 pixels à 3 octets/pixel : 30 000 octets sans compression.'],'Le poids d’un fichier compressé n’est pas celui des pixels bruts.',[
d=>{let a=rand(2,8)*100,b=rand(2,8+d)*100;return calc('Nombre de pixels ?',a+' × '+b,a*b,'pixels','Multiplie largeur et hauteur.',a+' × '+b+' = '+a*b,'Chaque ligne contient la largeur en pixels.')},
d=>{let a=rand(1,9)*100;return calc('Taille brute en octets ?',a+' pixels ; 3 octets/pixel',a*3,'octets','Multiplie le nombre de pixels par 3.',a+' × 3 = '+a*3,'RVB utilise ici un octet pour chaque canal.')},
d=>choice('Quel code RVB donne un rouge pur ?','(255,0,0)',['(0,255,0)','(0,0,255)'],'Seul le canal rouge est au maximum.','L’ordre des canaux est rouge, vert, bleu.')
]);
concepts('emc-law',v,'État de droit, libertés et responsabilités','L’État de droit soumet les pouvoirs aux règles juridiques et protège les droits fondamentaux ; les libertés s’exercent dans le respect des autres.',[
['État de droit','Système dans lequel autorités et citoyens sont soumis au droit et des garanties juridictionnelles existent.','Une décision administrative peut être contestée devant une juridiction indépendante. Quel principe ?','Les pouvoirs publics sont contrôlés par le droit.'],
['Liberté d’expression','Droit d’exprimer des opinions dans les limites prévues par la loi.','Un journal critique une politique publique sans porter atteinte illégalement aux personnes. Quel droit ?','La critique politique relève de la liberté d’expression.'],
['Responsabilité','Obligation de répondre de ses actes et de respecter les droits d’autrui.','Un élève vérifie une information avant de la partager pour ne pas nuire à autrui. Quel principe ?','Il tient compte des conséquences de ses actes.']
]);
concepts('emc-rights',v,'Droits, égalité et vivre ensemble','L’égalité en droit, la lutte contre les discriminations et la laïcité permettent une vie collective respectueuse des convictions et des droits.',[
['Égalité en droit','Mêmes droits et obligations devant la loi, sans distinction illégitime.','Deux personnes dans une situation juridique identique bénéficient des mêmes garanties. Quel principe ?','La loi s’applique selon les mêmes règles.'],
['Discrimination','Traitement défavorable fondé sur un critère interdit dans un domaine prévu par la loi.','Une candidature est écartée uniquement en raison de son origine. Quelle situation ?','L’origine est un critère qui ne doit pas motiver ce rejet.'],
['Laïcité','Principe garantissant notamment la liberté de conscience et la neutralité de l’État.','L’administration traite de façon égale les citoyens quelles que soient leurs convictions. Quel principe ?','La neutralité de l’État protège la liberté de conscience.']
]);
// Additional strands from the official Seconde programmes.
numeric('logic',m,'Ensembles et raisonnement logique','Une implication ne se renverse pas automatiquement ; un contre-exemple suffit à réfuter une affirmation universelle.',[['∈','Appartient à'],['∩','Intersection'],['∪','Réunion'],['⇒','Implication']],['A ∩ B : éléments dans les deux ensembles','A ∪ B : éléments dans au moins un ensemble'],['Tout multiple de 4 est pair.','La réciproque est fausse : 6 est pair sans être multiple de 4.'],'Une implication vraie ne garantit pas sa réciproque.',[
d=>{let a=rand(2,6)*2;return choice('Tout nombre pair est-il divisible par '+(a*2)+' ?','Non : '+a+' est un contre-exemple.',['Oui, car les deux nombres sont pairs.','Oui, par définition.'],a+' est pair mais strictement inférieur à '+a*2+'.','Cherche un nombre pair non divisible par '+a*2+'.')},
d=>{let a=N(d);return calc('Les ensembles A et B ont respectivement '+(a+3)+' et '+(a+4)+' éléments, dont '+a+' en commun. Combien dans A ∪ B ?','|A ∪ B| = |A| + |B| − |A ∩ B|',a+7,'','Ne compte pas deux fois les éléments communs.',(a+3)+' + '+(a+4)+' − '+a+' = '+(a+7),'On soustrait une fois les éléments présents dans les deux ensembles.')},
d=>{let a=N(d);return choice('Si x > '+a+', alors x > '+(a-1)+'. La réciproque est-elle vraie ?','Non : x = '+a+' la réfute.',['Oui, toujours.','La première implication est fausse.'],'x = '+a+' vérifie la seconde inégalité, pas la première.','Inverse les deux conditions et teste une valeur.') }
]);
numeric('cross-stats',m,'Tableaux croisés et fréquences','Un tableau croisé compte des individus selon deux critères. Une fréquence conditionnelle utilise seulement le groupe de référence.',[['n','Effectif total'],['n(A∩B)','Effectif commun'],['f','Fréquence']],['f(A)=n(A)/n','f(A parmi B)=n(A∩B)/n(B)'],['Dans un groupe de 20 sportifs, 8 nagent.','La fréquence des nageurs parmi les sportifs est 8/20 = 40 %.'],'Le dénominateur est le groupe demandé, pas toujours le total.',[
d=>{let n=rand(2,9)*10,k=rand(1,n-1);return calc('Sur '+n+' élèves, '+k+' prennent le bus. Quel pourcentage ?', 'f = effectif / total',100*k/n,'%','Divise puis multiplie par 100.',k+' / '+n+' × 100 ≈ '+fr(100*k/n),'Le groupe de référence comprend tous les élèves.')},
d=>{let n=rand(3,9)*10,k=rand(1,n-1);return calc('Sur '+(n+20)+' élèves, '+n+' font du sport et '+k+' de ces sportifs nagent. Quel pourcentage de sportifs nagent ?', 'f = nageurs sportifs / sportifs',100*k/n,'%','Le dénominateur est le nombre de sportifs.',k+' / '+n+' × 100 ≈ '+fr(100*k/n),'On cherche une fréquence à l’intérieur du groupe des sportifs.')},
d=>{let a=N(d),b=N(d);return calc('Un tableau compte '+a+' élèves dans une catégorie et '+b+' dans l’autre, sans recouvrement. Quel effectif total ?','n = n₁ + n₂',a+b,'','Additionne les deux effectifs.',a+' + '+b+' = '+(a+b),'Chaque élève est compté une seule fois.') }
]);
numeric('extrema',m,'Variations, extremums et lecture de fonctions','Une fonction croissante conserve l’ordre des abscisses ; un minimum est la plus petite valeur atteinte sur un intervalle.',[['x','Antécédent'],['f(x)','Image'],['min','Valeur minimale']],['x₁ < x₂ et f croissante ⇒ f(x₁) ≤ f(x₂)','Pour x², minimum en 0 sur ℝ'],['Sur [−2 ; 3], le minimum de x² vaut 0.','Le maximum vaut 9, atteint en 3.'],'Ne confonds pas la valeur du maximum et son antécédent.',[
d=>{let a=N(d),b=a+rand(1,5);return calc('Quel est le maximum de f(x)=x² sur [−'+a+' ; '+b+'] ?','Comparer '+a+'² et '+b+'²',b*b,'','Le carré augmente avec la distance à zéro.',b+'² = '+b*b,'La borne positive est ici la plus éloignée de zéro.')},
d=>{let a=rand(-8,-1),b=rand(1,9);return calc('Quel est le minimum de f(x)=x² sur ['+a+' ; '+b+'] ?','f(x)=x²',0,'','Le carré est toujours positif ou nul.','f(0)=0','L’intervalle contient zéro.')},
d=>{let a=N(d),b=N(d);return choice('f(x)=−'+a+'x + '+b+' est-elle croissante ou décroissante ?','Décroissante.',['Croissante.','Constante.'],'Le coefficient directeur est négatif.','Observe le signe du coefficient de x.') }
]);
numeric('identification',p,'Identifier une espèce chimique','Une espèce peut être reconnue par ses propriétés physiques ou par comparaison chromatographique. Une mesure seule ne suffit pas toujours.',[['Rf','Rapport frontal'],['d','Distance parcourue par une tache'],['D','Distance du front du solvant']],['Rf = d / D','0 ≤ Rf ≤ 1'],['Une tache monte de 3 cm et le front de 6 cm.','Rf = 3/6 = 0,5.'],'Les distances sont mesurées depuis la ligne de dépôt.',[
d=>{let D=rand(5,10),a=rand(1,D-1);return calc('Calcule le rapport frontal de la tache.','d = '+a+' cm ; D = '+D+' cm',a/D,'','Divise la distance de la tache par celle du front.',a+' / '+D+' ≈ '+fr(a/D),'Les unités se simplifient ; le rapport n’a pas d’unité.')},
d=>{let a=rand(1,5);return choice('Deux taches sont à la même hauteur ('+a+' cm) sur la même plaque. Que peut-on conclure ?','Elles peuvent correspondre à la même espèce.',['Il s’agit nécessairement de deux espèces différentes.','Le mélange est forcément pur.'],'Même rapport frontal sous les mêmes conditions : indice de compatibilité, pas preuve absolue.','Compare les déplacements dans les mêmes conditions.')},
d=>choice('Quel matériel permet de mesurer précisément un volume final de solution préparée ?','Une fiole jaugée.',['Un bécher non gradué.','Une spatule.'],'La fiole jaugée possède un trait correspondant à un volume défini.','Cherche un récipient étalonné.')
]);
numeric('electrons',p,'Configuration électronique, ions et molécules','Les électrons occupent des sous-couches. Les électrons de valence interviennent dans les liaisons et la formation des ions.',[['Z','Nombre de protons'],['e⁻','Électron'],['Liaison covalente','Partage d’un doublet électronique']],['Atome neutre : Z électrons','Ion X⁺ : Z − 1 électrons','Ion X⁻ : Z + 1 électrons'],['Na possède 11 électrons : 1s² 2s² 2p⁶ 3s¹.','Na⁺ possède 10 électrons.'],'Un ion ne change pas son nombre de protons.',[
d=>{let z=pick([3,11,19]);return calc('Combien d’électrons possède un ion de charge +1 ?','Z = '+z,z-1,'','Un ion positif a perdu un électron.',z+' − 1 = '+(z-1),'Le noyau reste identique.')},
d=>{let z=pick([9,17]);return calc('Nombre d’électrons de X⁻ ?', 'Z = '+z,z+1,'','Un ion négatif a gagné un électron.',z+' + 1 = '+(z+1),'Le signe − indique un excès de charge électronique.')},
d=>{let z=pick([6,7,8,9]);return calc('Combien d’électrons de valence possède cet atome de la deuxième période ?','Z = '+z,z-2,'','La couche interne 1s contient 2 électrons.',z+' − 2 = '+(z-2),'Les autres électrons sont sur la couche externe n=2.') }
]);
numeric('gravity',p,'Interaction gravitationnelle','Deux objets massifs s’attirent. La force gravitationnelle augmente avec les masses et diminue avec le carré de la distance.',[['G','Constante gravitationnelle'],['m₁,m₂','Masses'],['r','Distance entre les centres']],['F = G m₁m₂ / r²','P = mg près de la surface terrestre'],['Si r double, F est divisée par 4.','Si une masse double, F double.'],'La distance au carré ne correspond pas au double de la distance.',[
d=>{let k=rand(2,5);return calc('La distance entre deux objets est multipliée par '+k+'. Par quel facteur la force est-elle divisée ?','F ∝ 1/r²',k*k,'','Élève le facteur de distance au carré.',k+'² = '+k*k,'L’attraction diminue comme l’inverse du carré de la distance.')},
d=>{let a=N(d);return calc('Quel est le poids d’un objet sur Terre (g = 9,8 N/kg) ?','m = '+a+' kg',a*9.8,'N','Utilise P = mg.',a+' × 9,8 = '+fr(a*9.8),'Le poids est une force en newtons.')},
d=>{let k=rand(2,6);return calc('Une des deux masses est multipliée par '+k+'. Par quel facteur F augmente-t-elle à distance constante ?','F ∝ m₁m₂',k,'','La force est proportionnelle à chaque masse.','F nouvelle = '+k+' × F initiale','La distance et l’autre masse restent constantes.') }
]);
// Add original variations to previously fixed quiz questions, preserving the original mission IDs.
const oldVocab=C.generators.vocab;
C.generators.vocab=(i,d)=>{
 if(i!==0)return oldVocab(i,d);
 const a=pick(['sucre','sel','glucose','saccharose']);
 return choice('On dissout du '+a+' dans de l’eau. Quel est le soluté ?',a,['eau','solution entière'],a+' est l’espèce dissoute ; l’eau est le solvant.','Le soluté est ce que l’on dissout.');
};
const oldExplain=C.explain;C.explain=(q,...args)=>q.guide||oldExplain(q,...args);
const oldEvaluate=C.evaluate;C.evaluate=(q,value)=>{
 let result=oldEvaluate(q,value);
 if(q.guide&&q.type==='number'&&!result.ok&&!result.invalid){
  // Support the rounded four-decimal value explicitly displayed in the correction.
  const near=Math.round(q.answer*10000)/10000;
  if(near!==0&&oldEvaluate({...q,answer:near},value).ok)return {ok:true,message:'Exact à l’arrondi !'};
 }
 return result;
};
// Interactive experiments, using the same formulas as the corresponding courses.
C.simulators={
 'v2-density':{desc:'Change la masse et le volume ; observe la masse volumique.',inputs:[['Masse',10,500,10,100,'g'],['Volume',10,500,10,100,'mL']],result:(m,v)=>'ρ = m / V = '+fr(m/v)+' g/mL'},
 'v2-motion':{desc:'À distance égale, que se passe-t-il lorsque la durée augmente ?',inputs:[['Distance',10,200,10,100,'m'],['Durée',1,30,1,10,'s']],result:(d,t)=>'v = d / Δt = '+fr(d/t)+' m/s'},
 'v2-electric':{desc:'Observe comment la tension et la résistance modifient l’intensité.',inputs:[['Tension',1,24,1,12,'V'],['Résistance',10,120,10,60,'Ω']],result:(u,r)=>'I = U / R = '+fr(u/r)+' A'},
 'v2-sound':{desc:'Modifie la fréquence ; observe la durée d’une vibration.',inputs:[['Fréquence',100,2000,100,500,'Hz']],result:f=>'T = 1 / f = '+fr(1000/f)+' ms'},
 'v2-probability':{desc:'Tirage au hasard dans un sac : fais varier les boules rouges et bleues.',inputs:[['Rouges',1,20,1,4,''],['Bleues',1,20,1,6,'']],result:(a,b)=>'P(rouge) = '+a+'/'+(a+b)+' ≈ '+fr(a/(a+b)*100)+' %'}
};
for(const ch of C.chapters)for(const mission of ch.missions)if(C.simulators[mission.gen])mission.kind='Laboratoire';
const links={'math-numbers':['divisibility','real','powers'],'math-algebra':['algebra'],'math-functions':['reference-functions','lines'],'math-reason':['percent']};
for(const g of C.diagGroups)for(const id of links[g.id]||[])g.missions.push('v2-'+id+'-practice');
// Concept chapters have two complementary missions. Each covers every concept once,
// presenting a situation or asking for a definition, with shuffled options.
for(const ch of C.chapters.filter(x=>x.id.startsWith('v2-'))){
 const g=ch.missions[0].gen, original=C.generators[g];
 if(!['math','physics'].includes(ch.subject)&&!['v2-wealth','v2-photo'].includes(ch.id)){
  const length=C.lessons[g].terms.length;
  ch.missions[0].title='Situations : '+ch.title;
  ch.missions[0].count=length;
  C.generators[g]=(i,d)=>original(2*i,d);
  const other=g+'-recall';
  C.lessons[other]=C.lessons[g];C.generators[other]=(i,d)=>original(2*i+1,d);
  ch.missions.push({...ch.missions[0],id:g+'-recall',gen:other,title:'Notions : '+ch.title});
 }
}
})(typeof window!=='undefined'?window.EvoluContent:globalThis.EvoluContent);

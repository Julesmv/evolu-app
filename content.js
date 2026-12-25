/* Original exercises; no external services. New chapters can register generators here. */
(function(global){
const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[rand(0,a.length-1)];
const fr=n=>String(Math.round(n*10000)/10000).replace('.',',');
const expr=(a,b)=> (a===1?'x':a===-1?'−x':fr(a)+'x')+(b===0?'':b>0?' + '+fr(b):' − '+fr(-b));
const n=(prompt,formula,answer,unit,hint,steps,errors=[],context='')=>({type:'number',prompt,formula,answer,unit,hint,steps,errors,context});
const c=(prompt,options,answer,hint,steps,feedback=[])=>({type:'choice',prompt,options,answer,hint,steps,feedback});
const subjects=[
{id:'math',name:'Mathématiques',icon:'ƒ',kind:'math',levels:['Seconde','Première','Terminale']},
{id:'physics',name:'Physique-Chimie',icon:'⚗',kind:'science',levels:['Seconde','Première','Terminale']}
];
const chapters=[
{id:'affine',subject:'math',level:'Seconde',title:'Fonctions affines',description:'Construis des droites et utilise-les pour résoudre des problèmes.',missions:[
{id:'affine-lab',title:'Pilote la droite',kind:'Laboratoire',skills:'Représenter · Modéliser',desc:'Fais passer une droite par deux cibles.',gen:'graph'},
{id:'affine-image',title:'Images et antécédents',kind:'Entraînement',skills:'Calculer · Raisonner',desc:'Relie les valeurs de x et f(x).',gen:'image'},
{id:'affine-slope',title:'Décode la pente',kind:'Détective',skills:'Représenter · Calculer',desc:'Retrouve une expression à partir de points.',gen:'slope'},
{id:'affine-sign',title:'Variations et signe',kind:'Challenge',skills:'Raisonner · Communiquer',desc:'Étudie les variations et le zéro d’une fonction.',gen:'sign'},
{id:'affine-boss',title:'La mission des tarifs',kind:'Défi final',skills:'Modéliser · Raisonner',desc:'Compare deux offres et justifie ton choix.',gen:'tariff'}
]},
{id:'solution',subject:'physics',level:'Seconde',title:'Solutions aqueuses',description:'Prépare, mesure et dilue des solutions en laboratoire virtuel.',missions:[
{id:'solution-lab',title:'Prépare une solution',kind:'Laboratoire',skills:'Réaliser · Valider',desc:'Ajuste la masse et le volume pour atteindre une cible.',gen:'beaker'},
{id:'solution-vocab',title:'Le détective du labo',kind:'Découverte',skills:'S’approprier · Communiquer',desc:'Identifie le soluté, le solvant et le matériel.',gen:'vocab'},
{id:'solution-calc',title:'Maîtrise la concentration',kind:'Entraînement',skills:'Analyser · Réaliser',desc:'Calcule une concentration, une masse ou un volume.',gen:'concentration'},
{id:'solution-dilution',title:'Mission dilution',kind:'Challenge',skills:'Analyser · Valider',desc:'Calcule le volume à prélever et vérifie ton protocole.',gen:'dilution'},
{id:'solution-boss',title:'Contrôle qualité',kind:'Défi final',skills:'S’approprier · Valider',desc:'Analyse une préparation et trouve les erreurs.',gen:'quality'}
]}];
const generators={
graph(i,d){let a=pick(d===2?[-2.5,-1.5,-.5,.5,1.5,2.5]:[-2,-1,1,2]),b=rand(-2,2),x=pick([-2,-1,1,2].filter(x=>Math.abs(a*x+b)<=5)),y=a*x+b;return {type:'graph',prompt:'Ajuste a et b pour que la droite passe par A et B.',a,b,x,y,hint:'Commence par A : son abscisse vaut 0. Ensuite, modifie la pente pour atteindre B.',steps:['A(0 ; '+fr(b)+') donne b = '+fr(b)+'.','a = (yB − yA) / (xB − xA) = ('+fr(y)+' − ('+fr(b)+')) / '+x+' = '+fr(a)+'.','Donc f(x) = '+expr(a,b)+'.']}},
image(i,d){let a=pick(d>1?[-4,-3,-2,2,3,4]:[-2,2,3]),b=rand(-7,7),x=rand(-5,5),y=a*x+b;
if(i%2===0)return n('Calcule l’image de '+x+' par f.','f(x) = '+expr(a,b),y,'','Remplace x par '+x+' dans l’expression.', ['f('+x+') = '+a+' × ('+x+') + ('+b+')','f('+x+') = '+fr(y)],[[a*x,'N’oublie pas le terme constant b.'],[x+b,'Tu dois multiplier x par a avant d’ajouter b.']]);
return n('Détermine l’antécédent de '+y+' par f.','f(x) = '+expr(a,b),x,'','Résous f(x) = '+y+' : isole le terme en x.',[a+'x + ('+b+') = '+y,a+'x = '+y+' − ('+b+') = '+(y-b),'x = '+(y-b)+' / '+a+' = '+x],[[y-b,'Il reste à diviser par le coefficient de x.'],[(y+b)/a,'Vérifie le signe : soustrais b des deux membres.']])},
slope(i,d){let a=pick(d===2?[-2.5,-1.5,.5,1.5,2.5]:[-3,-2,-1,1,2,3]),b=rand(-4,4),x1=rand(-3,1),x2=x1+rand(2,4),y1=a*x1+b,y2=a*x2+b;
if(i%2===0)return n('Calcule le coefficient directeur de la droite (AB).','A('+x1+' ; '+y1+')  B('+x2+' ; '+y2+')',a,'','Utilise la variation des ordonnées divisée par celle des abscisses.', ['a = (yB − yA) / (xB − xA)','a = ('+y2+' − ('+y1+')) / ('+x2+' − ('+x1+')) = '+a],[[y2-y1,'Il faut diviser la différence des ordonnées par la différence des abscisses.'],[1/a,'Tu as peut-être inversé le numérateur et le dénominateur.']]);
return n('Retrouve l’ordonnée à l’origine b.','a = '+a+' ;  A('+x1+' ; '+y1+')',b,'','Écris yA = a × xA + b, puis isole b.', ['b = yA − a × xA','b = '+y1+' − '+a+' × ('+x1+') = '+b],[[y1,'L’ordonnée du point n’est pas forcément celle à l’origine.']])},
sign(i,d){let a=pick(d===0?[-1,1,2]:d===2?[-4,-3,3,4]:[-3,-2,-1,1,2,3]),root=d===2?rand(-8,8)/2:rand(d===0?0:-4,4),b=-a*root;
if(i%3===0)return c('Quel est le sens de variation de f(x) = '+expr(a,b)+' ?',['Strictement croissante','Strictement décroissante','Constante'],a>0?0:1,'Observe le signe de a.',['a = '+a+'.','Si a > 0, f est croissante ; si a < 0, f est décroissante.'],['Vérifie le signe du coefficient directeur.','Vérifie le signe du coefficient directeur.','Une fonction affine est constante seulement si a = 0.']);
if(i%3===1)return n('Pour quelle valeur de x la fonction s’annule-t-elle ?','f(x) = '+expr(a,b),root,'','Résous f(x) = 0.',[a+'x + ('+b+') = 0','x = −b/a = '+root],[[b/a,'N’oublie pas le signe moins dans −b/a.']]);
return c('Quand f(x) = '+expr(a,b)+' est-elle strictement positive ?',['x < '+root,'x > '+root,'Pour tout x'],a>0?1:0,'Une droite change de signe au niveau de son zéro.',['Le zéro est x = '+root+'.','Comme a '+(a>0?'>':'<')+' 0, f(x) > 0 lorsque x '+(a>0?'>':'<')+' '+root+'.'],['Vérifie si la droite est croissante ou décroissante.','Vérifie si la droite est croissante ou décroissante.','La droite traverse l’axe des abscisses.'])},
tariff(i,d){let a=d===2?rand(3,9)/2:rand(1,d===0?2:3),delta=d===2?rand(3,7)/2:rand(1,d===0?2:3),x=rand(d===0?2:4,d===0?6:12),fee=delta*x,high=a+delta;
let ctx='Location de vélos : offre A = '+fee+' € de frais fixes puis '+a+' €/h ; offre B = '+high+' €/h, sans frais fixes.';
if(i%3===0)return n('Combien coûte l’offre A pour '+x+' heures ?',null,fee+a*x,'€','Additionne les frais fixes au prix des heures.', ['A(x) = '+expr(a,fee),'A('+x+') = '+fee+' + '+a+' × '+x+' = '+(fee+a*x)+' €'],[[a*x,'Il faut ajouter les frais fixes.']],ctx);
if(i%3===1)return n('Au bout de combien d’heures les deux offres coûtent-elles autant ?',null,x,'h','Pose A(x) = B(x).',[''+a+'x + '+fee+' = '+high+'x',fee+' = '+delta+'x','x = '+x+' h'],[[fee,'Divise les frais fixes par la différence des tarifs horaires.']],ctx);
return {...c('Au-delà de '+x+' heures, quelle offre est moins chère ?',['Offre A','Offre B','Toujours égales'],0,'Compare les coefficients directeurs après le point d’intersection.',['Les offres sont égales à '+x+' h.','A augmente de '+a+' €/h et B de '+high+' €/h : A est moins chère après ce seuil.']),context:ctx}},
beaker(i,d){let target=pick(d===2?[30,70,90,100]:[20,40,50,60,80]);return {type:'beaker',prompt:'Prépare une solution de concentration massique '+target+' g/L.',target,hint:'Cₘ = m / V. Convertis le volume final de solution en litres.',steps:['Choisis par exemple V = 0,50 L.','m = Cₘ × V = '+target+' × 0,50 = '+fr(target/2)+' g.','Dissous le soluté puis complète jusqu’au volume final de 500 mL.']}},
vocab(i,d){return [
c('On dissout du sucre dans de l’eau. Quel est le soluté ?',['Le sucre','L’eau','La solution obtenue'],0,'Le soluté est l’espèce dissoute.',['Le sucre est dissous dans l’eau : c’est le soluté. L’eau est le solvant.']),
c('Quel matériel permet de préparer précisément 100 mL de solution ?',['Un bécher','Une fiole jaugée de 100 mL','Une éprouvette non graduée'],1,'Cherche le récipient prévu pour un volume final précis.',['La fiole jaugée possède un trait de jauge pour un volume donné.']),
c('Lors d’une dilution, quelle grandeur reste constante pour le soluté prélevé ?',['La concentration','Le volume','La masse de soluté'],2,'On n’ajoute que du solvant.',['La masse de soluté se conserve ; le volume augmente et la concentration diminue.'])
][i%3]},
concentration(i,d){let v=pick([100,200,250,400,500,750]),cm=pick([8,12,20,24,40,60]),m=cm*v/1000;
if(i%3===0)return n('Calcule la concentration massique de la solution.','m = '+fr(m)+' g ; V = '+v+' mL',cm,'g/L','Convertis d’abord V en litres, puis utilise Cₘ = m/V.', ['V = '+v+' / 1 000 = '+fr(v/1000)+' L','Cₘ = '+fr(m)+' / '+fr(v/1000)+' = '+cm+' g/L'],[[m/v,'Tu as utilisé des mL : il faut des litres.'],[v/1000/m,'La masse doit être au numérateur.']]);
if(i%3===1)return n('Quelle masse de soluté faut-il peser ?','Cₘ = '+cm+' g/L ; V = '+v+' mL',m,'g','Isole m dans Cₘ = m/V.', ['V = '+fr(v/1000)+' L','m = Cₘ × V = '+cm+' × '+fr(v/1000)+' = '+fr(m)+' g'],[[cm*v,'Convertis les mL en litres.'],[cm/(v/1000),'Il faut multiplier Cₘ par V.']]);
return n('Quel volume final de solution faut-il obtenir ?','m = '+fr(m)+' g ; Cₘ = '+cm+' g/L',v,'mL','Calcule V en litres, puis convertis en mL.', ['V = m/Cₘ = '+fr(m)+' / '+cm+' = '+fr(v/1000)+' L','V = '+v+' mL'],[[v/1000,'Ton résultat est en litres : convertis-le en mL.']])},
dilution(i,d){let factor=pick(d===0?[2,5]:d===2?[2.5,4,8]:[2,4,5,10]),vf=pick(d===0?[100,200]:[100,200,250,500]),ci=factor*10,vi=vf/factor;
if(i%3===0)return n('Quel volume de solution mère faut-il prélever ?','Cₘᵢ = '+ci+' g/L ; Cₘf = 10 g/L ; Vf = '+vf+' mL',vi,'mL','La masse de soluté prélevée se conserve : Cₘᵢ × Vi = Cₘf × Vf.',['Vi = Cₘf × Vf / Cₘᵢ','Vi = 10 × '+vf+' / '+ci+' = '+fr(vi)+' mL'],[[vf*factor,'Le volume à prélever doit être inférieur au volume final.'],[vf,'Il faut prélever seulement une partie de la solution mère.']]);
if(i%3===1)return n('Quelle est la concentration finale ?','Cₘᵢ = '+ci+' g/L ; Vi = '+fr(vi)+' mL ; Vf = '+vf+' mL',10,'g/L','Utilise la conservation de la masse du soluté.',['Cₘf = Cₘᵢ × Vi / Vf','Cₘf = '+ci+' × '+fr(vi)+' / '+vf+' = 10 g/L'],[[ci,'La concentration diminue pendant la dilution.']]);
return c('Quel protocole est adapté à une dilution précise ?',['Prélever la solution mère, compléter à l’eau jusqu’au trait de jauge, homogénéiser.','Ajouter un volume d’eau égal au volume final désiré.','Peser davantage de soluté dans le bécher.'],0,'Le volume final inclut le volume prélevé.',['Prélever avec une pipette adaptée, transférer dans la fiole jaugée, compléter jusqu’au trait et homogénéiser.'])},
quality(i,d){let v=pick(d===0?[500,1000]:d===2?[125,275,750]:[100,200,250,500]),target=pick(d===2?[12.5,30,45]:[20,40,60]),m=target*v/1000,actual=m*2;
if(i%3===0)return n('La fiche exige '+target+' g/L. On a préparé '+v+' mL avec '+fr(actual)+' g. Quelle concentration a-t-on réellement obtenue ?',null,target*2,'g/L','Vérifie la préparation en calculant m/V.',['V = '+fr(v/1000)+' L','Cₘ = '+fr(actual)+' / '+fr(v/1000)+' = '+(target*2)+' g/L','La concentration est deux fois trop élevée.'],[[target,'C’est la valeur demandée, pas la valeur mesurée.'],[actual/v,'Attention : convertis le volume en litres.']]);
if(i%3===1)return n('Un échantillon de '+v+' mL à '+(target*2)+' g/L doit être dilué à '+target+' g/L. Quel volume final faut-il obtenir ?',null,v*2,'mL','La masse de soluté est conservée.',['Vf = Cₘᵢ × Vi / Cₘf','Vf = '+(target*2)+' × '+v+' / '+target+' = '+v*2+' mL'],[[v,'Le volume final doit augmenter.']]);
return c('Une élève écrit Cₘ = 5 g / 250 mL = 0,02 g/L. Quelle est son erreur ?',['Elle a oublié de convertir les mL en L.','Elle doit multiplier 5 par 250.','Aucune erreur.'],0,'Compare les unités au dénominateur.',['250 mL = 0,250 L.','Cₘ = 5 / 0,250 = 20 g/L.'])}
};
function evaluate(q,value){if(q.type==='choice'){let ok=Number(value)===q.answer;return {ok,message:ok?'Bonne réponse !':(q.feedback?.[Number(value)]||'Examine les informations et réessaie.')}}if(q.type==='graph'){let ok=Math.abs(value.a-q.a)<1e-8&&Math.abs(value.b-q.b)<1e-8;return {ok,message:ok?'Les deux cibles sont atteintes !':value.b!==q.b?'Observe A : la droite doit couper l’axe vertical au niveau de son ordonnée.':'A est atteint ! Modifie maintenant l’inclinaison pour atteindre B.'}}if(q.type==='beaker'){let cm=value.mass/(value.vol/1000),ok=Math.abs(cm-q.target)<1e-6;return {ok,message:ok?'Concentration cible atteinte !':cm<q.target?'La solution est trop diluée : augmente la masse ou diminue le volume final.':'La solution est trop concentrée : diminue la masse ou augmente le volume final.'}}let s=String(value).trim().replace(/^x\s*=\s*/i,'').replace(/−/g,'-').replace(/,/g,'.');let num;if(/^[+-]?\d+(?:\.\d+)?\s*\/\s*[+-]?\d+(?:\.\d+)?$/.test(s)){let [a,b]=s.split('/').map(Number);num=a/b}else if(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(s))num=Number(s);else return {invalid:true,message:'Entre un nombre (ex. 4,5 ou 9/2), sans unité.'};if(!Number.isFinite(num))return {invalid:true,message:'Entre un nombre fini.'};let ok=Math.abs(num-q.answer)<=Math.max(1e-7,Math.abs(q.answer)*1e-6);return {ok,message:ok?'Exact !':q.errors?.find(e=>Math.abs(e[0]-num)<1e-7)?.[1]||'Reprends les données, identifie la relation à utiliser, puis vérifie ton calcul.'}}
// V1.1: diagnostic par domaines, exercices de remédiation et niveaux.
const diagGroups=[
 {id:'math-numbers',subject:'math',title:'Calcul numérique',missions:['base-numbers']},
 {id:'math-algebra',subject:'math',title:'Équations et calcul littéral',missions:['base-equations']},
 {id:'math-functions',subject:'math',title:'Images, antécédents et repérage',missions:['affine-lab','affine-image','affine-slope']},
 {id:'math-reason',subject:'math',title:'Variations et modélisation',missions:['affine-sign','affine-boss']},
 {id:'science-units',subject:'physics',title:'Grandeurs et conversions',missions:['base-units']},
 {id:'science-matter',subject:'physics',title:'Solutions et vocabulaire',missions:['solution-vocab']},
 {id:'science-concentration',subject:'physics',title:'Concentration massique',missions:['solution-lab','solution-calc']},
 {id:'science-dilution',subject:'physics',title:'Dilution et contrôle',missions:['solution-dilution','solution-boss']}
];
chapters.unshift({id:'pre-math',subject:'math',level:'Seconde',title:'Fondations mathématiques',description:'Consolide les calculs et les équations avant les fonctions.',missions:[
{id:'base-numbers',title:'Atelier calcul',kind:'Entraînement',skills:'Calculer · Raisonner',desc:'Fractions, signes et priorités opératoires.',gen:'baseNumbers'},
{id:'base-equations',title:'Équations en action',kind:'Entraînement',skills:'Calculer · Raisonner',desc:'Isole une inconnue et vérifie le résultat.',gen:'baseEquations'}]});
chapters.splice(2,0,{id:'pre-science',subject:'physics',level:'Seconde',title:'Fondations scientifiques',description:'Entraîne-toi à mesurer et convertir.',missions:[
{id:'base-units',title:'Mission conversions',kind:'Entraînement',skills:'Réaliser · Valider',desc:'Convertis masses, volumes et unités.',gen:'baseUnits'}]});
generators.baseNumbers=(i,d)=>{let a=rand(2,7),b=rand(2,8),k=rand(2,5);
 if(i%3===0){let num=d===0?a+b:a*b-b;return d===0?n('Calcule la somme.',''+a+' + '+b,num,'','Additionne les deux nombres.',[''+a+' + '+b+' = '+num]):n('Respecte les priorités opératoires.',a+' × '+b+' − '+b,num,'','Effectue la multiplication avant la soustraction.',[a+' × '+b+' = '+(a*b),(a*b)+' − '+b+' = '+num],[[a*(b-b),'La multiplication est prioritaire.']])}
 if(i%3===1){let x=rand(3,10),y=rand(1,x-1);return n('Calcule.','−'+x+' + '+y,y-x,'','Sur la droite graduée, pars de −'+x+' et avance de '+y+'.',['−'+x+' + '+y+' = '+(y-x)],[[x-y,'Attention : le résultat reste négatif.']])}
 let den=d===2?2*k:k,num=d===2?a+2*b:a+b;return n('Calcule la somme de fractions.',d===2?a+'/'+den+' + '+b+'/'+k:a+'/'+k+' + '+b+'/'+k,num/den,'','Utilise un dénominateur commun.',[d===2?b+'/'+k+' = '+(2*b)+'/'+den:'Les dénominateurs sont identiques.','Résultat exact : '+num+'/'+den],[[num/(den+k),'On ne doit pas additionner les dénominateurs.']])
};
generators.baseEquations=(i,d)=>{let a=rand(2,d===2?9:5),x=rand(d===2&&i!==2?-6:1,8),b=rand(2,10),y=a*x+b;if(d===0||i===0)return n('Résous l’équation.',a+'x = '+a*x,x,'','Divise les deux membres par '+a+'.',['x = '+a*x+' / '+a+' = '+x]);if(i===1)return n('Résous l’équation.',expr(a,b)+' = '+y,x,'','Soustrais '+b+' des deux côtés, puis divise par '+a+'.',[a+'x = '+y+' − '+b+' = '+a*x,'x = '+a*x+' / '+a+' = '+x],[[y-b,'Il reste à diviser par '+a+'.']]);return n('Un forfait coûte '+b+' € plus '+a+' € par séance. Le total est '+y+' €. Combien de séances ?',null,x,'','Écris une équation : prix fixe + prix par séance × x.',[expr(a,b)+' = '+y,'x = ('+y+' − '+b+') / '+a+' = '+x])};
generators.baseUnits=(i,d)=>{let v=pick(d===0?[100,200,500,1000]:d===2?[12.5,325,1750,2450]:[150,250,750,1250]);if(i===0)return n('Convertis en litres.',fr(v)+' mL = ?',v/1000,'L','1 L = 1 000 mL.',['V = '+fr(v)+' / 1 000 = '+fr(v/1000)+' L'],[[v*1000,'Pour passer des mL aux L, divise par 1 000.']]);if(i===1)return n('Convertis en grammes.',fr(v/1000)+' kg = ?',v,'g','1 kg = 1 000 g.',['m = '+fr(v/1000)+' × 1 000 = '+fr(v)+' g']);return n('Convertis en millilitres.',fr(v/1000)+' L = ?',v,'mL','1 L = 1 000 mL.',['V = '+fr(v/1000)+' × 1 000 = '+fr(v)+' mL'])};
// Adaptation réelle : un palier guidé avec nombres simples, puis problèmes usuels.
// Le palier 2 ajoute des nombres négatifs ou décimaux selon le domaine.
const original={...generators};
generators.vocab=(i,d)=>d!==2?original.vocab(i,d):[
c('On prépare 250 mL de solution saline. Quelle grandeur doit être égale à 250 mL après préparation ?',['Le volume final de solution','Le volume de sel solide','Le volume d’eau versé avant dissolution'],0,'Le trait de jauge correspond au volume de solution.',['On dissout d’abord le sel, puis on complète jusqu’au trait.']),
c('Une solution homogène contient deux espèces dissoutes. Que peut-on affirmer ?',['Les espèces dissoutes deviennent invisibles à l’œil nu mais sont toujours présentes.','La masse des espèces disparaît.','Le solvant se transforme nécessairement en gaz.'],0,'Dissoudre ne signifie pas supprimer la matière.',['Une solution homogène peut contenir plusieurs solutés.']),
c('Pourquoi homogénéiser après avoir complété une fiole jaugée ?',['Pour que la concentration soit uniforme dans toute la solution.','Pour augmenter la masse de soluté.','Pour changer le volume final.'],0,'Une concentration uniforme est recherchée.',['Homogénéiser répartit le soluté dans le volume de solution.'])
][i%3];
generators.image=(i,d)=>{if(d===1)return original.image(i,1);let a=pick(d===0?[1,2,3]:[-4,-3,-2,2.5]),b=rand(d===0?0:-8,d===0?4:8),x=rand(d===0?0:-5,5),y=a*x+b;
 return i%2===0?n('Calcule l’image de '+x+'.','f(x) = '+expr(a,b),y,'','Remplace x par '+x+'.',[ 'f('+x+') = '+fr(a)+' × ('+x+') + ('+b+') = '+fr(y)],[[a*x,'Il manque le terme constant.']]):n('Trouve l’antécédent de '+fr(y)+'.','f(x) = '+expr(a,b),x,'','Résous f(x) = '+fr(y)+'.',[fr(a)+'x = '+fr(y)+' − ('+b+')','x = '+fr(a*x)+' / '+fr(a)+' = '+x])};
generators.slope=(i,d)=>{if(d!==0)return original.slope(i,d);let a=pick([1,2,3]),x=2,b=rand(-2,2),y=a*x+b;return n('Calcule le coefficient directeur de (AB).','A(0 ; '+b+')  B('+x+' ; '+y+')',a,'','Divise la variation verticale par la variation horizontale.',['a = ('+y+' − ('+b+')) / '+x+' = '+a])};
generators.concentration=(i,d)=>{if(d===1)return original.concentration(i,d);let v=pick(d===0?[.5,1,2]:[.125,.35,.65,.875]),cm=pick(d===0?[10,20,40]:[12.5,18,32,45]),mass=cm*v; if(i===0)return n('Calcule la concentration massique.','m = '+fr(mass)+' g ; V = '+fr(v)+' L',cm,'g/L','Cₘ = m/V.',['Cₘ = '+fr(mass)+' / '+fr(v)+' = '+fr(cm)+' g/L']);if(i===1)return n('Quelle masse de soluté faut-il peser ?','Cₘ = '+fr(cm)+' g/L ; V = '+fr(v)+' L',mass,'g','m = Cₘ × V.',['m = '+fr(cm)+' × '+fr(v)+' = '+fr(mass)+' g']);return n('Quel volume final faut-il obtenir ?','m = '+fr(mass)+' g ; Cₘ = '+fr(cm)+' g/L',v*1000,'mL','V = m/Cₘ, puis convertis en mL.',['V = '+fr(mass)+' / '+fr(cm)+' = '+fr(v)+' L','V = '+fr(v*1000)+' mL'])};
generators.graph=(i,d)=>{if(d!==0)return original.graph(i,d);let a=pick([1,2]),b=rand(-1,1),x=2,y=a*x+b;return {type:'graph',prompt:'Fais passer la droite par les deux points A et B.',a,b,x,y,hint:'Commence par b : A est sur l’axe vertical.',steps:['b = '+b,'a = ('+y+' − ('+b+')) / 2 = '+a,'f(x) = '+expr(a,b)]}};
generators.beaker=(i,d)=>{if(d!==0)return original.beaker(i,d);let target=pick([20,40,60]);return {type:'beaker',prompt:'Prépare une solution de concentration massique '+target+' g/L.',target,hint:'Choisis 500 mL (0,50 L) et calcule m = Cₘ × V.',steps:['V = 0,50 L','m = '+target+' × 0,50 = '+target/2+' g','Complète jusqu’au volume final de 500 mL.']}};
function buildDiagnostic(subjectIds){
 const qn=(prompt,answer,unit='')=>({type:'number',prompt,answer,unit});
 const qc=(prompt,options,answer)=>{let pairs=options.map((text,i)=>({text,ok:i===answer}));for(let i=pairs.length-1;i>0;i--){let j=rand(0,i);[pairs[j],pairs[i]]=[pairs[i],pairs[j]]}return {type:'choice',prompt,options:pairs.map(x=>x.text),answer:pairs.findIndex(x=>x.ok)}};
 let z=rand(3,8), a=rand(2,4),b=rand(2,7),x=rand(2,5),yf=a*x+b,vol=pick([200,250,500]),cm=pick([12,20,40]),m=cm*vol/1000,coef=pick([2,4,5]),vf=pick([100,200,500]);
 const qs={
 'math-numbers':[qn('Calcule : −'+(z+4)+' + '+z+'.',-4),qn('Calcule : 3/4 + 1/2.',1.25),qn('Calcule : '+z+' + 3 × 4.',z+12)],
 'math-algebra':[qn('Résous : '+a+'x + '+b+' = '+yf+'.',x),qn('Calcule 2x² − 3 pour x = −2.',5),qc('Quelle expression est égale à 3(x − 2) ?',['3x − 6','3x − 2','3x + 6'],0)],
 'math-functions':[qn('Soit f(x) = '+expr(a,b)+'. Quelle est l’image de '+x+' ?',yf),qn('Soit g(x) = 2x − 3. Quel est l’antécédent de 7 ?',5),qn('A(1 ; 2) et B(3 ; 8). Quel est le coefficient directeur de (AB) ?',3)],
 'math-reason':[qc('La fonction f(x) = −2x + 5 est-elle croissante, décroissante ou constante ?',['Croissante','Décroissante','Constante'],1),qn('Pour quelle valeur de x la fonction f(x) = 4x − 12 vaut-elle 0 ?',3),qn('Une offre coûte 6 € de frais fixes puis 2 €/h. Une autre coûte 4 €/h sans frais fixes. Après combien d’heures ont-elles le même prix ?',3,'h')],
 'science-units':[qn('Convertis '+vol+' mL en L.',vol/1000,'L'),qn('Convertis 0,035 kg en grammes.',35,'g'),qn('Convertis 1,25 L en millilitres.',1250,'mL')],
 'science-matter':[qc('On dissout du sel dans de l’eau. Quel est le solvant ?',['Le sel','L’eau','La solution'],1),qc('Quel matériel donne un volume final précis de 250 mL ?',['Une fiole jaugée de 250 mL','Un bécher','Un tube à essai'],0),qc('En ajoutant de l’eau à une solution sucrée sans perdre de sucre, que devient la masse de sucre ?',['Elle augmente','Elle diminue','Elle reste identique'],2)],
 'science-concentration':[qn('On dissout '+fr(m)+' g de soluté pour obtenir '+vol+' mL de solution. Calcule Cₘ.',cm,'g/L'),qn('Quelle masse faut-il pour préparer 0,5 L à '+cm+' g/L ?',cm*.5,'g'),qn('Une solution contient 6 g de soluté à 30 g/L. Quel est son volume final ?',200,'mL')],
 'science-dilution':[qn('On dilue une solution mère de concentration '+(coef*10)+' g/L à 10 g/L. Pour '+vf+' mL de solution fille, quel volume de solution mère faut-il prélever ?',vf/coef,'mL'),qn('On dilue 50 mL d’une solution à 40 g/L jusqu’à 200 mL. Quelle est la concentration finale ?',10,'g/L'),qc('Une dilution précise consiste à…',['Ajouter le volume final d’eau à la solution prélevée','Prélever la solution mère puis compléter jusqu’au trait de jauge','Ajouter du soluté solide'],1)]
 };
 return diagGroups.filter(g=>subjectIds.includes(g.subject)).flatMap(g=>qs[g.id].map((q,i)=>({...q,id:g.id+'-'+i,group:g.id,subject:g.subject})));
}
function diagnosticSummary(questions,answers){
 return diagGroups.filter(g=>questions.some(q=>q.group===g.id)).map(g=>{let qs=questions.filter(q=>q.group===g.id),a=qs.map(q=>answers[q.id]),correct=a.filter(x=>x?.status==='correct').length,notSeen=a.filter(x=>x?.status==='unseen').length,answered=a.filter(Boolean).length,assessed=answered-notSeen;let level=assessed<2?'unseen':correct===assessed&&assessed===3?'advanced':correct/assessed>=.5?'practice':'foundation';return {group:g.id,subject:g.subject,title:g.title,correct,notSeen,assessed,total:qs.length,level}});
}

global.EvoluContent={subjects,chapters,generators,evaluate,fr,expr,diagGroups,buildDiagnostic,diagnosticSummary};
})(typeof window!=='undefined'?window:globalThis);

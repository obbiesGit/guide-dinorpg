// Hand-written walkthroughs. Every text is [French, English, Spanish].
// Tokens are replaced with the game's own names and links:
//   {c:skill} {d:dungeon} {x:breed} {p:place} {i:item} {g:ingredient} {s:status} {r:collection reward} {n:npc} {q:mission} {k:monster}
// `sources` lists the game files each guide was checked against: when one changes, the page shows a "to re-check" notice.
const D = 'packages/core/src/models/dialogs/data/', S = 'packages/core/src/models/scenarios/data/', C = 'app/server/src/Scenario/Controller/';
export type T = [string, string, string];
export type Quest = { id: string; title?: T; scenario?: string; icon: string; needs: T[]; steps: T[]; gives: T[]; notes?: T[]; sources: string[] };
export const quests: Quest[] = [
	{
		id: 'taurus', scenario: 'intro', icon: 'epicRewards/collec_taurus',
		needs: [['Aucun prérequis de niveau dans le code', 'No level requirement in the code', 'Ningún nivel mínimo en el código']],
		steps: [
			['À {p:dnv}, parler à {n:guideMichel} et choisir la réponse sur la soif d’aventure.', 'In {p:dnv}, talk to {n:guideMichel} and pick the reply about wanting adventure.', 'En {p:dnv}, habla con {n:guideMichel} y elige la respuesta sobre las ganas de aventura.'],
			['Au {p:port}, parler au pilier de comptoir puis gagner le combat aux côtés de {n:baoBob}. Le groupe est ensuite emmené à {p:ilewkk}.', 'In {p:port}, talk to the barfly, then win the fight alongside {n:baoBob}. The group is then taken to {p:ilewkk}.', 'En {p:port}, habla con el parroquiano y gana el combate junto a {n:baoBob}. Después el grupo es llevado a {p:ilewkk}.'],
			['À {p:ilewkk}, parler à {n:baoBob} et gagner le combat.', 'In {p:ilewkk}, talk to {n:baoBob} and win the fight.', 'En {p:ilewkk}, habla con {n:baoBob} y gana el combate.'],
			['Au {p:marais}, parler à {n:baoBob} et battre deux Dinoz sombres.', 'In {p:marais}, talk to {n:baoBob} and beat two dark Dinoz.', 'En {p:marais}, habla con {n:baoBob} y derrota a dos Dinoz oscuros.'],
			['Aux {p:chutes}, parler à {n:baoBob}, puis affronter Taurus avec son aide.', 'At {p:chutes}, talk to {n:baoBob}, then face Taurus with his help.', 'En {p:chutes}, habla con {n:baoBob} y enfréntate a Taurus con su ayuda.'],
			['Terminer le dialogue : le groupe est ramené à {p:dnv}.', 'Finish the dialogue: the group is brought back to {p:dnv}.', 'Termina el diálogo: el grupo vuelve a {p:dnv}.']
		],
		gives: [['{r:taurus}', '{r:taurus}', '{r:taurus}']],
		notes: [['Si vous vous éloignez en route, {n:baoBob} attend au {p:port} et peut vous ramener à {p:ilewkk}.', 'If you wander off, {n:baoBob} waits in {p:port} and can take you back to {p:ilewkk}.', 'Si te alejas, {n:baoBob} espera en {p:port} y puede llevarte de nuevo a {p:ilewkk}.']],
		sources: [D + 'intro.dialog.ts', D + 'guideMichel.dialog.ts', S + 'introScenario.ts']
	},
	{
		id: 'star', scenario: 'star', icon: 'epicRewards/collec_plume',
		needs: [['Croiser {n:strangeBeing} à {p:fountj} : 1 chance sur 30, retirée au sort chaque heure pour chaque Dinoz', 'Meet {n:strangeBeing} at {p:fountj}: a 1 in 30 chance, redrawn every hour for each Dinoz', 'Encontrar a {n:strangeBeing} en {p:fountj}: 1 posibilidad entre 30, sorteada cada hora para cada Dinoz']],
		steps: [
			['Accepter d’aider {n:strangeBeing} à {p:fountj}. Lui reparler donne un indice à chaque étape.', 'Agree to help {n:strangeBeing} at {p:fountj}. Talking to it again gives a hint at each stage.', 'Acepta ayudar a {n:strangeBeing} en {p:fountj}. Si vuelves a hablarle, da una pista en cada etapa.'],
			['1re étoile : aller à {p:dnv} depuis {p:fountj} ou {p:universite} et battre le {k:megawolf}.', 'Star 1: walk to {p:dnv} from {p:fountj} or {p:universite} and beat the {k:megawolf}.', 'Estrella 1: ve a {p:dnv} desde {p:fountj} o {p:universite} y derrota al {k:megawolf}.'],
			['2e étoile : équiper {i:cloud_burger} et parler au {n:merguez} aux {p:rashpk}.', 'Star 2: equip {i:cloud_burger} and talk to the {n:merguez} at {p:rashpk}.', 'Estrella 2: equipa {i:cloud_burger} y habla con el {n:merguez} en {p:rashpk}.'],
			['3e étoile : utiliser {i:meat_pie} au {p:marais} un jour d’inondation (jeudi ou samedi).', 'Star 3: use {i:meat_pie} in {p:marais} on a flooded day (Thursday or Saturday).', 'Estrella 3: usa {i:meat_pie} en {p:marais} un día de inundación (jueves o sábado).'],
			['4e étoile : creuser au {p:tunel} avec une {s:pelle}.', 'Star 4: dig at {p:tunel} with a {s:pelle}.', 'Estrella 4: cava en {p:tunel} con una {s:pelle}.'],
			['5e étoile : équiper {i:little_pepper} et parler à {n:skully} au {p:skull}.', 'Star 5: equip {i:little_pepper} and talk to {n:skully} at {p:skull}.', 'Estrella 5: equipa {i:little_pepper} y habla con {n:skully} en {p:skull}.'],
			['6e étoile : parler à {n:baoBob} {p:baobob} entre 5 h 00 et 7 h 59, heure du serveur.', 'Star 6: talk to {n:baoBob} at {p:baobob} between 5:00 and 7:59, server time.', 'Estrella 6: habla con {n:baoBob} en {p:baobob} entre las 5:00 y las 7:59, hora del servidor.'],
			['7e étoile : mourir dans la {p:jungle}, puis choisir la résurrection gratuite qui ramène à {p:dnv}.', 'Star 7: die in {p:jungle}, then choose the free resurrection that returns you to {p:dnv}.', 'Estrella 7: muere en {p:jungle} y elige la resurrección gratuita que te devuelve a {p:dnv}.'],
			['Rapporter les 7 {i:magic_star} à {n:strangeBeing}.', 'Bring the 7 {i:magic_star} to {n:strangeBeing}.', 'Lleva las 7 {i:magic_star} a {n:strangeBeing}.']
		],
		gives: [['{r:plume}', '{r:plume}', '{r:plume}'], ['1 {i:golden_napodino}', '1 {i:golden_napodino}', '1 {i:golden_napodino}']],
		notes: [['La configuration du jeu indique le fuseau UTC. Je n’ai pas pu vérifier l’horloge réelle du serveur.', 'The game’s configuration states UTC. The server’s real clock could not be checked.', 'La configuración del juego indica UTC. No se ha podido comprobar el reloj real del servidor.']],
		sources: [D + 'starQuest.dialog.ts', S + 'starScenario.ts', C + 'starScenario.controller.ts', 'app/server/src/Dinoz/Controller/digTreasures.controller.ts']
	},
	{
		id: 'trophies', title: ['Les trophées de Dinoz rares', 'The rare Dinoz trophies', 'Los trofeos de Dinoz raros'], icon: 'epicRewards/collec_rocky',
		needs: [['Niveau 8 pour {x:hippoclamp} et {x:pteroz}, niveau 13 pour {x:rocky}', 'Level 8 for {x:hippoclamp} and {x:pteroz}, level 13 for {x:rocky}', 'Nivel 8 para {x:hippoclamp} y {x:pteroz}, nivel 13 para {x:rocky}']],
		steps: [
			['{x:hippoclamp} : le poursuivre à {p:ilewkk} et le battre.', '{x:hippoclamp}: chase it in {p:ilewkk} and beat it.', '{x:hippoclamp}: persíguelo en {p:ilewkk} y derrótalo.'],
			['{x:pteroz} : le combattre aux {p:bslt}.', '{x:pteroz}: fight it at {p:bslt}.', '{x:pteroz}: combátelo en {p:bslt}.'],
			['{x:rocky} : à {p:forcebrut}, essayer de faire basculer la pierre ou graver quelque chose dessus, puis gagner le combat.', '{x:rocky}: at {p:forcebrut}, try to tip the stone over or carve something on it, then win the fight.', '{x:rocky}: en {p:forcebrut}, intenta volcar la piedra o graba algo en ella y gana el combate.']
		],
		gives: [['{r:hippo}, {r:pteroz}, {r:rocky} : chaque trophée permet à la boutique de proposer cette race', '{r:hippo}, {r:pteroz}, {r:rocky}: each trophy lets the Dinoz shop offer that breed', '{r:hippo}, {r:pteroz}, {r:rocky}: cada trofeo permite que la tienda ofrezca esa raza']],
		sources: ['packages/core/src/models/dialogs/data/totems.dialog.ts']
	},
	{
		id: 'pearl', title: ['La méditation de {n:hydargol}', '{n:hydargol}’s meditation', 'La meditación de {n:hydargol}'], icon: 'epicRewards/collec_perle',
		needs: [['{s:bouee}', '{s:bouee}', '{s:bouee}']],
		steps: [
			['Aux {p:chutes}, proposer votre aide à {n:hydargol}.', 'At {p:chutes}, offer to help {n:hydargol}.', 'En {p:chutes}, ofrece tu ayuda a {n:hydargol}.'],
			['Avec le même Dinoz, parler à {n:padamoine} au {p:port} : il confie {s:nenuph}.', 'With the same Dinoz, talk to {n:padamoine} in {p:port}: he hands over {s:nenuph}.', 'Con el mismo Dinoz, habla con {n:padamoine} en {p:port}: te confía {s:nenuph}.'],
			['Rapporter les feuilles à {n:hydargol}.', 'Take the leaves back to {n:hydargol}.', 'Lleva las hojas a {n:hydargol}.'],
			['Pour franchir les chutes : revenir le voir avec {s:gant} et accepter son marché.', 'To pass the falls: go back to him with {s:gant} and accept his deal.', 'Para cruzar las cascadas: vuelve con {s:gant} y acepta su trato.']
		],
		gives: [['{r:perle}', '{r:perle}', '{r:perle}'], ['Le passage vers {p:auree}, après la dernière étape', 'The way to {p:auree}, after the last step', 'El paso hacia {p:auree}, tras el último paso']],
		sources: [D + 'hydargol.dialog.ts', D + 'padamoine.dialog.ts']
	},
	{
		id: 'venerable', title: ['{n:venerable}', '{n:venerable}', '{n:venerable}'], icon: 'epicRewards/collec_vener',
		needs: [['Aucun niveau exigé, mais le combat oppose un monstre de niveau 50 avec 1 000 PV', 'No level required, but the fight is against a level 50 monster with 1,000 HP', 'Sin nivel exigido, pero el combate es contra un monstruo de nivel 50 con 1.000 PV']],
		steps: [
			['Aller au {p:vener} et répondre à {n:venerable}.', 'Go to {p:vener} and answer {n:venerable}.', 'Ve a {p:vener} y responde a {n:venerable}.'],
			['Pour éviter le combat : dire que vous poursuiviez un Korgon, puis qu’il vous a échappé.', 'To avoid the fight: say you were chasing a Korgon, then that it got away.', 'Para evitar el combate: di que perseguías a un Korgon y luego que se escapó.'],
			['Demander que le Dinoz devienne plus fort, puis parler à {n:shamanMou} à {p:fosslv} : il donne {s:fcharm}.', 'Ask for your Dinoz to become stronger, then talk to {n:shamanMou} in {p:fosslv}: he gives {s:fcharm}.', 'Pide que tu Dinoz sea más fuerte y habla con {n:shamanMou} en {p:fosslv}: te da {s:fcharm}.'],
			['Pour la récompense de collection : l’affronter et gagner.', 'For the collection reward: fight it and win.', 'Para la recompensa de colección: enfréntate a él y gana.']
		],
		gives: [['{r:vener} et {s:vkill}, en cas de victoire', '{r:vener} and {s:vkill}, on victory', '{r:vener} y {s:vkill}, si ganas'], ['{s:fcharm}, sans combat', '{s:fcharm}, without fighting', '{s:fcharm}, sin combatir']],
		sources: [D + 'venerable.dialog.ts', D + 'shamanMou.dialog.ts']
	},
	{
		id: 'merguez', scenario: 'merguez', icon: 'epicRewards/collec_merguez_card',
		needs: [['Accéder aux {p:rashpk} : {s:matesc}', 'Reach {p:rashpk}: {s:matesc}', 'Acceder a {p:rashpk}: {s:matesc}']],
		steps: [
			['Aux {p:rashpk}, prendre les merguez offertes par le {n:merguez}, puis accepter son défi.', 'At {p:rashpk}, take the free sausages from the {n:merguez}, then accept his challenge.', 'En {p:rashpk}, toma las salchichas gratis del {n:merguez} y acepta su desafío.'],
			['Utiliser 100 {i:goblin_merguez} en combat, puis lui reparler.', 'Use 100 {i:goblin_merguez} in fights, then talk to him again.', 'Usa 100 {i:goblin_merguez} en combate y vuelve a hablarle.'],
			['Atteindre 500 {i:goblin_merguez} utilisées au total, puis lui reparler.', 'Reach 500 {i:goblin_merguez} used in total, then talk to him again.', 'Llega a 500 {i:goblin_merguez} usadas en total y vuelve a hablarle.']
		],
		gives: [['{r:merguez_card} : 100 merguez par visite au lieu de 5', '{r:merguez_card}: 100 sausages per visit instead of 5', '{r:merguez_card}: 100 salchichas por visita en lugar de 5'], ['1 {i:golden_napodino}', '1 {i:golden_napodino}', '1 {i:golden_napodino}']],
		notes: [['Seules les merguez consommées pendant un combat comptent, et uniquement après avoir accepté le défi.', 'Only sausages consumed during a fight count, and only once the challenge is accepted.', 'Solo cuentan las salchichas consumidas durante un combate, y solo tras aceptar el desafío.']],
		sources: [D + 'merguezSeller.dialog.ts', S + 'merguezScenario.ts', C + 'merguezScenario.controller.ts']
	},
	{
		id: 'katatombs', title: ['Les Katatombes et les Dinoz démons', 'The Katatombs and demon Dinoz', 'Las Katatumbas y los Dinoz demonio'], icon: 'epicRewards/collec_demon',
		needs: [['Entrer au {p:skull} : avoir 10 PV ou moins, ou posséder {s:skull}', 'Enter {p:skull}: have 10 HP or less, or own {s:skull}', 'Entrar en {p:skull}: tener 10 PV o menos, o poseer {s:skull}']],
		steps: [
			['Au {p:skull}, entrer dans le donjon {d:katak} (plans et itinéraire sur sa page).', 'At {p:skull}, enter the dungeon {d:katak} (maps and route on its page).', 'En {p:skull}, entra en la mazmorra {d:katak} (planos y ruta en su página).'],
			['Explorer les 4 étages et ouvrir le coffre qui contient {r:demon}. Deux autres coffres donnent 1 {i:golden_napodino} et 3 {i:potion_irma}.', 'Explore the 4 floors and open the chest holding {r:demon}. Two other chests give 1 {i:golden_napodino} and 3 {i:potion_irma}.', 'Explora los 4 pisos y abre el cofre que contiene {r:demon}. Otros dos cofres dan 1 {i:golden_napodino} y 3 {i:potion_irma}.'],
			['Ressortir : la Boutique Démoniaque s’ouvre au {p:skull} tant qu’un de vos Dinoz s’y trouve.', 'Leave the dungeon: the Demon Shop opens at {p:skull} while one of your Dinoz is there.', 'Sal: la Tienda Demoníaca se abre en {p:skull} mientras uno de tus Dinoz esté allí.'],
			['Y sacrifier des Dinoz pour gagner des {i:demon_ticket}, puis les dépenser pour un Dinoz démon.', 'Sacrifice Dinoz there to earn {i:demon_ticket}, then spend them on a demon Dinoz.', 'Sacrifica allí Dinoz para ganar {i:demon_ticket} y gástalos en un Dinoz demonio.']
		],
		gives: [['{r:demon}', '{r:demon}', '{r:demon}']],
		notes: [['Il faut une action disponible, et chaque combat du donjon en consomme une pour chaque Dinoz du groupe.', 'You need an available action, and each dungeon fight uses one for every Dinoz in the group.', 'Necesitas una acción disponible y cada combate de la mazmorra gasta una por cada Dinoz del grupo.']],
		sources: ['packages/core/src/models/dungeon/dungeon.mtData.ts', 'packages/core/src/models/shop/demonShop.ts', 'app/server/src/Shop/Controller/demonShop.controller.ts', 'app/server/src/Dungeon/Service/mtDungeonFight.service.ts']
	},
	{
		id: 'kabuki', scenario: 'kabuki', icon: 'epicRewards/collec_kaura',
		needs: [['Croiser le punk au {p:port} : 1 chance sur 6, retirée au sort chaque heure pour chaque joueur', 'Meet the punk in {p:port}: a 1 in 6 chance, redrawn every hour for each player', 'Encontrar al punk en {p:port}: 1 posibilidad entre 6, sorteada cada hora para cada jugador'], ['10 000 pièces d’or', '10,000 gold', '10.000 monedas de oro']],
		steps: [
			['Au {p:port}, accepter le pari. Pile ou face, il est toujours perdu.', 'In {p:port}, accept the bet. Heads or tails, you always lose it.', 'En {p:port}, acepta la apuesta. Cara o cruz, siempre se pierde.'],
			['Revenir payer 10 000 pièces d’or, puis attendre plus de 48 heures.', 'Come back to pay 10,000 gold, then wait more than 48 hours.', 'Vuelve a pagar 10.000 monedas de oro y espera más de 48 horas.'],
			['Accepter le second pari : Yakuzi s’enfuit. Les 100 000 pièces annoncées ne sont pas prélevées.', 'Accept the second bet: Yakuzi runs away. The 100,000 gold he mentions is not taken.', 'Acepta la segunda apuesta: Yakuzi huye. No se cobran las 100.000 monedas anunciadas.'],
			['Le battre aux {p:forges}, puis aux {p:gorges}.', 'Beat him at {p:forges}, then at {p:gorges}.', 'Derrótalo en {p:forges} y luego en {p:gorges}.'],
			['À {p:universite}, donner le parchemin au {n:igorKabuki}, puis attendre plus de 35 heures.', 'At {p:universite}, give the scroll to {n:igorKabuki}, then wait more than 35 hours.', 'En {p:universite}, entrega el pergamino a {n:igorKabuki} y espera más de 35 horas.'],
			['Lui apporter, dans cet ordre : 5 {g:merou_lujidane}, 5 {g:feuilles_de_pelinae}, 5 {g:touffe_de_fourrure}, 2 {g:silex_taille}, 1 {g:energie_air}, 1 {g:energie_eau}.', 'Bring him, in this order: 5 {g:merou_lujidane}, 5 {g:feuilles_de_pelinae}, 5 {g:touffe_de_fourrure}, 2 {g:silex_taille}, 1 {g:energie_air}, 1 {g:energie_eau}.', 'Llévale, en este orden: 5 {g:merou_lujidane}, 5 {g:feuilles_de_pelinae}, 5 {g:touffe_de_fourrure}, 2 {g:silex_taille}, 1 {g:energie_air}, 1 {g:energie_eau}.'],
			['Attendre plus de 70 heures, puis prendre la boîte (elle est vide).', 'Wait more than 70 hours, then take the box (it is empty).', 'Espera más de 70 horas y coge la caja (está vacía).'],
			['Aux {p:corail}, affronter Igor et ses trois Dinoz.', 'At {p:corail}, fight Igor and his three Dinoz.', 'En {p:corail}, enfréntate a Igor y sus tres Dinoz.'],
			['Le poursuivre une première fois : le groupe se perd et revient aux {p:corail}. Repartir ensuite vers {p:itotem} pour le combat final.', 'Chase him once: the group gets lost and returns to {p:corail}. Then head for {p:itotem} for the final fight.', 'Persíguelo una primera vez: el grupo se pierde y vuelve a {p:corail}. Después ve a {p:itotem} para el combate final.'],
			['Parler à Yakuzi à {p:itotem} et accepter l’œuf.', 'Talk to Yakuzi on {p:itotem} and accept the egg.', 'Habla con Yakuzi en {p:itotem} y acepta el huevo.']
		],
		gives: [['{r:kaura}', '{r:kaura}', '{r:kaura}'], ['1 {i:kabuki_egg}', '1 {i:kabuki_egg}', '1 {i:kabuki_egg}']],
		notes: [['Yakuzi peut ensuite vendre jusqu’à 2 autres œufs à 50 000 pièces d’or. L’offre apparaît avec 1 chance sur 100 par heure.', 'Yakuzi can later sell up to 2 more eggs for 50,000 gold each. The offer has a 1 in 100 chance per hour.', 'Yakuzi puede vender después hasta 2 huevos más por 50.000 monedas cada uno. La oferta aparece con 1 posibilidad entre 100 por hora.']],
		sources: [D + 'yakuzi.dialog.ts', D + 'yakuziChase.dialog.ts', D + 'igorKabuki.dialog.ts', D + 'igorKabukiEpilogue.dialog.ts', D + 'yakuziKabukiTotem.dialog.ts', S + 'kabukiScenario.ts', C + 'kabukiScenario.controller.ts']
	},
	{
		id: 'magnetite', scenario: 'magnet', icon: 'epicRewards/collec_magnet',
		needs: [['{s:sylkey} pour entrer dans les Steppes', '{s:sylkey} to enter the Steppes', '{s:sylkey} para entrar en las Estepas'], ['{s:gshop}, {s:lantrn} et {s:bouee} pour réunir les ingrédients', '{s:gshop}, {s:lantrn} and {s:bouee} to gather the ingredients', '{s:gshop}, {s:lantrn} y {s:bouee} para reunir los ingredientes']],
		steps: [
			['Aller au {p:slake}. La Team-W attaque : son capitaine interrompt le combat, qui compte comme gagné.', 'Go to {p:slake}. Team-W attacks: its captain stops the fight, which counts as a win.', 'Ve a {p:slake}. El Team-W ataca: su capitán detiene el combate, que cuenta como victoria.'],
			['Parler au {n:rockyKing} à la {p:sking} et accepter sa demande.', 'Talk to {n:rockyKing} at {p:sking} and accept his request.', 'Habla con {n:rockyKing} en {p:sking} y acepta su petición.'],
			['Battre un membre de la Team-W au {p:sband1}, puis au {p:sband2}, puis au {p:sband3}, dans cet ordre.', 'Beat one Team-W member at {p:sband1}, then {p:sband2}, then {p:sband3}, in that order.', 'Derrota a un miembro del Team-W en {p:sband1}, luego en {p:sband2} y luego en {p:sband3}, en ese orden.'],
			['Entrer au {p:scampw} : combat contre Grobourin. Puis tout raconter au capitaine.', 'Enter {p:scampw}: fight Grobourin. Then tell the captain everything.', 'Entra en {p:scampw}: combate contra Grobourin. Después cuéntaselo todo al capitán.'],
			['Retourner voir le {n:rockyKing}.', 'Go back to {n:rockyKing}.', 'Vuelve a hablar con {n:rockyKing}.'],
			['Réunir sur un même Dinoz {s:gshop} (mission {q:gshop}), {s:corail} ({n:coralMiner}, aux {p:corail}) et {s:ice} ({n:speleleologue}, aux {p:gorges}, après lui avoir parlé une première fois).', 'Gather on one Dinoz {s:gshop} (mission {q:gshop}), {s:corail} ({n:coralMiner}, at {p:corail}) and {s:ice} ({n:speleleologue}, at {p:gorges}, after a first conversation).', 'Reúne en un mismo Dinoz {s:gshop} (misión {q:gshop}), {s:corail} ({n:coralMiner}, en {p:corail}) y {s:ice} ({n:speleleologue}, en {p:gorges}, tras una primera conversación).'],
			['Apporter le tout à {n:baoBob} ({p:baobob}) : il prépare {s:potion}. Ces trois objets sont consommés.', 'Take it all to {n:baoBob} ({p:baobob}): he brews {s:potion}. The three objects are used up.', 'Llévaselo todo a {n:baoBob} ({p:baobob}): prepara {s:potion}. Los tres objetos se consumen.'],
			['Repasser la {p:garde} avec ce Dinoz : quatre {k:darkgp_magnet} volent la potion.', 'Cross {p:garde} again with that Dinoz: four {k:darkgp_magnet} steal the potion.', 'Vuelve a cruzar {p:garde} con ese Dinoz: cuatro {k:darkgp_magnet} roban la poción.'],
			['À la {p:sking}, parler au garde et gagner l’assaut contre Grobourin.', 'At {p:sking}, talk to the guard and win the assault against Grobourin.', 'En {p:sking}, habla con el guardia y gana el asalto contra Grobourin.'],
			['Parler au capitaine, puis au {n:rockyKing}.', 'Talk to the captain, then to {n:rockyKing}.', 'Habla con el capitán y luego con {n:rockyKing}.']
		],
		gives: [['{r:magnet}, qui permet de traverser le Syphon vers {p:scaush}', '{r:magnet}, which lets you cross the Syphon to {p:scaush}', '{r:magnet}, que permite cruzar el Sifón hacia {p:scaush}'], ['1 {i:golden_napodino}', '1 {i:golden_napodino}', '1 {i:golden_napodino}']],
		notes: [['Sans cette récompense, « {p:sinto1} » tue immédiatement tout le groupe.', 'Without that reward, “{p:sinto1}” instantly kills the whole group.', 'Sin esa recompensa, «{p:sinto1}» mata al instante a todo el grupo.']],
		sources: [D + 'magnet.dialog.ts', D + 'baoBob.dialog.ts', D + 'spelele.dialog.ts', D + 'coralMiner.dialog.ts', S + 'magnetiteScenario.ts', C + 'magnetiteScenario.controller.ts']
	},
	{
		id: 'jerome', scenario: 'jeromeTrader', icon: 'item/item_bamboo_friend',
		needs: [['100 {g:graine_de_devoreuse}', '100 {g:graine_de_devoreuse}', '100 {g:graine_de_devoreuse}'], ['{r:magnet}, pour atteindre {p:scaush}', '{r:magnet}, to reach {p:scaush}', '{r:magnet}, para llegar a {p:scaush}']],
		steps: [
			['Récolter les graines : chaque Dévoreuse des Steppes contrôlée à minuit en rapporte 3.', 'Collect the seeds: each Steppes Devourer you control at midnight yields 3.', 'Consigue las semillas: cada Devoradora de las Estepas que controles a medianoche da 3.'],
			['Aux {p:scaush}, donner les 100 graines à {n:jeromeK}.', 'At {p:scaush}, give the 100 seeds to {n:jeromeK}.', 'En {p:scaush}, entrega las 100 semillas a {n:jeromeK}.'],
			['Le retrouver à {p:dnv}.', 'Find him again in {p:dnv}.', 'Encuéntralo de nuevo en {p:dnv}.']
		],
		gives: [['{i:bamboo_friend}, dès la remise des graines', '{i:bamboo_friend}, as soon as you hand over the seeds', '{i:bamboo_friend}, al entregar las semillas'], ['800 bons du trésor à {p:dnv}', '800 treasure tickets in {p:dnv}', '800 bonos del tesoro en {p:dnv}']],
		sources: [D + 'jeromeTrader.dialog.ts', S + 'jeromeTraderScenario.ts', 'app/server/src/jobs/handlers/devourerMidnightReset.ts']
	},
	{
		id: 'clinic', scenario: 'clinik', icon: 'act/act_construct',
		needs: [['L’accès à {p:goplaz} (voir {n:guideMichel} avec {s:bouee} et {s:matesc})', 'Access to {p:goplaz} (see {n:guideMichel} with {s:bouee} and {s:matesc})', 'Acceso a {p:goplaz} (habla con {n:guideMichel} con {s:bouee} y {s:matesc})'], ['Un clan', 'A clan', 'Un clan']],
		steps: [
			['À {p:dnv}, accepter d’aider l’infirmière.', 'In {p:dnv}, agree to help the nurse.', 'En {p:dnv}, acepta ayudar a la enfermera.'],
			['Demander un avis au {n:eugene} ({p:universite}), puis à {n:guideMichel} ({p:dnv}).', 'Ask {n:eugene} ({p:universite}) for advice, then {n:guideMichel} ({p:dnv}).', 'Pide consejo a {n:eugene} ({p:universite}) y luego a {n:guideMichel} ({p:dnv}).'],
			['À {p:dplaza}, convaincre le vendeur de vin que les patients guéris viendront acheter.', 'In {p:dplaza}, persuade the wine seller that healed patients will come and buy.', 'En {p:dplaza}, convence al vendedor de vino de que los pacientes curados comprarán.'],
			['Prévenir {n:clinic} à {p:dnv}, puis la rejoindre à la {p:clinik}.', 'Tell {n:clinic} in {p:dnv}, then meet her at {p:clinik}.', 'Avisa a {n:clinic} en {p:dnv} y reúnete con ella en {p:clinik}.'],
			['Construire la clinique avec le clan : 600 actions de Dinoz au total.', 'Build the clinic with your clan: 600 Dinoz actions in total.', 'Construye la clínica con tu clan: 600 acciones de Dinoz en total.'],
			['Reparler deux fois à {n:clinic} pour ouvrir les services.', 'Talk to {n:clinic} twice to open the services.', 'Habla dos veces con {n:clinic} para abrir los servicios.']
		],
		gives: [['Un soin complet gratuit : 1 heure, une fois toutes les 20 heures', 'A free full heal: 1 hour, once every 20 hours', 'Una curación completa gratis: 1 hora, una vez cada 20 horas'], ['Une opération esthétique définitive : 1 heure, une fois tous les 30 jours par Dinoz', 'A permanent cosmetic operation: 1 hour, once every 30 days per Dinoz', 'Una operación estética permanente: 1 hora, una vez cada 30 días por Dinoz'], ['Les missions de {n:clinic}', '{n:clinic}’s missions', 'Las misiones de {n:clinic}']],
		notes: [['En changeant de clan, il faut reconstruire la clinique avec le nouveau si elle n’y existe pas.', 'If you change clans, the clinic must be rebuilt with the new one unless it already has it.', 'Si cambias de clan, hay que reconstruir la clínica con el nuevo si no la tiene.']],
		sources: [D + 'clinic.dialog.ts', D + 'clinicServices.dialog.ts', S + 'clinicScenario.ts', 'packages/core/src/models/clan/clanActions.ts']
	},
	{
		id: 'dojo', scenario: 'dojo', icon: 'act/act_dojo',
		needs: [['50 000 pièces d’or', '50,000 gold', '50.000 monedas de oro']],
		steps: [
			['À {p:forcebrut}, s’incliner devant {n:maitrZenit}.', 'At {p:forcebrut}, bow to {n:maitrZenit}.', 'En {p:forcebrut}, inclínate ante {n:maitrZenit}.'],
			['Répondre que vous vous entraînez pour devenir le meilleur, puis « ne pas bouger ». Les autres réponses mettent fin à la discussion.', 'Say you train to become the best, then “don’t move”. The other replies end the conversation.', 'Di que entrenas para ser el mejor y luego «no te muevas». Las otras respuestas terminan la conversación.'],
			['Construire le Dojo pour 50 000 pièces d’or.', 'Build the Dojo for 50,000 gold.', 'Construye el Dojo por 50.000 monedas de oro.']
		],
		gives: [['Votre Dojo, ses défis et le tournoi', 'Your Dojo, its challenges and the tournament', 'Tu Dojo, sus desafíos y el torneo']],
		sources: [D + 'zenit.dialog.ts', S + 'dojoScenario.ts', 'packages/core/src/models/dojo/constants.ts']
	},
	{
		id: 'steppes', title: ['Ouvrir la {p:garde}', 'Opening the {p:garde}', 'Abrir la {p:garde}'], icon: 'status/fx_sylkey',
		needs: [['{s:palmes} (mission {q:kswim})', '{s:palmes} (mission {q:kswim})', '{s:palmes} (misión {q:kswim})'], ['7 Dinoz prêts à se concentrer, les vôtres ou ceux de votre clan', '7 Dinoz ready to concentrate, yours or your clan’s', '7 Dinoz listos para concentrarse, tuyos o de tu clan']],
		steps: [
			['{p:baobob}, poser votre question à {n:baoBob} et faire concentrer le Dinoz.', 'At {p:baobob}, ask {n:baoBob} your question and have your Dinoz concentrate.', 'En {p:baobob}, haz tu pregunta a {n:baoBob} y pon a concentrarse a tu Dinoz.'],
			['Quand 7 Dinoz se concentrent, chacun peut entrer dans le portail.', 'Once 7 Dinoz are concentrating, each one can enter the portal.', 'Cuando 7 Dinoz se concentran, cada uno puede entrar en el portal.'],
			['Dans le Monde Sombre, rejoindre {p:dktow} en passant par {p:dkchut}.', 'In the Dark World, reach {p:dktow} by way of {p:dkchut}.', 'En el Mundo Oscuro, llega a {p:dktow} pasando por {p:dkchut}.'],
			['Regrouper les Dinoz, choisir « {p:gotow} » et battre le gardien (niveau 30, 300 PV).', 'Group up, choose “{p:gotow}” and beat the guardian (level 30, 300 HP).', 'Agrupa a los Dinoz, elige «{p:gotow}» y derrota al guardián (nivel 30, 300 PV).']
		],
		gives: [['{s:sylkey} pour chaque Dinoz du groupe vainqueur, qui est ramené au {p:marais}', '{s:sylkey} for every Dinoz in the winning group, which is returned to {p:marais}', '{s:sylkey} para cada Dinoz del grupo ganador, que vuelve a {p:marais}']],
		notes: [['Un Dinoz qui possède déjà la clé ne peut pas entrer. Le retour à pied vers la surface est désactivé dans la configuration actuelle.', 'A Dinoz that already has the key cannot enter. Walking back to the surface is disabled in the current configuration.', 'Un Dinoz que ya tiene la llave no puede entrar. Volver a pie a la superficie está desactivado en la configuración actual.']],
		sources: ['app/server/src/Dinoz/Controller/concentrationDinoz.controller.ts', 'app/server/src/Fight/Service/movementListener.service.ts', D + 'baoBob.dialog.ts']
	}
];

// Short directions for each object a Dinoz carries.
export const statusHow: Record<string, T> = {
	bouee: ['Niveau 5 : battre l’élémentaire d’eau du {n:eugene} à {p:universite} (niveau 7 si le Dinoz a déjà {s:matesc}).', 'Level 5: beat {n:eugene}’s water elemental at {p:universite} (level 7 if the Dinoz already has {s:matesc}).', 'Nivel 5: derrota al elemental de agua de {n:eugene} en {p:universite} (nivel 7 si el Dinoz ya tiene {s:matesc}).'],
	matesc: ['Niveau 5 : battre l’élémentaire de feu du {n:eugene} à {p:universite} (niveau 7 si le Dinoz a déjà {s:bouee}).', 'Level 5: beat {n:eugene}’s fire elemental at {p:universite} (level 7 if the Dinoz already has {s:bouee}).', 'Nivel 5: derrota al elemental de fuego de {n:eugene} en {p:universite} (nivel 7 si el Dinoz ya tiene {s:bouee}).'],
	lantrn: ['Aux {p:collin}, laisser l’homme bizarre s’expliquer et battre le Korgon qu’il désigne.', 'At {p:collin}, hear the weird man out and beat the Korgon he points at.', 'En {p:collin}, deja que el hombre extraño se explique y derrota al Korgon que señala.'],
	pelle: ['Répondre oui à {n:coralMiner} aux {p:corail}. Elle casse à chaque utilisation : il la répare gratuitement.', 'Say yes to {n:coralMiner} at {p:corail}. It breaks every time you dig: he repairs it for free.', 'Di que sí a {n:coralMiner} en {p:corail}. Se rompe cada vez que cavas: él la repara gratis.'],
	brkpel: ['Obtenue en creusant avec {s:pelle}. À faire réparer aux {p:corail}.', 'What {s:pelle} becomes after digging. Have it repaired at {p:corail}.', 'En lo que se convierte {s:pelle} tras cavar. Repárala en {p:corail}.'],
	marais: ['Creuser au {p:marais} avec {s:pelle}.', 'Dig in {p:marais} with {s:pelle}.', 'Cava en {p:marais} con {s:pelle}.'],
	wpure: ['Creuser à {p:fountj} avec {s:pelle}.', 'Dig at {p:fountj} with {s:pelle}.', 'Cava en {p:fountj} con {s:pelle}.'],
	basalt: ['Creuser aux {p:bslt} avec {s:pelle}.', 'Dig at {p:bslt} with {s:pelle}.', 'Cava en {p:bslt} con {s:pelle}.'],
	gant: ['Réunir {s:marais}, {s:wpure} et {s:basalt}, les montrer à {n:archisage} au {p:dome} et battre l’élémentaire de terre.', 'Gather {s:marais}, {s:wpure} and {s:basalt}, show them to {n:archisage} at {p:dome} and beat the earth elemental.', 'Reúne {s:marais}, {s:wpure} y {s:basalt}, enséñaselos a {n:archisage} en {p:dome} y derrota al elemental de tierra.'],
	nenuph: ['Voir la quête de {n:hydargol}.', 'See {n:hydargol}’s quest.', 'Consulta la misión de {n:hydargol}.'],
	rasca: ['Écouter jusqu’au bout {n:atlanteGuard} aux {p:chutes}, puis suivre {n:joveboze} au {p:port} et battre le Rascaphandre.', 'Hear {n:atlanteGuard} out at {p:chutes}, then follow {n:joveboze} in {p:port} and beat the Rascaphandre.', 'Escucha hasta el final a {n:atlanteGuard} en {p:chutes}, sigue a {n:joveboze} en {p:port} y derrota al Rascaphandre.'],
	fcharm: ['Demander de la force à {n:venerable} ({p:vener}), puis parler à {n:shamanMou} à {p:fosslv}.', 'Ask {n:venerable} for strength ({p:vener}), then talk to {n:shamanMou} in {p:fosslv}.', 'Pide fuerza a {n:venerable} ({p:vener}) y habla con {n:shamanMou} en {p:fosslv}.'],
	wcharm: ['Parler au {n:baoFan} {p:baobob}.', 'Talk to the {n:baoFan} at {p:baobob}.', 'Habla con el {n:baoFan} en {p:baobob}.'],
	palmes: ['Terminer la mission {q:kswim}.', 'Complete the mission {q:kswim}.', 'Completa la misión {q:kswim}.'],
	astone: ['Creuser aux {p:rashpk} avec {s:pelle}.', 'Dig at {p:rashpk} with {s:pelle}.', 'Cava en {p:rashpk} con {s:pelle}.'],
	totem: ['Montrer {s:astone} au {n:eugene} à {p:universite}.', 'Show {s:astone} to {n:eugene} at {p:universite}.', 'Enseña {s:astone} a {n:eugene} en {p:universite}.'],
	vkill: ['Vaincre {n:venerable} au {p:vener}.', 'Defeat {n:venerable} at {p:vener}.', 'Derrota a {n:venerable} en {p:vener}.'],
	ccard: ['Après avoir parlé à {n:venerable}, donner 1 {i:hot_bread} au {n:woundedSoldier} à {p:dnv}.', 'After talking to {n:venerable}, give 1 {i:hot_bread} to the {n:woundedSoldier} in {p:dnv}.', 'Tras hablar con {n:venerable}, da 1 {i:hot_bread} al {n:woundedSoldier} en {p:dnv}.'],
	amulst: ['Terminer la mission {q:init2}.', 'Complete the mission {q:init2}.', 'Completa la misión {q:init2}.'],
	medal1: ['S’inscrire au tournoi de {p:forcebrut} avec {s:totem}, puis gagner 10 combats.', 'Enter the {p:forcebrut} tournament with {s:totem}, then reach 10 wins.', 'Inscríbete en el torneo de {p:forcebrut} con {s:totem} y llega a 10 victorias.'],
	medal2: ['Atteindre 20 victoires au tournoi de {p:forcebrut}.', 'Reach 20 wins in the {p:forcebrut} tournament.', 'Llega a 20 victorias en el torneo de {p:forcebrut}.'],
	medal3: ['Atteindre 30 victoires au tournoi de {p:forcebrut}.', 'Reach 30 wins in the {p:forcebrut} tournament.', 'Llega a 30 victorias en el torneo de {p:forcebrut}.'],
	medal4: ['Atteindre 40 victoires au tournoi de {p:forcebrut}.', 'Reach 40 wins in the {p:forcebrut} tournament.', 'Llega a 40 victorias en el torneo de {p:forcebrut}.'],
	gshop: ['Terminer la mission {q:gshop}.', 'Complete the mission {q:gshop}.', 'Completa la misión {q:gshop}.'],
	bckpck: ['Terminer la mission {q:bckpck}.', 'Complete the mission {q:bckpck}.', 'Completa la misión {q:bckpck}.'],
	reinca: ['Réincarner le Dinoz.', 'Reincarnate the Dinoz.', 'Reencarna al Dinoz.'],
	reincas: ['Réincarner le Dinoz en conservant sa graine de progression.', 'Reincarnate the Dinoz while keeping its growth seed.', 'Reencarna al Dinoz conservando su semilla de progresión.'],
	sylkey: ['Voir la quête « Ouvrir la {p:garde} ».', 'See the quest “Opening the {p:garde}”.', 'Consulta la misión «Abrir la {p:garde}».'],
	corail: ['Pendant la quête de la Magnétite, parler à {n:coralMiner} aux {p:corail}.', 'During the Magnetite quest, talk to {n:coralMiner} at {p:corail}.', 'Durante la misión de la Magnetita, habla con {n:coralMiner} en {p:corail}.'],
	ice: ['Pendant la quête de la Magnétite, parler à {n:speleleologue} aux {p:gorges}.', 'During the Magnetite quest, talk to {n:speleleologue} at {p:gorges}.', 'Durante la misión de la Magnetita, habla con {n:speleleologue} en {p:gorges}.'],
	potion: ['Pendant la quête de la Magnétite, faire préparer la potion par {n:baoBob} ({p:baobob}).', 'During the Magnetite quest, have {n:baoBob} brew it ({p:baobob}).', 'Durante la misión de la Magnetita, pide a {n:baoBob} que la prepare ({p:baobob}).'],
	skull: ['Terminer la mission {q:skul3}.', 'Complete the mission {q:skul3}.', 'Completa la misión {q:skul3}.'],
	maudit: ['Se faire toucher en combat par un effet de malédiction.', 'Get hit in a fight by a curse effect.', 'Recibir en combate un efecto de maldición.'],
	tidchamp: ['Récompense du tournoi des Dojos.', 'A Dojo tournament reward.', 'Recompensa del torneo de Dojos.']
};
export const hidden: Record<string, T> = {
	plaza: ['Accès à Dinoplaza (donné par {n:guideMichel})', 'Access to Dinoplaza (given by {n:guideMichel})', 'Acceso a Dinoplaza (lo da {n:guideMichel})'],
	chutes: ['Accord de {n:hydargol} pour passer les chutes', '{n:hydargol}’s leave to pass the falls', 'Permiso de {n:hydargol} para cruzar las cascadas'],
	monisl: ['Accès à l’Île des Monstres (jamais accordé dans le code actuel)', 'Access to Monster Island (never granted in the current code)', 'Acceso a la Isla de los Monstruos (nunca se concede en el código actual)'],
	tourna: ['Inscription au tournoi de {p:forcebrut}', 'Entry in the {p:forcebrut} tournament', 'Inscripción en el torneo de {p:forcebrut}'],
	vmem: ['Avoir parlé à {n:venerable}', 'Having spoken to {n:venerable}', 'Haber hablado con {n:venerable}'],
	fspele: ['Avoir écouté {n:speleleologue}', 'Having listened to {n:speleleologue}', 'Haber escuchado a {n:speleleologue}'],
	jvbz: ['Avoir écouté {n:atlanteGuard}', 'Having listened to {n:atlanteGuard}', 'Haber escuchado a {n:atlanteGuard}'],
	zenbro: ['Avoir proposé son aide à Hydargol', 'Having offered to help Hydargol', 'Haber ofrecido ayuda a Hydargol']
};
export const collHow: Record<string, T> = {
	pac: ['Découvrir une première compétence.', 'Discover a first skill.', 'Descubre una primera habilidad.'],
	pda: ['Après les missions de {n:skully}, lui reparler en possédant au moins 15 Dinoz.', 'After {n:skully}’s missions, talk to her again while owning at least 15 Dinoz.', 'Tras las misiones de {n:skully}, vuelve a hablarle teniendo al menos 15 Dinoz.']
};
export const missionAccess: Record<string, T> = {
	papy_joe: ['Aucune condition.', 'No condition.', 'Sin condiciones.'],
	michel: ['Terminer le tutoriel.', 'Finish the tutorial.', 'Terminar el tutorial.'],
	mmex: ['Avoir terminé {q:fish} et {q:dog} chez {n:papyJoe}.', 'Complete {q:fish} and {q:dog} for {n:papyJoe}.', 'Haber completado {q:fish} y {q:dog} de {n:papyJoe}.'],
	skull: ['La rencontrer avec 10 PV ou moins et accepter de l’aider jusqu’au bout.', 'Meet her with 10 HP or less and agree to help her all the way.', 'Encontrarla con 10 PV o menos y aceptar ayudarla hasta el final.'],
	shaman: ['Demander des souvenirs, puis accepter ses missions.', 'Ask about souvenirs, then accept his missions.', 'Pregunta por los recuerdos y acepta sus misiones.'],
	bob: ['Accepter une mission dans le dialogue.', 'Accept a mission in the dialogue.', 'Acepta una misión en el diálogo.'],
	hulot: ['Le questionner sur les mystères de la jungle, puis proposer de l’aider.', 'Ask about the jungle’s mysteries, then offer to help.', 'Pregúntale por los misterios de la jungla y ofrécele ayuda.'],
	dian: ['Poser ses trois questions sur les Korgons, puis se dire passionné.', 'Ask the three questions about Korgons, then say you find it fascinating.', 'Haz las tres preguntas sobre los Korgons y di que te apasiona.'],
	arbre: ['Secouer l’arbre et lire le parchemin.', 'Shake the tree and read the scroll.', 'Sacude el árbol y lee el pergamino.'],
	rodeur: ['Niveau 15 pour la première mission, niveau 20 pour la seconde.', 'Level 15 for the first mission, level 20 for the second.', 'Nivel 15 para la primera misión y nivel 20 para la segunda.'],
	elmaster: ['Avoir terminé {q:pigeon}, {q:ritual} et {q:shipmt}.', 'Complete {q:pigeon}, {q:ritual} and {q:shipmt}.', 'Haber completado {q:pigeon}, {q:ritual} y {q:shipmt}.'],
	dquest: ['Atteindre les Steppes avec {s:sylkey}.', 'Reach the Steppes with {s:sylkey}.', 'Llegar a las Estepas con {s:sylkey}.'],
	infirmiere: ['Ouvrir la clinique avec son clan.', 'Open the clinic with your clan.', 'Abrir la clínica con tu clan.']
};

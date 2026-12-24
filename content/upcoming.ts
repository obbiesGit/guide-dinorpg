import type { T } from './quests.ts';
// Known from the original game (Rianon's guide, last updated in 2016), rewritten briefly. Nothing here is confirmed for Remastered.
export const legacySource = 'https://dinorpg.azurewebsites.net/EpicQuests';
export const upcoming: { title: T; scenario: string; text: T; reward: T }[] = [
	{ title: ['L’Île des Monstres', 'Monster Island', 'La Isla de los Monstruos'], scenario: 'monisl',
		text: ['Départ au {p:port} avec {n:joveboze}. L’aventure mêle égouts, temple et ruines, puis une paix à négocier entre Frutox et Végétox.', 'Starts in {p:port} with {n:joveboze}. The adventure mixes sewers, a temple and ruins, then a peace to broker between Frutox and Vegetox.', 'Empieza en {p:port} con {n:joveboze}. La aventura combina alcantarillas, un templo y ruinas, y luego una paz entre Frutox y Vegetox.'],
		reward: ['{r:pmi} et les missions du Sergent Pepper', '{r:pmi} and Sergeant Pepper’s missions', '{r:pmi} y las misiones del Sargento Pepper'] },
	{ title: ['Nimbao, l’Île Céleste', 'Nimbao, the Celestial Island', 'Nimbao, la Isla Celeste'], scenario: 'nimbao',
		text: ['Réservée aux Dinoz ayant fini les missions de {n:elMaster}. Une montée en infiltration, d’Arboris jusqu’au sommet du mont sacré.', 'For Dinoz that finished {n:elMaster}’s missions. A stealthy climb from Arboris to the top of the sacred mountain.', 'Para Dinoz que terminaron las misiones de {n:elMaster}. Un ascenso sigiloso desde Arboris hasta la cima del monte sagrado.'],
		reward: ['Un dictionnaire verrouillé', 'A locked dictionary', 'Un diccionario cerrado'] },
	{ title: ['Le Quetzu et l’Archidorogon', 'The Quetzu and the Archdorogon', 'El Quetzu y el Archidorogon'], scenario: 'nimba2',
		text: ['Suite de Nimbao, lancée par {n:madameX} : une longue enquête qui mène au palais de l’Archidorogon.', 'The follow-up to Nimbao, started by {n:madameX}: a long investigation leading to the Archdorogon’s palace.', 'Continuación de Nimbao, iniciada por {n:madameX}: una larga investigación que lleva al palacio del Archidorogon.'],
		reward: ['{r:quetzu}', '{r:quetzu}', '{r:quetzu}'] },
	{ title: ['Caushemesh', 'Caushemesh', 'Caushemesh'], scenario: 'caush',
		text: ['Au-delà des Steppes, à la poursuite de {n:rodeur}. Plusieurs équipes de haut niveau, des colosses et une pyramide.', 'Beyond the Steppes, on the trail of {n:rodeur}. Several high-level teams, colossi and a pyramid.', 'Más allá de las Estepas, tras {n:rodeur}. Varios equipos de alto nivel, colosos y una pirámide.'],
		reward: ['{r:belius} et {r:caush}', '{r:belius} and {r:caush}', '{r:belius} y {r:caush}'] },
	{ title: ['Le Roi de {p:dnv}', 'The King of {p:dnv}', 'El Rey de {p:dnv}'], scenario: 'king',
		text: ['Une suite de démarches auprès du Capitaine de la Garde, avec un nouveau combat contre {n:venerable}.', 'A series of errands for the Captain of the Guard, with another fight against {n:venerable}.', 'Una serie de gestiones para el Capitán de la Guardia, con otro combate contra {n:venerable}.'],
		reward: ['Les missions du Capitaine de la Garde', 'The Captain of the Guard’s missions', 'Las misiones del Capitán de la Guardia'] },
	{ title: ['Le Smog', 'The Smog', 'El Smog'], scenario: 'smog',
		text: ['Une chasse au Smog partie du {p:port}, avec un laboratoire à bâtir en clan.', 'A Smog hunt starting in {p:port}, with a laboratory to build as a clan.', 'Una caza del Smog que empieza en {p:port}, con un laboratorio que construir en clan.'],
		reward: ['Un œuf de Smog et {r:labowi}', 'A Smog egg and {r:labowi}', 'Un huevo de Smog y {r:labowi}'] },
	{ title: ['La Voie du Temple Céleste', 'The path to the Celestial Temple', 'El camino al Templo Celeste'], scenario: 'fmedal',
		text: ['La dernière grande quête connue : sept fragments de médaillon à réunir dans tout le monde.', 'The last great quest known: seven medallion fragments to gather across the world.', 'La última gran misión conocida: siete fragmentos de medallón repartidos por el mundo.'],
		reward: ['{r:fmedal} et les missions du sage', '{r:fmedal} and the sage’s missions', '{r:fmedal} y las misiones del sabio'] }
];
export const legacyGivers: T = ['Donneurs de missions de l’ancien jeu absents du code actuel : Sergent Pepper, Al Zaimeur, Broc, Chen, Gulom, Cassandre, le Capitaine de la Garde, Rhubabao’riley et le Professeur Henderson.', 'Mission givers from the original game that are not in the current code: Sergeant Pepper, Al Zaimeur, Broc, Chen, Gulom, Cassandra, the Captain of the Guard, Rhubabao’riley and Professor Henderson.', 'Encargados de misiones del juego original que no están en el código actual: Sargento Pepper, Al Zaimeur, Broc, Chen, Gulom, Cassandra, el Capitán de la Guardia, Rhubabao’riley y el Profesor Henderson.'];

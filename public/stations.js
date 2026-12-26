export const zones = [
 ['Slots',24,17,['BBT Classic 777','Count Cashula',"Dragon’s Tax Return",'BBT Cloverforge','Department of War Chest','Earth’s Last Stand']],
 ['Slots',76,17,['Three Wolves, One Moon','Proof of Luck','Galactic Loot Syndicate']],
 ['Roulette',20,36,['European roulette']],
 ['Roulette',19,54,['American roulette']],
 ['Blackjack',41,36,['Seven decks · 01']],
 ['Blackjack',59,36,['Seven decks · 02']],
 ['Blackjack',41,54,['Seven decks · 03']],
 ['Blackjack',59,54,['Single deck · Fresh shuffle']],
 ['Tables',80,36,['Craps']],
 ['Tables',82,55,['Texas Hold’em','Baccarat']],
 ['Video poker',31,78,['Jacks or Better','Deuces Wild']],
 ['Video poker',69,78,['Double Bonus Poker']]
]
export const stations = zones.flatMap(([zone,x,y,names],i)=>
 names.map((name,j)=>({zone,x,y,name,id:i+'-'+j,status:'preview'})))
 // Preserve the original 18 directory and artwork indices.
 .sort((a,b)=>Number(/^0-[345]$/.test(a.id))-Number(/^0-[345]$/.test(b.id)))

// All garage numbers live here. Stats order: speed, acceleration, handling, braking, weight
export const STATS=[[50,50,60,50,40],[47,55,58,52,45],[60,65,75,45,20],[56,52,50,58,65],[50,40,40,55,80],[58,48,48,55,70],[70,75,80,50,20],[46,35,35,50,95],[57,45,42,55,85],[48,30,32,60,100]];
export const NAMES=['Speed','Acceleration','Handling','Braking','Weight'];
export const UPGRADES=[['engine','Engine',0],['turbo','Turbo',1],['tyres','Tyres',2],['brakes','Brakes',3],['suspension','Suspension (less spill)',-1]];
export const PRICES=[50,90,160,290,520];
export const LOOKS={
 finish:['Paint finish',[['Gloss',0],['Matte',100],['Metallic',200]]],
 rim:['Rims',[['Silver',0,0xb8b8bc],['Gold',150,0xffc107],['Black',80,0x222222],['Red',100,0xd32f2f],['Neon Blue',250,0x00e5ff]]],
 spoiler:['Spoiler',[['None',0],['Street',200],['Racing Wing',450]]],
 decal:['Decals',[['None',0],['White Stripe',60],['Flame',180],['Gold Line',300]]]
};
export function statsFor(v,up={}){
  const s=STATS[v].slice();
  for(const [key,,i] of UPGRADES)if(i>=0)s[i]=Math.round(s[i]*(1+.04*(up[key]||0)));
  return s;
}

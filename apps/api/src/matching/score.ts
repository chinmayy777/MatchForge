export type MatchSignals={semantic:number;keyword:number;skill:number};
export function hybridScore(s:MatchSignals):number {
 const clamp=(n:number)=>Math.max(0,Math.min(1,n));
 return Number((.55*clamp(s.semantic)+.20*clamp(s.keyword)+.25*clamp(s.skill)).toFixed(4));
}
export function skillOverlap(required:string[],offered:string[]):number {
 if(!required.length)return 0;
 const set=new Set(offered.map(x=>x.trim().toLowerCase()));
 return required.filter(x=>set.has(x.trim().toLowerCase())).length/required.length;
}

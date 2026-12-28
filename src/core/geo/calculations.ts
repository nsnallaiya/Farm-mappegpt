// Spherical geodesic area approximation (WGS84-compatible for farm-acre reporting).
const R=6378137; export function polygonAreaSqM(points:[number,number][]):number {if(points.length<3)return 0;let sum=0;for(let i=0;i<points.length;i++){const [lon1,lat1]=points[i], [lon2,lat2]=points[(i+1)%points.length];sum+=(lon2-lon1)*Math.PI/180*(2+Math.sin(lat1*Math.PI/180)+Math.sin(lat2*Math.PI/180));}return Math.abs(sum*R*R/2);}
export const sqmToAcres=(v:number)=>v/4046.8564224;
export const sqmToCents=(v:number)=>v/40.468564224;
export const sqmToHectares=(v:number)=>v/10000;
export const acresToSqm=(v:number)=>v*4046.8564224;
export function lineLengthM(points:[number,number][]):number {let d=0;for(let i=1;i<points.length;i++){const [x1,y1]=points[i-1],[x2,y2]=points[i];const a=(y2-y1)*Math.PI/180,b=(x2-x1)*Math.PI/180;const h=Math.sin(a/2)**2+Math.cos(y1*Math.PI/180)*Math.cos(y2*Math.PI/180)*Math.sin(b/2)**2;d+=2*R*Math.asin(Math.sqrt(h));}return d;}

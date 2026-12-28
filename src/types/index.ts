export type SyncStatus = 'local'|'pending'|'synced'|'error';
export type AssetKind='well'|'borewell'|'pump'|'gate-valve'|'solenoid-valve'|'junction'|'tank'|'filter'|'other';
export interface BaseRecord { id:string; createdAt:string; updatedAt:string; revision:number; deletedAt?:string|null; syncStatus:SyncStatus }
export interface Farm extends BaseRecord { name:string; notes:string; boundary:[number,number][]; areaAcres:number }
export interface Asset extends BaseRecord { farmId:string; name:string; kind:AssetKind; lat:number; lng:number; notes:string; photoIds:string[] }
export interface Pipeline extends BaseRecord { farmId:string; name:string; material:string; diameterMm:number; coordinates:[number,number][]; notes:string }
export interface SurveyPoint { lat:number; lng:number; accuracy:number; timestamp:string }
export interface DronePhoto extends BaseRecord { farmId:string; name:string; lat:number|null; lng:number|null; takenAt:string; dataUrl:string; sourceName:string }
export interface AppSettings { language:'en'|'ta'; basemap:'street'|'satellite'; cloudEnabled:boolean }
export interface AppData { farms:Farm[]; assets:Asset[]; pipelines:Pipeline[]; photos:DronePhoto[]; settings:AppSettings }
export const makeRecord=<T extends object>(data:T):T&BaseRecord=>({id:crypto.randomUUID(),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),revision:1,syncStatus:'local',...data});

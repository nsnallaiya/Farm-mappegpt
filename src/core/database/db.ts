import Dexie,{type Table} from 'dexie'; import type {Farm,Asset,Pipeline,DronePhoto} from '../../types';
class MapperDB extends Dexie { farms!:Table<Farm,string>; assets!:Table<Asset,string>; pipelines!:Table<Pipeline,string>; photos!:Table<DronePhoto,string>; constructor(){super('nsn-farm-mapper-v1');this.version(1).stores({farms:'id,updatedAt',assets:'id,farmId,kind,updatedAt',pipelines:'id,farmId,updatedAt',photos:'id,farmId,takenAt'});} }
export const db=new MapperDB();
export async function loadAll(){const [farms,assets,pipelines,photos]=await Promise.all([db.farms.toArray(),db.assets.toArray(),db.pipelines.toArray(),db.photos.toArray()]);return {farms,assets,pipelines,photos};}
export async function saveFarm(v:Farm){await db.farms.put({...v,updatedAt:new Date().toISOString(),revision:v.revision+1});}
export async function saveAsset(v:Asset){await db.assets.put({...v,updatedAt:new Date().toISOString(),revision:v.revision+1});}
export async function savePipeline(v:Pipeline){await db.pipelines.put({...v,updatedAt:new Date().toISOString(),revision:v.revision+1});}
export async function savePhoto(v:DronePhoto){await db.photos.put(v);}
export async function deleteRecord(table:'farms'|'assets'|'pipelines'|'photos',id:string){await (db[table] as Table<any,string>).delete(id);}

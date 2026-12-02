import {getDb} from '../../../db';
import {settings} from '../../../db/schema';
import {eq} from 'drizzle-orm';
import {canEdit} from '../../editor-auth';
export const dynamic='force-dynamic';
export async function GET(){try{const [row]=await getDb().select().from(settings).where(eq(settings.key,'cover'));return Response.json({cover:row?.value||'/images/ties-cover.webp'},{headers:{'Cache-Control':'no-store'}})}catch{return Response.json({error:'Could not load header image.'},{status:500})}}
export async function POST(req:Request){
 if(!await canEdit())return Response.json({error:'Unlock editing to change the header.'},{status:403});
 if(req.headers.get('origin')!==new URL(req.url).origin)return Response.json({error:'Invalid request origin.'},{status:403});
 try{if(Number(req.headers.get('content-length'))>1500000)return Response.json({error:'Choose an image smaller than 1 MB.'},{status:413});
 const data=await req.json() as {cover?:unknown};if(data.cover===null){await getDb().delete(settings).where(eq(settings.key,'cover'));return Response.json({ok:true})}
 if(typeof data.cover!=='string'||data.cover.length>1400000||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(data.cover))return Response.json({error:'Choose a JPG, PNG, or WebP image smaller than 1 MB.'},{status:400});
 const bytes=Uint8Array.from(atob(data.cover.split(',')[1]),c=>c.charCodeAt(0));const png=bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71;const jpg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255;const webp=String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP';if(bytes.length>1048576||!(png||jpg||webp))return Response.json({error:'Invalid image file.'},{status:400});
 await getDb().insert(settings).values({key:'cover',value:data.cover}).onConflictDoUpdate({target:settings.key,set:{value:data.cover}});return Response.json({ok:true});
 }catch{return Response.json({error:'Could not save the header image. Please try again.'},{status:500})}
}

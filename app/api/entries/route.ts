import {getDb} from '../../../db';
import {entries} from '../../../db/schema';
import {eq,desc} from 'drizzle-orm';
import {getChatGPTUser} from '../../chatgpt-auth';
export const dynamic='force-dynamic';
export async function GET(){try{return Response.json(await getDb().select().from(entries).orderBy(desc(entries.id)),{headers:{'Cache-Control':'no-store'}})}catch{return Response.json({error:'Could not load roadmap. Please try again.'},{status:500})}}
export async function POST(req:Request){
 const user=await getChatGPTUser(); if(user?.email?.toLowerCase()!=='website.ties@gmail.com')return Response.json({error:'Only the owner can edit this roadmap.'},{status:403});
 if(req.headers.get('origin')!==new URL(req.url).origin)return Response.json({error:'Invalid request origin'},{status:403});
 try{const b=await req.json() as {action?:string;id?:number;title:string;description:string;kind:string;status:string;priority:string;target:string};
 if(b.action==='delete'){if(!Number.isInteger(b.id))throw Error();await getDb().delete(entries).where(eq(entries.id,b.id!));return Response.json({ok:true})}
 if(typeof b.title!=='string'||!b.title.trim()||b.title.length>120||typeof b.description!=='string'||b.description.length>4000||!['Feature','Product'].includes(b.kind)||!['Ideas','Planned','In progress','Launched'].includes(b.status)||!['Low','Medium','High'].includes(b.priority)||typeof b.target!=='string'||(b.target&&!/^\d{4}-\d{2}-\d{2}$/.test(b.target)))return Response.json({error:'Please check the entry fields.'},{status:400});
 const data={title:b.title.trim(),description:b.description.trim(),kind:b.kind,status:b.status,priority:b.priority,target:b.target,created:new Date().toISOString()};
 if(b.id){if(!Number.isInteger(b.id))throw Error();await getDb().update(entries).set(data).where(eq(entries.id,b.id!))}else await getDb().insert(entries).values(data);
 return Response.json({ok:true});}catch{return Response.json({error:'Unable to save. Please try again.'},{status:500})}
}



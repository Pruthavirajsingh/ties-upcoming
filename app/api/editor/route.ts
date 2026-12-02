import {password,passwordMatches,sessionToken,editorCookie} from '../../editor-auth';
const attempts=new Map<string,{count:number,reset:number}>();
export async function POST(req:Request){
 if(req.headers.get('origin')!==new URL(req.url).origin)return Response.json({error:'Invalid request origin'},{status:403});
 if(!password())return Response.json({error:'Shared editing is not configured.'},{status:503});
 const ip=req.headers.get('cf-connecting-ip')||'local';const now=Date.now();for(const [k,v] of attempts)if(v.reset<now)attempts.delete(k);const attempt=attempts.get(ip)||{count:0,reset:now+15*60*1000};
 if(attempt.count>=10)return Response.json({error:'Too many attempts. Try again in 15 minutes.'},{status:429});
 try{const data=await req.json() as {password?:unknown};if(typeof data.password!=='string'||data.password.length>256||!await passwordMatches(data.password)){attempt.count++;attempts.set(ip,attempt);return Response.json({error:'Incorrect password.'},{status:401})}
 attempts.delete(ip);return Response.json({ok:true},{headers:{'Set-Cookie':`${editorCookie}=${await sessionToken()}; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800${new URL(req.url).protocol==='https:'?'; Secure':''}`,'Cache-Control':'no-store'}})
 }catch{return Response.json({error:'Unable to unlock editing.'},{status:400})}
}
export async function DELETE(req:Request){if(req.headers.get('origin')!==new URL(req.url).origin)return new Response(null,{status:403});return Response.json({ok:true},{headers:{'Set-Cookie':`${editorCookie}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`}})}

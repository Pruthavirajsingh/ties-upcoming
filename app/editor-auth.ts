import {env} from 'cloudflare:workers';
import {cookies} from 'next/headers';
import {getChatGPTUser} from './chatgpt-auth';
export const editorCookie='nextup_editor';
export function password(){return (env as unknown as {ROADMAP_PASSWORD?:string}).ROADMAP_PASSWORD||''}
async function key(){return crypto.subtle.importKey('raw',new TextEncoder().encode(password()),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])}
function hex(bytes:ArrayBuffer){return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')}
export async function sessionToken(){const expiry=String(Date.now()+7*24*60*60*1000);return expiry+'.'+hex(await crypto.subtle.sign('HMAC',await key(),new TextEncoder().encode(expiry)))}
export async function passwordMatches(input:string){if(!password())return false;const a=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input));const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(password()));const aa=new Uint8Array(a),bb=new Uint8Array(b);let diff=0;for(let i=0;i<aa.length;i++)diff|=aa[i]^bb[i];return diff===0}
export async function sharedEditor(){if(!password())return false;const token=(await cookies()).get(editorCookie)?.value||'';const [expiry,signature]=token.split('.');if(!/^\d+$/.test(expiry)||Number(expiry)<Date.now()||!signature||!/^[a-f0-9]{64}$/.test(signature))return false;const bytes=Uint8Array.from(signature.match(/../g)!,v=>parseInt(v,16));return crypto.subtle.verify('HMAC',await key(),bytes,new TextEncoder().encode(expiry))}
export async function canEdit(){const user=await getChatGPTUser();return user?.email?.toLowerCase()==='website.ties@gmail.com'||await sharedEditor()}

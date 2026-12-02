import Board from './board';
import {getChatGPTUser} from './chatgpt-auth';
import {canEdit,sharedEditor} from './editor-auth';
export const dynamic = 'force-dynamic';
export default async function Page(){ const user=await getChatGPTUser(); return <Board owner={await canEdit()} signedIn={!!user} shared={await sharedEditor()}/> }

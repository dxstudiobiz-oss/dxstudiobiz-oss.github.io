import {spawnSync} from 'node:child_process';
import {randomBytes,createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const cwd=fileURLToPath(new URL('.',import.meta.url));
const [action,kind,id,extra]=process.argv.slice(2);
const table=kind==='post'?'posts':kind==='comment'?'comments':null;
let statement,invite;
if(action==='invite'&&!kind){
  invite=randomBytes(32).toString('hex');
  const digest=createHash('sha256').update(invite).digest('hex');
  statement="INSERT INTO invites VALUES ('"+digest+"',unixepoch()+86400)";
} else if(action==='pending'&&!kind){
  statement=`SELECT p.id,p.title,p.kind,n.name FROM posts p JOIN people n ON n.id=p.person WHERE p.status='pending' ORDER BY p.created LIMIT 100;
  SELECT c.id,p.title,n.name FROM comments c JOIN people n ON n.id=c.person JOIN posts p ON p.id=c.post WHERE c.status='pending' ORDER BY c.created LIMIT 100;`;
} else if(table&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id||'')&&!extra){
  if(action==='show')statement="SELECT * FROM "+table+" WHERE id='"+id+"'";
  if(action==='allow'||action==='hide')statement="UPDATE "+table+" SET status='"+(action==='allow'?'live':'hidden')+"' WHERE id='"+id+"'"+(action==='allow'&&table==='comments'?" AND EXISTS(SELECT 1 FROM posts p WHERE p.id=comments.post AND p.status='live')":"");
}
if(!statement){console.error('Usage: invite | pending | show/allow/hide post/comment UUID');process.exit(2);}
const result=spawnSync(process.platform==='win32'?'npx.cmd':'npx',['wrangler','d1','execute','dxstudio-app-exchange','--remote','--command',statement],{cwd,stdio:'inherit'});
if(result.status!==0)process.exit(result.status||1);
if(invite)console.log('초대 코드: '+invite);

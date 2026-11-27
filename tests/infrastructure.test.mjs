import {test, after} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
const server = await createServer({server: {middlewareMode: true}, appType: 'custom'});
after(() => server.close());
const load = file => server.ssrLoadModule('/src/' + file);
globalThis.window = {location: {origin: 'http://localhost:5173'}};
const storage = new Map();
globalThis.sessionStorage = {getItem: k => storage.get(k) ?? null, setItem: (k,v) => storage.set(k,v), removeItem: k => storage.delete(k)};
test('IAM sends the C# registration resource and rejects unsupported roles', async () => {
 const {AuthenticationAssembler: A} = await load('iam/infrastructure/assemblers/authentication.assembler.js');
 assert.deepEqual(A.signUp({email:'test@example.com',password:'example123',role:'FARMER',firstName:'Test',lastName:'User'}),
 {email:'test@example.com',password:'example123',roles:['ROLE_FARMER'],profile:{firstName:'Test',lastName:'User'}});
 assert.throws(() => A.signUp({role:'ADMIN'}));
});
test('session storage rejects expired tokens and restores a valid session', async () => {
 const {saveSession, restoreSession, clearSession} = await load('iam/infrastructure/session/session-storage.js');
 const token = exp => 'e30.' + btoa(JSON.stringify({exp})).replaceAll('=','') + '.signature';
 const user = {id:1,email:'test@example.com',roles:['FARMER'],token:token(Math.floor(Date.now()/1000)+3600)};
 saveSession(user); assert.equal(restoreSession().user.id,1);
 assert.throws(() => saveSession({...user,token:token(1)}));
 clearSession(); assert.equal(restoreSession(),null);
});
test('Problem Details preserves validation errors and server messages', async () => {
 const {apiError} = await load('shared/infrastructure/api-error.js');
 assert.equal(apiError({response:{status:400,data:{errors:{email:['Invalid email']}}}}).message,'Invalid email');
 assert.equal(apiError({response:{status:409,data:{detail:'Already exists'}}}).message,'Already exists');
});

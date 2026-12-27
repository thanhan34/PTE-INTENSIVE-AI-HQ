import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readCeoCommand, requireCeoStream, consumeCeoStream} from './ceo-response.ts';

test('valid JSON objects preserve command result', async () => {
  assert.deepEqual(await readCeoCommand(Response.json({id:'test'})), {id:'test'});
});

test('empty and malformed JSON fail with stable errors', async () => {
  for (const body of ['', '{', 'null', '[]', '42', '{"error":"FORBIDDEN"}']) {
    await assert.rejects(readCeoCommand(new Response(body,{headers:{'content-type':'application/json'}})), /INVALID_CEO_RESPONSE/);
  }
});

test('HTTP errors with empty or HTML bodies do not leak syntax errors or HTML', async () => {
  for (const [status,code] of [[401,'SESSION_REQUIRED'],[403,'FORBIDDEN'],[500,'HTTP_500']] as const) {
    for (const body of ['', '<html>private stack trace</html>']) {
      await assert.rejects(readCeoCommand(new Response(body,{status,headers:{'content-type':'text/html'}})), new Error(code));
      await assert.rejects(readCeoCommand(new Response(body,{status,headers:{'content-type':'application/json'}})), new Error(code));
    }
  }
});

test('valid server error codes are preserved; arbitrary error text is not', async () => {
  await assert.rejects(readCeoCommand(Response.json({error:'DUPLICATE'},{status:409})), new Error('DUPLICATE'));
  await assert.rejects(readCeoCommand(Response.json({error:'private error details'},{status:500})), new Error('HTTP_500'));
  await assert.rejects(readCeoCommand(Response.json({error:'OTHER'},{status:403})), new Error('FORBIDDEN'));
});

test('HTML success and followed sign-in redirects cannot look like success', async () => {
  await assert.rejects(readCeoCommand(new Response('<html>sign-in</html>',{headers:{'content-type':'text/html'}})), new Error('INVALID_CEO_RESPONSE'));
  const redirected = Response.json({id:'fake'});
  Object.defineProperty(redirected,'redirected',{value:true});
  await assert.rejects(readCeoCommand(redirected), new Error('SESSION_REQUIRED'));
  await assert.rejects(requireCeoStream(redirected), new Error('SESSION_REQUIRED'));
});

test('execution stream accepts only successful NDJSON with a body', async () => {
  const response = new Response('{"state":"COMPLETED"}\n',{headers:{'content-type':'application/x-ndjson; charset=utf-8'}});
  assert.equal(await requireCeoStream(response),response.body);
  await assert.rejects(requireCeoStream(Response.json({error:'FORBIDDEN'},{status:403})), new Error('FORBIDDEN'));
  await assert.rejects(requireCeoStream(Response.json({state:'COMPLETED'})), new Error('INVALID_CEO_STREAM'));
  await assert.rejects(requireCeoStream(new Response(null,{headers:{'content-type':'application/x-ndjson'}})), new Error('INVALID_CEO_STREAM'));
});

const ndjson = (chunks: string[]) => new Response(new ReadableStream<Uint8Array>({
  start(controller) {
    for (const chunk of chunks) controller.enqueue(new TextEncoder().encode(chunk));
    controller.close();
  }
}), {headers:{'content-type':'application/x-ndjson'}});

test('split NDJSON records and terminal status are delivered once', async () => {
  const events: unknown[] = [];
  await consumeCeoStream(ndjson(['{"state":"RUN','NING"}\n{"delta":"Xin chào"}\n','{"state":"COMPLETED","usage":{"input":32,"output":32}}\n']), e=>events.push(e));
  assert.deepEqual(events,[{state:'RUNNING'},{delta:'Xin chào'},{state:'COMPLETED',usage:{input:32,output:32}}]);
});

test('truncated, malformed or unterminated execution cannot report completion', async () => {
  for (const content of ['{"state":"RUNNING"}\n','{"state":"COMPLETED"}','{"state":"COMPLETED"}\n{broken','{"state":"COMPLETED"}\n{"delta":"late"}\n','{"state":"COMPLETED","usage":{"output":"bad"}}\n']) {
    const events: unknown[] = [];
    await assert.rejects(consumeCeoStream(ndjson([content]), e=>events.push(e)), /(?:INCOMPLETE|INVALID)_CEO_STREAM/);
    assert.equal(events.some(e=>JSON.stringify(e).includes('COMPLETED')),false);
  }
});

test('explicit execution failure keeps the server code and no false success', async () => {
  await assert.rejects(consumeCeoStream(ndjson(['{"error":"EXECUTION_REFUSED"}\n']),()=>assert.fail()), new Error('EXECUTION_REFUSED'));
  const events: unknown[] = [];
  await consumeCeoStream(ndjson(['{"state":"FAILED","uncertain":true,"actual":null}\n']), e=>events.push(e));
  assert.deepEqual(events,[{state:'FAILED',uncertain:true,actual:null}]);
});


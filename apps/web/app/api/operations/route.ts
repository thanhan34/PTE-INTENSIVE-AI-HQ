// No trusted identity adapter is enabled. Never accept a browser-supplied actor.
export function POST(){return Response.json({error:'Operational access disabled in Phase 1'},{status:403});}
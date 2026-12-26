export default {
  fetch(request) {
    if (new URL(request.url).pathname !== '/api/health') return new Response(null,{status:404})
    if (request.method !== 'GET') return new Response(null,{status:405})
    return Response.json({version:'0.2.0-alpha.10', play:false})
  }
}

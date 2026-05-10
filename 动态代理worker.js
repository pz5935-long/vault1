addEventListener("fetch", event => {
  event.respondWith(handleRequest(event.request))
})

async function handleRequest(request) {
  const url = new URL(request.url)
  const target = url.searchParams.get("url")

  if (!target) {
    return new Response("请提供目标网址，例如 ?url=https://example.com", { status: 400 })
  }

  // 允许的域名列表，保证安全
  const allowedDomains = ["example.com", "another-site.com"]
  try {
    const targetUrl = new URL(target)
    if (!allowedDomains.includes(targetUrl.hostname)) {
      return new Response("禁止访问此域名", { status: 403 })
    }
  } catch {
    return new Response("无效的目标网址", { status: 400 })
  }

  try {
    const newRequest = new Request(target, {
      method: request.method,
      headers: request.headers,
      body: request.body,
      redirect: "follow"
    })

    const response = await fetch(newRequest)

    const headers = new Headers(response.headers)
    headers.set("Access-Control-Allow-Origin", "*")
    headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
    headers.set("Access-Control-Allow-Headers", "*")

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: headers
    })
  } catch (err) {
    return new Response("代理请求失败: " + err.message, { status: 502 })
  }
}
/**
 * Share-page renderer for /p/:id.
 *
 * The app is a client-rendered SPA, so crawlers would only ever see an empty
 * shell. This Nitro route fetches the package server-side and returns real
 * Open Graph tags, then forwards the visitor to the interactive page.
 */
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') || ''
  const origin = getRequestURL(event).origin

  if (!/^[a-f0-9]{24}$/i.test(id)) {
    return sendRedirect(event, `/packages/${id}`, 302)
  }

  const config = useRuntimeConfig()
  const apiBase = String(config.public.apiBase || 'https://api.flybeth.com/api/v1').replace(/\/+$/, '')

  let pkg: any = null
  try {
    const res: any = await $fetch(`${apiBase}/packages/${id}`)
    pkg = res?.data ?? res
  } catch {
    pkg = null
  }

  const appUrl = `${origin}/packages/${id}`
  if (!pkg) return sendRedirect(event, appUrl, 302)

  const esc = (value: unknown) =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')

  const discount = Number(pkg.discountPercentage || 0)
  const price = Number(pkg.totalPrice ?? pkg.basePrice ?? 0)
  const image = (pkg.images && pkg.images[0]) || `${origin}/og-package.jpg`
  const title = `${pkg.name}${discount > 0 ? ` — ${discount}% off` : ''} | Flybeth`
  const description = [
    pkg.destination,
    pkg.duration ? `${pkg.duration} nights` : '',
    price > 0 ? `from $${price.toLocaleString('en-US', { maximumFractionDigits: 0 })} per person` : '',
  ]
    .filter(Boolean)
    .join(' · ')

  setHeader(event, 'content-type', 'text/html; charset=utf-8')
  setHeader(event, 'cache-control', 'public, max-age=300, s-maxage=600')

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<meta property="og:type" content="product" />
<meta property="og:site_name" content="Flybeth" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:image" content="${esc(image)}" />
<meta property="og:image:alt" content="${esc(pkg.name)}" />
<meta property="og:url" content="${esc(appUrl)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(description)}" />
<meta name="twitter:image" content="${esc(image)}" />
<link rel="canonical" href="${esc(appUrl)}" />
<meta http-equiv="refresh" content="0;url=${esc(appUrl)}" />
<style>
  body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#0b1b33;color:#fff}
  .wrap{min-height:100vh;display:grid;place-items:center;text-align:center;padding:24px}
  img{max-width:min(560px,90vw);border-radius:16px;margin-bottom:18px}
  h1{font-size:22px;margin:0 0 8px}
  p{color:rgba(255,255,255,.75);margin:0 0 16px;font-size:14px}
  a{color:#3ddc97;font-weight:700;text-decoration:none}
</style>
</head>
<body>
<div class="wrap">
  <div>
    ${pkg.images?.[0] ? `<img src="${esc(image)}" alt="${esc(pkg.name)}" />` : ''}
    <h1>${esc(pkg.name)}</h1>
    <p>${esc(description)}</p>
    <a href="${esc(appUrl)}">Continue to the package →</a>
  </div>
</div>
<script>location.replace(${JSON.stringify(appUrl)});</script>
</body>
</html>`
})

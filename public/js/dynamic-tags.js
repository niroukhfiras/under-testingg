(() => {
  let sections = []
  let projects = []
  const baseUrl = "https://the-studio91.com"
  const defaultDescription = "Based in Oman Muscat, The Studio is a professional design studio offering interior design, graphic design, and photography services. We create unique, functional designs that exceed client expectations."

  const setMeta = (selector, value, property = "content") => {
    const element = document.querySelector(selector)
    if (element) element[property] = value
  }

  const updateMetaTags = (data = {}) => {
    const title = data.name ? `The Studio | ${data.name}` : "The Studio | You Imagine We Create"
    const description = data.description || defaultDescription
    const url = `${baseUrl}${window.location.pathname}${window.location.search}`
    const image = data.thumbnail ? `${baseUrl}${data.thumbnail}` : `${baseUrl}/assets/summary_large_image.png`

    document.title = title
    setMeta('link[rel="canonical"]', url, "href")
    setMeta('meta[name="description"]', description)
    setMeta('meta[name="twitter:title"]', title)
    setMeta('meta[name="twitter:description"]', description)
    setMeta('meta[name="twitter:image"]', image)
    setMeta('meta[property="og:url"]', url)
    setMeta('meta[property="og:title"]', title)
    setMeta('meta[property="og:description"]', description)
    setMeta('meta[property="og:image"]', data.thumbnail ? image : `${baseUrl}/assets/logo-Social.png`)
  }

  const fetchData = async () => {
    try {
      const response = await fetch("./interior-design-projects.json")
      if (!response.ok) throw new Error(response.status)
      const data = await response.json()
      sections = data.sections || []
      projects = data.projects || []
    } catch {
      sections = []
      projects = []
    }
  }

  const updateForRoute = async () => {
    if (!sections.length || !projects.length) await fetchData()
    const params = new URLSearchParams(window.location.search)
    const id = params.get("id")
    const sectionName = params.get("section")
    const project = id && projects.find((item) => item.id.toString() === id)
    const section = sectionName && sections.find((item) => item.name.toLowerCase() === sectionName.toLowerCase())
    updateMetaTags(project || section || {})
  }

  window.addEventListener("load", updateForRoute)
  window.addEventListener("popstate", updateForRoute)
  for (const method of ["pushState", "replaceState"]) {
    const original = history[method]
    history[method] = function (...args) {
      original.apply(this, args)
      updateForRoute()
    }
  }
})()

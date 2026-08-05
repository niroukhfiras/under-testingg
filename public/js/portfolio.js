document.addEventListener("DOMContentLoaded", () => {
  const config = {
    graphic: { data: "graphic.json", title: "GRAPHIC DESIGN" },
    interior: { data: "interior-design-projects.json", title: "INTERIOR DESIGN" },
    photography: { data: "photography.json", title: "PHOTOGRAPHY" },
  }[document.body.dataset.portfolio]
  if (!config) return

  const gridSection = document.getElementById("grid-section")
  const albumSection = document.getElementById("album-section")
  const grid = document.getElementById("grid-content")
  const showMore = document.getElementById("showMoreBtn")
  const backButtons = document.querySelectorAll(".back-arrow")
  const page = { sections: [], projects: [], section: null, project: null, index: 0 }
  const pageSize = 6

  const loading = () => {
    const overlay = document.createElement("div")
    overlay.className = "loading-overlay"
    overlay.innerHTML = '<div class="progress-bar"><div class="progress"></div></div>'
    document.body.appendChild(overlay)
    return overlay
  }
  const progress = (overlay, value) => { overlay.querySelector(".progress").style.width = `${value}%` }
  const stopLoading = (overlay) => overlay?.remove()
  const hideBack = () => backButtons.forEach((button) => { button.style.display = "none" })
  const showBack = (context) => {
    hideBack()
    const selector = context === "grid" ? "#grid-section > .back-arrow" : "#album-section .back-arrow"
    document.querySelector(selector).style.display = "block"
  }
  const setSectionsVisible = (visible) => {
    gridSection.style.display = visible ? "block" : "none"
    albumSection.style.display = visible ? "none" : "block"
  }
  const toggleMore = (visible) => { showMore.style.display = visible ? "block" : "none" }
  const push = (query = "") => history.pushState({}, "", `${window.location.pathname}${query}`)

  function loadSections() {
    page.section = page.project = null
    page.index = 0
    grid.replaceChildren()
    setSectionsVisible(true)
    grid.style.display = "flex"
    hideBack()
    page.sections.slice(0, pageSize).forEach((section) => {
      const item = document.createElement("div")
      item.className = "section-item"
      item.innerHTML = `<img src="${section.thumbnail}" alt="${section.name}" onerror="this.onerror=null;this.src='/imgs/default-thumb.jpg'"><h3>${section.name}</h3>`
      item.addEventListener("click", () => {
        page.section = section.name.toUpperCase()
        page.index = 0
        loadProjects()
      })
      grid.appendChild(item)
    })
    page.index = Math.min(pageSize, page.sections.length)
    toggleMore(page.sections.length > page.index)
    push()
  }

  function loadProjects(section = page.section, callback) {
    const name = section.toUpperCase()
    const projects = page.projects.filter((project) => project.section.toUpperCase() === name).sort((a, b) => b.id - a.id)
    if (!projects.length) return loadSections()

    page.section = name
    setSectionsVisible(true)
    if (page.index === 0) grid.replaceChildren()
    showBack("grid")
    projects.slice(page.index, page.index + pageSize).forEach((project) => {
      const item = document.createElement("div")
      item.className = "project-item"
      item.innerHTML = `<img src="${project.thumbnail}" alt="${project.name}" onerror="this.onerror=null;this.src='/imgs/default-thumb.jpg'"><h3>${project.name}</h3>`
      item.addEventListener("click", () => showProject(project))
      grid.appendChild(item)
    })
    page.index += Math.min(pageSize, projects.length - page.index)
    toggleMore(projects.length > page.index)
    push(`?section=${encodeURIComponent(name.toLowerCase())}`)
    callback?.()
  }

  function loadThumbnails(project) {
    const list = document.getElementById("thumbnails")
    list.replaceChildren()
    const overlay = loading()
    let loaded = 0
    for (let index = 1; index <= project["images-count"]; index += 1) {
      const image = document.createElement("img")
      image.src = `${project.path}/${index}.jpg`
      image.alt = `Thumbnail ${index}`
      image.classList.toggle("selected", index === 1)
      image.addEventListener("click", () => setImage(index))
      image.onload = image.onerror = () => {
        loaded += 1
        progress(overlay, loaded / project["images-count"] * 100)
        if (loaded === project["images-count"]) stopLoading(overlay)
      }
      list.appendChild(image)
    }
    setTimeout(() => centerThumbnail(0), 100)
  }

  function centerThumbnail(index) {
    const list = document.querySelector(".thumbnail-list")
    const images = list.querySelectorAll("img")
    if (!images.length) return
    const width = images[0].offsetWidth
    list.scrollTo({ left: (width + 10) * index - list.offsetWidth / 2 + width / 2, behavior: "smooth" })
  }

  function setImage(index) {
    const main = document.getElementById("main-image")
    const images = document.querySelectorAll(".thumbnail-list img")
    main.src = `${page.project.path}/${index}.jpg`
    images.forEach((image, imageIndex) => image.classList.toggle("selected", imageIndex === index - 1))
    centerThumbnail(index - 1)
  }
  window.prevImage = () => {
    const current = Number.parseInt(document.getElementById("main-image").src.split("/").pop(), 10)
    setImage((current - 2 + page.project["images-count"]) % page.project["images-count"] + 1)
  }
  window.nextImage = () => {
    const current = Number.parseInt(document.getElementById("main-image").src.split("/").pop(), 10)
    setImage(current % page.project["images-count"] + 1)
  }

  function updateNavigation() {
    const projects = page.projects.filter((project) => project.section.toUpperCase() === page.section).sort((a, b) => b.id - a.id)
    const current = projects.findIndex((project) => project.id === page.project.id)
    const targets = [projects[(current - 1 + projects.length) % projects.length], projects[(current + 1) % projects.length]]
    document.querySelectorAll(".project-navigation a").forEach((link, index) => {
      link.querySelector("img").src = targets[index].thumbnail
      link.onclick = (event) => { event.preventDefault(); showProject(targets[index]) }
    })
  }

  function showProject(project) {
    page.project = project
    page.section = project.section.toUpperCase()
    setSectionsVisible(false)
    toggleMore(false)
    document.querySelector(".album-header h1").textContent = `${config.title} | ${project.section}`
    document.querySelector(".album-header h2").textContent = project.name
    document.querySelector(".project-info").innerHTML = `<h3>${project.name}</h3><p>${project.date}</p><p>${project.description}</p>`
    const main = document.getElementById("main-image")
    const overlay = loading()
    main.style.display = "none"
    const image = new Image()
    image.src = `${project.path}/1.jpg`
    const finish = (source) => {
      main.src = source
      main.style.display = "block"
      stopLoading(overlay)
      loadThumbnails(project)
      updateNavigation()
      showBack("project")
    }
    image.onload = () => finish(image.src)
    image.onerror = () => finish("/imgs/default-thumb.jpg")
    push(`?section=${encodeURIComponent(project.section.toLowerCase())}&id=${encodeURIComponent(project.id)}`)
    setTimeout(() => {
      const header = document.querySelector(".album-header")
      window.scrollTo({ top: window.pageYOffset + header.getBoundingClientRect().top - 20, behavior: "smooth" })
    }, 100)
  }

  function route() {
    const params = new URLSearchParams(window.location.search)
    const section = params.get("section")
    const id = params.get("id")
    page.index = 0
    if (!section) return loadSections()
    page.section = decodeURIComponent(section).toUpperCase()
    loadProjects(page.section, () => {
      const project = id && page.projects.find((item) => item.id.toString() === decodeURIComponent(id) && item.section.toUpperCase() === page.section)
      if (project) showProject(project)
    })
  }

  backButtons.forEach((button) => button.addEventListener("click", (event) => {
    event.preventDefault()
    if (page.project) {
      page.project = null
      setSectionsVisible(true)
      toggleMore(true)
      showBack("grid")
      loadProjects()
    } else if (page.section) loadSections()
  }))
  showMore.addEventListener("click", () => page.section ? loadProjects() : loadSections())
  window.addEventListener("popstate", route)
  gridSection.style.display = "none"
  albumSection.style.display = "none"

  fetch(config.data)
    .then((response) => { if (!response.ok) throw new Error(response.status); return response.json() })
    .then((data) => {
      page.sections = Array.isArray(data.sections) ? data.sections : []
      page.projects = Array.isArray(data.projects) ? data.projects : []
      route()
    })
    .catch(() => { grid.innerHTML = `<p>Failed to load ${config.title.toLowerCase()} projects. Please try again later.</p>` })
})

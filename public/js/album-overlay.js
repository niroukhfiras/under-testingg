document.addEventListener("DOMContentLoaded", () => {
  const overlay = document.getElementById("image-overlay")
  const thumbnails = document.getElementById("thumbnails")
  const grid = document.getElementById("thumbnail-grid")

  if (!overlay || !thumbnails || !grid) return

  const imageAt = (index) => thumbnails.querySelectorAll("img")[index]
  const show = (index) => {
    const image = imageAt(index)
    const overlayImage = document.getElementById("overlay-image")
    const mainImage = document.getElementById("main-image")
    if (!image || !overlayImage) return

    const source = image.dataset.full || image.src
    overlay.dataset.currentIndex = index
    overlayImage.src = source
    overlayImage.style.opacity = "1"
    overlay.classList.add("active")
    document.body.classList.add("overlay-active")
    document.body.style.overflow = "hidden"

    if (mainImage) {
      mainImage.src = source
      mainImage.dataset.index = index
    }
  }

  const hide = () => {
    overlay.classList.remove("active")
    document.body.classList.remove("overlay-active")
    document.body.style.overflow = ""
  }

  const navigate = (direction) => {
    const images = thumbnails.querySelectorAll("img")
    if (!images.length) return
    const current = Number(overlay.dataset.currentIndex) || 0
    const next = direction === "prev"
      ? (current - 1 + images.length) % images.length
      : (current + 1) % images.length
    show(next)
  }

  const render = () => {
    grid.replaceChildren()
    thumbnails.querySelectorAll("img").forEach((image, index) => {
      const item = document.createElement("div")
      item.className = "thumbnail-item"
      item.dataset.index = index
      item.innerHTML = `<img src="${image.src}" alt="${image.alt || `Project image ${index + 1}`}">`
      item.addEventListener("click", () => show(index))
      grid.appendChild(item)
    })
  }

  overlay.querySelector(".close-overlay")?.addEventListener("click", (event) => {
    event.stopPropagation()
    hide()
  })
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay || event.target.classList.contains("overlay-content")) hide()
  })
  overlay.querySelector(".overlay-prev")?.addEventListener("click", (event) => {
    event.stopPropagation()
    navigate("prev")
  })
  overlay.querySelector(".overlay-next")?.addEventListener("click", (event) => {
    event.stopPropagation()
    navigate("next")
  })
  document.addEventListener("keydown", (event) => {
    if (!overlay.classList.contains("active")) return
    if (event.key === "Escape") hide()
    if (event.key === "ArrowLeft") navigate("prev")
    if (event.key === "ArrowRight") navigate("next")
  })

  const refresh = new MutationObserver(render)
  refresh.observe(thumbnails, { childList: true })
  render()
})

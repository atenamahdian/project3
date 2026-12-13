let showmenu = async () => {
  try {
    let data = await fetch("http://localhost:3000/menu")
    let res = await data.json()

    let items = res.map((elem) => `
            <li>
                <details>
                    <summary><a href="products.html${elem.category ? `?category=${encodeURIComponent(elem.category)}` : ""}">${elem.title}</a></summary>
                    <ul class="bg-base-100 text-black dark:bg-[#1b1c21] dark:text-gray-100 rounded-t-none p-2 z-50 w-40">
                        <li><a>لینک ۱</a></li>
                        <li><a>لینک ۲</a></li>
                    </ul>
                </details>
            </li>`).join("")

    document.querySelector(".navbar").innerHTML =
      `<ul class="menu menu-horizontal px-1 text-white">${items}</ul>`
  } catch (error) {
    console.log(error)
  }
}
showmenu()

let wishlist = {}
let heartButton = (key, cls) => {
  let on = wishlist[key]
  return `<button type="button" aria-label="افزودن به علاقه‌مندی‌ها" class="js-heart ${cls} text-gray-400 ${on ? "active" : ""}" ${on ? 'style="color:#ef4444"' : ""}>
        <i class="bi ${on ? "bi-heart-fill" : "bi-heart"}"></i>
    </button>`
}

let cart = {}
const faDigits = "۰۱۲۳۴۵۶۷۸۹"
let toNumber = (str) =>
  Number(String(str || "").replace(/[۰-۹]/g, d => faDigits.indexOf(d)).replace(/[^\d]/g, "")) || 0
let toFa = (num) => num.toLocaleString("en-US").replace(/\d/g, d => faDigits[d])

let cartControl = (qty) => {
  if (qty > 0) {
    return `
        <div dir="ltr" class="flex h-9 flex-1 items-center justify-between overflow-hidden rounded-md border border-[#62D0B6] text-[#62D0B6]">
            <button type="button" data-action="minus" class="grid h-full w-10 place-items-center hover:bg-[#62D0B6] hover:text-white">
                <i class="bi ${qty === 1 ? "bi-trash" : "bi-dash-lg"}"></i>
            </button>
            <span class="text-sm font-bold text-gray-900 dark:text-gray-50">${toFa(qty)}</span>
            <button type="button" data-action="plus" class="grid h-full w-10 place-items-center hover:bg-[#62D0B6] hover:text-white">
                <i class="bi bi-plus-lg"></i>
            </button>
        </div>`
  }
  return `<button type="button" data-action="add" class="flex h-9 flex-1 items-center justify-center gap-2 rounded-md border border-gray-200 dark:border-gray-700 text-xs text-gray-700 dark:text-gray-300 hover:border-[#62D0B6] hover:text-[#62D0B6]">
               افزودن به سبد <i class="bi bi-cart"></i>
           </button>`
}

let updateCard = (card) => {
  let qty = cart[card.dataset.key] || 0
  let mult = qty || 1
  let unit = Number(card.dataset.price)
  let old = Number(card.dataset.old)

  card.querySelector(".js-price").textContent = `${toFa(unit * mult)} تومان`
  let oldEl = card.querySelector(".js-old")
  if (oldEl) oldEl.textContent = `${toFa(old * mult)} تومان`
  card.querySelector(".js-cart").innerHTML = cartControl(qty)
}

document.addEventListener("click", (e) => {
  let btn = e.target.closest("[data-action]")
  if (!btn) return
  let card = btn.closest("[data-key]")
  if (!card) return

  let key = card.dataset.key
  let qty = cart[key] || 0
  if (btn.dataset.action === "add" || btn.dataset.action === "plus") qty++
  if (btn.dataset.action === "minus") qty--

  if (qty > 0) cart[key] = qty
  else delete cart[key]

  updateCard(card)
})

let allProducts = []
let categories = []
let state = { category: new URLSearchParams(location.search).get("category") || "all", sort: "default", view: "list", search: "", min: 0, max: Infinity }

let card = (elem) => {
  let qty = cart[elem.key] || 0
  let list = state.view === "list"
  let attrs = `data-key="${elem.key}" data-price="${toNumber(elem.price)}" data-old="${toNumber(elem.oldPrice)}" data-variant="small"`
  let badge = elem.badge ? `<span class="absolute left-2 top-2 rounded px-2 py-0.5 text-[11px] text-white ${elem.badgeColor === "green" ? "bg-[#62D0B6]" : "bg-red-500"}">${elem.badge}</span>` : ""
  let info = `
        <span class="text-[13px] text-[#62D0B6]">${elem.category}</span>
        <p class="text-[13px] font-semibold text-gray-900 dark:text-gray-50">${elem.title}</p>
        <p class="text-[11px] text-gray-500 dark:text-gray-400">${elem.discription}</p>
        <div class="mt-auto flex items-center gap-2 pt-1">
            <span class="js-price text-sm font-bold text-red-500">${toFa(toNumber(elem.price) * (qty || 1))} تومان</span>
            ${elem.oldPrice ? `<span class="js-old text-[11px] text-gray-400 line-through">${toFa(toNumber(elem.oldPrice) * (qty || 1))} تومان</span>` : ""}
        </div>`
  let actions = `
        <div class="js-cart flex flex-1">${cartControl(qty)}</div>
        ${heartButton(elem.key, "h-9 w-9 rounded-md border border-gray-200 dark:border-gray-700")}`

  if (list) return `
<div ${attrs} class="group flex w-full gap-3 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1b1c21] p-3 hover:border-[#62D0B6]">
    <a href="#" class="relative block w-32 shrink-0 sm:w-48">
        <img src="${elem.img}" alt="" class="mx-auto max-h-44 w-full object-contain">
        ${badge}
    </a>
    <div class="flex min-w-0 flex-1 flex-col gap-1">
        ${info}
        <div class="mt-2 flex gap-2">${actions}</div>
    </div>
</div>`

  return `
<div ${attrs} class="group flex w-full flex-col sm:w-[calc(50%-8px)] xl:w-[calc(33.333%-11px)] rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1b1c21] hover:border-[#62D0B6]">
    <a href="#" class="relative block aspect-195/157 overflow-hidden">
        <img src="${elem.img}" alt="" class="w-60 mx-auto p-3">
        ${badge}
    </a>
    <div class="flex flex-1 flex-col gap-1 px-3 pb-3 pt-4">${info}</div>
    <div class="flex gap-2 px-3 pb-3">${actions}</div>
</div>`
}

let getFiltered = () => {
  let q = state.search.toLowerCase().trim()
  let list = allProducts.filter(p =>
    (state.category === "all" || p.category === state.category) &&
    p.title.toLowerCase().includes(q) &&
    toNumber(p.price) >= state.min &&
    toNumber(p.price) <= state.max
  )
  if (state.sort === "price-asc") list.sort((a, b) => toNumber(a.price) - toNumber(b.price))
  if (state.sort === "price-desc") list.sort((a, b) => toNumber(b.price) - toNumber(a.price))
  return list
}

let renderCategories = () => {
  let row = (value, name, count) => `
        <label class="flex cursor-pointer items-center justify-between py-1 text-sm text-gray-700 dark:text-gray-300">
            <span class="flex items-center gap-2">
                <input type="radio" name="cat" value="${value}" class="radio radio-sm" ${state.category === value ? "checked" : ""}>
                ${name}
            </span>
            <span class="text-xs text-gray-400">(${toFa(count)})</span>
        </label>`
  document.querySelector(".categories").innerHTML =
    row("all", "همه", allProducts.length) +
    categories.map(c => row(c.title, c.title, allProducts.filter(p => p.category === c.title).length)).join("")
}

let renderBanner = (list) => {
  let b = list[0]
  if (!b) return
  document.querySelector(".banner").innerHTML = `
        <a href="#" class="relative flex h-64 flex-col overflow-hidden rounded-md bg-[#1A191E] p-4 text-white">
            <span class="text-xs text-gray-300">${b.subtitle}</span>
            <strong class="mt-2 text-lg">${b.title}</strong>
            <span class="mt-3 text-xs">${b.button}</span>
            <img src="${b.img}" alt="" class="absolute bottom-0 left-1/2 h-40 -translate-x-1/2 object-contain">
        </a>`
}

let renderList = () => {
  let list = getFiltered()
  document.querySelector(".productlist").innerHTML = list.map(card).join("")
  let empty = document.querySelector(".empty")
  empty.classList.toggle("hidden", list.length > 0)
  empty.classList.toggle("flex", list.length === 0)
  document.querySelector(".count").textContent = `${toFa(list.length)} محصول`
}

let markView = () => {
  document.querySelectorAll(".js-view").forEach(b => {
    let on = b.dataset.view === state.view
    b.classList.toggle("bg-[#62D0B6]", on)
    b.classList.toggle("text-white", on)
    b.classList.toggle("text-gray-400", !on)
  })
}

let fetchAll = async () => {
  try {
    let get = (name) => fetch(`http://localhost:3000/${name}`).then(r => r.json())
    let [products, cats, banner] = await Promise.all([get("allproducts"), get("categories"), get("pageBanner")])
    allProducts = products.map(p => ({ ...p, key: `allproducts-${p.id}` }))
    categories = cats
    renderCategories()
    renderBanner(banner)
    renderList()
  } catch (error) {
    console.log(error)
  }
}

$(document).on("change", "input[name=cat]", function () {
  state.category = this.value
  renderList()
})
$(".sort").on("change", function () {
  state.sort = this.value
  renderList()
})
$(".pmin").on("input", function () {
  state.min = toNumber(this.value)
  renderList()
})
$(".pmax").on("input", function () {
  state.max = toNumber(this.value) || Infinity
  renderList()
})
$(".js-view").on("click", function () {
  state.view = this.dataset.view
  markView()
  renderList()
})
$(".js-reset").on("click", function () {
  state = { category: "all", sort: "default", view: state.view, search: "", min: 0, max: Infinity }
  $(".sort").val("default")
  $(".pmin, .pmax, input.search").val("")
  renderCategories()
  renderList()
})

document.querySelector("input.search").addEventListener("input", (e) => {
  state.search = e.target.value
  renderList()
})

markView()
fetchAll()

$(document).on("mouseenter", ".js-heart", function () {
  $(this).css("color", "#ef4444")
})
$(document).on("mouseleave", ".js-heart", function () {
  if (!$(this).hasClass("active")) $(this).css("color", "")
})
$(document).on("click", ".js-heart", function () {
  let key = $(this).closest("[data-key]").attr("data-key")
  let on = $(this).toggleClass("active").hasClass("active")

  $(this).css("color", on || $(this).is(":hover") ? "#ef4444" : "")
  $(this).find("i").toggleClass("bi-heart", !on).toggleClass("bi-heart-fill", on)

  if (on) wishlist[key] = true
  else delete wishlist[key]
})

let applyTheme = (theme) => {
  document.documentElement.setAttribute("data-theme", theme)
  try { localStorage.setItem("theme", theme) } catch (e) { }
  $(".js-theme i").attr("class", "bi " + (theme === "dark" ? "bi-sun-fill" : "bi-moon-stars-fill"))
}

$(document).on("click", ".js-theme", function () {
  let current = document.documentElement.getAttribute("data-theme")
  applyTheme(current === "dark" ? "light" : "dark")
})

applyTheme(document.documentElement.getAttribute("data-theme") || "light")

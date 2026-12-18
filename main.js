let swiper = new Swiper(".heroSwiper", {
    loop: true,
    autoplay: { delay: 4000, disableOnInteraction: false },
    navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev",
    },
    pagination: { el: ".swiper-pagination", clickable: true },
});

let showmenu = async () => {
    try {
        let data = await fetch("http://localhost:3000/menu")
        let res = await data.json()

        let items = res.map((elem) => `
            <li>
                <details>
                    <summary>${elem.title}</summary>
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
let allProducts = []

let fetchData = async () => {
    try {
        let res = await fetch("http://localhost:3000/products3")
        let data = await res.json()
        allProducts = data
        render(allProducts)
    } catch (error) {
        console.log(error)
    }
}
function render(products) {
    let container = document.querySelector(".cardcontainer2")
    container.innerHTML = ""

    products.forEach((elem) => {
        container.innerHTML += `
        <div class="card w-96 h-125 shadow-sm dark:text-gray-800" style="background:${elem.bg}">
  <figure class="px-10 pt-10">
    <img
      src="${elem.img}"
      alt="Shoes"
      class="rounded-xl h-75" />
  </figure>
  <div class="card-body items-center text-center">
    <h2 class="card-title">${elem.title}</h2>
    <p class="text-stone-600">${elem.discription}</p>
    <div class="card-actions">
      <button class="btn border-none shadow-none text-black" style="background:${elem.btn}">همین حالا خرید کنید</button>
    </div>
  </div>
</div>

        `
    })
}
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

let cartControl = (qty, variant) => {
    let h = variant === "big" ? "h-11" : "h-9"
    if (qty > 0) {
        return `
        <div dir="ltr" class="flex ${h} flex-1 items-center justify-between overflow-hidden rounded-md border border-[#62D0B6] text-[#62D0B6]">
            <button type="button" data-action="minus" class="grid h-full w-10 place-items-center hover:bg-[#62D0B6] hover:text-white">
                <i class="bi ${qty === 1 ? "bi-trash" : "bi-dash-lg"}"></i>
            </button>
            <span class="text-sm font-bold text-gray-900 dark:text-gray-50">${toFa(qty)}</span>
            <button type="button" data-action="plus" class="grid h-full w-10 place-items-center hover:bg-[#62D0B6] hover:text-white">
                <i class="bi bi-plus-lg"></i>
            </button>
        </div>`
    }
    return variant === "big"
        ? `<button type="button" data-action="add" class="flex h-11 flex-1 items-center justify-center gap-2 rounded bg-[#63d0b9] text-sm font-medium text-white hover:opacity-90">
               <i class="bi bi-cart"></i> افزودن به سبد خرید
           </button>`
        : `<button type="button" data-action="add" class="flex h-9 flex-1 items-center justify-center gap-2 rounded-md border border-gray-200 dark:border-gray-700 text-xs text-gray-700 dark:text-gray-300 hover:border-[#62D0B6] hover:text-[#62D0B6]">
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
    card.querySelector(".js-cart").innerHTML = cartControl(qty, card.dataset.variant)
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

let allProducts1 = []
let allProducts2 = []
let allproducts4cardi = []
let renderProducts = (products, selector) => {
    let container = document.querySelector(selector)
    container.innerHTML = ""

    products.forEach((elem) => {
        let key = `${selector}-${elem.id}`
        let qty = cart[key] || 0
        container.innerHTML += `
<div data-key="${key}" data-price="${toNumber(elem.price)}" data-old="${toNumber(elem.oldPrice)}" data-variant="small" class="group flex w-full flex-col rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1b1c21] hover:border-[#62D0B6] sm:w-[calc(50%-8px)] lg:w-[calc(25%-12px)]">
<a href="${elem.detaild}" class="relative block aspect-195/157 overflow-hidden">        <img src="${elem.img}" alt="" class="w-60 mx-auto p-3">
        ${elem.badge ? `<span class="absolute left-2 top-2 rounded px-2 py-0.5 text-[11px] text-white ${elem.badgeColor === "green" ? "bg-[#62D0B6]" : "bg-red-500"}">${elem.badge}</span>` : ""}
    </a>

    <div class="flex flex-1 flex-col gap-1 px-3 pb-3 pt-4">
        <span class="text-[13px] text-[#62D0B6]">${elem.category}</span>
        <p class="text-[13px] font-semibold text-gray-900 dark:text-gray-50"><a href="${elem.detailId}">${elem.title}</a></p>
        <p class="text-[11px] text-gray-500 dark:text-gray-400">${elem.discription}</p>
        <div class="mt-auto flex items-center gap-2 pt-1">
            <span class="js-price text-sm font-bold text-red-500">${toFa(toNumber(elem.price) * (qty || 1))} تومان</span>
            ${elem.oldPrice ? `<span class="js-old text-[11px] text-gray-400 line-through">${toFa(toNumber(elem.oldPrice) * (qty || 1))} تومان</span>` : ""}
        </div>
    </div>

    <div class="flex gap-2 px-3 pb-3">
        <div class="js-cart flex flex-1">${cartControl(qty, "small")}</div>
        ${heartButton(key, "h-9 w-9 rounded-md border border-gray-200 dark:border-gray-700")}
    </div>
</div>
        `
    })
}

let fetchData1 = async () => {
    try {
        let res = await fetch("http://localhost:3000/products")
        let data = await res.json()
        allProducts1 = data
        renderProducts(allProducts1, ".productcontainer1")
    } catch (error) {
        console.log(error)
    }
}

let fetchData2 = async () => {
    try {
        let res = await fetch("http://localhost:3000/products2")
        let data = await res.json()
        allProducts2 = data
        renderProducts(allProducts2, ".productcontainer2")
    } catch (error) {
        console.log(error)
    }
}
let fetchData3 = async () => {
    try {
        let res = await fetch("http://localhost:3000/products4cardi")
        let data = await res.json()
        allproducts4cardi = data
        renderProducts(allproducts4cardi, ".products4cardi")
    } catch (error) {
        console.log(error)
    }
}

let input = document.querySelector("input.search")
input.addEventListener("input", (e) => {
    let harchi = e.target.value.toLowerCase().trim()

    render(allProducts.filter(p => p.title.toLowerCase().includes(harchi)))

    renderProducts(
        allProducts1.filter(p => p.title.toLowerCase().includes(harchi)),
        ".productcontainer1"
    )

    renderProducts(
        allproducts4cardi.filter(p => p.title.toLowerCase().includes(harchi)),
        ".products4cardi"
    )

    renderProducts(
        allProducts2.filter(p => p.title.toLowerCase().includes(harchi)),
        ".productcontainer2"
    )
})

fetchData()
fetchData1()
fetchData2()
fetchData3()

let startCountdowns = () => {
    document.querySelectorAll("[data-end]").forEach(box => {
        const end = new Date(box.dataset.end).getTime()
        const spans = box.querySelectorAll(".countdown > span")

        function tick() {
            const diff = Math.max(0, Math.floor((end - Date.now()) / 1000))
            const v = [
                Math.floor(diff / 86400),
                Math.floor((diff % 86400) / 3600),
                Math.floor((diff % 3600) / 60),
                diff % 60
            ]
            spans.forEach((s, i) => {
                s.style.setProperty("--value", v[i])
                s.setAttribute("aria-label", v[i])
                s.textContent = v[i]
            })
        }

        tick()
        setInterval(tick, 1000)
    })
}

let renderDeals = (deals) => {
    let container = document.querySelector(".dealscontainer")
    container.innerHTML = deals.map(elem => {
        let full = Math.round(elem.rating)
        let key = `deal-${elem.id}`
        let qty = cart[key] || 0
        let stars = "★".repeat(full) + `<span class="text-gray-300">${"★".repeat(5 - full)}</span>`
        let units = ["روز", "ساعت", "دقیقه", "ثانیه"]

        return `
        <article data-key="${key}" data-price="${toNumber(elem.price)}" data-old="${toNumber(elem.oldPrice)}" data-variant="big" class="w-full md:w-auto md:flex-1 min-w-0 rounded-md mb-5 border-2 border-[#63d0b9] bg-white dark:bg-[#1b1c21] p-4">
            <div class="flex gap-4">
                <div class="relative shrink-0 w-28 sm:w-36">
                    <span class="absolute top-0 inset-s-0 z-10 rounded bg-[#f0505f] px-2 py-1 text-xs text-white">${elem.badge}</span>
                    <img src="${elem.img}" alt="${elem.title}" class="mt-8 h-auto w-full object-contain"/>
                </div>
                <div class="min-w-0 flex-1">
                    <a href="#" class="text-xs text-[#63d0b9]">${elem.category}</a>
                    <h3 class="mt-1 text-base font-bold text-gray-900 dark:text-gray-50"><a href="${elem.detailId ? "./assets/page3/index.html?id=" + elem.detailId : "#"}">${elem.title}</a></h3>
                    <p class="mt-2 text-sm text-gray-700 dark:text-gray-300">${elem.discription}</p>
                    <div class="mt-2 flex items-center gap-1 text-xs text-gray-400">
                        <span class="tracking-tighter text-yellow-400">${stars}</span>
                        <span>(${elem.rating})</span>
                    </div>
                    <div class="mt-2 flex items-center gap-3">
                        <span class="js-price font-bold text-[#f0505f]">${toFa(toNumber(elem.price) * (qty || 1))} تومان</span>
                        <del class="js-old text-xs text-gray-400">${toFa(toNumber(elem.oldPrice) * (qty || 1))} تومان</del>
                    </div>
                </div>
            </div>

            <div class="mt-4 flex items-center justify-center" data-end="${elem.end}">
                <div class="grid auto-cols-max grid-flow-col gap-5 text-center">
                    ${units.map(u => `
                    <div class="bg-[#f8f8f8] dark:bg-[#23242a] rounded-box text-black dark:text-gray-100 flex flex-col p-2">
                        <span class="countdown font-mono text-4xl h-7.5"><span style="--value:0;">0</span></span>
                        ${u}
                    </div>`).join("")}
                </div>
            </div>

            <div class="mt-4 flex gap-2">
                ${heartButton(key, "flex h-11 w-11 shrink-0 items-center justify-center rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1b1c21]")}
                <div class="js-cart flex flex-1">${cartControl(qty, "big")}</div>
            </div>
        </article>`
    }).join("")

    startCountdowns()
}

let fetchDeals = async () => {
    try {
        let res = await fetch("http://localhost:3000/deals")
        let data = await res.json()
        renderDeals(data)
    } catch (error) {
        console.log(error)
    }
}
fetchDeals()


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

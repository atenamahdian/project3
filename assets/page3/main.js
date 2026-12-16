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

const get = (name) => fetch(`http://localhost:3000/${name}`).then(r => r.json())

let detail = {}
let similar = []
let allProducts = []
let query = ""
let qty = 1
let tab = "details"
let imgIndex = 0

let box = "rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1b1c21]"
let field = "w-full rounded-md border border-gray-200 dark:border-gray-700 bg-transparent px-3 py-2 text-xs outline-none focus:border-[#62D0B6]"
let strong = "font-bold text-gray-900 dark:text-gray-50"
let muted = "text-gray-500 dark:text-gray-400"

let stars = (n) => {
    let r = Math.round(n)
    return `<span class="tracking-tighter text-yellow-400">${"★".repeat(r)}<span class="text-gray-300 dark:text-gray-600">${"★".repeat(5 - r)}</span></span>`
}

let acc = (icon, title, body, value) => `
<div class="${box}">
    <div class="${body ? "js-acc cursor-pointer" : ""} flex items-center justify-between px-3 py-3 text-sm text-gray-900 dark:text-gray-50">
        <span class="flex items-center gap-2"><i class="bi ${icon} text-[#62D0B6]"></i>${title}</span>
        ${body
            ? `<span class="acc-btn grid h-5 w-5 place-items-center rounded-full border border-gray-300 text-xs text-gray-400"><i class="bi bi-plus"></i></span>`
            : `<span class="text-xs">${value}</span>`}
    </div>
    ${body ? `<div class="acc-body hidden border-t border-gray-200 dark:border-gray-700 p-3 text-xs ${muted}">${body}</div>` : ""}
</div>`

let customize = () => `
    <p class="mb-2 ${strong}">رنگ‌های موجود</p>
    <div class="flex gap-4">${detail.colors.map(c => `
        <label class="flex cursor-pointer flex-col items-center gap-1">
            <input type="radio" name="color" class="peer hidden">
            <span class="h-6 w-6 rounded-full border border-gray-300 peer-checked:ring-2 peer-checked:ring-[#62D0B6]" style="background:${c.hex}"></span>${c.name}
        </label>`).join("")}</div>
    <p class="mb-1 mt-4 ${strong}">متن دلخواه</p>
    <input type="text" class="${field}" placeholder="متن مورد نظر را بنویسید">
    <p class="mb-1 mt-4 ${strong}">توضیحات</p>
    <textarea rows="3" class="${field}" placeholder="توضیحات خود را وارد کنید"></textarea>
    <p class="mb-1 mt-4 ${strong}">تاریخ تحویل</p>
    <input type="date" class="${field}">
    <label class="mt-4 flex cursor-pointer flex-col items-center gap-1 rounded-md border border-dashed border-gray-300 dark:border-gray-600 p-4 text-center">
        <i class="bi bi-image text-lg text-[#62D0B6]"></i>
        تصویر را اینجا بکشید یا <span class="text-[#62D0B6]">از دستگاه انتخاب کنید</span>
        <input type="file" class="hidden">
    </label>`

let renderGallery = () => {
    document.querySelector(".mainimg").src = detail.images[imgIndex]
    document.querySelector(".thumbs").innerHTML = detail.images.map((src, i) => `
        <button type="button" data-i="${i}" class="js-thumb p-1 ${i === imgIndex ? "rounded-md border border-[#62D0B6] bg-white dark:bg-[#1b1c21]" : box}">
            <img src="${src}" alt="" class="h-14 w-full object-contain">
        </button>`).join("")
}

let renderInfo = () => {
    let unit = toNumber(detail.price)
    document.querySelector(".info").innerHTML = `
    <span class="inline-block rounded bg-[#1A191E] px-2 py-0.5 text-[10px] font-bold text-white">${detail.brand}</span>
    <h1 class="mt-2 text-lg ${strong}">${detail.title}</h1>
    <div class="mt-2 flex flex-wrap items-center gap-4 text-xs ${muted}">
        <span><i class="bi bi-box-seam text-[#62D0B6]"></i> ${toFa(detail.stock)} عدد باقی مانده</span>
        <span class="text-red-500"><i class="bi bi-fire"></i> ${toFa(detail.sold)} بار خریداری شده</span>
    </div>
    <div class="mt-2 flex flex-wrap items-center gap-4 text-xs ${muted}">
        <span>${stars(detail.rating)} (${toFa(detail.reviewsCount)} نظر)</span>
        <span data-key="detail-${detail.id}" class="flex items-center gap-1">${heartButton("detail-" + detail.id, "")} افزودن به علاقه‌مندی‌ها</span>
        <button type="button" class="js-share"><i class="bi bi-share"></i> اشتراک‌گذاری</button>
    </div>
    <p class="desc mt-3 line-clamp-2 text-xs leading-6 ${muted}">${detail.description}</p>
    <button type="button" class="js-more text-xs text-[#62D0B6]">نمایش بیشتر</button>
    <div class="mt-3 flex flex-wrap gap-2 text-[11px]">${detail.tags.map(t => `<a href="products.html?category=${encodeURIComponent(t)}" class="${muted} underline">${t}</a>`).join("")}</div>

    <div class="mt-4 flex flex-col gap-2">
        ${acc("bi-pencil-square", "شخصی‌سازی محصول", customize())}
        ${acc("bi-shop", "موجودی در نمایشگاه‌ها", detail.availability)}
        ${acc("bi-rulers", "جدول سایزها", detail.sizes)}
        <div class="${box} flex items-center justify-between gap-3 p-3">
            <div><p class="text-sm ${strong}">هدیه بده به کسی که دوست داری</p><p class="text-[11px] ${muted}">می‌توانی هدیه را برای کسی که دوست داری ارسال کنی.</p></div>
            <button type="button" class="shrink-0 rounded-md border border-[#62D0B6] px-3 py-1 text-xs text-[#62D0B6]">ارسال هدیه</button>
        </div>
        <div class="${box} flex items-center justify-between gap-3 p-3">
            <div><p class="text-sm ${strong}">همین الان قبل از همه بگیرش</p><p class="text-[11px] ${muted}">می‌توانی پیش‌سفارش بدهی و زودتر از بقیه دریافت کنی.</p></div>
            <button type="button" class="shrink-0 rounded-md border border-[#62D0B6] px-3 py-1 text-xs text-[#62D0B6]">سفارش بده</button>
        </div>
    </div>

    <div class="mt-4 flex items-center justify-between text-sm">
        <span class="flex items-center gap-3 text-gray-700 dark:text-gray-300">تعیین تعداد
            <span dir="ltr" class="flex h-8 items-center rounded-md border border-gray-200 dark:border-gray-700">
                <button type="button" data-qty="-1" class="w-8">−</button>
                <span class="qty w-8 text-center text-xs">${toFa(qty)}</span>
                <button type="button" data-qty="1" class="w-8">+</button>
            </span>
        </span>
        <span class="total text-base ${strong}">${toFa(unit * qty)} تومان</span>
    </div>
    <div class="mt-3 flex gap-3">
        <button type="button" class="js-add h-10 flex-1 rounded-md border border-[#62D0B6] text-sm text-[#62D0B6]">افزودن به سبد <i class="bi bi-cart"></i></button>
        <button type="button" class="h-10 flex-1 rounded-md bg-[#62D0B6] text-sm text-white">خرید سریع <i class="bi bi-lightning-charge"></i></button>
    </div>

    <div class="mt-4 flex gap-3">${detail.installments.map(i => `
        <div class="${box} flex-1 p-3 text-[11px] ${muted}">
            <p class="mb-1 text-base font-bold" style="color:${i.color}">${i.name}</p>${i.text}
            <a href="#" class="mt-1 block text-[#62D0B6]">بیشتر بدانید</a>
        </div>`).join("")}</div>`
}

let detailsPanel = () => detail.details.map(b => b.img
    ? `<img src="${b.img}" alt="" class="mx-auto my-4 max-h-80 w-full rounded-md bg-gray-50 dark:bg-[#23242a] object-contain">`
    : `<h3 class="mt-4 text-lg ${strong}">${b.title}</h3><p class="mt-1 text-xs leading-6 ${muted}">${b.text}</p>`).join("")

let specsPanel = () => detail.specs.map((s, i) => `
    <div class="flex px-3 py-3 text-xs ${i % 2 ? "bg-gray-50 dark:bg-[#23242a]" : ""}">
        <span class="w-1/2 ${muted}">${s.label}</span><span class="w-1/2 text-gray-900 dark:text-gray-50">${s.value}</span>
    </div>`).join("")

let reviewsPanel = () => `
    <div class="flex flex-col gap-6 lg:flex-row">
        <div class="shrink-0 lg:w-72">
            <div class="rounded-md bg-gray-50 dark:bg-[#23242a] p-4 text-center">
                <p class="text-lg ${strong}">${toFa(detail.rating)} از ۵</p>${stars(detail.rating)}
                <p class="text-xs ${muted}">بر اساس ${toFa(detail.reviews.length)} نظر</p>
            </div>
            <p class="mb-2 mt-4 text-sm ${strong}">نظر خود را بنویسید</p>
            <textarea rows="4" class="review-text ${field}" placeholder="لطفاً نظر خود را بنویسید..."></textarea>
            <button type="button" class="js-addreview mt-2 h-10 w-full rounded-md bg-[#62D0B6] text-sm text-white">ثبت نظر</button>
        </div>
        <div class="min-w-0 flex-1 ${box} p-4">
            <p class="mb-3 text-sm ${strong}">نظرات کاربران</p>
            ${detail.reviews.map(r => `
            <div class="flex gap-3 border-t border-gray-200 dark:border-gray-700 py-4">
                ${r.avatar
                    ? `<img src="${r.avatar}" alt="${r.name}" class="h-10 w-10 shrink-0 rounded-full object-cover">`
                    : `<span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#62D0B6] text-white">${r.name[0]}</span>`}
                <div class="min-w-0 flex-1">
                    <div class="flex items-center justify-between"><span class="text-sm ${strong}">${r.name}</span><span class="text-[11px] ${muted}">${r.date}</span></div>
                    ${stars(r.rating)}
                    <p class="mt-1 text-xs leading-6 ${muted}">${r.text}</p>
                </div>
            </div>`).join("")}
        </div>
    </div>`

let renderTab = () => {
    document.querySelectorAll(".js-tab").forEach(b => {
        let on = b.dataset.tab === tab
        b.classList.toggle("bg-[#62D0B6]", on)
        b.classList.toggle("text-white", on)
    })
    let panels = { details: detailsPanel, specs: specsPanel, reviews: reviewsPanel }
    document.querySelector(".tabpanel").innerHTML = panels[tab]()
}

let simCard = (e) => {
    let key = `similar-${e.id}`
    let q = cart[key] || 0
    return `
<div data-key="${key}" data-price="${toNumber(e.price)}" data-old="${toNumber(e.oldPrice)}" data-variant="small" class="${box} flex w-full flex-col sm:w-[calc(50%-8px)] lg:w-[calc(25%-12px)] hover:border-[#62D0B6]">
    <a href="product.html" class="relative block aspect-195/157 overflow-hidden">
        <img src="${e.img}" alt="" class="mx-auto w-60 p-3">
        ${e.badge ? `<span class="absolute left-2 top-2 rounded px-2 py-0.5 text-[11px] text-white ${e.badgeColor === "green" ? "bg-[#62D0B6]" : "bg-red-500"}">${e.badge}</span>` : ""}
    </a>
    <div class="flex flex-1 flex-col gap-1 px-3 pb-3 pt-3">
        <span class="text-[13px] text-[#62D0B6]">${e.category}</span>
        <p class="text-[13px] font-semibold text-gray-900 dark:text-gray-50">${e.title}</p>
        <div class="mt-auto flex items-center gap-2 pt-1">
            <span class="js-price text-sm font-bold text-red-500">${toFa(toNumber(e.price) * (q || 1))} تومان</span>
            ${e.oldPrice ? `<span class="js-old text-[11px] text-gray-400 line-through">${toFa(toNumber(e.oldPrice) * (q || 1))} تومان</span>` : ""}
        </div>
    </div>
    <div class="flex gap-2 px-3 pb-3">
        <div class="js-cart flex flex-1">${cartControl(q)}</div>
        ${heartButton(key, "h-9 w-9 rounded-md border border-gray-200 dark:border-gray-700")}
    </div>
</div>`
}

let renderSimilar = () => {
    let q = query.trim().toLowerCase()
    let list = q ? allProducts.filter(p => p.title.toLowerCase().includes(q)) : similar
    document.querySelector(".sim-title").textContent = q ? "نتایج جستجو" : "محصولات مشابه"
    document.querySelector(".similar").innerHTML = list.length
        ? list.map(simCard).join("")
        : `<p class="w-full py-10 text-center text-sm ${muted}">محصولی پیدا نشد.</p>`
}

let init = async () => {
    try {
        let [list, products] = await Promise.all([get("productDetails"), get("allproducts")])
        let id = new URLSearchParams(location.search).get("id")
        detail = list.find(x => String(x.id) === id) || list[0]
        allProducts = products
        similar = products.slice(0, 4)
        renderGallery()
        renderInfo()
        renderTab()
        renderSimilar()
    } catch (error) {
        console.log(error)
    }
}
init()

$(document).on("click", ".js-tab", function () {
    tab = this.dataset.tab
    renderTab()
})
$(document).on("click", ".js-thumb", function () {
    imgIndex = Number(this.dataset.i)
    renderGallery()
})
$(document).on("click", ".js-acc", function () {
    let open = !$(this).next(".acc-body").toggleClass("hidden").hasClass("hidden")
    $(this).find(".acc-btn")
        .toggleClass("bg-[#62D0B6] border-[#62D0B6] text-white", open)
        .toggleClass("border-gray-300 text-gray-400", !open)
        .find("i").attr("class", "bi " + (open ? "bi-dash" : "bi-plus"))
})
$(document).on("click", "[data-qty]", function () {
    qty = Math.max(1, qty + Number(this.dataset.qty))
    $(".qty").text(toFa(qty))
    $(".total").text(`${toFa(toNumber(detail.price) * qty)} تومان`)
})
$(document).on("click", ".js-add", function () {
    let btn = $(this)
    btn.text("به سبد اضافه شد ✓")
    setTimeout(() => btn.html('افزودن به سبد <i class="bi bi-cart"></i>'), 1500)
})
$(document).on("click", ".js-more", function () {
    let desc = $(".desc").toggleClass("line-clamp-2")
    $(this).text(desc.hasClass("line-clamp-2") ? "نمایش بیشتر" : "نمایش کمتر")
})
$(document).on("click", ".js-share", function () {
    if (navigator.clipboard) navigator.clipboard.writeText(location.href)
})
$(document).on("click", ".js-addreview", function () {
    let text = $(".review-text").val().trim()
    if (!text) return
    detail.reviews.unshift({ name: "شما", date: new Date().toLocaleDateString("fa-IR"), rating: 5, text })
    renderTab()
})

document.querySelector("input.search").addEventListener("input", (e) => {
    query = e.target.value
    renderSimilar()
    if (query.trim()) document.querySelector(".similar").scrollIntoView({ behavior: "smooth", block: "nearest" })
})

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

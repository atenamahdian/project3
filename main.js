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
                    <ul class="bg-base-100 text-black rounded-t-none p-2 z-50 w-40">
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
    container.innerHTML=""

    products.forEach((elem)=>{
        container.innerHTML+=`
        <div class="card w-96 h-125 shadow-sm" style="background:${elem.bg}">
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
let allProducts1 = []
let allProducts2 = []

let renderProducts = (products, selector) => {
    let container = document.querySelector(selector)
    container.innerHTML = ""

    products.forEach((elem) => {
        container.innerHTML += `
<div class="group flex w-full flex-col rounded-md border border-gray-200 bg-white hover:border-[#62D0B6] sm:w-[calc(50%-8px)] lg:w-[calc(25%-12px)]">
    <a href="#" class="relative block aspect-195/157 overflow-hidden">
        <img src="${elem.img}" alt="" class="w-60 mx-auto p-3">
        ${elem.badge ? `<span class="absolute left-2 top-2 rounded px-2 py-0.5 text-[11px] text-white ${elem.badgeColor === "green" ? "bg-[#62D0B6]" : "bg-red-500"}">${elem.badge}</span>` : ""}
    </a>

    <div class="flex flex-1 flex-col gap-1 px-3 pb-3 pt-4">
        <span class="text-[13px] text-[#62D0B6]">${elem.category}</span>
        <p class="text-[13px] font-semibold text-gray-900">${elem.title}</p>
        <p class="text-[11px] text-gray-500">${elem.discription}</p>
        <div class="mt-auto flex items-center gap-2 pt-1">
            <span class="text-sm font-bold text-red-500">${elem.price} تومان</span>
            ${elem.oldPrice ? `<span class="text-[11px] text-gray-400 line-through">${elem.oldPrice} تومان</span>` : ""}
        </div>
    </div>

    <div class="flex gap-2 px-3 pb-3">
        <button class="flex h-9 flex-1 items-center justify-center gap-2 rounded-md border border-gray-200 text-xs text-gray-700 hover:border-[#62D0B6] hover:text-[#62D0B6]">
            افزودن به سبد <i class="bi bi-cart"></i>
        </button>
        <button class="h-9 w-9 rounded-md border border-gray-200 text-gray-400 hover:text-red-500">
            <i class="bi bi-heart"></i>
        </button>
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
let input = document.querySelector("input.search")
input.addEventListener("input", (e) => {
    let harchi = e.target.value.toLowerCase().trim()

    let filteredProducts = allProducts.filter(product =>
        product.title.toLowerCase().includes(harchi)
    )
    render(filteredProducts)

    let filteredProducts1 = allProducts1.filter(product =>
        product.title.toLowerCase().includes(harchi)
    )
    renderProducts(filteredProducts1, ".productcontainer1")

    let filteredProducts2 = allProducts2.filter(product =>
        product.title.toLowerCase().includes(harchi)
    )
    renderProducts(filteredProducts2, ".productcontainer2")
})
fetchData()
fetchData1()
fetchData2()

  document.querySelectorAll('[data-end]').forEach(box => {
    const end = new Date(box.dataset.end).getTime();
    const spans = box.querySelectorAll('.countdown > span');

    function tick() {
      const diff = Math.max(0, Math.floor((end - Date.now()) / 1000));
      const v = [
        Math.floor(diff / 86400),
        Math.floor((diff % 86400) / 3600),
        Math.floor((diff % 3600) / 60),
        diff % 60
      ];
      spans.forEach((s, i) => {
        s.style.setProperty('--value', v[i]);
        s.setAttribute('aria-label', v[i]);
        s.textContent = v[i];
      });
    }

    tick();
    setInterval(tick, 1000);
  });

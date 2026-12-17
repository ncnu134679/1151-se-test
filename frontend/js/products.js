let draftItems = [];

async function loadProducts() {
  const category = document.getElementById("category-select").value;
  const keyword = document.getElementById("keyword-input").value.trim();

  const params = new URLSearchParams();
  params.set("active_only", "true");
  if (category && category !== "全部") {
    params.set("category", category);
  }
  if (keyword) {
    params.set("keyword", keyword);
  }

  const grid = document.getElementById("product-grid");
  grid.textContent = "載入中…";

  try {
    const res = await fetch(`${API_BASE}/api/products?${params.toString()}`);
    const products = await res.json();

    if (!products.length) {
      grid.innerHTML = "<p>找不到符合條件的產品。</p>";
      return;
    }

    grid.innerHTML = products
      .map(
        (p) => `
        <article class="product-card">
          <div class="product-card__media">
            <img src="${p.image_url}" alt="${p.name}" loading="lazy" />
          </div>
          <div class="product-card__meta">
            <span class="product-card__id">${p.id}</span>
            <span class="product-card__category">${p.category}</span>
          </div>
          <h3>${p.name}</h3>
          <p class="product-card__specs">${p.specs}</p>
          <div class="product-card__foot">
            <div class="price-text">NT$ ${p.price.toLocaleString()}</div>
            <div class="product-card__actions">
              <button type="button" class="btn btn--card" onclick="addToDraft('${p.id}', '${p.name}', ${p.price})">加入暫存清單</button>
              <a class="btn btn--ink product-card__link" href="/inquiry.html?product=${encodeURIComponent(p.id)}">立即詢價</a>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  } catch (err) {
    grid.innerHTML = `<p>載入產品失敗：${err.message}</p>`;
  }
}

function addToDraft(id, name, price) {
  draftItems.push({ id, name, price });
  renderDraftList();
}

function renderDraftList() {
  const ul = document.getElementById("draft-list");
  if (!draftItems.length) {
    ul.innerHTML = '<li class="muted">尚未加入任何產品</li>';
    return;
  }
  ul.innerHTML = draftItems
    .map(
      (item, idx) =>
        `<li><span><span class="fig">#${idx + 1} [${item.id}]</span> ${item.name}</span><span class="fig">NT$ ${item.price.toLocaleString()}</span></li>`
    )
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderUserPanel();
  loadProducts();

  document.getElementById("btn-search").addEventListener("click", loadProducts);
  document.getElementById("category-select").addEventListener("change", loadProducts);
  document.getElementById("keyword-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      loadProducts();
    }
  });
});

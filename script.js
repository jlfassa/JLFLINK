let links =
JSON.parse(localStorage.getItem("jlflink_links")) || [];

let categories =
JSON.parse(localStorage.getItem("jlflink_categories")) || [
    {
        id:1,
        name:"GENERAL",
        parentId:null
    }
];

let selectedCategory = null;

const libraryContainer =
document.getElementById("libraryContainer");

const detailPanel =
document.getElementById("detailPanel");

const categoriesContainer =
document.getElementById("categoriesContainer");

const categorySelect =
document.getElementById("categorySelect");

const categoryInput =
document.getElementById("categoryInput");

const addCategoryBtn =
document.getElementById("addCategoryBtn");

const titleInput =
document.getElementById("titleInput");

const urlInput =
document.getElementById("urlInput");

const descriptionInput =
document.getElementById("descriptionInput");

const addLinkBtn =
document.getElementById("addLinkBtn");

const searchInput =
document.getElementById("searchInput");

function saveData(){
    localStorage.setItem(
        "jlflink_links",
        JSON.stringify(links)
    );

    localStorage.setItem(
        "jlflink_categories",
        JSON.stringify(categories)
    );
}

function renderCategories(){

    categoriesContainer.innerHTML = "";

    const allDiv =
    document.createElement("div");

    allDiv.className =
    selectedCategory === null
    ? "category-item category-active"
    : "category-item";

    allDiv.innerHTML =
    `📁 TODAS (${links.length})`;

    allDiv.onclick = () => {
        selectedCategory = null;
        renderCategories();
        renderLinks();
    };

    categoriesContainer.appendChild(allDiv);

    categories.forEach(category => {

        const count =
        links.filter(
            l => l.categoryId === category.id
        ).length;

        const div =
        document.createElement("div");

        div.className =
        selectedCategory === category.id
        ? "category-item category-active"
        : "category-item";

        div.innerHTML =
        `📁 ${category.name} (${count})`;

        div.onclick = () => {

            selectedCategory =
            category.id;

            renderCategories();
            renderLinks();

        };

        categoriesContainer.appendChild(div);

    });

    renderCategorySelect();
}

function renderCategorySelect(){

    categorySelect.innerHTML = "";

    categories.forEach(category => {

        const option =
        document.createElement("option");

        option.value =
        category.id;

        option.textContent =
        category.name;

        categorySelect.appendChild(option);

    });

}

function renderLinks(){

    const search =
    searchInput.value.toLowerCase();

    libraryContainer.innerHTML = "";

    let filtered =
    links;

    if(selectedCategory !== null){

        filtered =
        filtered.filter(
            l =>
            l.categoryId === selectedCategory
        );

    }

    filtered =
    filtered.filter(
        l =>
        l.title.toLowerCase()
        .includes(search)
    );

    filtered.forEach(link => {

        const card =
        document.createElement("div");

        card.className =
        "link-card";

        card.innerHTML = `
            <h3>${link.title}</h3>
            <p>${link.url}</p>
        `;

        card.onclick =
        () => showDetails(link);

        libraryContainer.appendChild(card);

    });

}

function showDetails(link){

    const category =
    categories.find(
        c => c.id === link.categoryId
    );

    detailPanel.innerHTML = `
        <div class="detail-content">

            <h2>${link.title}</h2>

            <p>
                📁 ${category?.name || "SIN CATEGORÍA"}
            </p>

            <br>

            <div class="detail-url">
                <a
                href="${link.url}"
                target="_blank">
                Abrir enlace
                </a>
            </div>

            <div class="detail-description">
                ${link.description}
            </div>

            <div class="detail-actions">

                <button
                onclick="deleteLink(${link.id})">
                Eliminar
                </button>

            </div>

        </div>
    `;

}

window.deleteLink =
function(id){

    if(!confirm("Eliminar recurso?"))
    return;

    links =
    links.filter(
        l => l.id !== id
    );

    saveData();

    renderLinks();

    detailPanel.innerHTML =
    `
    <div class="detail-placeholder">
    SELECCIONÁ UN RECURSO
    </div>
    `;

};

addCategoryBtn.onclick =
function(){

    const name =
    categoryInput.value.trim();

    if(!name)
    return;

    categories.push({
        id:Date.now(),
        name,
        parentId:null
    });

    categoryInput.value = "";

    saveData();

    renderCategories();

};

addLinkBtn.onclick =
function(){

    const title =
    titleInput.value.trim();

    const url =
    urlInput.value.trim();

    const description =
    descriptionInput.value.trim();

    const categoryId =
    Number(categorySelect.value);

    if(!title || !url)
    return;

    links.push({

        id:Date.now(),

        title,

        url,

        description,

        categoryId

    });

    saveData();

    titleInput.value = "";
    urlInput.value = "";
    descriptionInput.value = "";

    renderLinks();
    renderCategories();

};

searchInput.addEventListener(
    "input",
    renderLinks
);

renderCategories();
renderLinks();
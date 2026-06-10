let links =
JSON.parse(localStorage.getItem("jlflink_links")) || [];

let categories =
JSON.parse(localStorage.getItem("jlflink_categories")) || [
    {
        id: 1,
        name: "GENERAL",
        parentId: null
    }
];

let selectedCategory = null;

let expandedCategories =
JSON.parse(
    localStorage.getItem(
        "jlflink_expanded"
    )
) || [];

let editingId = null;
let currentImage = null;

const imageInput =
document.getElementById("imageInput");

const libraryContainer =
document.getElementById("libraryContainer");

const detailPanel =
document.getElementById("detailPanel");

const categoriesContainer =
document.getElementById("categoriesContainer");

const categorySelect =
document.getElementById("categorySelect");

const parentCategorySelect =
document.getElementById("parentCategorySelect");

const categoryInput =
document.getElementById("categoryInput");

const addCategoryBtn =
document.getElementById("addCategoryBtn");

const renameCategoryBtn =
document.getElementById("renameCategoryBtn");

const deleteCategoryBtn =
document.getElementById("deleteCategoryBtn");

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

imageInput.addEventListener(
    "change",
    function(e){

        const file =
        e.target.files[0];

        if(!file)
        return;

        const reader =
        new FileReader();

        reader.onload =
        function(event){

            currentImage =
            event.target.result;

        };

        reader.readAsDataURL(file);

    }
);

function saveData(){

    localStorage.setItem(
        "jlflink_links",
        JSON.stringify(links)
    );

    localStorage.setItem(
        "jlflink_categories",
        JSON.stringify(categories)
    );

    localStorage.setItem(
        "jlflink_expanded",
        JSON.stringify(expandedCategories)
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

    const rootCategories =
    categories.filter(
        c => c.parentId === null
    );

    rootCategories.forEach(
        category =>
        renderCategoryNode(
            category,
            0
        )
    );

    renderCategorySelect();

}

function renderCategoryNode(
    category,
    level
){

    const count =
    links.filter(
        l =>
        l.categoryId === category.id
    ).length;

    const children =
    categories.filter(
        c =>
        c.parentId === category.id
    );

    const isExpanded =
    expandedCategories.includes(
        category.id
    );

    const div =
    document.createElement("div");

    div.className =
    selectedCategory === category.id
    ? "category-item category-active"
    : "category-item";

    div.style.paddingLeft =
    `${10 + (level * 20)}px`;

    const arrow =
    children.length > 0
    ? (isExpanded ? "▼" : "▶")
    : "•";

    div.innerHTML =
    `${arrow} 📁 ${category.name} (${count})`;

    div.onclick = () => {

        selectedCategory =
        category.id;

        renderCategories();
        renderLinks();

    };

    div.ondblclick = () => {

        if(children.length === 0)
        return;

        if(isExpanded){

            expandedCategories =
            expandedCategories.filter(
                id =>
                id !== category.id
            );

        }
        else{

            expandedCategories.push(
                category.id
            );

        }

        saveData();

        renderCategories();

    };

    categoriesContainer
    .appendChild(div);

    if(!isExpanded)
    return;

    children.forEach(
        child =>
        renderCategoryNode(
            child,
            level + 1
        )
    );

}

function renderCategorySelect(){

    categorySelect.innerHTML = "";
    parentCategorySelect.innerHTML = "";

    const rootOption =
    document.createElement("option");

    rootOption.value = "";
    rootOption.textContent =
    "CARPETA RAÍZ";

    parentCategorySelect.appendChild(rootOption);

    categories.forEach(category => {

        const option1 =
        document.createElement("option");

        option1.value =
        category.id;

        option1.textContent =
        category.name;

        categorySelect.appendChild(option1);

        const option2 =
        document.createElement("option");

        option2.value =
        category.id;

        option2.textContent =
        category.name;

        parentCategorySelect.appendChild(option2);

    });

}

function renderLinks() {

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

            ${
                link.image
                ?
                `<img
                src="${link.image}"
                class="link-thumbnail">`
                :
                ""
            }

            <h3>${link.title}</h3>

            <p>${link.url}</p>
            <p>${link.createdAt || ""}</p>
        `;

        card.onclick =
        () => showDetails(link);

        card.ondblclick =
        () => window.open(link.url,"_blank");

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

            ${
                link.image
                ?
                `<img
                src="${link.image}"
                class="detail-image">`
                :
                ""
            }

            <h2>${link.title}</h2>

            <p>
                📁 ${category?.name || "SIN CATEGORÍA"}
            </p>

            <br>

            <p>
                📅 ${link.createdAt || "Sin fecha"}
            </p>

            <br>

            <div class="detail-url">
                <a
                href="${link.url}"
                target="_blank">
                ABRIR ENLACE
                </a>
            </div>

            <div class="detail-description">

                ${link.description}

                <br><br>

                <strong>Guardado:</strong>

                ${link.createdAt || "-"}

            </div>

            <div class="detail-actions">

                <button
                onclick="editLink(${link.id})">
                Editar
                </button>

                <button
                onclick="deleteLink(${link.id})">
                Eliminar
                </button>

            </div>

        </div>
    `;

}

window.editLink =
function(id){

    const link =
    links.find(
        l => l.id === id
    );

    if(!link) return;

    editingId = id;

    titleInput.value =
    link.title;

    urlInput.value =
    link.url;

    descriptionInput.value =
    link.description;

    categorySelect.value =
    link.categoryId;

    addLinkBtn.textContent =
    "GUARDAR CAMBIOS";

};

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

window.editLink =
function(id){

    const link =
    links.find(
        l => l.id === id
    );

    if(!link)
    return;

    titleInput.value =
    link.title;

    urlInput.value =
    link.url;

    descriptionInput.value =
    link.description;

    categorySelect.value =
    link.categoryId;

    editingId =
    link.id;

    addLinkBtn.textContent =
    "ACTUALIZAR RECURSO";

};

addCategoryBtn.onclick =
function(){

    const name =
    categoryInput.value.trim();

    const parentId =
    parentCategorySelect.value;

    if(!name)
    return;

    const exists =
    categories.some(
        c =>
        c.name.toLowerCase()
        === name.toLowerCase()
    );

    if(exists){

        alert(
        "ESA CATEGORÍA YA EXISTE"
        );

        return;

    }

    categories.push({

        id:Date.now(),

        name,

        parentId:
        parentId === ""
        ? null
        : Number(parentId)

    });

    categoryInput.value = "";

    parentCategorySelect.value = "";

    saveData();

    renderCategories();

};

renameCategoryBtn.onclick =
function(){

    if(selectedCategory === null){

        alert("SELECCIONÁ UNA CATEGORÍA");
        return;

    }

    const category =
    categories.find(
        c => c.id === selectedCategory
    );

    if(!category) return;

    const nuevoNombre =
    prompt(
        "Nuevo nombre:",
        category.name
    );

    if(!nuevoNombre)
    return;

    category.name =
    nuevoNombre.trim();

    saveData();

    renderCategories();

    if(detailPanel.innerHTML)
        renderLinks();

};

deleteCategoryBtn.onclick =
function(){

    if(selectedCategory === null){

        alert("NO PODÉS BORRAR TODAS");
        return;

    }

    const tieneLinks =
    links.some(
        l =>
        l.categoryId === selectedCategory
    );

    if(tieneLinks){

        alert(
        "LA CATEGORÍA TIENE RECURSOS");
        return;

    }

    const category =
    categories.find(
        c => c.id === selectedCategory
    );

    if(!category)
    return;

    if(
        !confirm(
        `Eliminar ${category.name}?`
        )
    ) return;

    categories =
    categories.filter(
        c =>
        c.id !== selectedCategory
    );

    selectedCategory = null;

    saveData();

    renderCategories();
    renderLinks();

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

    if(editingId){

        const link =
        links.find(
            l => l.id === editingId
        );

        link.title =
        title;

        link.url =
        url;

        link.description =
        description;

        link.image =
        currentImage || link.image;

        link.categoryId =
        categoryId;

        editingId = null;

        addLinkBtn.textContent =
        "GUARDAR RECURSO";

    }
    else{

        links.push({

            id:Date.now(),

            title,

            url,

            description,

            categoryId,

            image: currentImage,

            createdAt:
            new Date().toLocaleString()

        });

    }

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

// =========================
// EXPORTAR JSON
// =========================

const exportBtn =
document.getElementById("exportBtn");

const importBtn =
document.getElementById("importBtn");

const importFile =
document.getElementById("importFile");

exportBtn.onclick = function(){

    const data = {

        links,
        categories

    };

    const json =
    JSON.stringify(
        data,
        null,
        2
    );

    const blob =
    new Blob(
        [json],
        {
            type:"application/json"
        }
    );

    const url =
    URL.createObjectURL(blob);

    const a =
    document.createElement("a");

    a.href = url;

    a.download =
    "JLFLINK_BACKUP.json";

    a.click();

    URL.revokeObjectURL(url);

};

// =========================
// IMPORTAR JSON
// =========================

importBtn.onclick =
function(){

    importFile.click();

};

importFile.onchange =
function(event){

    const file =
    event.target.files[0];

    if(!file)
    return;

    const reader =
    new FileReader();

    reader.onload =
    function(e){

        try{

            const data =
            JSON.parse(
                e.target.result
            );

            if(
                !data.links ||
                !data.categories
            ){

                alert(
                "JSON INVÁLIDO"
                );

                return;

            }

            if(
                !confirm(
                "REEMPLAZAR DATOS ACTUALES?"
                )
            ) return;

            links =
            data.links;

            categories =
            data.categories;

            saveData();

            selectedCategory =
            null;

            detailPanel.innerHTML =
            `
            <div class="detail-placeholder">
            SELECCIONÁ UN RECURSO
            </div>
            `;

            renderCategories();
            renderLinks();

            alert(
            "IMPORTACIÓN COMPLETA"
            );

        }
        catch(error){

            alert(
            "ERROR AL IMPORTAR JSON"
            );

            console.error(error);

        }

    };

    reader.readAsText(file);

};
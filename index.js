let myLeads = []
const inputEl = document.getElementById("input-el")
const categoryEl = document.getElementById("category-el")
const inputBtn = document.getElementById("input-btn")
const ulEl = document.getElementById("ul-el")
const deleteBtn = document.getElementById("delete-btn")
const tabBtn = document.getElementById("tab-btn")
const categoryFilter = document.getElementById("category-filter")

// Load data & migrate if needed
const leadsFromLocalStorage = JSON.parse(localStorage.getItem("myLeads"))
if (leadsFromLocalStorage) {
    myLeads = leadsFromLocalStorage.map(item =>
        typeof item === "string"
            ? { url: item, category: "Uncategorized" }
            : item
    )
    localStorage.setItem("myLeads", JSON.stringify(myLeads))
    populateCategoryFilter()
    render(myLeads)
}

// Save current tab
tabBtn.addEventListener("click", function () {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        const category = categoryEl.value.trim() || "Uncategorized"
        myLeads.push({ url: tabs[0].url, category })
        localStorage.setItem("myLeads", JSON.stringify(myLeads))
        categoryEl.value = ""
        populateCategoryFilter()
        render(myLeads)
    })
})

// Save input URL
inputBtn.addEventListener("click", function () {
    const url = inputEl.value.trim()
    const category = categoryEl.value.trim() || "Uncategorized"
    if (url) {
        myLeads.push({ url, category })
        localStorage.setItem("myLeads", JSON.stringify(myLeads))
        inputEl.value = ""
        categoryEl.value = ""
        populateCategoryFilter()
        render(myLeads)
    }
})

// Delete all (FIXED)
deleteBtn.addEventListener("dblclick", function () {
    localStorage.removeItem("myLeads") // Clear saved data
    myLeads = [] // Reset memory
    populateCategoryFilter() // Reset dropdown to All
    render([]) // Instantly clear UI
})

// Populate category filter dropdown
function populateCategoryFilter() {
    categoryFilter.innerHTML = `<option value="All">All</option>`
    const categories = [...new Set(myLeads.map(lead => lead.category))]
    categories.forEach(cat => {
        let opt = document.createElement("option")
        opt.value = cat
        opt.textContent = cat
        categoryFilter.appendChild(opt)
    })
}

// Filter change
categoryFilter.addEventListener("change", function () {
    if (categoryFilter.value === "All") {
        render(myLeads)
    } else {
        render(myLeads.filter(lead => lead.category === categoryFilter.value))
    }
})

// Render grouped by category
function render(leads) {
    ulEl.innerHTML = ""
    const grouped = leads.reduce((acc, lead) => {
        if (!acc[lead.category]) acc[lead.category] = []
        acc[lead.category].push(lead)
        return acc
    }, {})

    for (let category in grouped) {
        const heading = document.createElement("h3")
        heading.textContent = category
        ulEl.appendChild(heading)

        grouped[category].forEach(lead => {
            const li = document.createElement("li")
            const a = document.createElement("a")
            a.target = "_blank"
            a.href = lead.url
            a.textContent = lead.url
            li.appendChild(a)
            ulEl.appendChild(li)
        })
    }
}

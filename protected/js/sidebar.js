async function loadSidebar() {
    const response = await fetch("/sidebar.html");
    const html = await response.text();

    document.getElementById("sidebar-container").innerHTML = html;

    feather.replace();

    const sidebar = document.querySelector(".sidebar");
    const toggle = document.querySelector(".sidebar-toggle");

    toggle?.addEventListener("click", () => {
        sidebar?.classList.toggle("collapsed");
    });
}

document.addEventListener("DOMContentLoaded", loadSidebar);
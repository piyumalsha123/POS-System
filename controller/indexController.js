const USERNAME = "admin";
const PASSWORD = "1234";

$(document).ready(() => {
    $("#mainsection").hide();
    $(".page").hide();
    $("#loginSection").show();

    $("#btnLogin").click(() => {
        const username = $("#username").val().trim();
        const password = $("#password").val().trim();

        if (username === USERNAME && password === PASSWORD) {
            $("#loginSection").fadeOut(300, () => {
                $("#mainsection").fadeIn(300);
                $(".page").hide();
                $("#home-page").fadeIn(300);
            });
            $("#username, #password").val("");
            $("#loginError").hide();
        } else {
            $("#loginError").fadeIn(200);
        }
    });

    $("#username, #password").on("input", () => {
        $("#loginError").fadeOut(100);
    });

   
    $(".nav-link").click(function (e) {
        e.preventDefault();
        const target = $(this).data("target");
        $(".page").hide();
        $("#" + target).show();
    });
});


export function navigateTo(pageId) {
    document.querySelectorAll(".page").forEach((p) => (p.style.display = "none"));
    const targetPage = document.getElementById(pageId);
    if (targetPage) targetPage.style.display = "block";
}

document.addEventListener("DOMContentLoaded", () => {
    const dashboardButtons = document.querySelectorAll(".dashboard-buttons button");

    dashboardButtons.forEach((btn) => {
        btn.addEventListener("click", (e) => {
            const targetId = e.target.getAttribute("onclick").match(/'(.+)'/)[1];
            navigateTo(targetId);
        });
    });
});



      
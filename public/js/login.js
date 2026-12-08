async function login() {
    $.ajax({
        url : "/api/login",
        method : "POST",
        contentType : "application/json",
        data : JSON.stringify({
            username : $("#loginUsername").val(),
            password : $("#loginPassword").val()
        }),
        success: function(data){
            console.log("Uspesno");
            window.location.href = "/dashboard";
        },
        error: function(hrx){
            console.log("Nije uspelo")
        }
    })
}
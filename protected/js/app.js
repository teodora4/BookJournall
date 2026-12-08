let allBooks;
let allAuthors;
let allGenres;
let listAuthors;
let listGenres;
let listBooks;
let filteredBooks;

function loadBooks(page) {
    $.ajax({
        url: "/api/books",
        method: "GET",
        success: function (data) {
            allBooks = data;
            filteredBooks=allBooks;
            if (page === "dashboard") {
                displayBooks(data);
            }

            else if (page === "books") {
                displayBooksCards(data);
            }

        },
        error: function (xhr) {
            console.log(`Something went wrong! ${xhr}`);
        }
    });
}

function displayBooks(books) {
    const bookList = document.getElementById("book-list");
    bookList.innerHTML = "";

    const bookTable = document.createElement("table");
    bookTable.classList = "table table-hover my-0";
    const headers = ["Title", "Author", "Genre", "Reading Status", "Rating", "Review", "Update?"];

    const bookTableHeader = document.createElement("thead");
    const bookTableHeaderTr = document.createElement("tr");
    for (const header of headers) {
        const headerEl = document.createElement("th");
        headerEl.innerHTML = header;
        bookTableHeaderTr.appendChild(headerEl);
    }
    bookTableHeader.appendChild(bookTableHeaderTr);
    bookTable.appendChild(bookTableHeader);

    const bookTableBody = document.createElement("tbody");
    for (const book of books) {
        const bodyTr = document.createElement("tr");

        const titleTD = document.createElement("td");
        titleTD.textContent = book.title ?? "";
        bodyTr.appendChild(titleTD);

        const authorTD = document.createElement("td");
        authorTD.textContent = book.author ?? "";
        bodyTr.appendChild(authorTD);

        const genreTD = document.createElement("td");
        genreTD.textContent = book.genre ?? "";
        bodyTr.appendChild(genreTD);

        const readingStatusTD = document.createElement("td");
        readingStatusTD.textContent = book.readingStatus ?? "";
        bodyTr.appendChild(readingStatusTD);

        const ratingTD = document.createElement("td");
        ratingTD.textContent = book.rating ?? "";
        bodyTr.appendChild(ratingTD);

        const reviewTD = document.createElement("td");
        reviewTD.textContent = book.review ?? "";
        bodyTr.appendChild(reviewTD);

        const updateTD = document.createElement("td");
        updateTD.innerHTML = `<i class="fa-solid fa-pen-to-square edit-icon" onclick="editBookOpenModal(${book.id})"></i><i onclick="deleteBook(${book.id})" class="fa-solid fa-trash"></i>`;
        bodyTr.appendChild(updateTD);

        bookTableBody.appendChild(bodyTr);
    }
    bookTable.appendChild(bookTableBody);

    bookList.appendChild(bookTable);
}

function displayBooksCards(books) {
    const booksContainer = document.getElementById("booksContainer");

    booksContainer.innerHTML = "";

    for (const book of books) {

        const card = document.createElement("div");
        card.classList.add("book-card");
        card.onclick = function () {
            window.location.href = `/book?id=${book.id}`;
        };

        card.innerHTML = `
            <div class="book-cover">
                <div class="book-cover-placeholder">
                    📖
                </div>
            </div>

            <div class="book-info">
                <h3></h3>
                <p class="book-author"></p>
                <span class="book-genre"></span>
                <p class="book-status"></p>

                <p class="book-rating">
                    ⭐ 
                </p>

                <p class="book-review"></p>
            </div>
        `;

        card.querySelector("h3").textContent = book.title;
        card.querySelector(".book-author").textContent = book.author;
        card.querySelector(".book-genre").textContent = book.genre ?? "";
        card.querySelector(".book-status").textContent = "Status: " + book.readingStatus;
        card.querySelector(".book-rating").append(book.rating ?? "No rating");
        card.querySelector(".book-review").textContent = book.review ?? "";

        booksContainer.appendChild(card);
    }
}

function searchBooks() {
    const search = document.getElementById("searchInput").value.toLowerCase();
    let searchResult = [];
    for (const book of allBooks) {
        if (book.title.toLowerCase().includes(search) ||
            book.author.toLowerCase().includes(search) ||
            (book.genre ?? "").toLowerCase().includes(search) ||
            (book.readingStatus ?? "").toLowerCase().includes(search))
            searchResult.push(book);
    }
    displayBooksCards(searchResult);
}

function statusKey(status) {
    return (status ?? "").toLowerCase().replace(/[\s_]+/g, "");
}

function filterBooks() {
    const func = document.getElementById("FilterBooks").value;
    switch (func) {
        case "allBooks":
            displayBooksCards(allBooks);
            break;

        case "readBooks":
            filteredBooks=[];
            for (const book of allBooks) {
                if (book.readingStatus === "read")
                    filteredBooks.push(book);
            }
            displayBooksCards(filteredBooks);
            break;

        case "currentlyReading":
            filteredBooks=[];
            for (const book of allBooks) {

                if (book.readingStatus === "reading")
                    filteredBooks.push(book);
            }
            displayBooksCards(filteredBooks);
            break;

        case "ToRead":
            filteredBooks=[];
            for (const book of allBooks) {
                if (book.readingStatus === "to read")
                    filteredBooks.push(book);
            }
            displayBooksCards(filteredBooks);
            break;
    }
}

function sortBooks() {
    const funct = document.getElementById("sortBooks").value;
    switch (funct) {
        case "az": {
            const az = sortBooksAz(filteredBooks);
            displayBooksCards(az);
            break;
        }
        case "rating": {
            const rating = sortBooksRating(filteredBooks);
            displayBooksCards(rating);
            break;
        }
        case "za": {
            const za = sortBooksZa(filteredBooks);
            displayBooksCards(za);
            break;
        }
    }
}
function sortAuthors() {
    const funct = document.getElementById("sortAuthors").value;
    switch (funct) {
        case "azA": {
            const aza = sortAuthorsAz(allAuthors);
            displayAuthors(aza)
            break;
        }
        case "zaA": {
            const zaA = sortAuthorsZa(allAuthors);
            displayAuthors(zaA);
            break;
        }
    }
}

function sortAuthorsAz(authors) {

    if (authors.length == 0 || authors.length == 1) {
        return authors;
    }
    const randomIndex = Math.floor(Math.random() * authors.length);
    const pivot = authors[randomIndex];
    const L = [];
    const R = [];
    const E = [];
    for (const author of authors) {
        if (author.name.localeCompare(pivot.name) < 0)
            L.push(author);
        else if (author.name.localeCompare(pivot.name) > 0)
            R.push(author);
        else E.push(author);
    }
    return sortAuthorsAz(L).concat(E, sortAuthorsAz(R));
}

function sortAuthorsZa(authors) {

    if (authors.length == 0 || authors.length == 1) {
        return authors;
    }
    const randomIndex = Math.floor(Math.random() * authors.length);
    const pivot = authors[randomIndex];
    const L = [];
    const R = [];
    const E = [];
    for (const author of authors) {
        if (author.name.localeCompare(pivot.name) > 0)
            L.push(author);
        else if (author.name.localeCompare(pivot.name) < 0)
            R.push(author);
        else E.push(author);
    }
    return sortAuthorsAz(L).concat(E, sortAuthorsAz(R));
}
function sortGenres() {
    const funct = document.getElementById("sortGenres").value;
    switch (funct) {
        case "azG": {
            const azg = sortGenresAz(allGenres);
            displayGenres(azg)
            break;
        }
        case "zaG": {
            const zaG = sortGenresZa(allGenres);
            displayGenres(zaG);
            break;
        }
    }
}

function sortGenresAz(genres) {

    if (genres.length == 0 || genres.length == 1) {
        return genres;
    }
    const randomIndex = Math.floor(Math.random() * genres.length);
    const pivot = genres[randomIndex];
    const L = [];
    const R = [];
    const E = [];
    for (const genre of genres) {
        if (genre.genre.localeCompare(pivot.genre) < 0)
            L.push(genre);
        else if (genre.genre.localeCompare(pivot.genre) > 0)
            R.push(genre);
        else E.push(genre);
    }
    return sortGenresAz(L).concat(E, sortGenresAz(R));
}
function sortGenresZa(genres) {

    if (genres.length == 0 || genres.length == 1) {
        return genres;
    }
    const randomIndex = Math.floor(Math.random() * genres.length);
    const pivot = genres[randomIndex];
    const L = [];
    const R = [];
    const E = [];
    for (const genre of genres) {
        if (genre.genre.localeCompare(pivot.genre) > 0)
            L.push(genre);
        else if (genre.genre.localeCompare(pivot.genre) < 0)
            R.push(genre);
        else E.push(genre);
    }
    return sortGenresAz(L).concat(E, sortGenresAz(R));
}

function sortBooksAz(books) {

    if (books.length == 0 || books.length == 1) {
        return books;
    }
    const randomIndex = Math.floor(Math.random() * books.length);
    const pivot = books[randomIndex];
    const L = [];
    const R = [];
    const E = [];
    for (const book of books) {
        if (book.title.localeCompare(pivot.title) < 0)
            L.push(book);
        else if (book.title.localeCompare(pivot.title) > 0)
            R.push(book);
        else E.push(book);
    }
    return sortBooksAz(L).concat(E, sortBooksAz(R));
}

function sortBooksZa(books) {
    if (books.length == 0 || books.length == 1)
        return books;
    const randomIndex = Math.floor(Math.random() * books.length);
    const pivot = books[randomIndex];
    const L = [];
    const R = [];
    const E = [];
    for (const book of books) {
        if (book.title.localeCompare(pivot.title) > 0)
            L.push(book);
        else if (book.title.localeCompare(pivot.title) < 0)
            R.push(book);
        else
            E.push(book);
    }
    return sortBooksZa(L).concat(E, sortBooksZa(R));
}
function sortBooksRating(books) {
    if (books.length == 0 || books.length == 1)
        return books;
    const randomindex = Math.floor(Math.random() * books.length);
    const pivot = books[randomindex];
    const L = [];
    const R = [];
    const E = [];
    for (const book of books) {
        if (book.rating < pivot.rating)
            L.push(book);
        else if (book.rating > pivot.rating)
            R.push(book);
        else
            E.push(book);
    }
    return sortBooksRating(L).concat(E, sortBooksRating(R));
}
function createTable(books) {
    const table = document.createElement("table");
    const tr = document.createElement("tr");
    const td = document.createElement("td");
}


async function countBooks() {
    const response = await fetch("/api/count");
    const responseJSON = await response.json();

    console.log(responseJSON.count);

    document.querySelector("#bookCount").innerText = `Broj knjiga: ${responseJSON.count}`;
}
async function firstEl() {
    const response = await fetch("/api/first");
    const responseJson = await response.json();

    console.log(responseJson.first);

    document.getElementById("first").innerText = `Prva knjiga: ${responseJson.first.title}`;
}
function showBookRequestError(xhr) {
    const message = xhr.responseJSON?.error ?? "Something went wrong.";
    console.error("Book request failed", xhr.status, message);
    Swal.fire({ icon: "error", title: "Oops...", text: message });
}

function addBook() {
    $.ajax({
        url: ("/api/addBook"),
        method: "PUT",
        contentType: "application/json",
        data: JSON.stringify({
            title: $("#bookTitle").val(),
            author: $("#bookAuthor").val(),
            genre: $("#bookGenre").val(),
            readingStatus: $("#bookReadingStatus").val()
        }),
        success: function (data) {
            Swal.fire({
                title: "Success!",
                text: "New book added.",
                icon: "success"
            });
            loadBooks("dashboard");
            addBookCloseModal();
        },
        error: showBookRequestError
    });
}
function addBookBooksPage() {
    $.ajax({
        url: ("/api/addBook"),
        method: "PUT",
        contentType: "application/json",
        data: JSON.stringify({
            title: $("#bookTitleBP").val(),
            author: $("#bookAuthorBP").val(),
            genre: $("#bookGenreBP").val(),
            readingStatus: $("#bookReadingStatusBP").val()
        }),
        success: function (data) {
            Swal.fire({
                title: "Success!",
                text: "New book added.",
                icon: "success"
            });
            loadBooks("books");
            addBookCloseModalBooksPage();
        },
        error: showBookRequestError
    });
}

function deleteBook(id) {
    Swal.fire({
        title: "Are you sure?",
        text: "You are about to delete a book!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        if (result.isConfirmed) {
            $.ajax({
                url: ("/api/deleteBook"),
                method: "DELETE",
                contentType: "application/json",
                data: JSON.stringify({
                    id: id
                }),
                success: function (data) {
                    Swal.fire({
                        title: "Deleted!",
                        text: "Your file has been deleted.",
                        icon: "success"
                    });
                    loadBooks("dashboard");
                },
                error: showBookRequestError
            });
        }
    });
}

function addBookOpenModal() {
    document.getElementById("addBookModal").style.display = "block";
}
function addBookOpenModalBooksPage() {
    document.getElementById("addBookModalBooksPage").style.display = "block";
}

async function editLoadAuthors() {
    const response = await fetch('/api/authors');
    const authors = await response.json();

    console.log(authors);

    const select = document.getElementById('authorDropdown');

    select.innerHTML = '<option value="">Select author</option>';

    authors.forEach(author => {
        const option = document.createElement('option');

        option.value = author.name;
        option.textContent = author.name;

        select.appendChild(option);
    });
}
async function editLoadGenres() {
    const response = await fetch('/api/genres');
    const genres = await response.json();

    const select = document.getElementById('genreDropdown');

    select.innerHTML = '<option value = "">Select genre</option>';

    genres.forEach(genre => {
        const option = document.createElement('option');

        option.value = genre.genre;
        option.textContent = genre.genre;

        select.appendChild(option);
    });

}

async function editBookOpenModal(id) {
    const book = allBooks.find((entry) => entry.id === id);
    if (!book) return;
    $("#bookTitleE").val(book.title);
    $("#bookAuthorE").val(book.author);
    $("#bookGenreE").val(book.genre ?? "");
    $("#bookReadingE").val(book.readingStatus);
    document.getElementById("editBookModal").style.display = "block";
    await editLoadAuthors();
    await editLoadGenres();
    document.getElementById("bookModalButtonE").setAttribute("onclick", `editBook(${id})`);
}

function addBookCloseModal() {
    document.getElementById("addBookModal").style.display = "none";
    $("#bookTitle").val("");
    $("#bookAuthor").val("");
    $("#bookGenre").val("");
    $("#bookReadingStatus").val("");
}
function addBookCloseModalBooksPage() {
    document.getElementById("addBookModalBooksPage").style.display = "none";
    $("#bookTitleBP").val("");
    $("#bookAuthorBP").val("");
    $("#bookGenreBP").val("");
    $("#bookReadingStatusBP").val("");
}
function editBookCloseModal() {
    document.getElementById("editBookModal").style.display = "none";
    $("#bookTitleE").val("");
    $("#bookAuthorE").val("");
    $("#bookGenreE").val("");
    $("#bookReadingE").val("");
}

async function tolkin() {
    const response = await fetch("/api/tolkin");
    const responseJson = await response.json();

    console.log(responseJson.tolkin);

    document.getElementById("tolkin").innerText = `Knjige od Tolkina su : ${responseJson.tolkin}`;

}
async function getUsers() {
    const response = await fetch("/api/users");
    const responseJson = await response.json();

    console.log(responseJson.users);

    document.getElementById("users-list").innerText = `Useri :${responseJson.users}`;
}
async function deleteUserBySId() {
    $.ajax({
        url: "/api/deleteUser",
        method: "DELETE",
        contentType: "application/json",
        data: JSON.stringify({
            id: $("#deletetext").val()
        }),
        success: function (data) {
            console.log("USPESNO!");
        },
        error: function (xhr) {
            console.log(`Something went wrong! ${xhr}`);
        }
    });
}
async function addNewUser() {
    $.ajax({
        url: "/api/addNewUser",
        method: "PUT",
        contentType: "application/json",
        data: JSON.stringify({
            name: $("#addName").val(),
            password: $("#addPassword").val()
        }),
        success: function (data) {
            document.getElementById("addd").innerText = `Uspesno!`;
            console.log("USPESNO! ");
        },
        error: function (xhr) {
            document.getElementById("addd").innerText = `Nije uspelo, try again`;
            console.log(`Something went wrong! ${xhr}`);
        }

    });
}

function editBook(id) {
    const authorInput = $("#bookAuthorE").val();
    const authorDrop = $("#authorDropdown").val();
    const author = authorDrop || authorInput;

    const genreInput = $("#bookGenreE").val();
    const genreDrop = $("#genreDropdown").val();
    const genre = genreDrop || genreInput;

    $.ajax({
        url: "/api/edit",
        method: "POST",
        contentType: "application/json",
        data: JSON.stringify({
            id: id,
            title: $("#bookTitleE").val(),
            author: author,
            genre: genre,
            readingStatus: $("#bookReadingE").val()
        }),
        success: function (data) {
            Swal.fire({
                title: "Sucess!",
                text: "Book successfully edited!",
                icon: "success"
            });
            loadBooks("dashboard");
            editBookCloseModal();
        },
        error: showBookRequestError

    })
}

function loadAuthors() {
    $.ajax({
        url: "/api/authors",
        method: "GET",
        success: function (data) {
            allAuthors = data;
            displayAuthors(data);

        },
        error: function (xhr) {
            console.log(`Something went wrong! ${xhr}`);
        }
    });

}

function displayAuthors(authors) {
    const authorList = document.getElementById("authors-list");
    authorList.innerHTML = "";

    const authorTable = document.createElement("table");
    authorTable.classList = "table table-hover my-0";
    const headers = ["Name"];

    const authorTableHeader = document.createElement("thead");
    const authorTableHeaderTr = document.createElement("tr");
    for (const header of headers) {
        const headerEl = document.createElement("th");
        headerEl.innerHTML = header;
        authorTableHeaderTr.appendChild(headerEl);
    }
    authorTableHeader.appendChild(authorTableHeaderTr);
    authorTable.appendChild(authorTableHeader);

    const authorTableBody = document.createElement("tbody");
    for (const author of authors) {
        const bodyTr = document.createElement("tr");

        const titleTD = document.createElement("td");
        titleTD.textContent = author.name ?? "";
        bodyTr.appendChild(titleTD);

        authorTableBody.appendChild(bodyTr);
    }
    authorTable.appendChild(authorTableBody);

    authorList.appendChild(authorTable);
}
function searchAuthors() {

    const search = document.getElementById("searchInputA").value.toLowerCase();
    let searchResult = [];
    for (const author of allAuthors) {
        if (author.name.toLowerCase().includes(search))
            searchResult.push(author);
    }
    displayAuthors(searchResult);
}

function loadGenres() {
    $.ajax({
        url: "/api/genres",
        method: "GET",
        success: function (data) {
            allGenres = data;
            displayGenres(data);

        },
        error: function (xhr) {
            console.log(xhr.responseJSON?.error);
        }
    });

}

function displayGenres(genres) {
    const genreList = document.getElementById("genres-list");
    genreList.innerHTML = "";

    const genreTable = document.createElement("table");
    genreTable.classList = "table table-hover my-0";
    const headers = ["Name"];

    const genreTableHeader = document.createElement("thead");
    const genreTableHeaderTr = document.createElement("tr");
    for (const header of headers) {
        const headerEl = document.createElement("th");
        headerEl.innerHTML = header;
        genreTableHeaderTr.appendChild(headerEl);
    }
    genreTableHeader.appendChild(genreTableHeaderTr);
    genreTable.appendChild(genreTableHeader);

    const genreTableBody = document.createElement("tbody");
    for (const genre of genres) {
        const bodyTr = document.createElement("tr");

        const titleTD = document.createElement("td");
        titleTD.textContent = genre.genre ?? "";
        bodyTr.appendChild(titleTD);

        genreTableBody.appendChild(bodyTr);
    }
    genreTable.appendChild(genreTableBody);

    genreList.appendChild(genreTable);
}
function searchGenres() {

    const search = document.getElementById("searchInputG").value.toLowerCase();
    let searchResult = [];
    for (const genre of allGenres) {
        if (genre.genre.toLowerCase().includes(search))
            searchResult.push(genre);
    }
    displayGenres(searchResult);
}
const params = new URLSearchParams(window.location.search);
const bookId = params.get("id");

console.log(bookId);

function loadBookDetails() {
    $.ajax({
        url: `/api/book/${bookId}`,
        type: "GET",
        success: function (book) {
            console.log(book);

            document.getElementById("bookTitleB").textContent = book.title;
            document.getElementById("bookAuthorB").textContent = book.author;
            document.getElementById("bookGenreB").textContent = book.genre;
            document.getElementById("bookStatusB").textContent = book.readingStatus;

            let ratingStars = "";

            for (let i = 1; i <= 5; i++) {
                if (i <= book.rating) {
                    ratingStars += "★";
                } else {
                    ratingStars += "☆";
                }
            }

            document.getElementById("bookRatingB").textContent = ratingStars;

            document.getElementById("bookReviewB").textContent = book.review ?? "";
        },

        error: function (error) {
            console.log("Error loading book:", error);
        }
    });
}

let selectedRating = 0;

function selectRating(rating) {
    selectedRating = rating;


    const stars = document.querySelectorAll("#ratingStars span");

    stars.forEach(function (star, index) {
        if (index < rating) {
            star.style.color = "gold";
        } else {
            star.style.color = "gray";
        }
    });
}

function showReviewEditor() {
    document.getElementById("reviewEditor").style.display = "block";
}
function closeReviewEditor() {
    document.getElementById("reviewEditor").style.display = "none";
}

function showRatingEditor() {
    document.getElementById("ratingEditor").style.display = "block";
}
function closeRatingEditor() {
    document.getElementById("ratingEditor").style.display = "none";
}

function editReview() {
    const reviewInput = $("#bookReviewInput").val();

    $.ajax({
        url: `/api/bookReview/${bookId}/review`,
        method: "PUT",
        contentType: "application/json",
        data: JSON.stringify({
            review: reviewInput
        }),
        success: function (data) {
            Swal.fire({
                title: "Success!",
                text: "Book successfully edited!",
                icon: "success"
            });
            closeReviewEditor();
            loadBookDetails();
        },
        error: function (hrx) {
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: "Something went wrong!"
            });
            console.log(hrx);
        }

    });

}
function editRating() {
    const rating = selectedRating;

    $.ajax({
        url: `/api/bookRating/${bookId}/rating`,
        method: "PUT",
        contentType: "application/json",
        data: JSON.stringify({
            rating: rating
        }),
        success: function (data) {
            Swal.fire({
                title: "Success!",
                text: "Book successfully edited!",
                icon: "success"
            });
            closeRatingEditor();
            loadBookDetails();
        },
        error: function (hrx) {
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: "Something went wrong!"
            });
            console.log(hrx);
        }

    });

}

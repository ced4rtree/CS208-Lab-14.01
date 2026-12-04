addEventListener("DOMContentLoaded", enableFormSubmission);
addEventListener("DOMContentLoaded", showComments)

function enableFormSubmission() {
    const submitBtn = document.querySelector('#submit-btn');
    const nameInput = document.querySelector('#name');
    const messageInput = document.querySelector('#message');

    submitBtn.addEventListener("click", event => {
        const name = nameInput.value.trim();
        const message = messageInput.value;

        event.preventDefault();
        fetch('/post-comment', {
            method: 'POST',
            body: new URLSearchParams({
                name: name ? name : "anonymous",
                message: message,
                timestamp: Date.now()
            })
        }).then(res => {
            if (!res.ok) {
                return res.json();
            }

            if (res.redirected) {
                window.location.href = res.url;
            }
        }).then(err => {
            const body = document.querySelector("main");
            const errorWrapper = document.createElement("div");
            errorWrapper.id = "error-wrapper";
            errorWrapper.innerHTML = "<p>There was an error processing your comment</p>";
            console.log(`Form submission error: ${err.sqlMessage ? err.sqlMessage : err}`)

            // don't want a bunch of errors piling up, but rather for one error
            // to replace another
            if (body.firstElementChild.id === errorWrapper.id) {
                body.firstElementChild.remove();
            }
            body.prepend(errorWrapper);
        });
    });
}

async function showComments() {
    let index = 0;
    let numberOfComments = 0;
    while (numberOfComments < 10) {
        let res = await fetch('/fetch-comment', {
            method: 'POST',
            body: new URLSearchParams({ index: index })
        });

        if (res.status === 404) {
            break;
        }

        if (!res.ok) {
            console.log(`Comment fetching error: ${await res.json()}`);
        }

        res = await res.json();

        createCommentElement(res.name, res.comment);
        numberOfComments++;
        index++;

        if (index >= 20) {
            console.log("Exceeded 20 comment requests, aborting...");
            break;
        }
    }

    if (numberOfComments === 0) {
        const body = document.querySelector("#content-wrapper");
        const noCommentElement = document.createElement("div");
        noCommentElement.innerHTML = `
          <script src='/javascripts/donut.js'></script>
          <img style='max-width: 40%;' src='/media/donut.png' alt='spinning image of a donut'>
          <p>Oh no! There's no comments here! Maybe you could add one?</p>
        `;
        noCommentElement.style.display = "flex";
        noCommentElement.style.flexDirection = "column";
        noCommentElement.style.alignItems = "center";
        body.appendChild(noCommentElement);
    }
}

function createCommentElement(name, comment) {
    const form = document.querySelector("#content-wrapper").firstElementChild;
    const commentElement = document.createElement("div");
    commentElement.classList.add("comment");
    commentElement.innerHTML = `<p><b>${name}</b></p> <p>${comment}</p>`;

    form.after(commentElement);
}

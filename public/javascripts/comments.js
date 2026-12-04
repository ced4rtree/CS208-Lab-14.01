addEventListener("DOMContentLoaded", enableFormSubmission);
addEventListener("DOMContentLoaded", showComments);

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
            })
        }).then(res => {
            if (!res.ok) {
                return res.json();
            }

            if (res.redirected) {
                window.location.href = res.url;
            }
        }).then(err => {
            if (!err) {
                return;
            }

            let userMsg = undefined;
            if (err.error) {
                userMsg = `${err.error}`;
            } else {
                userMsg = "There was an error processing your comment";
            }
            showError(userMsg, JSON.stringify(err));
        }).catch(err => {
            showError("Oops! there was an issue posting your comment. Please try again later.", JSON.stringify(err));
        });
    });
}

// userMsg is displayed in the UI, should be simple & user-friendly. consoleMsg
// is displayed in the console and should be filled with more information so
// that you can debug the problem easier
function showError(userMsg, consoleMsg) {
    const body = document.querySelector("main");
    const errorWrapper = document.createElement("div");
    errorWrapper.id = "error-wrapper";
    errorWrapper.innerHTML = `<p>${userMsg}</p>`;
    console.log(`Form submission error: ${consoleMsg}`)

    // don't want a bunch of errors piling up, but rather for one error
    // to replace another
    if (body.firstElementChild.id === errorWrapper.id) {
        body.firstElementChild.remove();
    }
    body.prepend(errorWrapper);
}

const COMMENTS_PER_FETCH = 10;
let numberOfComments = 0;
let outOfComments = false;

async function showComments() {
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring
    ({ numberOfComments, outOfComments } = await fetchComments(0, COMMENTS_PER_FETCH));
    const body = document.querySelector("#content-wrapper");

    if (numberOfComments === 0) {
        const noCommentElement = document.createElement("div");
        noCommentElement.innerHTML = `
          <img style='max-width: 40%;' src='/media/donut.png' alt='spinning image of a donut'>
          <p>Oh no! There's no comments here! Maybe you could add one?</p>
        `;
        noCommentElement.style.display = "flex";
        noCommentElement.style.flexDirection = "column";
        noCommentElement.style.alignItems = "center";
        body.appendChild(noCommentElement);
    }

    // pagination implementation
    const loadBtn = document.createElement("button");
    loadBtn.innerHTML = "Load More";
    loadBtn.addEventListener("click", async () => {
        ({ numberOfComments, outOfComments } = await fetchComments(numberOfComments, COMMENTS_PER_FETCH));
        loadBtn.remove();
        if (!outOfComments) {
            body.appendChild(loadBtn);
        }
    });
    if (!outOfComments) {
        body.appendChild(loadBtn);
    }
}

async function fetchComments(startingIndex, numberOfFetches) {
    let numberOfComments = startingIndex;
    let outOfComments = false;

    while (numberOfComments < startingIndex + numberOfFetches) {
        let res = await fetch('/fetch-comment', {
            method: 'POST',
            body: new URLSearchParams({ index: numberOfComments })
        });

        if (res.status === 404) {
            outOfComments = true;
            break;
        }

        if (!res.ok) {
            console.log(`Comment fetching error: ${await res.json()}`);
        }

        res = await res.json();

        createCommentElement(res.name, res.comment, res.timestamp);
        numberOfComments++;
    }

    return { numberOfComments: numberOfComments, outOfComments: outOfComments };
}

const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec"
];

function createCommentElement(name, comment, timestamp) {
    const date = new Date(timestamp);
    const minutes = date.getMinutes() < 10 ? `0${date.getMinutes()}` : `${date.getMinutes()}`;
    const ampm = date.getHours() > 12 ? 'PM' : 'AM';
    let formattedDate = `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()} ${date.getHours() % 12}:${minutes}${ampm}`

    const body = document.querySelector("#content-wrapper");
    const commentElement = document.createElement("div");
    commentElement.classList.add("comment");
    commentElement.innerHTML = `<p><span><b>${name}</b></span> <span>${formattedDate}</span></p> <p>${comment}</p>`;

    const commentHeaderElement = commentElement.querySelector("p");
    commentHeaderElement.style.display = "flex";
    commentHeaderElement.style.justifyContent = "space-between";
    commentHeaderElement.firstElementChild.style.marginRight = '20px';

    body.appendChild(commentElement);
}

addEventListener("DOMContentLoaded", enableFormSubmission);

function enableFormSubmission() {
    const submitBtn = document.querySelector('#submit-btn');
    const nameInput = document.querySelector('#name');
    const messageInput = document.querySelector('#message');

    submitBtn.addEventListener("click", event => {
        const name = nameInput.value.trim();
        const message = messageInput.value;

        event.preventDefault();
        console.log('haiii');
        fetch('/post-comment', {
            method: 'POST',
            body: new URLSearchParams({
                name: name ? name : "anonymous",
                message: message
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
            errorWrapper.innerHTML = `<p>Form submission error: ${err.sqlMessage ? err.sqlMessage : err}</p>`

            // don't want a bunch of errors piling up, but rather for one error
            // to replace another
            if (body.firstElementChild.id === errorWrapper.id) {
                body.firstElementChild.remove();
            }
            body.prepend(errorWrapper);
        });
    });
}

# CS208 Full Stack Final Project

## Setup Instructions

Disclaimer: most of the setup instructions are identical to those given in the
example project, as I just modified the things these instructions call into

To set up the database, run the `install_db.sh` script. This script will install
MariaDB and start the server running. You only need to run this script once per
Codespace.

```bash
./setup_scripts/install_db.sh
```

Use the following for questions that the script asks:

- Switch to unix_socket authentication [Y/n] n
- Change the root password? [Y/n] Y
  - Set the password to 12345
- Remove anonymous users? [Y/n] Y
- Disallow root login remotely? [Y/n] Y
- Remove test database and access to it? [Y/n] Y
- Reload privilege tables now? [Y/n] Y

Test to make sure the db is running:

```bash
sudo service mariadb status
```

You should see something similar to what is shown below.
```
* /usr/bin/mariadb-admin  Ver 10.0 Distrib 10.11.13-MariaDB, for debian-linux-gnu on x86_64
Copyright (c) 2000, 2018, Oracle, MariaDB Corporation Ab and others.

Server version          10.11.13-MariaDB-0ubuntu0.24.04.1
Protocol version        10
Connection              Localhost via UNIX socket
UNIX socket             /run/mysqld/mysqld.sock
Uptime:                 10 min 23 sec

Threads: 1  Questions: 90  Slow queries: 0  Opens: 33  Open tables: 26  Queries per second avg: 0.144
```

Create the initial tables:

```bash
sudo mysql -u root -p < ./setup_scripts/create_demo_table.sql
```

Refer to the create_demo_table.sql file for details about the table and its fields.

Check to make sure the tables were created correctly
```bash
mysql -u root -p -e 'show databases;'
```

```
Enter password:
+--------------------+
| Database           |
+--------------------+
| cs208demo          |
| information_schema |
| mysql              |
| performance_schema |
| sys                |
+--------------------+
```

Finally, you can start the web server:

```bash
npm install && npm run start
```

## Design Decisions

### Minimalist Layout

The client specifically requested that the site have a "cozy, minimal, modern
feel." Using this guidance, I made the following decisions:

 - The navigation bar should be a simple flat color.
 - Each link in the navigation bar should be highlighted on hover in order to
   indicate that this is a link, as the classic underlined blue text didn't mesh
   well with the color scheme or minimalist feel, but this hover effect should
   be minimal, so I gave each link a short highlight in saffron.
 - Saffron overall should be limited in its use outside of small highlights like
   borders or brief appearances during animation, as a gold/yellowish color like
   that can be very loud/distracting when used a major component of design

### Spinning Donut on Home Page

In order to make the website stand out while maintaining the minimalist
aesthetic that the client requested, I implemented a slowly rotating donut on
the home page. This specific donut was chosen as it has little detail, but still
outlines a clearly recognizable tasty donut, which meshes with the minimalist
aesthetic while giving a splash of personality.

Additionally, having the donut spin allows the user to be pleasantly surprised
by the motion on their screen, but by rotating it so slowly and choosing a
minimal drawing of a donut, the image doesn't become distracting as the user
reads the text on the home page.

### Text-Heavy and Text-Light Pages

I purposefully put a lot of text on the home and about pages and little on the
menu and comments pages in order to improve the user experience. Because the
menu and comments pages have critical functionality for the user, I decided it
would be a good idea to put as little as possible between the user and whatever
they were trying to do. If I'm a user on the menu page, I want the menu, and the
same goes for the comments page.

However, making every page be light on text wouldn't have allowed Downtown
Donuts to share the information they wanted to. By keeping all of the
information nearby rather than spreading it across every page, the user both has
an easier time reading this information when they want to, and this information
does not clutter their experience when interacting with other aspects of the
site.

## Edge Cases

### Server Unavailability

When I make a request to `/post-comment`, I do so by binding the submit button
to the `fetch()` method in JavaScript, which returns a `Promise` object. When
the request fails to reach the server, it is then caught by the `.catch()` call
on this object, which will simply display a message to the user at the top of
the page in a red box saying "Oops! There was an issue posting your comment.
Please try again later."

At the same time, a more in-depth message containing debug information is
printed to the console so that a developer will still be able to debug this
issue.

By implementing this functionality in JavaScript, I'm able to modify the
existing page rather than reload, which may be nice for users with slow
internet. Furthermore, if the server is down, it likely won't be able to reserve
this page, so trying to send a new page telling the user that their action
failed would likely fail, which makes modifying the existing page nice to handle.

### Whitespace Comments

Firstly, the `textarea` element used to consume the comment input on the
frontend in `comments.pug` has the `required` attribute, which prevents the user
from submitting an empty comment.

Then in the backend, when handling POST requests for `/post-comment`, I first do
a check to see if `!message.trim()` is falsy, which would indicate that the
message is entirely whitespace. If the message is such, I return error code 400
(bad request) with an error message telling the user that the message can't be
empty. My frontend code that sends the POST request is written such that if a
request fails and has an error message intended for the user present, it'll
display that message in the same fashion that it does when the [server is
down](#server-unavailability).

Ultimately, this culminates in an experience such that even if the user bypasses
the frontend code blocking them from submitting whitespace, they'll be told what
they did wrong in an easy to understand manner.

### Long Input

This edge case is handled much in the same way that [whitespace
comments](#whitespace-comments) were. There is a check in the backend POST
request handling for `/post-comment` that checks if `message.length` is greater
than 2048 (my configured max message length in the SQL database) before sending
a database query. If this test fails, it sends back a response with HTTP code
400 (bad request) and an error message telling them that their message cannot
exceed 2048 characters.

The frontend code that sends the request in the first place then handles this by
seeing if the request failed, and if it did, it'll show the user the error
message that the backend gave us, which is intended for the user to see,
culminating in an error box at the top of the user's screen telling them
"Message cannot exceed 2048 characters".

### Rapidly Clicking The Submit Button

Upon hitting "submit", the input on the frontend is cleared unless the input is
invalid. Additionally, because we don't allow blank messages from the frontend,
blank messages would be prevented before a request is even sent. In such a case
where the user spams submit on invalid input, the worst that can happen is the
user spams the server, but these requests would all be quickly tossed out by the
backend filtering code. I could've done some sort of rate limiting, but I feel
this is typically best handled by a service lying in between the web server and
the user, like [bagel](https://github.com/manic-systems/bagel) (which I actually
use on all the websites I operate under my personal domain), as this type of
rate limiting is very common and can be somewhat complex.

## Challenges & Learnings

### Promises

I found it very rewarding to experiment with the
[Promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)
API, which it made it very simple to deal with handling errors from the backend.
I've used the [fetch
API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) in the past for
previous projects in this class, but I hadn't gone into depth in using the
Promise object it returned.

Some things that were confusing about this were distinguishing `.catch()` and
`.then()`, as I intuited that `.catch()` would be used for catching unsuccessful
requests, i.e. those whose responses indicated some failure (e.g. 400, 500, 404,
etc.). Instead, this method is used to catch more fundamental errors in the
request, like if the server is down. This ended up coming in useful when
handling the server being down, but required some trial and error while
implementing backend filtering to figure out.

### Pagination

At first glance, pagination looks simple, but has several features that are more
complex than they seem. First, you have to limit the number of responses you
show, then sort them by newest first in the backend, and then keep track of the
index you need to fetch next when the user hits "load more", update your DOM
around your existing structure, and handle hiding/showing the "load more" button
when you run out of comments to show.

I ended up running into a 30 minute debugging session where I was trying to
figure out why I was getting an ambiguous 500 error with no data attached to it
after I added timestamps and started sorting by them. I was running the query in
the MariaDB REPL, replicating the database request within `bin/app.js` and
executing that function from within `node`, inspecting the network requests
within the browser, and I couldn't find any reason why this specific query would
error out with zero information about the error.

After eating dinner, I realized I had forgot to include `timestamp` in my
destructured reference to `req.body` after recording the timestamp. (╥﹏╥) (This
was before I realized I was supposed to record the timestamp on the backend).

## Citations

 - Embedding a PDF: https://www.geeksforgeeks.org/html/how-to-embed-pdf-file-using-html/
 - Making flexbox wrap well with mobile: https://www.w3schools.com/css/css3_flexbox_responsive.asp
 - Assigning already existing values via destructuring: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring

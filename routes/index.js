var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next) {
    res.render('index');
});

/* GET menu page */
router.get('/menu', function(req, res, next) {
    res.render('menu');
});

/* GET about page */
router.get('/about', function(req, res, next) {
    res.render('about');
})

/* GET comments page */
router.get('/comments', function(req, res, next) {
    res.render('comments');
})

/* POST comment creation */
router.post('/post-comment', function(req, res, next) {
    let { name, message, timestamp } = req.body;
    timestamp = parseInt(timestamp);

    if (!name.trim()) {
        return res.status(400).send({ error: "Name must not be purely whitespace." });
    }
    try {
        req.db.query('INSERT INTO comments (name, comment, timestamp) VALUES (?, ?, ?);', [name, message, timestamp], (err, results) => {
            if (err) {
                return res.status(500).send(err);
            }

            res.redirect('/comments');
        });
    } catch (err) {
        return res.status(500).send(err);
    }
})

/* POST comment fetching */
router.post('/fetch-comment', function(req, res, next) {
    let { index } = req.body;
    try {
        index = parseInt(index);
        req.db.query('SELECT name, comment, timestamp FROM comments ORDER BY timestamp DESC LIMIT 1 OFFSET ?;', [index], (err, results) => {
            if (err) {
                return res.status(500).send(err);
            }

            if (results.length > 0) {
                return res.status(200).send(results[0]);
            } else {
                return res.status(404).send();
            }
        });
    } catch (err) {
        return res.status(500).send(err);
    }
})

module.exports = router;

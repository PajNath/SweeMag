//constants to make it works on between info and the webpage
const express = require('express');
const app = express();
const port = 3000;
const os = require('os');
const server = require('http').createServer(app);
const io = require('socket.io')(server);
var path = require('path');

// DataManager manages all the data in the (mongo) database
// Dispatcher manages the job queue
const DataManager = require('./dataManager');
//const Dispatcher = require('./dispatcher');

// const serverIDMessage = { message: 'Server id: ' + os.hostname() };
const serverIDMessage = { message: 'Welcome to my app'}; // No message

// setting up the webpage style and logo of the app
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');
app.use(express.static(path.join(__dirname, 'public')));


// Define the routes
// --------------------
var router = express.Router();
router.get('/', startPage);
router.get('/downloaddata', addDataPage);
//router.get('/list', listTextsPage);
app.use('/', router);

function startPage(req, res) {
    console.log('Loading start page from: ' + req.hostname);
    return res.render('index', serverIDMessage);
}

function addDataPage(req, res) {
    console.log('Serving the "download data FMI" page...');
    return res.render('addDataFMI');
}

// Listen for a client, set up what to do on specific messages on the socket
// --------------------
io.on('connection', socket => {
    console.log('user connected', socket.id);
    socket.emit('clientConnect', {message: 'Welcome, new client'});

    //socket.on('search', searchTexts );
    socket.on('addDataFMI', addData)    
    socket.on('disconnect', () => { console.log('user disconnected'); });

    // Functions to handle messages from the (web) client
    // And yeah, it is ugly to define these inside another function,
    // but that closures for you. And my inexperience with JavaScript.
    // I suppose I could curry up the socket variable into the method
    // call, but that sounds lime work.
    // --------------------
    // function searchTexts(message) {
    //     // Fetch the available texts from TextManager
    //     // Let the Dispatcher format them as "jobs"
    //     // Then dispatch the search
    //     let tm = new TextManager();
    //     let dispatcher = new Dispatcher();
    //     return tm.connect()
    //         .then( tm.listTexts )
    //         .then( texts => dispatcher.formatJobs(message.search, texts, socket.id) )
    //         .then( jobs => dispatcher.dispatchSearch(message.search, jobs, socket) );
    // }

    function addData(message) {
        let url = message.url || 'https://gutenberg.org/cache/epub/2600/pg2600.txt'
        let title = message.title || 'War and Peace'
        console.log('Adding station', title, 'from', url);
        return fetch(url)
            .then(res => res.text())
            .then(text => {
                console.log('Fetched text: ', text.substring(1,80))
                let tm = new TextManager();
                return tm.connect()
                    .then( () => tm.addData(title, text) )
            })
            .then( () => socket.emit('stationAdded', title) )
            .then(() => console.log('Station added.'))
            .catch( (err) => {
                console.log('Could not add station. Error', err);
                socket.emit('abort', 'Could not add station.');
            });
    }
});



function downloaddata(message) {
    let station = message.station || "ABK";    
    let starttime = message.starttime || "20260119";
    
    //constants defined by me
    const length = "1440";
    const format = "text2";
    const sample_rate = "600"; 
    console.log('Adding station', station, 'with start time', starttime);    
	
    let url =
    `https://space.fmi.fi/image/www/data_download.php?`+
    `starttime=${starttime}&length=${length}&format=${format}`+
    `&stations=${station}&sample_rate=${sample_rate}`;

    // look if url correct
    console.log(url);
    console.log(JSON.stringify(url));
    return fetch(url)
            .then(res => res.text())
            .then(text => {
                console.log('Fetched station: ', text.substring(1,80))
                let tm = new DataManager();
                return tm.connect()
                    .then( () => tm.addData(station, text) )
            })
            .then( () => socket.emit('stationAdded', station) )
            .then(() => console.log('Station added.'))
            .catch( (err) => {
                console.log('Could not add station. Downloading failed. Error', err);
                socket.emit('abort', 'Could not add station.');
            });
        }


// Simple error handling
// --------------------
// catch 404 and forward to error handler
app.use(function(req, res, next) {
    var err = new Error('Not Found');
    console.log('Page not found: ' + req.url);
    err.status = 404;
    next(err);
});

// error handler
app.use(function(err, req, res, next) {
    // set locals, only providing error in development
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};

    if ('/favicon.ico' != req.url) {        
        let ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
        console.log('Error %d, remoteAddress: %s', err.status, ip);
        console.log('If running inside Vagrant, this may give some clues to the callers identity:');
        console.log(req.ip);
        console.log(req.ips);
        console.log(req.hostname);
        console.log(req.headers);   
    }     
    
    // render the error page
    res.status(err.status || 500);
    res.render('error');
});

// All done, start listening (server -> because it is defined earlier!)
server.listen(port, () => {
    console.log(`SweeMag app listening on port ${port}`);
    console.log('Server id:', os.hostname());
});
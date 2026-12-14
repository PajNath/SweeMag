const express = require('express');
const app = express();
const port = 3000;
const server = require('http').createServer(app);
const os = require('os');

const DataManager = require('./dataManager');
const IAGAcodeSearcher = require('./IAGAcodeSearcher');

// Express setup -> to talk with the dispatcher!
// --------------------
var router = express.Router();
router.get('/:stationCode', startSearch);
app.use('/', router);


// Here's the core of the poodle
// --------------------
async function startSearch(req, res) {
    if (!req.params.stationCode) return res.send('EMPTY');
    let stationCode = req.params.stationCode
    //let title = req.params.textTitle.replaceAll('+', ' ').trim();
    //let searchTerm = req.params.searchString.replaceAll('+', ' ').trim();
    let newdataManager = new DataManager();
    // try to connection if fails directly to catch! 
    try {
        //waiting to mongo connection to avoid crashing the app...
        await newdataManager.connect();
        let stationSearcher = new ActiveSearchStrategy();
        console.log('Searching station: ', stationCode);
        //because search function async -> should also wait to getthe results!
        let dates = await stationSearcher.search(stationCode);
        return res.send(dates);
    }
    catch (err) {
        console.error('Search failed:', err);
        //code for http status error
        return res.status(500).send('Search failed');
    }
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
    res.send('error');
});


// All done, start listening
server.listen(port, () => {
    console.log(`SweeMag Worker listening on port ${port}`);
    console.log('Server id:', os.hostname());
});

console.log('Worker started...');

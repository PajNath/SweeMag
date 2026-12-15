const fetch = require('node-fetch');
const DEFAULTTIMEOUT = 20;
const DEFAULTWORKER = "sweemagworkerv3"

// Dispatcher manages the job queues
// - Splits a search query into one job per text.
// - dispatch the jobs to the job queue so that workers might pick them up
// - wait for an answer
// - pass the answer on to the web client on the other end of the socket.
//
// For one particular job, there are a couple of message queues:
// - SearchJob :: This is where all jobs are announced
// - ReturnQueue :: Answers are returned to this queue. 
//                  One queue is created for each client, so I am
//                  using 'socket.id' for this queue.

class Dispatcher {
    constructor() {
        this.TIMEOUT = 1000 * (process.env.TIMEOUT || DEFAULTTIMEOUT);
        this.WORKER = process.env.WORKER || DEFAULTWORKER;
    }

    // at the moment only one job -> so not very necessary, but if one must increase the search to another paramater or several stations let keep it!
    formatJobs(searchString, station) {
        if (!station.includes(searchString)) {
            console.log('WARNING: No such station available, no jobs will be created.');
            return [];
        }
        return [{searchString: searchString, station: searchString }]
        //return station.map( t => { return {searchString: searchString, textTitle: t};});
    }

    dispatchSearch(searchString, jobs, socket) {
        console.log('Searching for : ' + searchString);
        let baseurl = 'http://' + this.WORKER + ':3000';

        if (0 >= jobs.length) {
            socket.emit('done', {msg: 'no data available' }); 
            return 'DONE'
        };        

        setTimeout( () => socket.emit('done', {msg: 'timeout'}), this.TIMEOUT);

        // promise.all -> wait for all jobs to be completed!
        return Promise.all(jobs.map( j => {
            // equivalent of for loop
            let station = j.station;
            let url = baseurl + '/' + encodeURIComponent(station) ;
            console.log('Using url:', url);
            return fetch(url)
                .then(res => res.json())
                .then(res => {
                    console.log('Debugging - Worker returned:', res);
                    return res.forEach( t => socket.emit('answer', JSON.stringify(t)));
                });
                //.then(res => res.forEach( t => socket.emit('answer', JSON.stringify(t))));
        }))
        .then( () => socket.emit('done', {msg: 'done'}));
    }

}

module.exports = Dispatcher;

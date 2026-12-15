var mongoose = require('mongoose');
var dbServer = '127.0.0.1:27017';
const dbPort = '27017';
const dbName = 'dataFormat';
var Data = require('./dataFormat');

class DataManager {    
    constructor() {
    }

    // this is for connecting to env for deployment cloud or docker
    // env created by M. Svanberg just reused it as it is 
    connect() {
        if (!process.env.TEXTSTORE_HOST) {
            console.log('WARNING: the environment variable TEXTSTORE_HOST is not set');        
        } else {
            dbServer = process.env.TEXTSTORE_HOST + ':' + dbPort;
        }

        let connection = `mongodb://${dbServer}/${dbName}`
        return mongoose.connect(connection)
            //.then( () => console.log('Connected to database', dbName))
            .catch( (err) => {
                console.error('Database connection error', dbName);
                console.error('Trying to connect to server:', connection);
            });
    }

    dataSearch() {
        console.log('enter dataSearch in DataManager');
        let testJob= {station: 'ABK', starttime: '20260119',};        
        return this.startSearch(testJob);
    }

    startSearch(job) {
        console.log('Starting search of data from DataManager');   
        //fix the start and end time to one day (00:00 - 59:59) -> user entry YYYYMMDD
        const startingDate = new Date(job.starttime)
        startingDate.setHours(0,0,0,0)
        const endingDate = new Date(job.starttime)
        endingDate.setHours(23,59,59,999)

        return Data.find({station: job.station, dbtime: 
            {$gte: startingDate, $lte: endingDate}
         });
  
    }

    async addData(station, data) {
        data = data || ''; 
        console.log('Storing data to database');
        let lines = data.split(/\n/);
        //let datafound = [];

        lines.forEach(line=>{
            let mag = line.trim().split(/\s+/);

            // should get the second line of the file!
            if (mag.length===9 && Number(mag[0]) >= 1900){
                new Data({station:station,
                    dbtime: new Date(`${mag[0]}-${mag[1]}-${mag[2]}T${mag[3]}:${mag[4]}:${mag[5]}Z`),
                    X: Number(mag[6]),
                    Y: Number(mag[7]),
                    Z: Number(mag[8]),
                })
            // const saveTheData = datafound.map(datafound => {
            //     return datafound.save();
            // });
            // await Promise.all(saveTheData);
            // console.log('data found saved to db');
            .save()
            .catch(err => console.log('Error when uploading data to db:',err.message))
            }
        });
    }
    
    listStation() {
        console.log('Retrieving available station (loaded)...');
        return Data.distinct('station');
    }

    _populateTestData() {
        console.log('Adding a station entry to the database.');
        return new Data({station:'ABKtest', dbtime: '2025-11-30T15:45:12.345Z', X: 30, Y: 40, Z: -50})
            .save()
            .catch(err => console.log('Error while inserting fake test data:', err.message));
    }  
}

module.exports = DataManager;
const SearchStrategy = require('./searchStrategy');
const dataFormatMongoose = require('./dataFormat.js');

class IAGAcodeSearcher extends SearchStrategy{
    async search (IAGAcode){
        const searchresult = 
            await dataFormatMongoose.find(
                {station: IAGAcode},
                {dbtime: 1, _id:0}
            )
            // sort in ascending order = chronological dates found
            .sort({dbtime: 1});
        const interval =  searchresult.map(s => s.dbtime);
        return this.groupingDates(interval);
    }

    //should group the dates so frontend doesn't display all the dataset ...
    groupingDates(datefound){
        if (datefound.length == 0) return [];

        const ranges = [];
        const timestep = 600000; //10min in seconds (resolution of FMI chosen)

        //Java cannot do matrix operations ... -> loop...
        // in Date -> Jv can calculate the time diff directly!
        //sort calculate diff of the Date -> so if result is neg endd_dd first if pos then stratdd first
        const sortingDates = datefound.map(dd => new Date(dd))
                                      .sort((start_dd, end_dd) => start_dd - end_dd);
        let startdd = sortingDates[0];
        let enddd = sortingDates[0]; //this will be updated 

        for (let ff = 1; ff < sortingDates.length; ff++){
            const nowtime = sortingDates[ff];

            if (nowtime - enddd > timestep) {
                ranges.push({startdd, enddd});
                startdd = nowtime;
            }
            enddd = nowtime;

        }
        ranges.push({ startdd, enddd });
        return ranges;
    }
}

module.exports = IAGAcodeSearcher;
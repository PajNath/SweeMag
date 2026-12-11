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
        return searchresult.map(s => s.dbtime);
    }
}

module.exports = IAGAcodeSearcher;

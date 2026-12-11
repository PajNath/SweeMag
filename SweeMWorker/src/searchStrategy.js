class SearchStrategy {
    constructor() {
        console.log('Inside Searchstrategy class')
    }
    async search(IAGAcode){
        throw new Error("Method search() must be implemented.");
    }
   
    testSearch() {
        let date = "20260119"
        let str = "ABK"    
        console.log(this.search(str, date));
    }
}

module.exports = SearchStrategy;
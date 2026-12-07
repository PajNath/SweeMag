var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var dataFormatSchema = new Schema({
    station : String,
    dtime : Date, 
    X : Number,
    Y : Number,
    Z : Number,
});

// attributing an ascending order for faster search in mongodb
dataFormatSchema.index({station: 1, dtime: 1});

module.exports = mongoose.model('dataFormat', dataFormatSchema);
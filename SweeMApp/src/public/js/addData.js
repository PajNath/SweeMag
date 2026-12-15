
//$(function(){
    const socket= io();

    function addData() {
        const station = $('#textstation').val();
        const time_period = $('#textperiod').val();
        console.log('Add button clicked, data:', station, time_period);
        // this line add the spinning icon on the webpage ...
        $('#Status').html('<i class="fas fa-spinner fa-spin fa-2x"></i>');
        console.log('adding station data ', station);
        socket.emit('addDataFMI', {station:station, starttime:time_period});
        $('#Results').html('<p>');
    }
    
    // Sucess response from the server
    socket.on('stationAdded', msg => {
        console.log('Station added', msg);
        $('#Status').html('');
        $('#Results').append('Station data added to Database. Station: <i>' + msg + '</i></p>');
    });

   // If something goes wrong ... abort the connection 
   socket.on('abort', msg => {
       console.log('Received abort', msg);
        $('#Status').text(msg);       
   });

    socket.on('clientConnect', msg => {
        console.log('Connected to server: ', msg)
    });
//});


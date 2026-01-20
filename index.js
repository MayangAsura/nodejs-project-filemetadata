var express = require('express');
var cors = require('cors');
var multer = require('multer')
var mongoose = require('mongoose')
var Grid = require('gridfs-stream')
var {Readable} = require('stream')
// import File from require('./models/File.js')
require('dotenv').config()

var app = express();
const MONGO_URI = process.env.MONGO_URI

const connect = mongoose.createConnection(MONGO_URI)
let bucket = ''
connect.once('open', () => {
  bucket = new mongoose.mongo.GridFSBucket(connect.db, {
    bucketName: 'uploads'
  })
})
//  connect(MONGO_URI)
//         .then(() => {
//           console.log('database connected')
//         })
//         .catch(() => {
//           console.log('connection error')
//         })


app.use(cors());
app.use('/public', express.static(process.cwd() + '/public'));

app.get('/', function (req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});


const storage = multer.memoryStorage()
const upload = multer({storage})

app.post('/api/files', upload.single('file'), async (req,res) => {
  const {file} = req
  const { fieldName, originalName, mimeType, buffer} = file
  
  const newFile = new File({
    name: fieldName,
    type: mimeType,
    size: buffer.length
  })
  
  try {
    const upfile = req.body.file
    let uploadStream = bucket.openUploadStream(fieldName)
    let readBuffer = new Readable()

    readBuffer.push(buffer)
    readBuffer.push(null)

    const isUploaded = new Promise((resolve, reject) => {
      readBuffer.pipe(uploadStream)
      .on("finish", resolve('successfully'))
      .on("error", resolve('error occured'))
    })

    newFile.id = uploadStream.id
    let savedFile = newFile.save()
    if(!savedFile){
      return res.status(200).send('error occured while creating a stream')
    }

    res.send({file: savedFile, message: 'File uploaded successfully'})


  } catch (error) {
    console.log(error)
  }
})




const port = process.env.PORT || 3000;
app.listen(port, function () {
  console.log('Your app is listening on port ' + port)
});

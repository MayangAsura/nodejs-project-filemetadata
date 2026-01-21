var express = require('express');
var cors = require('cors');
var multer = require('multer')
var mongoose = require('mongoose')
var Grid = require('gridfs-stream')
var {Readable} = require('stream')
var File = require('./models/FileModel.js')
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


// const storage = multer.memoryStorage()
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/')
  },
  filename: (req, file, cb) => {
    // const uniqueSuffix = Date.now() + '-' + Math.round(Math.random()*1e9)
    // cb(null, file.fieldname + '-' + uniqueSuffix)
    cb(null, file.originalname)
  }})
const upload = multer({storage})

app.post('/api/files', upload.single('upfile'), async (req,res) => {
  const {file} = req
  const { fieldname, originalname, mimetype, buffer, size} = file
  
  const newFile = {
    name: originalname,
    type: mimetype,
    size: size
  }
  console.log(file)
  res.json(newFile)

  // let writeStream = fs.createReadStream('./files')
  //                 .pipe(bucket.openUploadStream(fieldName, {
  //                   chunckSizeByte: 1048576,
  //                   metadata: {field: 'filename', value: fieldName}
  //                 }));

  // let writeStream = gfs.createWriteStream({
  //               filename: fieldName,
  //               mode: 'w',
  //               content_type: mimeType
  //           });

  
            // writeStream.on('close', function (uploadedFile) {
            //     File.create({
            //             id: uploadedFile._id,
            //             name: uploadedFile.filename,
            //             type: uploadedFile.content_type,
            //             size: uploadedFile.length,
            //         })
            //         .then(file => res.json({
            //             name: file.filename,
            //             type: file.content_type,
            //             size: file.length
            //         }))
            //         .catch(err => {
            //             console.error(`[*] Error, while uploading new files, with error: ${err}`);
            //             res.status(500).json({
            //                 message: `[*] Error while uploading new files, with error: ${err}`
            //             })
            //         })
            // });
            // writeStream.write(file.data);
            // writeStream.end()
  // try {
  //   const upfile = req.body.file
  //   let uploadStream = bucket.openUploadStream(fieldName)
  //   let readBuffer = new Readable()

  //   readBuffer.push(buffer)
  //   readBuffer.push(null)

  //   const isUploaded = new Promise((resolve, reject) => {
  //     readBuffer.pipe(uploadStream)
  //     .on("finish", resolve('successfully'))
  //     .on("error", resolve('error occured'))
  //   })

  //   newFile.id = uploadStream.id
  //   let savedFile = newFile.save()
  //   if(!savedFile){
  //     return res.status(200).send('error occured while creating a stream')
  //   }

  //   console.log(newFile)
  //   const {id, ...file} = newFile
  //   res.json(file)


  // } catch (error) {
  //   console.log(error)
  // }
})




const port = process.env.PORT || 3000;
app.listen(port, function () {
  console.log('Your app is listening on port ' + port)
});

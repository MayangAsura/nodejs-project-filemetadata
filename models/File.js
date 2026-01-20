const mongoose = require('mongoose')

const FileSchema = new mongoose.Schema([
    {
        name: {
            type: String,
            required: true
        },
        type: {
            type: String,
            required: true
        },
        size: {
            type: Number,
            required: true
        }
    }
])

export default mongoose.model('File', FileSchema)
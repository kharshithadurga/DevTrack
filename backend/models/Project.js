
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    description: {
        type: String,
        default: "",
        maxlength: 1000
    },

    status: {
        type: String,
        enum: ["Planning", "Active", "Completed"],
        default: "Planning"
    }

}, {
    timestamps: true
});

const Project = mongoose.model("Project", projectSchema);

module.exports = Project;

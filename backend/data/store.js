const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "seed.json");

// Read data from JSON file
function readData() {
    const content = fs.readFileSync(dataPath, "utf8");
    return JSON.parse(content);
}

// Save data to JSON file
function writeData(data) {
    fs.writeFileSync(
        dataPath,
        JSON.stringify(data, null, 4),
        "utf8"
    );
}

// Generate a new ID
function generateId(items) {
    if (items.length === 0) {
        return 1;
    }

    return Math.max(...items.map(item => item.id)) + 1;
}

module.exports = {
    readData,
    writeData,
    generateId
};
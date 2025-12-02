const fs = require('fs');
const path = require('path');

// Function to create a directory and files inside it
const createDirectoryAndFiles = (name) => {
    const folderName = name.toLowerCase();  // Convert the name to lowercase for the folder
    const folderPath = path.join(__dirname, folderName);

    // Create the directory if it doesn't exist
    if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath);
        console.log(`Directory '${folderName}' created successfully.`);
    } else {
        console.log(`Directory '${folderName}' already exists.`);
    }

    // Define the files to be created
    const files = [
        `${name}.interface.ts`,
        `${name}.model.ts`,
        `${name}.service.ts`,
        `${name}.controller.ts`,
        `${name}.validation.ts`,
        `${name}.route.ts`,
    ];

    // Create each file inside the folder
    files.forEach((file) => {
        const filePath = path.join(folderPath, file);
        fs.writeFileSync(filePath, `// ${file} content goes here`, 'utf8');
        console.log(`File '${file}' created successfully.`);
    });
};

// Example usage: Pass the name dynamically
const name = process.argv[2];  // Take name input from command line

if (!name) {
    console.log('Please provide a name.');
} else {
    createDirectoryAndFiles(name);
}

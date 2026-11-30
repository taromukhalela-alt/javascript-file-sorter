import fs from 'fs';
import path from 'path';

const colors = {
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    reset: '\x1b[0m',
    bold: '\x1b[1m'
}

const rootFolder = process.argv[2] || process.argv[3];
const dryRun = process.argv.includes("--dry-run");

if (dryRun) {
    console.log(`${colors.yellow}${colors.bold}Running a dry run....${colors.reset}`);
} else {
    console.log('Dry run: false');
}


if (!rootFolder) {
    console.log(`${colors.red}${colors.bold}U can't do that. Give me a root folder to work with.${colors.reset}`);
    process.exit(1);
}

const rootFolderExists = fs.existsSync(rootFolder);
if (!rootFolderExists) {
    console.log(`${colors.red}${colors.bold}Folder doesn't exist. Try again with an existing folder bozo.${colors.reset}`);
    process.exit(1);
}

const rootStats = fs.statSync(rootFolder);
if (!rootStats.isDirectory()) {
    console.log(`${colors.red}${colors.bold}That's not a directory bozo.${colors.reset} `);
    process.exit(1);
}

const files = fs.readdirSync(rootFolder);
const categories = {
    Images: ['.png', '.jpg', '.jpeg', '.webp'],
    Audio: ['.wav', '.mp3', '.aac', '.ogg', '.alac', '.flac', '.aiff'],
    Videos: ['.mp4', '.mov', '.avi', '.mkv', '.wmv'],
    Documents: ['.pdf', '.xlsx', '.docx', '.pages', '.rtf', '.txt', '.md', '.csv', '.dotx', '.docm', '.doc', '.odt', '.gdoc', '.json', '.html', '.xml', '.tex'],
    Code: ['.cpp', '.c', '.h', '.js', '.py', '.csharp', '.java', '.ts', '.tsx', '.jsx', '.css'],
    Archives: ['.zip', '.rar'],
    Installers: ['.exe', '.msi'],
    Other: ['.rmskin', '.blend', '.psd', '.iso', '.ini', '.url']
}

let movedCount = 0;
let sortedCount = 0;

for (const filename of files) {
    const filePath = path.join(rootFolder, filename);
    const operation = fs.statSync(filePath);

    if (operation.isDirectory()) {
        console.log(`${filename} -> Folder`);
    } else if (operation.isFile()) {
        console.log(`${filename} -> File`);
        const fileExtension = path.extname(filename);
        let designatedCategory = null;
        console.log(`${filename} -> ${fileExtension}`);

        for (const category in categories) {
            if (categories[category].includes(fileExtension)) {
                designatedCategory = category;
                break;
            }
        }

        if (designatedCategory) {
            console.log(`${filename} -> ${designatedCategory}`);
            const constructedFolder = path.join(rootFolder, designatedCategory);
            const folderExists = fs.existsSync(constructedFolder);
            if (!folderExists) {
                fs.mkdirSync(constructedFolder);
            }
            if (dryRun) {
                console.log(`${filename} -> ${designatedCategory}`);
                sortedCount++;
                console.log(`${colors.green}${sortedCount} files would be moved.${colors.reset}`);
            } else {
                const destinationPath = path.join(constructedFolder, filename)
                fs.renameSync(filePath, destinationPath);
                movedCount++;
                console.log(`${colors.green}${movedCount} files moved.${colors.reset}`);
            }

        } else {
            console.log(`${colors.yellow}There's no desgnated category for file: ${filename} with extension: ${fileExtension}${colors.reset}`);
        }
    }
}
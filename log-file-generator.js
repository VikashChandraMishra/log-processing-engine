const fs = require('fs');

const stream = fs.createWriteStream('large.log');

const levels = ['INFO', 'WARN', 'ERROR'];
const actions = ['LOGIN', 'LOGOUT', 'PURCHASE', 'VIEW', 'DELETE'];

const TARGET_SIZE = 1024 * 1024 * 1024; // 1GB
const LOG_INTERVAL = 1024 * 1024; // 1MB

let written = 0;
let nextLogAt = LOG_INTERVAL;

function randomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function generateLine() {
    return `${new Date().toISOString()} ${randomItem(levels)} ` +
        `userId=${Math.floor(Math.random() * 100000)} ` +
        `action=${randomItem(actions)}\n`;
}

function writeChunk() {
    let canContinue = true;

    while (canContinue && written < TARGET_SIZE) {
        const line = generateLine();
        written += Buffer.byteLength(line);

        canContinue = stream.write(line);

        while (written >= nextLogAt) {
            console.log(`Written ${nextLogAt / LOG_INTERVAL} MB`);
            nextLogAt += LOG_INTERVAL;
        }
    }

    if (written >= TARGET_SIZE) {
        stream.end(() => {
            console.log('Finished writing file.');
        });
        return;
    }

    // Backpressure triggered — wait for drain before resuming
    stream.once('drain', writeChunk);
}

writeChunk();
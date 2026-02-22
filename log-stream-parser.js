const { Transform } = require('stream');

class LogStreamParser extends Transform {
    constructor(options = {}) {
        super({ ...options, readableObjectMode: true });
        this._buffer = '';
    }

    _transform(chunk, _encoding, callback) {
        this._buffer += chunk.toString();
        const lines = this._buffer.split('\n');
        this._buffer = lines.pop();

        for (const line of lines) {
            const parsed = this._parseLine(line);
            if (parsed) {
                this.push(parsed);
            }
        }

        callback();
    }

    _flush(callback) {
        if (this._buffer.trim()) {
            const parsed = this._parseLine(this._buffer);
            if (parsed) {
                this.push(parsed);
            }
        }
        callback();
    }

    _parseLine(line) {
        const trimmed = line.trim();
        if (!trimmed) return null;

        const match = trimmed.match(
            /^(\S+)\s+(INFO|WARN|ERROR|DEBUG)\s+userId=(\S+)\s+action=(\S+)/
        );

        if (!match) return null;

        return {
            timestamp: match[1],
            level: match[2],
            userId: match[3],
            action: match[4],
        };
    }
}

module.exports = LogStreamParser;

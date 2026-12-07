import { createReadStream } from 'node:fs';
import { stdin, argv } from 'node:process';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { pathToFileURL } from 'node:url';

/**
 * Base class for Advent of Code solutions.
 *
 * Subclass it, override the event handlers you need and start it with
 * `MySolution.main(import.meta)`:
 *
 *   import { Solution } from '../../solution.mjs';
 *
 *   class Day1 extends Solution {
 *       onStart()          { this.sum = 0; }
 *       onLine(line, n)    { this.sum += Number(line); }
 *       onClose()          { console.log(`P1: ${this.sum}`); }
 *   }
 *
 *   Day1.main(import.meta);
 *
 * Input is read from the file named as the first command line argument, or
 * from stdin if no argument is given:
 *
 *   node context.mjs test.txt
 *   cat input.txt | node context.mjs
 *
 * Handlers may be async; each one is awaited before the next line is read.
 */
export class Solution {
    /** Called once before the first line is read. */
    onStart() { }

    /**
     * Called for every line of input.
     * @param {string} line The line, without line terminator.
     * @param {number} lineNumber Zero-based line index.
     */
    onLine(line, lineNumber) { }

    /** Called once after the last line has been read. */
    onClose() { }

    /**
     * Instantiate the solution and feed it the given input.
     * @param {string | Readable | string[] | undefined} source
     *   A file path, a readable stream, an array of lines, or undefined for
     *   argv[2] / stdin.
     * @param {...any} args Passed on to the subclass constructor.
     * @returns {Promise<Solution>} The instance, after onClose has finished.
     */
    static async run(source, ...args) {
        const solution = new this(...args);
        await solution.consume(source);
        return solution;
    }

    /**
     * Like run(), but only when the calling module is the program entry point.
     * This lets tests import the module without it starting to read stdin.
     * @param {ImportMeta} meta The caller's import.meta.
     */
    static main(meta, ...args) {
        const isMain = meta.main ??
            (argv[1] !== undefined && meta.url === pathToFileURL(argv[1]).href);
        if (!isMain)
            return undefined;
        return this.run(undefined, ...args).catch((err) => {
            console.error(err);
            process.exitCode = 1;
        });
    }

    /** Read the source line by line and dispatch to the handlers. */
    async consume(source) {
        const input = Solution.#openInput(source);
        const lines = createInterface({ input, crlfDelay: Infinity });

        await this.onStart();
        let lineNumber = 0;
        for await (const line of lines)
            await this.onLine(line, lineNumber++);
        await this.onClose();
    }

    static #openInput(source) {
        if (source === undefined)
            source = argv[2];
        if (source === undefined)
            return stdin;
        if (typeof source === 'string')
            return createReadStream(source);
        if (Array.isArray(source))
            return Readable.from([source.join('\n')]);
        return source;
    }
}

import { Solution } from '../../solution.mjs';

class Counter {
    constructor() {
        this.counts = new Map();
    } 

    add(key) {
        let val = this.counts.get(key) ?? 0;
        this.counts.set(key, val + 1);
    }

    sorted(asc = true) {
        let compareFn = (a, b) => a[1] - b[1];
        if (!asc) {
            compareFn = (a, b) => b[1] - a[1];
        }
        return Array.from(this.counts).toSorted(compareFn);
    }
}

class Day1 extends Solution {
    constructor() {
        super();
        this.counter = new Counter();
    }

    onLine(line, n) {
        this.counter.add(parseInt(line));
    }

    onClose() {
        let histogram = this.counter.sorted()
        let top3 = histogram.slice(-3);
        let bottom3 = histogram.slice(0, 3);
        console.log(bottom3, bottom3.reduce((accumulated, key) => accumulated * key[0], 1));
        console.log(top3, top3.reduce((accumulated, key) => accumulated * key[0], 1));
    }
}

Day1.main(import.meta);
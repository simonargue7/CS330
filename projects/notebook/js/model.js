'use strict';

// Back end system. Stores the data in event of a refresh.

class Note {
    constructor(title, color, text, timestamp = new Date().toISOString()) {
        this.title = title;
        this.color = color;
        this.text = text;
        this.timestamp = timestamp;
    }
}


class NoteBook {
    #items;
    #handlers;
    constructor() {
        this.#items = [];
        this.#handlers = [];
    }

    subscribe(f) {
        this.#handlers.push(f);
    }
    publish(msg, obj) {
        for (let f of this.#handlers) {
            f(obj, msg);
        }
    }
    add(note) {
        this.#items.push(note);
        this.#items.sort((a, b) => a.color.localeCompare(b.color));
        this.save(`${note.title} has been added`);
    }
    remove(note) {
        if (!this.#items.includes(note)) {
            throw new Error("Not found");
        }
        this.#items = this.#items.filter((item) => item != note);
        this.save(`${note.title} has been removed`);
    }
    save(message) {
        localStorage.setItem("myNotes", JSON.stringify(this.#items));
        this.load(message);
    }
    load(message) {
        let localNotes = localStorage.getItem("myNotes");
        let parsedNotes = localNotes ? JSON.parse(localNotes) : [];
        this.#items = [];
        for (let note of parsedNotes) {
            this.#items.push(new Note(note.title, note.color, note.text, note.timestamp));
        }
        this.publish(message, this);
    }
    *[Symbol.iterator]() {
        for (let item of this.#items) {
            yield item;
        }
    }
}

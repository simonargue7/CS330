'use strict';


// Updates the page, renders the notes and handles other interface.

"use strict";
class NoteBookView {
    constructor(model) {
        model.subscribe(this.display);
    }
    display(collection, message) {
        let allNotes = document.querySelector("#allNotes");
        allNotes.innerHTML = "";
        for (let note of collection) {
            let noteInfo = document.createElement("div");
            noteInfo.classList.add("note");
            noteInfo.classList.add("notification");
            noteInfo.style.backgroundColor = note.color;

            let noteTitle = document.createElement("h2");
            noteTitle.innerText = note.title;
            noteInfo.appendChild(noteTitle);

            let noteText = document.createElement("p");
            noteText.innerText = note.text;
            noteInfo.appendChild(noteText);

            let noteTimestamp = document.createElement("p");
            noteTimestamp.innerText = `Created at: ${note.timestamp}`;
            noteInfo.appendChild(noteTimestamp);

            let btn = document.createElement("button");
            btn.classList.add("delete");
            btn.classList.add("deleteNote");
            btn.addEventListener("click", function () {
                collection.remove(note);
            });
            noteInfo.appendChild(btn);

            allNotes.appendChild(noteInfo);


        }

    }
}

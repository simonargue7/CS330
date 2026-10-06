'use strict';

// Handles the input from the form and logic for adding a note.

var myNoteBook = new NoteBook();
var myNoteBookView = new NoteBookView(myNoteBook);

function createNote() {
    let failed = 0;
    if (!document.querySelector('#fieldTitle input').value) {
        document.querySelector('#fieldTitle .help').classList.remove('is-hidden');
        failed = 1;
    }
    if (!document.querySelector('#fieldText textarea').value) {
        document.querySelector('#fieldText .help').classList.remove('is-hidden');
        failed = 1;
    }
    if (failed) {
        return;
    }

    const title = document.querySelector('#fieldTitle input').value;
    const color = document.querySelector('#fieldColor select').value;
    const text = document.querySelector('#fieldText textarea').value;
    let note = new Note(title, color, text);
    console.log('Adding note:', note);
    myNoteBook.add(note);
    myNoteBook.sortNotes();

}

window.onload = function () {
    myNoteBook.load("Initialization is complete");
};

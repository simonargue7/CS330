

class Game {
    #title: string;
    #designer: string;
    #year: number;
    #review: string;

    constructor(title: string, designer: string, year: number, review: string) {
        this.#title = title;
        this.#designer = designer;
        this.#year = year;
        this.#review = review;
    }

    get title(): string {
        return this.#title;
    }

    get designer(): string {
        return this.#designer;
    }

    get year(): number {
        return this.#year;
    }

    get review(): string {
        return this.#review;
    }

    toString() {
        return `${this.#title} (${this.#year}) by ${this.#designer}`;
    }


}

class Shelf {
    #items: Array<Game>;

    constructor() {
        this.#items = [];
    }

    add(game: Game) {
        this.#items.push(game);
        console.log(`Added ${game} to shelf`);
        this.save();
    }

    remove(aGame: Game) {
        if (!this.#items.includes(aGame)) {
            throw new Error("Game not found on shelf");

        }
        this.#items = this.#items.filter((item) => item != aGame)
    }

    save() {
        localStorage.setItem("myGames", JSON.stringify(this.#items));
        this.load();
    }

    load() {
        let localGames = localStorage.getItem("myGames");
        let parsedGames = localGames ? JSON.parse(localGames) : [];
        for (let game of parsedGames) {
            this.#items.push(new Game(game.title, game.designer, game.year, game.review));
        }
        console.log(this.#items)
    }

    display() {

    }

    *[Symbol.iterator]() {
        for (let item of this.#items) {
            yield item;
        }
    }
}

var myShelf = new Shelf();

function addGame() {
    let title = (document.querySelector("#titleInput") as HTMLInputElement).value;
    let designer = (document.querySelector("#designerInput") as HTMLInputElement).value;
    let year = parseInt((document.querySelector("#yearInput") as HTMLInputElement).value);
    let review = (document.querySelector("#reviewInput") as HTMLTextAreaElement).value;

    let game = new Game(title, designer, year, review);
    myShelf.add(game);
}

window.onload = function () {
    document.querySelector("#addGameButton")?.addEventListener("click", addGame);
}
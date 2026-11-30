document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("formJokes");

    console.log("Form found:", form);

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const language = document.getElementById("selLang").value;
        const category = document.getElementById("selCat").value;
        const number = document.getElementById("selNum").value;
        const id = document.getElementById("jokeId").value;

        const BASE_URL = "https://fast-jokes-inh3.onrender.com";



        let url;

        if (id !== "") {
            url = `${BASE_URL}/${id}`;
        } else if (number === "all" || number === "") {
            url = `${BASE_URL}/${language}/${category}/all`;
        } else {
            url = `${BASE_URL}/${language}/${category}/${number}`;
        }

        const response = await fetch(url);
        const container = document.getElementById("jokes");

        if (!response.ok) {

            let text;
            if (id !== "") {
                text = `Error: Joke ${id} not found, try an id between 0 and 952`
            } else {
                text = "There are no jokes in the chosen combination of languages and categories"
            }

            const article = document.createElement("article");

            article.textContent = text;
            container.replaceChildren(article);
            return;
        }


        const result = await response.json();

        const jokes = Array.isArray(result)
            ? result
            : Array.isArray(result.jokes)
                ? result.jokes
                : result.joke
                    ? [result.joke]
                    : [result];

        console.log(jokes);
        console.log(jokes[0]);

        if (jokes.length === 0) {
            const article = document.createElement("article");
            article.textContent =
                "There are no jokes in the chosen combination of languages and categories";

            container.replaceChildren(article);
            return;
        }

        container.replaceChildren();

        for (const joke of jokes) {
            const article = document.createElement("article");
            article.textContent =
                typeof joke === "string" ? joke : joke.text;

            container.appendChild(article);
        }

    });
});
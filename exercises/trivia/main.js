"use strict";

const categoryMap = {
    "18": "Science: Computers",
    "20": "Mythology",
    "22": "Geography",
    "23": "History",
};

/**
 * Retrieve questions in the chosen category
 * @returns 
 */
async function getQuestions() {
    const numberInput = document.querySelector("#numberInput");
    const number = Number(numberInput.value);
    const categorySelect = document.querySelector("#categorySelect");
    const category = categorySelect.value;
    const help = document.querySelector("#numberInputField > p.help");

    help.className = "help";
    help.textContent = "";

    if (!numberInput.value) {
        help.classList.add("is-warning");
        help.textContent = "This field is required";
        return;
    }

    if (number < 1 || number > 10 || !Number.isInteger(number)) {
        help.classList.add("is-warning");
        help.textContent = "Enter a number between 1 and 10";
        return;
    }

    try {
        const questionPool = await getData(number, category);
        const questionSection = document.querySelector("#questionsDiv");
        displayQuestion(questionSection, questionPool);
    } catch (error) {
        help.classList.add("is-warning");
        help.textContent = "Unable to load questions";
    }
}

/**
 * Use fetch to retrieve data
 * 
 * @param {*} chosenNumber
 * @param {*} chosenCategory
 * @returns 
 */
async function getData(chosenNumber, chosenCategory) {
    const BASE_URL = "https://opentdb.com/api.php?";
    const params = new URLSearchParams({
        amount: String(chosenNumber),
        category: String(chosenCategory),
        type: "multiple",
    });

    const response = await fetch(`${BASE_URL}${params.toString()}`);

    if (!response.ok) {
        throw new Error("Request failed");
    }

    const data = await response.json();
    return data.results;
}

/**
 * Display the results
 * 
 * @param {*} questionSection
 * @param {*} questionPool
 */
function displayQuestion(questionSection, questionPool) {
    questionSection.innerHTML = "";

    questionPool.forEach((questionData) => {
        const card = document.createElement("article");
        card.className = `card column is-one-third ${questionData.difficulty}`;

        const cardHeader = document.createElement("header");
        cardHeader.className = "card-header";

        const title = document.createElement("p");
        title.className = "card-header-title";
        title.textContent = questionData.question;

        cardHeader.appendChild(title);

        const cardContent = document.createElement("div");
        cardContent.className = "card-content";

        const list = document.createElement("ol");
        const allAnswers = [];
        for (let i = 0; i < questionData.incorrect_answers.length; i++) {
            allAnswers.push(questionData.incorrect_answers[i]);
        }
        allAnswers.push(questionData.correct_answer);
        const shuffledAnswers = shuffle(allAnswers);

        shuffledAnswers.forEach((answer) => {
            const listItem = document.createElement("li");
            listItem.textContent = answer;
            if (answer === questionData.correct_answer) {
                listItem.dataset.correct = "true";
            }
            list.appendChild(listItem);
        });

        cardContent.appendChild(list);

        const footer = document.createElement("footer");
        footer.className = "card-footer";

        const categoryText = document.createElement("p");
        categoryText.className = "card-footer-item";
        categoryText.textContent = categoryMap[questionData.category] || questionData.category;

        const difficultyText = document.createElement("p");
        difficultyText.className = "card-footer-item";
        let difficulty = questionData.difficulty;
        difficulty = difficulty[0].toUpperCase() + difficulty.substring(1);
        difficultyText.textContent = difficulty;

        const revealButton = document.createElement("button");
        revealButton.type = "button";
        revealButton.className = "card-footer-item button is-light is-small";
        revealButton.textContent = "Reveal";

        revealButton.addEventListener("click", () => {
            const answerItems = card.querySelectorAll("li");
            answerItems.forEach((item) => {
                item.classList.remove("correct_answer");
                if (item.textContent === questionData.correct_answer) {
                    item.classList.add("correct_answer");
                }
            });
        });

        const revealContainer = document.createElement("p");
        revealContainer.className = "card-footer-item";
        revealContainer.appendChild(revealButton);

        footer.appendChild(categoryText);
        footer.appendChild(difficultyText);
        footer.appendChild(revealContainer);

        card.appendChild(cardHeader);
        card.appendChild(cardContent);
        card.appendChild(footer);
        questionSection.appendChild(card);
    });
}

function shuffle(array) {
    return array.sort(() => Math.random());
}

document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector("#getQuestionsBtn");
    if (button) {
        button.addEventListener("click", getQuestions);
    }
});

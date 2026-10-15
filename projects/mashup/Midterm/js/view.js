"use strict";

// a weather emoji next to the intro line..
const FACES = {
  sunny: "☀️",
  cloudy: "☁️",
  foggy: "🌫️",
  rainy: "🌧️",
  snowy: "❄️",
  stormy: "⛈️",
};

// everything that shows up on the page..
class View {
  constructor() {
    this.cityInput = document.getElementById("city-input");
    this.searchBtn = document.getElementById("search-btn");
    this.errorMsg = document.getElementById("error-msg");
    this.recentCities = document.getElementById("recent-cities");
    this.hero = document.getElementById("hero");
    this.moodFace = document.getElementById("mood-face");
    this.weatherBox = document.getElementById("weather-box");
    this.nowShowing = document.getElementById("now-showing");
    this.nowShowingText = document.getElementById("now-showing-text");
    this.shuffleBtn = document.getElementById("shuffle-btn");
    this.movieList = document.getElementById("movie-list");
    this.movieDetails = document.getElementById("movie-details");
    this.detailsPoster = document.getElementById("details-poster");
    this.detailsTitle = document.getElementById("details-title");
    this.detailsMeta = document.getElementById("details-meta");
    this.detailsRatings = document.getElementById("details-ratings");
    this.detailsCredits = document.getElementById("details-credits");
    this.detailsWiki = document.getElementById("details-wiki");
    this.saveBtn = document.getElementById("save-btn");
    this.watchlistItems = document.getElementById("watchlist-items");
    this.watchlistCount = document.getElementById("watchlist-count");
    this.audioBtn = document.getElementById("audio-btn");
    this.bindAudioToggle();
    this.weather = null;
    this.sound = null;

    // close the popup with the x, the dark background or escape
    this.movieDetails.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) this.closeMovieDetails();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this.closeMovieDetails();
    });
  }

  bindSearch(handler) {
    this.searchBtn.addEventListener("click", () => handler(this.cityInput.value.trim()));
    this.cityInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") handler(this.cityInput.value.trim());
    });
  }

  bindRecentCity(handler) {
    this.recentCities.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-city]");
      if (chip) handler(chip.dataset.city);
    });
  }

  bindConfirm(handler) {
    this.weatherBox.addEventListener("click", (e) => {
      if (e.target.closest(".confirm-btn")) {
        this.weatherBox.classList.add("is-hidden");
        handler();
      }
    });
  }

  bindShuffle(handler) {
    this.shuffleBtn.addEventListener("click", () => handler());
  }

  bindMovieClick(handler) {
    this.movieList.addEventListener("click", (e) => {
      const card = e.target.closest("[data-movie-index]");
      if (card) handler(Number(card.dataset.movieIndex));
    });
  }

  bindWatchlistToggle(handler) {
    this.saveBtn.addEventListener("click", () => handler());
  }

  bindAudioToggle() {
    this.audioBtn.addEventListener("click", () => this.toggleAudio());
  }

  bindWatchlistOpen(handler) {
    this.watchlistItems.addEventListener("click", (e) => {
      const item = e.target.closest("[data-open-id]");
      if (item) handler(Number(item.dataset.openId));
    });
  }

  bindWatchlistRemove(handler) {
    this.watchlistItems.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove-id]");
      if (btn) handler(Number(btn.dataset.removeId));
    });
  }

  setCityInput(city) {
    this.cityInput.value = city;
  }

  showError(message) {
    this.errorMsg.textContent = message;
  }

  clearError() {
    this.errorMsg.textContent = "";
  }

  setLoading(isLoading) {
    this.searchBtn.classList.toggle("is-loading", isLoading);
  }

  renderRecentCities(cities) {
    this.recentCities.innerHTML = "";
    for (const city of cities) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "tag is-rounded recent-chip";
      chip.dataset.city = city;
      chip.textContent = city;
      this.recentCities.appendChild(chip);
    }
  }

  // weather box
  renderWeather(location, weather, mood) {
    this.weather = this.weatherWord(mood.condition, weather.isDay);
    console.log(this.weather);
    const place = location.state
      ? `${location.name}, ${location.state}, ${location.country}`
      : `${location.name}, ${location.country}`;

    this.weatherBox.innerHTML = `
      <p class="weather-temp">${Math.round(weather.temp)}°F</p>
      <p class="title is-5"></p>
      <p>It's ${this.weatherWord(mood.condition, weather.isDay)} there right now (${weather.isDay ? "day" : "night"}).</p>
      <p>Tonight's genre: <strong>${mood.genreName}</strong></p>
      <button type="button" class="button confirm-btn">Show me movies</button>`;
    this.weatherBox.querySelector(".title").textContent = place;
    this.weatherBox.classList.remove("is-hidden");
  }

  // sky color changes with the weather (see the weather-* classes in style.css)
  setTheme(condition, isDay = true) {
    this.updateAudio();
    this.hero.className = `sky weather-${condition} ${isDay ? "is-day" : "is-night"}`;
    const clearNight = condition === "sunny" && !isDay;
    this.moodFace.textContent = clearNight ? "🌙" : FACES[condition] || "🎬";
  }

  // no sun at night.. a clear night is just "clear"
  weatherWord(condition, isDay) {
    return condition === "sunny" && !isDay ? "clear" : condition;
  }

  renderNowShowing(location, weather, mood) {
    this.nowShowing.classList.remove("is-hidden");
    this.nowShowingText.textContent =
      `${Math.round(weather.temp)}°F and ${this.weatherWord(mood.condition, weather.isDay)} in ${location.name}, so here's some ${mood.genreName.toLowerCase()} from ${location.country} and around the world.`;
  }

  // movie cards
  renderMovies(movies, emptyMessage) {
    this.movieList.innerHTML = "";
    if (movies.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = emptyMessage;
      this.movieList.appendChild(empty);
      return;
    }

    movies.forEach((movie, i) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "movie-card";
      card.dataset.movieIndex = i;
      card.appendChild(this.posterElement(movie));

      const title = document.createElement("p");
      title.className = "movie-title";
      title.textContent = movie.title;
      const meta = document.createElement("p");
      meta.className = "movie-meta";
      meta.textContent = [movie.tmdbRating && `★ ${movie.tmdbRating}`, movie.year].filter(Boolean).join(" · ");

      card.appendChild(title);
      card.appendChild(meta);
      this.movieList.appendChild(card);
    });
  }

  clearMovies() {
    this.movieList.innerHTML = "";
    this.nowShowing.classList.add("is-hidden");
  }

  posterElement(movie) {
    const poster = document.createElement("div");
    poster.className = "poster";
    if (movie.posterUrl) {
      const img = document.createElement("img");
      img.src = movie.posterUrl;
      img.alt = `${movie.title} poster`;
      img.loading = "lazy";
      poster.appendChild(img);
    } else {
      poster.classList.add("no-poster");
      poster.textContent = movie.title;
    }
    return poster;
  }

  // movie popup
  openMovieDetails(movie, isSaved) {
    this.detailsPoster.innerHTML = "";
    this.detailsPoster.appendChild(this.posterElement(movie));
    this.detailsTitle.textContent = movie.title;
    this.detailsMeta.textContent = movie.year;
    this.detailsRatings.textContent = "Loading ratings...";
    this.detailsCredits.textContent = "";
    this.detailsWiki.textContent = "Loading summary...";
    this.setSaved(isSaved);
    this.movieDetails.classList.add("is-active");
    this.movieDetails.querySelector(".modal-content").scrollTop = 0;
  }

  closeMovieDetails() {
    this.movieDetails.classList.remove("is-active");
  }

  renderMovieDetails(movie, ratings) {
    this.detailsMeta.textContent = [movie.year, ratings.rated, ratings.runtime].filter(Boolean).join(", ");

    this.detailsRatings.innerHTML = "";
    this.addRating("IMDb", ratings.imdb && `${ratings.imdb}/10`);
    this.addRating("Rotten Tomatoes", ratings.rottenTomatoes);
    this.addRating("Metacritic", ratings.metacritic);
    this.addRating("TMDB", movie.tmdbRating && `${movie.tmdbRating}/10`);

    const credits = [];
    if (ratings.director) credits.push(`Directed by ${ratings.director}`);
    if (ratings.actors) credits.push(`Starring ${ratings.actors}`);
    this.detailsCredits.textContent = credits.join(". ");
  }

  addRating(label, value) {
    if (!value) return;
    const box = document.createElement("span");
    box.className = "rating";
    const source = document.createElement("span");
    source.className = "rating-source";
    source.textContent = label;
    const score = document.createElement("strong");
    score.textContent = value;
    box.appendChild(source);
    box.appendChild(score);
    this.detailsRatings.appendChild(box);
  }

  // omdb didn't work so we just show the tmdb score
  showRatingsError(movie, message) {
    this.detailsRatings.innerHTML = "";
    this.addRating("TMDB", movie.tmdbRating && `${movie.tmdbRating}/10`);
    const note = document.createElement("p");
    note.className = "help is-danger";
    note.textContent = message;
    this.detailsRatings.appendChild(note);
  }

  renderWikiSummary(wiki) {
    this.detailsWiki.innerHTML = "";
    const text = document.createElement("p");
    if (!wiki) {
      text.textContent = "No Wikipedia summary found for this one.";
      this.detailsWiki.appendChild(text);
      return;
    }
    text.textContent = wiki.summary;
    const link = document.createElement("a");
    link.href = wiki.url;
    link.target = "_blank";
    link.textContent = "Full article on Wikipedia";
    this.detailsWiki.appendChild(text);
    this.detailsWiki.appendChild(link);
  }



  // audio

  toggleAudio() {
    if (this.audioBtn.classList.contains("is-enabled")) {
      this.audioBtn.classList.remove("is-enabled");
      this.audioBtn.classList.add("is-disabled");
      this.audioBtn.textContent = "Audio Disabled";
      console.log("Audio disabled");
      this.sound.pause();
    } else {
      this.audioBtn.classList.remove("is-disabled");
      this.audioBtn.classList.add("is-enabled");
      this.audioBtn.textContent = "Audio Enabled";
      console.log("Audio enabled");
      this.updateAudio();
    }
  }

  updateAudio() {
    if (this.audioBtn.classList.contains("is-enabled")) {
      try {
        this.sound?.pause();
        this.sound = new Audio(`audio/${this.weather}.mp3`);
        console.log(`Playing audio/${this.weather}.mp3`);
        this.sound.loop = true;
        this.sound.volume = 0.5;
        this.sound.play();
      } catch (error) {
        this.sound = new Audio(`audio/clear.mp3`);
        console.log(`Playing audio/clear.mp3`);
        this.sound.loop = true;
        this.sound.volume = 0.5;
        this.sound.play();
      }
    }
  }

  // watchlist
  setSaved(isSaved) {
    this.saveBtn.textContent = isSaved ? "Remove from watchlist" : "Add to watchlist";
    this.saveBtn.classList.toggle("is-saved", isSaved);
  }

  renderWatchlist(list) {
    this.watchlistCount.textContent = list.length;
    this.watchlistItems.innerHTML = "";

    if (list.length === 0) {
      this.watchlistItems.innerHTML = `<li class="watchlist-empty">Nothing saved yet. Open a movie and add it here.</li>`;
      return;
    }

    for (const movie of list) {
      const item = document.createElement("li");
      item.className = "watchlist-item";

      const open = document.createElement("button");
      open.type = "button";
      open.className = "watchlist-open";
      open.dataset.openId = movie.id;
      open.textContent = `${movie.title} (${movie.year})`;

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "delete";
      remove.dataset.removeId = movie.id;
      remove.setAttribute("aria-label", `Remove ${movie.title}`);

      item.appendChild(open);
      item.appendChild(remove);
      this.watchlistItems.appendChild(item);
    }
  }
}

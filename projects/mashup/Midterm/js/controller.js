"use strict";

// connects the model and the view.. handles the clicks
class Controller {
  constructor(model, view) {
    this.model = model;
    this.view = view;

    this.location = null;
    this.weather = null;
    this.mood = null;
    this.page = 1;
    this.currentMovies = [];
    this.selectedMovie = null;
    this.detailsRequest = 0;

    this.view.bindSearch(this.handleSearch.bind(this));
    this.view.bindRecentCity(this.handleSearch.bind(this));
    this.view.bindConfirm(this.handleConfirm.bind(this));
    this.view.bindShuffle(this.handleShuffle.bind(this));
    this.view.bindMovieClick(this.handleMovieClick.bind(this));
    this.view.bindWatchlistToggle(this.handleWatchlistToggle.bind(this));
    this.view.bindWatchlistOpen(this.handleWatchlistOpen.bind(this));
    this.view.bindWatchlistRemove(this.handleWatchlistRemove.bind(this));

    this.view.renderRecentCities(this.model.loadRecentCities());
    this.view.renderWatchlist(this.model.loadWatchlist());

    const lastCity = this.model.loadLastCity();
    if (lastCity) {
      this.view.setCityInput(lastCity);
      this.handleSearch(lastCity);
    }
  }

  // city -> weather -> genre
  async handleSearch(city) {
    if (!city) {
      this.view.showError("Please enter a city.");
      return;
    }
    this.view.setCityInput(city);
    this.view.clearError();
    this.view.setLoading(true);

    try {
      this.location = await this.model.getLocation(city);
      this.weather = await this.model.getWeather(this.location.lat, this.location.lon);
      this.mood = this.model.weatherToGenre(this.weather.code);

      this.model.saveLastCity(city);
      this.model.addRecentCity(this.location.name);
      this.view.renderRecentCities(this.model.loadRecentCities());

      this.view.clearMovies();
      this.view.renderWeather(this.location, this.weather, this.mood);
      this.view.setTheme(this.mood.condition, this.weather.isDay);
    } catch (err) {
      this.view.showError(this.friendly(err));
    } finally {
      this.view.setLoading(false);
    }
  }

  // "failed to fetch" means the internet or the api is down.. say it in normal words
  friendly(err) {
    return err.message === "Failed to fetch" ? "Couldn't connect. Check your internet and try again." : err.message;
  }

  handleConfirm() {
    this.view.renderNowShowing(this.location, this.weather, this.mood);
    this.loadMovies(1);
  }

  // random page so we get different movies each time..
  handleShuffle() {
    let page = this.page;
    while (page === this.page) page = 1 + Math.floor(Math.random() * 10);
    this.loadMovies(page);
  }

  async loadMovies(page) {
    this.page = page;
    this.view.clearError();

    try {
      this.currentMovies = await this.model.getMoviesByGenre(this.mood.genreId, page, this.location.countryCode);
      this.view.renderMovies(this.currentMovies, `No ${this.mood.genreName.toLowerCase()} movies came back. Try Shuffle.`);
    } catch (err) {
      this.view.clearMovies();
      this.view.showError(this.friendly(err));
    }
  }

  handleMovieClick(index) {
    const movie = this.currentMovies[index];
    if (movie) this.openMovie(movie);
  }

  handleWatchlistOpen(movieId) {
    const movie = this.model.loadWatchlist().find((m) => m.id === movieId);
    if (movie) this.openMovie(movie);
  }

  // load the ratings and the wiki summary at the same time..
  openMovie(movie) {
    this.selectedMovie = movie;
    const request = ++this.detailsRequest;
    const isCurrent = () => request === this.detailsRequest;
    this.view.openMovieDetails(movie, this.model.isInWatchlist(movie.id));

    this.model.getImdbId(movie.id)
      .catch(() => null)
      .then((imdbId) => this.model.getMovieRatings(movie.title, movie.year, imdbId))
      .then((ratings) => isCurrent() && this.view.renderMovieDetails(movie, ratings))
      .catch((err) => isCurrent() && this.view.showRatingsError(movie, err.message));

    this.model.getWikiSummary(movie.title, movie.year)
      .then((wiki) => isCurrent() && this.view.renderWikiSummary(wiki))
      .catch(() => isCurrent() && this.view.renderWikiSummary(null));
  }

  handleWatchlistToggle() {
    if (!this.selectedMovie) return;
    const saved = this.model.toggleWatchlist(this.selectedMovie);
    this.view.setSaved(saved);
    this.view.renderWatchlist(this.model.loadWatchlist());
  }

  handleWatchlistRemove(movieId) {
    this.model.removeFromWatchlist(movieId);
    this.view.renderWatchlist(this.model.loadWatchlist());
    if (this.selectedMovie && this.selectedMovie.id === movieId) this.view.setSaved(false);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new Controller(new Model(), new View());
});

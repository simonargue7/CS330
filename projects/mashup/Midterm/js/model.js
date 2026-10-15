"use strict";

// all the api calls and the local storage stuff..
const MOODS = {
  sunny: { genreId: 12, genreName: "Adventure" },
  cloudy: { genreId: 35, genreName: "Comedy" },
  foggy: { genreId: 9648, genreName: "Mystery" },
  rainy: { genreId: 18, genreName: "Drama" },
  snowy: { genreId: 10751, genreName: "Family" },
  stormy: { genreId: 53, genreName: "Thriller" },
};

class Model {
  constructor() {
    const config = window.CONFIG || {};
    this.TMDB_TOKEN = config.TMDB_TOKEN || "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIyZjQ5MTc5MTE3ODc2MTVlYjc0N2M5ZGYyMGYyNmU4MiIsIm5iZiI6MTc5MTQ4MzMyNC4yMDcsInN1YiI6IjZhYzdkZGJjZWUyMTY4MTE4Mjc5NzQwYSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.TtTQZXJyi7PMPzME1zjozGrO9YH_BPZbTj-Slz9hoRE";
    this.OMDB_KEY = config.OMDB_KEY || "52abd180";

    this.LAST_CITY_KEY = "movieNightLastCity";
    this.RECENT_CITIES_KEY = "movieNightRecentCities";
    this.WATCHLIST_KEY = "movieNightWatchlist";
  }

  // weather from open-meteo
  async getLocation(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Geocoding failed (${response.status})`);
    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      throw new Error(`Couldn't find a city called "${city}"`);
    }
    const r = data.results[0];
    return {
      name: r.name,
      state: r.admin1,
      country: r.country,
      countryCode: r.country_code,
      lat: r.latitude,
      lon: r.longitude,
    };
  }

  async getWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=weather_code,temperature_2m,is_day&temperature_unit=fahrenheit`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Weather lookup failed (${response.status})`);
    const data = await response.json();

    return {
      code: data.current.weather_code,
      temp: data.current.temperature_2m,
      isDay: data.current.is_day === 1,
    };
  }

  // weather code to genre.. the codes are from the open-meteo docs
  weatherToGenre(code) {
    if (code <= 1) return this.moodFor("sunny");
    if (code <= 3) return this.moodFor("cloudy");
    if (code === 45 || code === 48) return this.moodFor("foggy");
    if (code >= 51 && code <= 67) return this.moodFor("rainy");
    if (code >= 71 && code <= 77) return this.moodFor("snowy");
    if (code >= 80 && code <= 82) return this.moodFor("rainy");
    if (code === 85 || code === 86) return this.moodFor("snowy");
    if (code >= 95) return this.moodFor("stormy");
    return { condition: "unknown", genreId: 35, genreName: "Comedy" };
  }

  moodFor(condition) {
    return { condition, ...MOODS[condition] };
  }

  // movies from tmdb
  async tmdb(path, params = {}) {
    if (!this.TMDB_TOKEN) {
      throw new Error("Missing TMDB key. Copy js/config.example.js to js/config.js and add your key.");
    }
    const url = new URL(`https://api.themoviedb.org/3${path}`);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);

    const headers = { accept: "application/json" };
    if (this.TMDB_TOKEN.length > 40) {
      headers.Authorization = `Bearer ${this.TMDB_TOKEN}`;
    } else {
      url.searchParams.set("api_key", this.TMDB_TOKEN);
    }

    const response = await fetch(url, { headers });
    if (response.status === 401) throw new Error("TMDB rejected the key. Check js/config.js.");
    if (!response.ok) throw new Error(`TMDB request failed (${response.status})`);
    return response.json();
  }

  // half from that country, half popular everywhere.. mixed together
  async getMoviesByGenre(genreId, page = 1, countryCode = null) {
    const params = {
      with_genres: genreId,
      sort_by: "popularity.desc",
      "vote_count.gte": 300,
      include_adult: false,
      language: "en-US",
      page,
    };
    const everywhere = this.tmdb("/discover/movie", params);
    const local = countryCode
      ? this.tmdb("/discover/movie", { ...params, with_origin_country: countryCode, "vote_count.gte": 20 })
        .catch(() => ({ results: [] }))
      : { results: [] };
    const [all, fromCountry] = await Promise.all([everywhere, local]);

    const mixed = [];
    const seen = new Set();
    for (let i = 0; i < 20; i++) {
      for (const m of [fromCountry.results[i], all.results[i]]) {
        if (m && !seen.has(m.id)) {
          seen.add(m.id);
          mixed.push(this.toMovie(m));
        }
      }
    }
    return mixed.slice(0, 20);
  }

  toMovie(m) {
    return {
      id: m.id,
      title: m.title,
      year: m.release_date ? m.release_date.slice(0, 4) : "",
      posterUrl: m.poster_path ? `https://image.tmdb.org/t/p/w342${m.poster_path}` : null,
      overview: m.overview,
      tmdbRating: m.vote_average ? m.vote_average.toFixed(1) : null,
    };
  }

  async getImdbId(tmdbId) {
    const data = await this.tmdb(`/movie/${tmdbId}/external_ids`);
    return data.imdb_id || null;
  }

  // ratings from omdb
  async getMovieRatings(title, year, imdbId = null) {
    if (!this.OMDB_KEY) {
      throw new Error("Missing OMDb key. Add it to js/config.js.");
    }
    const params = new URLSearchParams({ apikey: this.OMDB_KEY });
    if (imdbId) {
      params.set("i", imdbId);
    } else {
      params.set("t", title);
      if (year) params.set("y", year);
    }

    const response = await fetch(`https://www.omdbapi.com/?${params}`);
    if (!response.ok) throw new Error(`OMDb request failed (${response.status})`);
    const data = await response.json();
    if (data.Response === "False") throw new Error(data.Error || "OMDb couldn't find this movie");

    const clean = (value) => (value && value !== "N/A" ? value : null);
    const ratingFrom = (source) => {
      const found = (data.Ratings || []).find((r) => r.Source === source);
      return found ? found.Value : null;
    };

    return {
      imdb: clean(data.imdbRating),
      rottenTomatoes: ratingFrom("Rotten Tomatoes"),
      metacritic: clean(data.Metascore),
      rated: clean(data.Rated),
      runtime: clean(data.Runtime),
      director: clean(data.Director),
      actors: clean(data.Actors),
      imdbId: clean(data.imdbID),
    };
  }

  // short summary from wikipedia
  async getWikiSummary(title, year) {
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      origin: "*",
      generator: "search",
      gsrsearch: `${title} ${year} film`,
      gsrlimit: 1,
      prop: "extracts|info",
      exintro: 1,
      explaintext: 1,
      exsentences: 4,
      inprop: "url",
    });

    const response = await fetch(`https://en.wikipedia.org/w/api.php?${params}`);
    if (!response.ok) throw new Error(`Wikipedia request failed (${response.status})`);
    const data = await response.json();
    if (!data.query) return null;

    const page = Object.values(data.query.pages)[0];
    if (!page.extract) return null;
    return { title: page.title, summary: page.extract, url: page.fullurl };
  }

  // local storage
  loadJSON(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  }

  saveLastCity(city) {
    localStorage.setItem(this.LAST_CITY_KEY, city);
  }

  loadLastCity() {
    return localStorage.getItem(this.LAST_CITY_KEY);
  }

  addRecentCity(city) {
    const recent = this.loadRecentCities().filter((c) => c.toLowerCase() !== city.toLowerCase());
    recent.unshift(city);
    localStorage.setItem(this.RECENT_CITIES_KEY, JSON.stringify(recent.slice(0, 5)));
  }

  loadRecentCities() {
    return this.loadJSON(this.RECENT_CITIES_KEY, []);
  }

  loadWatchlist() {
    return this.loadJSON(this.WATCHLIST_KEY, []);
  }

  isInWatchlist(movieId) {
    return this.loadWatchlist().some((m) => m.id === movieId);
  }

  toggleWatchlist(movie) {
    let list = this.loadWatchlist();
    const saved = list.some((m) => m.id === movie.id);
    if (saved) {
      list = list.filter((m) => m.id !== movie.id);
    } else {
      const { id, title, year, posterUrl, overview, tmdbRating } = movie;
      list.unshift({ id, title, year, posterUrl, overview, tmdbRating });
    }
    localStorage.setItem(this.WATCHLIST_KEY, JSON.stringify(list));
    return !saved;
  }

  removeFromWatchlist(movieId) {
    const list = this.loadWatchlist().filter((m) => m.id !== movieId);
    localStorage.setItem(this.WATCHLIST_KEY, JSON.stringify(list));
  }

}

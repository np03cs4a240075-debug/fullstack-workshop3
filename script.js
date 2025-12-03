const API_URL = 'http://localhost:3000/movies';

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

let allMovies = [];

// Render movies
function renderMovies(moviesToDisplay) {
  movieListDiv.innerHTML = '';
  if (!moviesToDisplay.length) {
    movieListDiv.innerHTML = '<p>No movies found matching your criteria.</p>';
    return;
  }

  moviesToDisplay.forEach(movie => {
    const item = document.createElement('div');
    item.className = 'movie-item';

    const info = document.createElement('p');
    info.innerHTML = `<strong>${movie.title}</strong> (${movie.year}) - ${movie.genre}`;
    item.appendChild(info);

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.dataset.id = movie.id;
    editBtn.addEventListener('click', () =>
      editMoviePrompt(movie.id, movie.title, movie.year, movie.genre)
    );

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.style.marginLeft = '8px';
    delBtn.dataset.id = movie.id;
    delBtn.addEventListener('click', () => deleteMovie(movie.id));

    item.appendChild(editBtn);
    item.appendChild(delBtn);

    movieListDiv.appendChild(item);
  });
}

// Fetch all movies (READ)
function fetchMovies() {
  fetch(API_URL)
    .then(r => r.json())
    .then(movies => {
      allMovies = movies;
      renderMovies(allMovies);
    })
    .catch(err => console.error('Error fetching movies:', err));
}

// Search filter
searchInput.addEventListener('input', function () {
  const searchTerm = this.value.trim().toLowerCase();
  if (!searchTerm) {
    renderMovies(allMovies);
    return;
  }
  const filtered = allMovies.filter(m => {
    const titleMatch = m.title.toLowerCase().includes(searchTerm);
    const genreMatch = (m.genre || '').toLowerCase().includes(searchTerm);
    return titleMatch || genreMatch;
  });
  renderMovies(filtered);
});

// Create (POST)
form.addEventListener('submit', function (e) {
  e.preventDefault();
  const newMovie = {
    title: document.getElementById('title').value.trim(),
    genre: document.getElementById('genre').value.trim(),
    year: parseInt(document.getElementById('year').value, 10)
  };

  if (!newMovie.title || !newMovie.year) {
    alert('Please provide title and year.');
    return;
  }

  fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newMovie)
  })
    .then(res => {
      if (!res.ok) throw new Error('Failed to add movie');
      return res.json();
    })
    .then(() => {
      form.reset();
      fetchMovies();
    })
    .catch(err => console.error('Error adding movie:', err));
});

// Edit prompt + update (PUT)
function editMoviePrompt(id, currentTitle, currentYear, currentGenre) {
  const newTitle = prompt('Enter new Title:', currentTitle);
  if (newTitle === null) return; // user cancelled
  const newYearStr = prompt('Enter new Year:', currentYear);
  if (newYearStr === null) return;
  const newGenre = prompt('Enter new Genre:', currentGenre);
  if (newGenre === null) return;

  const updated = {
    id,
    title: newTitle.trim(),
    year: parseInt(newYearStr, 10),
    genre: newGenre.trim()
  };

  if (!updated.title || !updated.year) {
    alert('Title and Year are required.');
    return;
  }

  updateMovie(id, updated);
}

function updateMovie(movieId, updatedMovieData) {
  fetch(`${API_URL}/${movieId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedMovieData)
  })
    .then(res => {
      if (!res.ok) throw new Error('Failed to update movie');
      return res.json();
    })
    .then(() => fetchMovies())
    .catch(err => console.error('Error updating movie:', err));
}

// Delete (DELETE)
function deleteMovie(movieId) {
  if (!confirm('Are you sure you want to delete this movie?')) return;
  fetch(`${API_URL}/${movieId}`, { method: 'DELETE' })
    .then(res => {
      if (!res.ok) throw new Error('Failed to delete movie');
      fetchMovies();
    })
    .catch(err => console.error('Error deleting movie:', err));
}

// Initial load
fetchMovies();

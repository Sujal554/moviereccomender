const API_KEY = 'ec6af5b4';
const BASE_URL = 'https://www.omdbapi.com/';

// DOM Elements
const moodButtons = document.querySelectorAll('.mood-btn');
const root = document.documentElement;
const currentMoodDisplay = document.getElementById('currentMoodDisplay');
const recommendationHeader = document.getElementById('recommendationHeader');
const moviesGrid = document.getElementById('moviesGrid');
const loadingIndicator = document.getElementById('loadingIndicator');

const searchInput = document.getElementById('searchInput');
const searchSection = document.getElementById('searchSection');
const homeSection = document.getElementById('homeSection');
const watchlistSection = document.getElementById('watchlistSection');
const searchResultsGrid = document.getElementById('searchResultsGrid');
const searchQueryDisplay = document.getElementById('searchQueryDisplay');

const homeBtn = document.getElementById('homeBtn');
const watchlistBtn = document.getElementById('watchlistBtn');
const watchlistCount = document.getElementById('watchlistCount');
const watchlistGrid = document.getElementById('watchlistGrid');
const emptyWatchlist = document.getElementById('emptyWatchlist');

const recentlyViewedGrid = document.getElementById('recentlyViewedGrid');
const recentHeader = document.getElementById('recentHeader');

const movieModal = document.getElementById('movieModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const modalBody = document.getElementById('modalBody');

// State
let watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];
let recentlyViewed = JSON.parse(localStorage.getItem('recentlyViewed')) || [];

// Mood Configuration
const moodConfig = {
    Happy: {
        keywords: ['comedy', 'laugh', 'funny', 'joy'],
        explanations: ["A lighthearted comedy to keep you smiling.", "Perfect for a good laugh.", "Uplifting and full of joy."]
    },
    Sad: {
        keywords: ['drama', 'sad', 'tear', 'tragedy'],
        explanations: ["An emotional journey to match your feelings.", "A poignant drama that resonates deeply.", "A moving story for quiet moments."]
    },
    Romantic: {
        keywords: ['love', 'romance', 'wedding', 'heart'],
        explanations: ["A beautiful love story to sweep you off your feet.", "Perfect for the romantic at heart.", "A tale of passion and connection."]
    },
    Horror: {
        keywords: ['horror', 'scary', 'ghost', 'dark'],
        explanations: ["Thrilling and terrifying, just what you asked for.", "Keep the lights on for this one.", "A dark, suspenseful nightmare."]
    },
    Chill: {
        keywords: ['relax', 'calm', 'peace', 'nature'],
        explanations: ["A relaxing watch to help you unwind.", "Smooth, calm, and visually pleasing.", "Perfect for a laid-back evening."]
    },
    Nostalgic: {
        keywords: ['retro', 'memory', 'classic', 'old'],
        explanations: ["A blast from the past.", "Bringing back those fond memories.", "A classic that never gets old."]
    },
    Motivated: {
        keywords: ['hero', 'success', 'champion', 'fight'],
        explanations: ["An inspiring tale of triumph.", "Get ready to conquer the world.", "A story of perseverance and victory."]
    },
    Excited: {
        keywords: ['action', 'fast', 'adventure', 'thrill'],
        explanations: ["High-octane action to get your blood pumping.", "An edge-of-your-seat thrill ride.", "Fast-paced and incredibly engaging."]
    }
};

// Initialize
function init() {
    updateWatchlistCount();
    renderRecentlyViewed();
    setupEventListeners();
}

// Event Listeners
function setupEventListeners() {
    moodButtons.forEach(btn => {
        btn.addEventListener('click', () => handleMoodSelection(btn));
    });

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && searchInput.value.trim()) {
            performSearch(searchInput.value.trim());
        }
    });

    homeBtn.addEventListener('click', () => switchView('home'));
    watchlistBtn.addEventListener('click', () => switchView('watchlist'));

    closeModalBtn.addEventListener('click', () => {
        movieModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    });

    movieModal.addEventListener('click', (e) => {
        if (e.target === movieModal) {
            movieModal.classList.add('hidden');
            document.body.style.overflow = 'auto';
        }
    });
}

// UI Navigation
function switchView(view) {
    homeSection.classList.add('hidden');
    searchSection.classList.add('hidden');
    watchlistSection.classList.add('hidden');
    
    homeBtn.classList.remove('active');
    watchlistBtn.classList.remove('active');

    if (view === 'home') {
        homeSection.classList.remove('hidden');
        homeBtn.classList.add('active');
        renderRecentlyViewed();
    } else if (view === 'watchlist') {
        watchlistSection.classList.remove('hidden');
        watchlistBtn.classList.add('active');
        renderWatchlist();
    } else if (view === 'search') {
        searchSection.classList.remove('hidden');
    }
}

// Mood Handling
async function handleMoodSelection(selectedBtn) {
    moodButtons.forEach(btn => btn.classList.remove('active'));
    selectedBtn.classList.add('active');

    const mood = selectedBtn.dataset.mood;
    const color = selectedBtn.dataset.color;

    // Update Theme
    root.style.setProperty('--theme-color', color);
    const rgb = hexToRgb(color);
    if(rgb) {
        root.style.setProperty('--theme-color-glow', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.4)`);
    }

    currentMoodDisplay.textContent = mood;
    recommendationHeader.classList.remove('hidden');
    
    moviesGrid.innerHTML = '';
    loadingIndicator.classList.remove('hidden');

    await fetchMoviesByMood(mood);
}

// API Calls
async function fetchMoviesByMood(mood) {
    try {
        const config = moodConfig[mood];
        // Pick a random keyword to provide variety
        const keyword = config.keywords[Math.floor(Math.random() * config.keywords.length)];
        
        const response = await fetch(`${BASE_URL}?s=${keyword}&type=movie&apikey=${API_KEY}`);
        const data = await response.json();

        loadingIndicator.classList.add('hidden');

        if (data.Response === "True") {
            renderMovies(data.Search, moviesGrid, mood);
        } else {
            moviesGrid.innerHTML = `<p class="empty-state">Unable to find movies for this mood right now. Please try again.</p>`;
        }
    } catch (error) {
        loadingIndicator.classList.add('hidden');
        moviesGrid.innerHTML = `<p class="empty-state">An error occurred. Please check your connection.</p>`;
    }
}

async function performSearch(query) {
    switchView('search');
    searchQueryDisplay.textContent = query;
    searchResultsGrid.innerHTML = '';
    document.getElementById('emptySearch').classList.add('hidden');
    
    try {
        const response = await fetch(`${BASE_URL}?s=${encodeURIComponent(query)}&type=movie&apikey=${API_KEY}`);
        const data = await response.json();

        if (data.Response === "True") {
            renderMovies(data.Search, searchResultsGrid);
        } else {
            document.getElementById('emptySearch').classList.remove('hidden');
        }
    } catch (error) {
        searchResultsGrid.innerHTML = `<p class="empty-state">An error occurred during search.</p>`;
    }
}

async function fetchMovieDetails(id) {
    try {
        const response = await fetch(`${BASE_URL}?i=${id}&plot=full&apikey=${API_KEY}`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching details:", error);
        return null;
    }
}

// Rendering
function renderMovies(movies, container, moodContext = null) {
    container.innerHTML = '';
    
    // Limit to 8 movies for clean grid
    const moviesToShow = movies.slice(0, 8);

    moviesToShow.forEach(movie => {
        if (movie.Poster === "N/A") return; // Skip movies without posters

        const card = document.createElement('div');
        card.className = 'movie-card';
        
        let aiText = '';
        let matchPercent = '';
        if (moodContext) {
            const expList = moodConfig[moodContext].explanations;
            aiText = expList[Math.floor(Math.random() * expList.length)];
            matchPercent = `${Math.floor(Math.random() * 15) + 85}% Match`;
        }

        card.innerHTML = `
            <div class="poster-container">
                <img src="${movie.Poster}" alt="${movie.Title}" loading="lazy">
                <div class="overlay">
                    <button class="view-btn" onclick="openMovieDetails('${movie.imdbID}')">View Details</button>
                </div>
            </div>
            <div class="movie-info">
                <h3 class="movie-title" title="${movie.Title}">${movie.Title}</h3>
                <div class="movie-meta">
                    <span>${movie.Year}</span>
                    ${matchPercent ? `<span style="color: var(--theme-color); font-weight: 600;">${matchPercent}</span>` : ''}
                </div>
                ${aiText ? `<div class="ai-explanation">🤖 ${aiText}</div>` : ''}
            </div>
        `;
        container.appendChild(card);
    });
}

// Modal & Details
async function openMovieDetails(id) {
    // Show loading state in modal
    modalBody.innerHTML = `<div class="spinner"></div>`;
    movieModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    const movie = await fetchMovieDetails(id);
    if (!movie) {
        modalBody.innerHTML = `<p>Error loading details.</p>`;
        return;
    }

    addToRecentlyViewed(movie);

    const isInWatchlist = watchlist.some(m => m.imdbID === movie.imdbID);
    const watchlistBtnText = isInWatchlist ? '<i class="fa-solid fa-check"></i> In Watchlist' : '<i class="fa-solid fa-plus"></i> Add to Watchlist';
    const watchlistBtnClass = isInWatchlist ? 'btn-secondary' : 'btn-primary';

    const genresHtml = movie.Genre.split(', ').map(g => `<span class="genre-tag">${g}</span>`).join('');

    modalBody.innerHTML = `
        <img src="${movie.Poster !== "N/A" ? movie.Poster : ''}" alt="${movie.Title}" class="modal-poster">
        <div class="modal-info">
            <h2 class="modal-title">${movie.Title}</h2>
            <div class="modal-meta">
                <span><i class="fa-solid fa-star" style="color: gold;"></i> ${movie.imdbRating}</span>
                <span><i class="fa-regular fa-clock"></i> ${movie.Runtime}</span>
                <span><i class="fa-regular fa-calendar"></i> ${movie.Year}</span>
                <span><i class="fa-solid fa-users"></i> ${movie.Rated}</span>
            </div>
            <div class="genre-tags">
                ${genresHtml}
            </div>
            <div class="modal-plot">
                ${movie.Plot !== "N/A" ? movie.Plot : 'No description available.'}
            </div>
            <div class="action-buttons">
                <button class="${watchlistBtnClass}" id="modalWatchlistBtn" onclick='toggleWatchlist(${JSON.stringify(movie).replace(/'/g, "&#39;")})'>
                    ${watchlistBtnText}
                </button>
            </div>
        </div>
    `;
}

// Watchlist Logic
function toggleWatchlist(movie) {
    const index = watchlist.findIndex(m => m.imdbID === movie.imdbID);
    const btn = document.getElementById('modalWatchlistBtn');
    
    if (index > -1) {
        watchlist.splice(index, 1);
        if(btn) {
            btn.className = 'btn-primary';
            btn.innerHTML = '<i class="fa-solid fa-plus"></i> Add to Watchlist';
        }
    } else {
        watchlist.push({
            imdbID: movie.imdbID,
            Title: movie.Title,
            Poster: movie.Poster,
            Year: movie.Year
        });
        if(btn) {
            btn.className = 'btn-secondary';
            btn.innerHTML = '<i class="fa-solid fa-check"></i> In Watchlist';
        }
    }

    localStorage.setItem('watchlist', JSON.stringify(watchlist));
    updateWatchlistCount();
    if (!watchlistSection.classList.contains('hidden')) {
        renderWatchlist();
    }
}

function updateWatchlistCount() {
    watchlistCount.textContent = watchlist.length;
}

function renderWatchlist() {
    watchlistGrid.innerHTML = '';
    if (watchlist.length === 0) {
        emptyWatchlist.classList.remove('hidden');
    } else {
        emptyWatchlist.classList.add('hidden');
        renderMovies(watchlist, watchlistGrid);
    }
}

// Recently Viewed
function addToRecentlyViewed(movie) {
    const miniMovie = {
        imdbID: movie.imdbID,
        Title: movie.Title,
        Poster: movie.Poster,
        Year: movie.Year
    };

    recentlyViewed = recentlyViewed.filter(m => m.imdbID !== movie.imdbID);
    recentlyViewed.unshift(miniMovie);
    
    if (recentlyViewed.length > 10) {
        recentlyViewed.pop();
    }

    localStorage.setItem('recentlyViewed', JSON.stringify(recentlyViewed));
    
    if (!homeSection.classList.contains('hidden')) {
        renderRecentlyViewed();
    }
}

function renderRecentlyViewed() {
    if (recentlyViewed.length === 0) {
        recentHeader.classList.add('hidden');
        recentlyViewedGrid.classList.add('hidden');
    } else {
        recentHeader.classList.remove('hidden');
        recentlyViewedGrid.classList.remove('hidden');
        renderMovies(recentlyViewed, recentlyViewedGrid);
    }
}

// Utility
function hexToRgb(hex) {
    var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

// Start
init();

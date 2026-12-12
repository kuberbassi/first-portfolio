// ===================================
// Global Portfolio Interactivity & Logic
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    const year = new Date().getFullYear();
    document.querySelectorAll('.copyright-year').forEach(el => { el.textContent = year <= 2025 ? '2025' : `2025-${String(year).slice(-2)}`; });
    initTheme();
    initNavigation();
    initActiveNavLinks();
    initHeroParallax();
    initGithubProjects();
});

/* ===================================
   Theme Management (Persisted via LocalStorage)
=================================== */
function initTheme() {
    const themeToggleBtn = document.querySelector('.theme-toggle');
    const savedTheme = localStorage.getItem('portfolio-theme');
    
    // Default to dark mode if saved or system prefers dark
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.body.classList.add('dark-mode');
    } else if (savedTheme === 'light') {
        document.body.classList.remove('dark-mode');
    }

    if (themeToggleBtn) {
        const syncIcon = () => { const dark = document.body.classList.contains('dark-mode'); const icon = themeToggleBtn.querySelector('i'); if (icon) icon.className = dark ? 'ph ph-sun' : 'ph ph-moon'; themeToggleBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode'); };
        syncIcon();
        themeToggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const isDark = document.body.classList.contains('dark-mode');
            localStorage.setItem('portfolio-theme', isDark ? 'dark' : 'light');
            syncIcon();
        });
    }
}

/* ===================================
   Mobile Navigation & Dropdown
=================================== */
function initNavigation() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        const mobile = window.matchMedia('(max-width: 768px)');
        const setOpen = (open) => {
            navLinks.classList.toggle('show', open);
            menuToggle.setAttribute('aria-expanded', String(open));
            menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
            navLinks.inert = mobile.matches && !open;
            const icon = menuToggle.querySelector('i');
            if (icon) icon.className = open ? 'ph ph-x' : 'ph ph-list';
        };
        setOpen(false);
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            setOpen(!navLinks.classList.contains('show'));
        });

        document.addEventListener('click', (e) => {
            if (navLinks.classList.contains('show') && !navLinks.contains(e.target) && e.target !== menuToggle) {
                setOpen(false);
            }
        });

        navLinks.addEventListener('click', (e) => {
            if (e.target.tagName === 'A') {
                setOpen(false);
            }
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('show')) { setOpen(false); menuToggle.focus(); }
        });
        mobile.addEventListener('change', () => setOpen(false));
    }
}

/* ===================================
   Active Navigation Indicator
=================================== */
function initActiveNavLinks() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navItems = document.querySelectorAll('.nav-links a');

    navItems.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath || (currentPath === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

/* ===================================
   3D Parallax & Depth Effect on Hero
=================================== */
function initHeroParallax() {
    const hero = document.getElementById('hero');
    const heroImg = document.getElementById('hero-img');
    const heroBold = document.getElementById('hero-bold');
    const heroOutline = document.getElementById('hero-outline');

    if (!hero || !heroImg || window.innerWidth < 768) return;

    hero.addEventListener('mousemove', (e) => {
        const rect = hero.getBoundingClientRect();
        const mouseX = e.clientX - rect.left - rect.width / 2;
        const mouseY = e.clientY - rect.top - rect.height / 2;

        const tiltX = (mouseY / rect.height) * 12;
        const tiltY = -(mouseX / rect.width) * 12;

        heroImg.style.transform = `translate(-50%, -42%) translate3d(${tiltY * 1.5}px, ${tiltX * 1.5}px, 20px)`;
        if (heroBold) heroBold.style.transform = `translate3d(${tiltY * -0.8}px, ${tiltX * -0.8}px, 0)`;
        if (heroOutline) heroOutline.style.transform = `translate3d(${tiltY * -1.2}px, ${tiltX * -1.2}px, 0)`;
    });

    hero.addEventListener('mouseleave', () => {
        heroImg.style.transform = `translate(-50%, -42%) translate3d(0, 0, 0)`;
        if (heroBold) heroBold.style.transform = `translate3d(0, 0, 0)`;
        if (heroOutline) heroOutline.style.transform = `translate3d(0, 0, 0)`;
    });
}

/* ===================================
   GitHub Projects Loader & Search Filter
=================================== */
function initGithubProjects() {
    const projectsContainer = document.getElementById("github-projects");
    const searchInput = document.getElementById("project-search");
    if (!projectsContainer) return;

    const username = "kuberbassi";
    let allRepos = [];

    projectsContainer.innerHTML = `
        <div class="loading-spinner">
            <div class="spinner"></div>
            <p>Fetching latest repositories from GitHub...</p>
        </div>
    `;

    fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=30`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(repos => {
            allRepos = repos.filter(repo => !repo.fork);
            if (allRepos.length === 0) allRepos = repos;

            renderRepos(allRepos);

            if (searchInput) {
                searchInput.addEventListener('input', (e) => {
                    const query = e.target.value.toLowerCase().trim();
                    const filtered = allRepos.filter(repo => 
                        repo.name.toLowerCase().includes(query) || 
                        (repo.description && repo.description.toLowerCase().includes(query)) ||
                        (repo.language && repo.language.toLowerCase().includes(query))
                    );
                    renderRepos(filtered);
                });
            }
        })
        .catch(error => {
            console.error("Error fetching GitHub repos:", error);
            projectsContainer.innerHTML = `
                <div class="error-card">
                    <p>Unable to load repositories from GitHub.</p>
                    <a href="https://github.com/${username}" target="_blank" rel="noopener" class="btn dark">View on GitHub</a>
                </div>
            `;
        });

    function renderRepos(repos) {
        if (repos.length === 0) {
            projectsContainer.innerHTML = `<p class="no-results">No matching projects found.</p>`;
            return;
        }

        projectsContainer.innerHTML = repos.map(repo => `
            <div class="project-card">
                <div class="card-header">
                    <h3><a href="${repo.html_url}" target="_blank" rel="noopener">${escapeHtml(repo.name)}</a></h3>
                    ${repo.language ? `<span class="lang-badge">${escapeHtml(repo.language)}</span>` : ''}
                </div>
                <p class="project-desc">${escapeHtml(repo.description || "Personal project and codebase repository.")}</p>
                <div class="card-footer">
                    <span class="stat" aria-label="${repo.stargazers_count} stars"><i class="ph ph-star" aria-hidden="true"></i> ${repo.stargazers_count} stars</span>
                    <span class="stat" aria-label="${repo.forks_count} forks"><i class="ph ph-git-fork" aria-hidden="true"></i> ${repo.forks_count} forks</span>
                    <a href="${repo.html_url}" target="_blank" rel="noopener" class="repo-link">Source &rarr;</a>
                </div>
            </div>
        `).join('');
    }
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

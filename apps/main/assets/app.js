// Unpoly configuration
up.link.config.followSelectors.push('a[href]');
up.link.config.preloadSelectors.push('a[href^="/"]');
up.fragment.config.mainTargets = ['[up-main]', 'main', 'body'];
up.form.config.submitSelectors.push('form:not([up-submit="false"])');
up.link.config.noFollowSelectors.push('a[href^="http"]');

// API helper
async function api(path, data) {
    const res = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return res.json();
}

// Star rating helper
function renderStars(rating) {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

// Time formatting
function formatTime(minutes) {
    if (minutes < 60) return minutes + ' min';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hrs + ' hr' + (mins > 0 ? ' ' + mins + ' min' : '');
}

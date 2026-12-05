const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

const response = await fetch(url, {
    method: method,
    credentials: 'same-origin',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-CSRF-TOKEN': csrfToken,
    },
    body: body ? JSON.stringify(body) : undefined,
});

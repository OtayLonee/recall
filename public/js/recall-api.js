function getCookieValue(name) {
    const match = document.cookie
        .split('; ')
        .find(row => row.startsWith(name + '='));
    return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : '';
}

async function recallRequest(url, body = {}) {
    try {
        const form = body instanceof FormData;
        const xsrfToken = getCookieValue('XSRF-TOKEN');
        const metaToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

        const headers = {
            'Accept': 'application/json',
            ...(xsrfToken
                ? { 'X-XSRF-TOKEN': xsrfToken }
                : { 'X-CSRF-TOKEN': metaToken })
        };

        if (!form) {
            headers['Content-Type'] = 'application/json';
        }

        const response = await fetch(url, {
            method: 'POST',
            headers,
            credentials: 'same-origin',
            body: form ? body : JSON.stringify(body)
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                data: null,
                error: {
                    message: data.message || 'Request failed',
                    context: response
                }
            };
        }

        return {
            data,
            error: null
        };
    } catch (e) {
        return {
            data: null,
            error: {
                message: e.message
            }
        };
    }
}

const recallCall = (action, body = {}) =>
    recallRequest('/recall/action/' + action, body);

async function sessionInfo() {
    const { data, error } = await recallCall('session');

    return {
        data: {
            session: data ? { user: data.user } : null
        },
        error
    };
}

const recallLogout = () =>
    recallRequest('/recall/logout');

function recallEscape(value) {
    return String(value ?? '').replace(
        /[&<>"']/g,
        c => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[c])
    );
}

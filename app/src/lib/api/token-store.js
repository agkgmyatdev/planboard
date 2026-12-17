// The access token lives only in memory: a page reload clears it,
// a refresh call (using the httpOnly cookie) brings it back.

let accessToken = null;

export function getAccessToken() {
    return accessToken;
}

export function setAccessToken(token) {
    accessToken = token;
}

export function clearAccessToken() {
    accessToken = null;
}
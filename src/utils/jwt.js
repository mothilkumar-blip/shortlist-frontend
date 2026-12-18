// Reads the "exp" claim (in milliseconds) from a JWT. This is only used to log the user out
// on time: the backend still verifies the signature on every request.
export function getTokenExpiry(token) {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, '=')));
    return json.exp ? json.exp * 1000 : null;
  } catch {
    return null;
  }
}

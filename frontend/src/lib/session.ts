const NAME = "token";
const ONE_DAY = 60 * 60 * 12;

export function saveToken(token: string) {
  document.cookie = `${NAME}=${token}; path=/; max-age=${ONE_DAY}; samesite=lax`;
}

export function getToken() {
  return document.cookie.split("; ").find((c) => c.startsWith(`${NAME}=`))?.split("=")[1];
}

export function clearToken() {
  document.cookie = `${NAME}=; path=/; max-age=0`;
}

export function savePendingEmail(email: string) {
  return sessionStorage.setItem("pending_email", email);
}

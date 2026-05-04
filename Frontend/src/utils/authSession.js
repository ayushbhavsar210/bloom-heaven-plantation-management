let sessionAccessToken = "";
let sessionRefreshToken = "";

export const setSessionTokens = ({ accessToken = "", refreshToken = "" } = {}) => {
  sessionAccessToken = accessToken;
  sessionRefreshToken = refreshToken;
};

export const getSessionAccessToken = () => sessionAccessToken;

export const getSessionRefreshToken = () => sessionRefreshToken;

export const clearSessionTokens = () => {
  sessionAccessToken = "";
  sessionRefreshToken = "";
};

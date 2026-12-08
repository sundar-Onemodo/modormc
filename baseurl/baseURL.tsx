export const TESTING_BASE_URL = "https://curie.modormc.com/api/mobile/";
export const PRODUCTION_BASE_URL = "https://modormc.com/api/mobile/";

const configuredUrl =
  process.env.EXPO_PUBLIC_API_URL?.trim() ||
  (__DEV__ ? TESTING_BASE_URL : PRODUCTION_BASE_URL);

export const baseURL = configuredUrl.endsWith("/")
  ? configuredUrl
  : `${configuredUrl}/`;

export const isProductionApi = baseURL === PRODUCTION_BASE_URL;
export const apiEnvKey = isProductionApi ? "production" : "testing";

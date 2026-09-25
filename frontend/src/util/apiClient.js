import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL;

export const apiClient = axios.create({
    baseURL,
    headers: {
        "ngrok-skip-browser-warning": "true",
    },
});

let getTokenFunction = null;

export const setGetToken = (getToken) => {
    getTokenFunction = getToken;
};

apiClient.interceptors.request.use(
    async (config) => {
        if (getTokenFunction) {
            const token = await getTokenFunction();

            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);
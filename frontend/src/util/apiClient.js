import axios from "axios";

export const apiClient = axios.create({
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

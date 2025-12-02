import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { timeStamp } from 'console';
import HmacService from '../../api/hmactest/hmac.service'
import crypto from 'crypto';
import config from '../config/config';
import dotenv from "dotenv";
import path from "path";

// const env = process.env.NODE_ENV || "development";

// const envFile = {
//   development: ".env.dev",
//   production: ".env.production",
//   test: ".env.test",
// }[env];

// dotenv.config({ path: path.resolve(__dirname, `../../../${envFile}`) });

const Notification = config.NOTIFICATION_URL || "http://localhost:3003/notifications-service/v1/api/notifications/salah-translation";
const PointsAndRewards = config.PNR.POINTS_AND_REWARDS_URL || "http://localhost:3002/v1/api/";
// const FREE_COURSES = process.env.FREE_COURSES_URL || 'https://free-courses-api.herokuapp.com';
// const MAIN = process.env.MAIN_URL || 'https://main-api.herokuapp.com';
// const GAMIFICATION = process.env.GAMIFICATION_URL || 'https://gamification-api.herokuapp.com';
const HMAC_SECRET_KEY = config.hmacSecretKey || 'your-secret-key';
const API_SECRET_KEY = config.apiSecreteKey || 'your-api-key';  // Optional client identifier
// const demoQuestions = process.env.DEMO_KEY_URL || 'http://localhost:4000/v1/api/question';


class HttpClient {
    private client: AxiosInstance;
    private maxRetries: number;
    private lastHmacCache: { timestamp: string; signature: string, nonce: string } | null = null;
    private cacheDuration = 5000; // Duration to cache HMAC in ms

    constructor(baseURL: string, maxRetries = 3, timeout = 5000) {
        this.maxRetries = maxRetries;

        this.client = axios.create({
            baseURL,
            timeout,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
        });

        // Set up interceptors
        this.client.interceptors.request.use(this.handleRequest.bind(this), this.handleError);
        this.client.interceptors.response.use(this.handleResponse, this.handleError);
    }

    // Request interceptor for adding HMAC signature
    private handleRequest(config: InternalAxiosRequestConfig & { __retryCount?: number }): InternalAxiosRequestConfig {
        // Generate or retrieve cached HMAC and add to headers
        const { timestamp, signature, nonce } = this.getCachedOrGenerateHmac(config.url, config.method);
        config.headers['X-Timestamp'] = timestamp;
        config.headers['X-Auth-Token'] = signature;
        config.headers['X-nonce'] = nonce;
        //  config.headers['authorization'] = 'Bearer ' + "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRhIjoiVTJGc2RHVmtYMTlPOFp0L25TdmJwQmZwTndFRVhPTENGK1dNQXdmVm1CaUI4YVZqUFcwMURPdTRVN2FvdW5IaHZZTzdkR0pmVWFzcy9JQ1M4ZEIvVGc0Q2NTRHRUUlJIYmFLUzhTNXhXcWRvcnIvc0I1NHlzd3MxazNXM3JibmZYSEZmcEpnR0EwVWJTVkpOMk56cC9XMHA3ZjNYekYxcUtyZk9DMXkycUNKV3gzckozNU0yWFZua2ZPS3FYdGk3Q2VHaVpLQUp4SDRLa2VKZHJHZEVveklGaGpaVzkzeURQYnhlOHArbDFSMD0iLCJpYXQiOjE3MzA3MTQ2OTksImV4cCI6MTczMjAxMDY5OX0.QlBKQpmdqGrcMu6dl_Didpd8sqUX7usKSSVJInwBbWE";
        // config.headers['X-nonce'] =
        if (API_SECRET_KEY) {
            config.headers['X-Api-Key'] = API_SECRET_KEY;  // Optional client identifier
        }
        // console.log(config.headers);
        return config;
    }

    // Retrieve cached HMAC or generate a new one
    private getCachedOrGenerateHmac(url: string = '', method: string = 'GET'): { timestamp: string; signature: string, nonce: string } {
        //        const currentTimestamp = new Date().toISOString();

        // Check if HMAC is cached and still valid
        if (this.lastHmacCache && Date.now() - new Date(this.lastHmacCache.timestamp).getTime() < this.cacheDuration) {
            return this.lastHmacCache;
        }
        const { timestamp, nonce, signature } = HmacService.generateHmac();
        // Generate new HMAC if cache is expired or unavailable
        const message = `${timestamp}:${method.toUpperCase()}:${url}:${nonce}:${API_SECRET_KEY}:${HMAC_SECRET_KEY}`;
        this.lastHmacCache = { timestamp: timestamp, signature, nonce };

        return this.lastHmacCache;
    }

    // Basic response handler
    private handleResponse(response: AxiosResponse): AxiosResponse {
        return response;
    }

    // Error handler with retry logic
    private async handleError(error: AxiosError): Promise<any> {
        const { config, response, request } = error;
        try {
            if (response) {
                const status = response.status;
                // console.log("STATUS", status);
                if (config && status >= 500 && status < 600) {
                    const newConfig = config as InternalAxiosRequestConfig & { __retryCount?: number };
                    newConfig.__retryCount = (newConfig.__retryCount || 0) + 1;;

                    if (newConfig.__retryCount <= this.maxRetries) {
                        await this.delayWithBackoff(newConfig.__retryCount);
                        return this.client(config); // Retry the request
                    }
                }
            } else if (request) {
                console.error('Network error or no response:', error.message);
            } else {
                console.error('Unexpected error:', error.message);
            }

            return Promise.reject(error.response);
        } catch (error) {
            throw error;
        }
    }

    // Exponential backoff delay with a max delay cap of 8 seconds and added jitter
    private async delayWithBackoff(retryCount: number): Promise<void> {
        const delay = Math.min((Math.pow(2, retryCount) + Math.random()) * 100, 8000);
        return new Promise(resolve => setTimeout(resolve, delay));
    }

    // HTTP GET request
    public async get<T>(url: string, params?: object): Promise<T> {
        return this.client.get<T>(url, { params }).then((res) => res.data);
    }

    // HTTP POST request
    public async post<T>(url: string, data?: unknown): Promise<T> {
        // console.log("URL: " + url);
        // console.log("DATA", data)
        return this.client.post<T>(url, data).then((res) => res.data);
    }

    // HTTP PUT request
    public async put<T>(url: string, data?: unknown): Promise<T> {
        return this.client.put<T>(url, data).then((res) => res.data);
    }

    // HTTP DELETE request
    public async delete<T>(url: string): Promise<T> {
        return this.client.delete<T>(url).then((res) => res.data);
    }
}


const PointsAndRewardsApi = new HttpClient(PointsAndRewards);
const NotificationApi = new HttpClient(Notification);

export { PointsAndRewardsApi, NotificationApi };
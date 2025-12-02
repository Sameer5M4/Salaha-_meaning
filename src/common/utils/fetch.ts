import axios, { AxiosRequestConfig, Method } from 'axios';
import crypto from 'crypto';

const BaseUrl = 'http://localhost:4000/v1/api';

const generateHmac = () => {
    try {
        const timestamp = new Date().toISOString();
        // console.log(process.env.SECRET_KEY);

        const token = crypto
            .createHmac("sha256", process.env.SECRET_KEY || "secret")
            .update(timestamp)
            .digest("hex");
        return { "X-Timestamp": timestamp, "X-Auth-Token": token };
    } catch (error) {
        console.error("Error generating HMAC:", error);
        return {};
    }
};

class ApiService {
    private baseURL: string;

    constructor(baseURL: string) {
        this.baseURL = baseURL;
    }

    private async request<T>(url: string, method: Method, payload: any = null): Promise<T> {
        try {

            const headers = {
                ...generateHmac()
            };

            const config: AxiosRequestConfig = {
                method,
                url: `${this.baseURL}${url}`,
                data: payload,
                headers,
            };

            const res = await axios(config);
            return res?.data;
        } catch (error: any) {
            if (error.response && error.response.status === 401) {
                localStorage.removeItem('token');
                throw new Error('Unauthorized. Token removed. Please log in again.');
            }
            throw new Error(error.response?.data?.message || 'An error occurred');
        }
    }

    public async get<T>(url: string): Promise<T> {
        return this.request<T>(url, 'get');
    }

    public async post<T>(url: string, payload: any): Promise<T> {
        return this.request<T>(url, 'post', payload);
    }

    public async put<T>(url: string, payload: any): Promise<T> {
        return this.request<T>(url, 'put', payload);
    }

    public async delete<T>(url: string): Promise<T> {
        return this.request<T>(url, 'delete');
    }
}

const apiService = new ApiService(BaseUrl);

export default apiService;

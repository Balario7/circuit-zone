import axios from "axios";

const API_URL = "http://localhost:5000/api/orders";

export const createOrder = async (orderData) => {
    const response = await axios.post(API_URL, orderData, {
        withCredentials: true
    });
    return response.data;
};

export const getOrderById = async (orderId) => {
    const response = await axios.get(`${API_URL}/${orderId}`, {
        withCredentials: true
    });
    return response.data;
};

export const processPayment = async (orderId, outcome) => {
    const response = await axios.post(`${API_URL}/${orderId}/pay`, { outcome }, {
        withCredentials: true
    });
    return response.data;
};

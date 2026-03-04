import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const OrderTracking = () => {
    const { trackingNumber } = useParams();
    const navigate = useNavigate();
    const [shipment, setShipment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [inputTracking, setInputTracking] = useState(trackingNumber || '');

    useEffect(() => {
        if (trackingNumber) {
            fetchShipment(trackingNumber);
        } else {
            setLoading(false);
        }
    }, [trackingNumber]);

    const fetchShipment = async (tracking) => {
        try {
            setLoading(true);
            setError('');
            const response = await axios.get(`http://localhost:5000/api/shipments/track/${tracking}`);
            setShipment(response.data.shipment);
        } catch (err) {
            setError(err.response?.data?.message || 'Shipment not found');
            setShipment(null);
        } finally {
            setLoading(false);
        }
    };

    const handleTrack = (e) => {
        e.preventDefault();
        if (inputTracking.trim()) {
            navigate(`/track/${inputTracking.trim()}`);
        }
    };

    const statusSteps = [
        { key: 'READY_FOR_PICKUP', label: 'Ready for Pickup', icon: '📦' },
        { key: 'PICKED_UP', label: 'Picked Up', icon: '🚚' },
        { key: 'IN_TRANSIT', label: 'In Transit', icon: '✈️' },
        { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: '🚛' },
        { key: 'DELIVERED', label: 'Delivered', icon: '✅' }
    ];

    const getCurrentStepIndex = () => {
        if (!shipment) return -1;
        return statusSteps.findIndex(step => step.key === shipment.status);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>Track Your Order</h1>

            {/* Tracking Input Form */}
            <form onSubmit={handleTrack} style={{ marginBottom: '3rem' }}>
                <div style={{ display: 'flex', gap: '1rem', maxWidth: '600px' }}>
                    <input
                        type="text"
                        value={inputTracking}
                        onChange={(e) => setInputTracking(e.target.value)}
                        placeholder="Enter tracking number (e.g., CZ12345678)"
                        style={{
                            flex: 1,
                            padding: '0.75rem',
                            border: '2px solid #ddd',
                            borderRadius: '8px',
                            fontSize: '1rem'
                        }}
                    />
                    <button
                        type="submit"
                        style={{
                            padding: '0.75rem 2rem',
                            backgroundColor: '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '1rem',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                        }}
                    >
                        Track
                    </button>
                </div>
            </form>

            {/* Loading State */}
            {loading && (
                <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
                </div>
            )}

            {/* Error State */}
            {error && (
                <div style={{
                    padding: '1rem',
                    backgroundColor: '#fee',
                    border: '1px solid #fcc',
                    borderRadius: '8px',
                    color: '#c33',
                    marginBottom: '2rem'
                }}>
                    {error}
                </div>
            )}

            {/* Shipment Details */}
            {shipment && !loading && (
                <div>
                    {/* Tracking Info Header */}
                    <div style={{
                        backgroundColor: '#f8f9fa',
                        padding: '1.5rem',
                        borderRadius: '12px',
                        marginBottom: '2rem'
                    }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>
                            Tracking Number: <span style={{ color: '#007bff' }}>{shipment.trackingNumber}</span>
                        </h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                            <div>
                                <p style={{ color: '#666', fontSize: '0.9rem' }}>Current Status</p>
                                <p style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                    {shipment.status.replace(/_/g, ' ')}
                                </p>
                            </div>
                            <div>
                                <p style={{ color: '#666', fontSize: '0.9rem' }}>Current Location</p>
                                <p style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{shipment.currentLocation}</p>
                            </div>
                            <div>
                                <p style={{ color: '#666', fontSize: '0.9rem' }}>Estimated Delivery</p>
                                <p style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                    {new Date(shipment.estimatedDelivery).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                            {shipment.deliveredAt && (
                                <div>
                                    <p style={{ color: '#666', fontSize: '0.9rem' }}>Delivered At</p>
                                    <p style={{ fontWeight: 'bold', fontSize: '1.1rem', color: '#28a745' }}>
                                        {formatDate(shipment.deliveredAt)}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Progress Tracker */}
                    <div style={{ marginBottom: '3rem' }}>
                        <h3 style={{ fontSize: '1.3rem', marginBottom: '2rem' }}>Shipment Progress</h3>
                        <div style={{ position: 'relative' }}>
                            {/* Progress Line */}
                            <div style={{
                                position: 'absolute',
                                top: '30px',
                                left: '30px',
                                right: '30px',
                                height: '4px',
                                backgroundColor: '#e0e0e0',
                                zIndex: 0
                            }}>
                                <div style={{
                                    height: '100%',
                                    backgroundColor: '#007bff',
                                    width: `${(getCurrentStepIndex() / (statusSteps.length - 1)) * 100}%`,
                                    transition: 'width 0.3s ease'
                                }} />
                            </div>

                            {/* Status Steps */}
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                position: 'relative',
                                zIndex: 1
                            }}>
                                {statusSteps.map((step, index) => {
                                    const isCompleted = index <= getCurrentStepIndex();
                                    const isCurrent = index === getCurrentStepIndex();

                                    return (
                                        <div key={step.key} style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            flex: 1
                                        }}>
                                            <div style={{
                                                width: '60px',
                                                height: '60px',
                                                borderRadius: '50%',
                                                backgroundColor: isCompleted ? '#007bff' : '#e0e0e0',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '1.5rem',
                                                marginBottom: '0.5rem',
                                                border: isCurrent ? '4px solid #0056b3' : 'none',
                                                transition: 'all 0.3s ease'
                                            }}>
                                                {step.icon}
                                            </div>
                                            <p style={{
                                                fontSize: '0.9rem',
                                                textAlign: 'center',
                                                fontWeight: isCurrent ? 'bold' : 'normal',
                                                color: isCompleted ? '#000' : '#999'
                                            }}>
                                                {step.label}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Status History Timeline */}
                    <div>
                        <h3 style={{ fontSize: '1.3rem', marginBottom: '1.5rem' }}>Status History</h3>
                        <div style={{ borderLeft: '3px solid #007bff', paddingLeft: '2rem' }}>
                            {shipment.statusHistory.slice().reverse().map((history, index) => (
                                <div key={index} style={{
                                    position: 'relative',
                                    marginBottom: '2rem',
                                    paddingBottom: '1rem',
                                    borderBottom: index !== shipment.statusHistory.length - 1 ? '1px solid #eee' : 'none'
                                }}>
                                    <div style={{
                                        position: 'absolute',
                                        left: '-2.6rem',
                                        width: '20px',
                                        height: '20px',
                                        borderRadius: '50%',
                                        backgroundColor: '#007bff',
                                        border: '3px solid white'
                                    }} />
                                    <div>
                                        <p style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                                            {history.status.replace(/_/g, ' ')}
                                        </p>
                                        <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                                            {formatDate(history.timestamp)}
                                        </p>
                                        {history.location && (
                                            <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                                                📍 {history.location}
                                            </p>
                                        )}
                                        {history.note && (
                                            <p style={{ color: '#333', fontSize: '0.95rem', marginTop: '0.5rem' }}>
                                                {history.note}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Order Details */}
                    {shipment.order && (
                        <div style={{
                            marginTop: '3rem',
                            padding: '1.5rem',
                            backgroundColor: '#f8f9fa',
                            borderRadius: '12px'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '1.3rem', margin: 0 }}>Order Details</h3>

                                {/* Return Button Logic */}
                                {shipment.status === 'DELIVERED' && shipment.order.status !== 'RETURN_REQUESTED' && shipment.order.status !== 'RETURNED' && (
                                    (() => {
                                        const deliveredDate = new Date(shipment.deliveredAt);
                                        const now = new Date();
                                        const diffDays = Math.ceil((now - deliveredDate) / (1000 * 60 * 60 * 24));

                                        if (diffDays <= 7) {
                                            return (
                                                <button
                                                    onClick={() => navigate(`/return-request/${shipment.order._id}`)}
                                                    style={{
                                                        padding: '0.5rem 1rem',
                                                        backgroundColor: '#dc3545',
                                                        color: 'white',
                                                        border: 'none',
                                                        borderRadius: '6px',
                                                        cursor: 'pointer',
                                                        fontWeight: 'bold'
                                                    }}
                                                >
                                                    Request Return
                                                </button>
                                            );
                                        }
                                        return null;
                                    })()
                                )}

                                {/* Return Status Tag */}
                                {(shipment.order.status === 'RETURN_REQUESTED' || shipment.order.status === 'RETURNED') && (
                                    <span style={{
                                        padding: '0.4rem 0.8rem',
                                        backgroundColor: '#fff3cd',
                                        color: '#856404',
                                        borderRadius: '20px',
                                        fontSize: '0.9rem',
                                        fontWeight: 'bold',
                                        border: '1px solid #ffeeba'
                                    }}>
                                        {shipment.order.status.replace(/_/g, ' ')}
                                    </span>
                                )}
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <p style={{ color: '#666', fontSize: '0.9rem' }}>Total Amount</p>
                                <p style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
                                    ${shipment.order.totalAmount.toFixed(2)}
                                </p>
                            </div>
                            <div>
                                <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Shipping Address</p>
                                <p style={{ fontSize: '1rem' }}>
                                    {shipment.order.shippingAddress.street}<br />
                                    {shipment.order.shippingAddress.city}, {shipment.order.shippingAddress.zip}<br />
                                    {shipment.order.shippingAddress.country}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default OrderTracking;

import React from 'react';
import './GeneralPostSkeleton.css';
import '../home/ShipmentPost.css'; // Re-use some post styles
import '../home/GeneralPost.css'; // Re-use some post styles

const GeneralPostSkeleton: React.FC = () => {
    return (
        <div className="general-post shipment-post skeleton-post-wrapper">
            <header className="general-post-header">
                <div className="post-header-actions">
                    <div className="skeleton skeleton-icon-btn"></div>
                    <div className="skeleton skeleton-icon-btn"></div>
                    <div className="skeleton skeleton-icon-btn"></div>
                </div>
                <div className="post-identity">
                    <div className="skeleton skeleton-avatar"></div>
                    <div className="post-author-details">
                        <div className="skeleton skeleton-line" style={{ width: '120px' }}></div>
                        <div className="skeleton skeleton-line" style={{ width: '50px', height: '10px' }}></div>
                    </div>
                </div>
            </header>
            <div className="general-post-body">
                <div style={{ padding: '4px 16px 12px'}}>
                    <div className="skeleton skeleton-line" style={{ width: '90%', marginBottom: '8px' }}></div>
                    <div className="skeleton skeleton-line" style={{ width: '70%' }}></div>
                </div>
                <div className="skeleton skeleton-media"></div>
            </div>
        </div>
    );
};

export default GeneralPostSkeleton;
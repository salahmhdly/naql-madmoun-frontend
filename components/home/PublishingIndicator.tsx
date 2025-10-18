import React, { useState, useEffect } from 'react';
import './PublishingIndicator.css';
import type { PublishingType } from '../../App';

interface PublishingIndicatorProps {
  status: 'publishing' | 'success';
  onComplete: () => void;
  type: PublishingType;
}

const PublishingIndicator: React.FC<PublishingIndicatorProps> = ({ status, onComplete, type }) => {
  const [phase, setPhase] = useState<'showing' | 'hiding'>('showing');

  useEffect(() => {
    // Only act when the status becomes 'success'
    if (status === 'success') {
      // Wait for 2 seconds to show the success message
      const hideTimer = setTimeout(() => {
        setPhase('hiding');
      }, 2000);

      // Call the onComplete callback after the hide animation finishes
      const completeTimer = setTimeout(() => {
        onComplete();
      }, 2500); // 2000ms wait + 500ms animation

      // Cleanup timers if the component unmounts
      return () => {
        clearTimeout(hideTimer);
        clearTimeout(completeTimer);
      };
    }
  }, [status, onComplete]);

  const isSuccess = status === 'success';
  const isAd = type === 'ad';
  const itemType = isAd ? 'الإعلان' : 'المنشور';
  const itemTypeYour = isAd ? 'إعلانك' : 'منشورك';


  return (
    <div className={`publishing-indicator-container ${phase}`}>
        <div className="publishing-indicator-content">
            {isSuccess && (
            <div className="success-icon-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                </svg>
            </div>
            )}
            <div className="publishing-indicator-text">
                <h4>{isSuccess ? `تم نشر ${itemType} بنجاح` : `جاري نشر ${itemTypeYour}...`}</h4>
                <p>{isSuccess ? `أصبح ${itemTypeYour} ظاهرًا الآن.` : 'سيظهر في آخر الأخبار قريباً.'}</p>
            </div>
        </div>
        {!isSuccess && (
            <div className="publishing-indicator-loader">
                <div className="progress-bar-indeterminate"></div>
            </div>
        )}
    </div>
  );
};

export default PublishingIndicator;
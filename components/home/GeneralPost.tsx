import React from 'react';
import './GeneralPost.css'; // New CSS file
import '../home/ShipmentPost.css'; // Re-use some post styles
import { API_BASE_URL } from '../../config';
import PostActions from './PostActions';
import PostFooter from './PostFooter'; // New Import
import TruncatedText from '../shared/TruncatedText'; // New Import
import type { ToastType } from '../../App';

const getFullImageUrl = (url: string | null | undefined): string | undefined => {
  if (!url) {
    return undefined;
  }
  if (url.startsWith('data:image') || url.startsWith('http')) {
    return url;
  }
  return `${API_BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;
};

const GeneralPost: React.FC<{ 
    post: any; 
    onOpenReportPost: () => void; 
    onOpenChat: () => void; 
    onOpenProfile: () => void; 
    isOwner: boolean;
    onDeletePost: () => void;
    onDismiss?: () => void;
    onEditPost: () => void; // New prop
    onOpenCommentSheet: () => void;
    user: any; // Logged-in user
    token: string | null;
    onShowToast: (message: string, type: ToastType) => void;
    onUpdateReactions: (newReactions: any[]) => void;
}> = ({ post, onOpenReportPost, onOpenChat, onOpenProfile, isOwner, onDeletePost, onDismiss, onEditPost, onOpenCommentSheet, user, token, onShowToast, onUpdateReactions }) => {

    const handleShare = async () => {
        const shareData = {
            title: `منشور من ${post.companyName}`,
            text: post.text,
            url: window.location.href,
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                alert('المشاركة غير مدعومة في هذا المتصفح.');
            }
        } catch (err) {
            console.error("Error sharing post:", err);
        }
    };

    return (
        <div className="general-post shipment-post"> {/* Reuse shipment-post for base styling */}
            <header className="general-post-header">
                <div className="post-identity" onClick={onOpenProfile} role="button" tabIndex={0}>
                    <img src={post.avatar} alt={post.companyName} className="post-avatar" />
                    <div className="post-author-details">
                        <h4 className="post-company-name">{post.companyName}</h4>
                        <p className="post-time">{post.timeAgo}</p>
                    </div>
                </div>
                <PostActions
                    isOwner={isOwner}
                    onReport={onOpenReportPost}
                    onDelete={onDeletePost}
                    onDismiss={onDismiss}
                    onEdit={onEditPost}
                    reportText="الإبلاغ عن المنشور"
                    deleteText="حذف المنشور"
                />
            </header>
            <div className="general-post-body">
                {post.text && <TruncatedText text={post.text} className="post-text-content" charLimit={120} />}
                {post.media && post.media.length > 0 && (
                    <div className="post-media-container">
                        {post.media[0].type === 'video' ? (
                            <video src={getFullImageUrl(post.media[0].url)} controls className="post-media-content" />
                        ) : (
                            <img src={getFullImageUrl(post.media[0].url)} alt="Post content" className="post-media-content" />
                        )}
                    </div>
                )}
            </div>
            <PostFooter 
                onComment={onOpenCommentSheet} 
                onShare={handleShare}
                postId={post.id}
                postType="post"
                initialReactions={post.reactions}
                currentUserId={user?._id}
                token={token}
                onShowToast={onShowToast}
                onUpdateReactions={onUpdateReactions}
            />
        </div>
    );
};

export default GeneralPost;
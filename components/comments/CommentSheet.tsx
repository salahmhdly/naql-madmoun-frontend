import React, { useState, useEffect, useRef } from 'react';
import './CommentSheet.css';
import { API_BASE_URL } from '../../config';
import type { ToastType } from '../../App';

// Helper to get full URL for avatars
const getFullImageUrl = (url: string | null | undefined): string | undefined => {
  if (!url) return undefined;
  if (url.startsWith('data:image') || url.startsWith('http')) return url;
  return `${API_BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;
};

// Helper for relative time
const getRelativeTime = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return `قبل ${Math.floor(interval)} سنة`;
    interval = seconds / 2592000;
    if (interval > 1) return `قبل ${Math.floor(interval)} شهر`;
    interval = seconds / 86400;
    if (interval > 1) return `قبل ${Math.floor(interval)} يوم`;
    interval = seconds / 3600;
    if (interval > 1) return `قبل ${Math.floor(interval)} ساعة`;
    interval = seconds / 60;
    if (interval > 1) return `قبل ${Math.floor(interval)} دقيقة`;
    return 'الآن';
};

// Helper to determine the correct comment endpoint based on post type
const getCommentEndpoint = (post: any): string => {
  const postId = post.id || post._id;
  switch (post.type) {
    case 'shipmentAd':
      return `${API_BASE_URL}/api/v1/shipmentads/${postId}/comment`;
    case 'emptyTruckAd':
      return `${API_BASE_URL}/api/v1/emptytruckads/${postId}/comment`;
    case 'general':
      return `${API_BASE_URL}/api/v1/posts/${postId}/comment`;
    default:
      // Fallback for older post objects that might not have the type.
      if (post.from && post.to) {
        return `${API_BASE_URL}/api/v1/shipmentads/${postId}/comment`;
      } else if (post.currentLocation) {
        return `${API_BASE_URL}/api/v1/emptytruckads/${postId}/comment`;
      } else {
        return `${API_BASE_URL}/api/v1/posts/${postId}/comment`;
      }
  }
};

const getPostDetailsEndpoint = (post: any): string | null => {
    if (!post || (!post.id && !post._id)) return null;
    const postId = post.id || post._id;
    switch (post.type) {
        case 'shipmentAd':
            return `${API_BASE_URL}/api/v1/shipmentads/${postId}`;
        case 'emptyTruckAd':
            return `${API_BASE_URL}/api/v1/emptytruckads/${postId}`;
        case 'general':
            return `${API_BASE_URL}/api/v1/posts/${postId}`;
        default:
            // Fallback for posts without a type property
            if (post.from && post.to) return `${API_BASE_URL}/api/v1/shipmentads/${postId}`;
            if (post.currentLocation) return `${API_BASE_URL}/api/v1/emptytruckads/${postId}`;
            return `${API_BASE_URL}/api/v1/posts/${postId}`;
    }
};


// Type for comments from API
interface ApiComment {
  _id: string;
  user: { _id: string; name: string; avatar?: string } | null;
  text: string;
  createdAt: string;
  likes: any[];
  replies: any[];
}

// Type for comments used in UI
interface UiComment {
  id: string;
  name: string;
  avatar: string;
  text: string;
  time: string;
  replyCount: number;
  likes: number;
  isLiked: boolean; // Assuming this logic will be handled later
}

interface CommentSheetProps {
  isOpen: boolean;
  onClose: () => void;
  post: any | null;
  onOpenReplySheet: (comment: any) => void;
  user: any | null;
  onShowToast: (message: string, type: ToastType) => void;
  onCommentAdded: (updatedPost: any) => void;
}

const CommentSheet: React.FC<CommentSheetProps> = ({ isOpen, onClose, post, onOpenReplySheet, user, onShowToast, onCommentAdded }) => {
  const [comments, setComments] = useState<UiComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const mapApiCommentToUi = (apiComment: ApiComment): UiComment => ({
    id: apiComment._id,
    name: apiComment.user?.name || 'مستخدم محذوف',
    avatar: getFullImageUrl(apiComment.user?.avatar) || `https://ui-avatars.com/api/?name=${(apiComment.user?.name || '?').charAt(0)}&background=random&color=fff&size=40`,
    text: apiComment.text,
    time: getRelativeTime(apiComment.createdAt),
    replyCount: apiComment.replies?.length || 0,
    likes: apiComment.likes?.length || 0,
    isLiked: false, 
  });

  useEffect(() => {
    if (isOpen && post) {
      const fetchComments = async () => {
        setIsLoading(true);
        try {
          const endpoint = getPostDetailsEndpoint(post);
          if (!endpoint) throw new Error("لا يمكن تحديد نوع المنشور.");
          
          const token = localStorage.getItem('authToken');
          const res = await fetch(endpoint, {
            headers: token ? { 'Authorization': `Bearer ${token}` } : {}
          });
          
          if (!res.ok) {
            throw new Error('فشل في تحميل التعليقات.');
          }
          
          const postWithDetails = await res.json();
          
          if (postWithDetails?.comments) {
            const sortedApiComments = [...postWithDetails.comments].sort((a: ApiComment, b: ApiComment) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setComments(sortedApiComments.map(mapApiCommentToUi));
          } else {
            setComments([]);
          }
        } catch (error: any) {
          console.error(error);
          onShowToast(error.message || 'فشل في تحميل التعليقات.', 'error');
          setComments([]);
        } finally {
          setIsLoading(false);
        }
      };
      
      fetchComments();
    }
  }, [isOpen, post?.id]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [commentText]);

  const handleLike = (commentId: string) => {
    // This will be implemented in a separate task
  };

  const handleAddComment = async () => {
    if (!commentText.trim() || isSubmitting || !post) return;
    const token = localStorage.getItem('authToken');
    if (!token || !user) {
        onShowToast('يجب تسجيل الدخول أولاً لإضافة تعليق.', 'error');
        return;
    }
    setIsSubmitting(true);
    
    const optimisticComment: UiComment = {
        id: `temp_${Date.now()}`,
        name: user.name,
        avatar: getFullImageUrl(user.avatar) || `https://ui-avatars.com/api/?name=${(user.name || '?').charAt(0)}&background=random&color=fff&size=40`,
        text: commentText,
        time: 'الآن',
        replyCount: 0,
        likes: 0,
        isLiked: false,
    };
    
    const originalComments = [...comments];
    setComments(prev => [optimisticComment, ...prev]);
    const originalCommentText = commentText;
    setCommentText('');

    try {
        const endpoint = getCommentEndpoint(post);
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ text: originalCommentText }),
        });
        
        const updatedPost = await response.json();
        
        if (!response.ok) {
            throw new Error(updatedPost.message || 'فشل في إضافة التعليق.');
        }
        
        const sortedApiComments = [...updatedPost.comments].sort((a: ApiComment, b: ApiComment) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        const newUiComments = sortedApiComments.map(mapApiCommentToUi);
        
        setComments(newUiComments);
        onCommentAdded(updatedPost);
        onShowToast('تمت إضافة التعليق بنجاح.', 'success');

    } catch (error: any) {
        setComments(originalComments);
        setCommentText(originalCommentText);
        onShowToast(error.message || 'حدث خطأ ما.', 'error');
    } finally {
        setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="comment-sheet-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-handle-bar"></div>
        <header className="comment-sheet-header">
          <h3>التعليقات</h3>
        </header>
        <main className="comment-sheet-body">
          {isLoading ? (
            <div className="comments-loader-container">
              <div className="comment-loader"></div>
            </div>
          ) : comments.length > 0 ? (
            comments.map(comment => (
              <div key={comment.id} className="comment-item">
                <img src={comment.avatar} alt={comment.name} className="comment-avatar" />
                <div className="comment-content">
                  <div className="comment-bubble">
                    <h4>{comment.name}</h4>
                    <p>{comment.text}</p>
                  </div>
                  <div className="comment-actions">
                    <span>{comment.time}</span>
                    <button className={`like-btn ${comment.isLiked ? 'liked' : ''}`} onClick={() => handleLike(comment.id)}>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" /></svg>
                        {comment.likes > 0 && <span>{comment.likes}</span>}
                    </button>
                    <button className="reply-btn" onClick={() => onOpenReplySheet(comment)}>رد</button>
                    <button className="report-btn" aria-label="الإبلاغ عن مشكلة"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0l2.77-.693a9 9 0 016.208.682l.108.054a9 9 0 006.086.71l3.114-.732a48.524 48.524 0 01-.005-10.499l-3.11.732a9 9 0 01-6.085-.711l-.108-.054a9 9 0 00-6.208-.682L3 4.5M3 15V4.5" /></svg></button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-comments-placeholder">
              <p>لا توجد تعليقات بعد. كن أول من يعلّق!</p>
            </div>
          )}
        </main>
        <footer className="comment-input-footer">
          <div className="comment-input-area">
            <img src={getFullImageUrl(user?.avatar) || `https://ui-avatars.com/api/?name=${(user?.name || '?').charAt(0)}&background=8e44ad&color=fff&size=40`} alt="Your avatar" className="comment-input-avatar" />
            <textarea
              ref={textareaRef}
              placeholder="إضافة تعليق..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={1}
              disabled={isSubmitting}
            />
          </div>
          <button className="comment-send-btn" aria-label="إرسال" onClick={handleAddComment} disabled={!commentText.trim() || isSubmitting}>
            {isSubmitting ? <div className="comment-loader"></div> : <svg className="send-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" /></svg>}
          </button>
        </footer>
      </div>
    </div>
  );
};

export default CommentSheet;
import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { API_BASE_URL } from './config';

import SplashScreen from './components/splash/SplashScreen';
import HomeScreen from './components/home/HomeScreen';
import HistoryScreen from './components/history/HistoryScreen';
import NotificationsScreen from './components/notifications/NotificationsScreen';
import SearchScreen from './components/search/SearchScreen';
import LiveTrackingScreen from './components/tracking/LiveTrackingScreen';
import LoginModal from './components/auth/LoginModal';
import ForgotPasswordModal from './components/auth/ForgotPasswordModal';
import AccountTypeSelectionModal from './components/auth/AccountTypeSelectionModal';
import SignUpIndividualModal from './components/signup/SignUpIndividualModal';
import SignUpCompanyModal from './components/signup/SignUpCompanyModal';
import CreateAdModal from './components/ads/CreateAdModal';
import CreateCargoAdScreen from './components/ads/CreateCargoAdScreen';
import CreateTruckAdScreen from './components/ads/CreateTruckAdScreen';
import CreatePostScreen from './components/posts/CreatePostScreen';
import ProfileIndividualScreen from './components/profile/ProfileIndividualScreen';
import ProfileCompanyScreen from './components/profile/ProfileCompanyScreen';
import EditProfileCompanyScreen from './components/profile/EditProfileCompanyScreen';
import EditProfileIndividualScreen from './components/profile/EditProfileIndividualScreen';
import SettingsScreen from './components/settings/SettingsScreen';
import PrivacyPolicyScreen from './components/settings/PrivacyPolicyScreen';
import AboutAppScreen from './components/settings/AboutAppScreen';
import HelpCenterScreen from './components/settings/HelpCenterScreen';
import ReportProblemScreen from './components/settings/ReportProblemScreen';
import WarningsScreen from './components/settings/WarningsScreen';
import BottomNav from './components/shared/BottomNav';
import ReportPostScreen from './components/reports/ReportPostScreen';
import SubscriptionModal from './components/subscription/SubscriptionModal';
import ChatScreen from './components/chat/ChatScreen';
import ChatListScreen from './components/chat/ChatListScreen';
import NewChatScreen from './components/chat/NewChatScreen';
import FleetManagementScreen from './components/profile/FleetManagementScreen';
import AddVehicleModal from './components/profile/AddVehicleModal';
import ConfirmationModal from './components/shared/ConfirmationModal';
import LogoutConfirmationModal from './components/shared/LogoutConfirmationModal';
import ReportChatScreen from './components/chat/ReportChatScreen';
import VoiceCallScreen from './components/voicecall/VoiceCallScreen';
import VideoCallScreen from './components/videocall/VideoCallScreen';
import CommentSheet from './components/comments/CommentSheet';
import ReplySheet from './components/comments/ReplySheet';
import SavingIndicator from './components/shared/SavingIndicator';
import AddReviewModal from './components/profile/AddReviewModal';
import DeleteReviewModal from './components/profile/DeleteReviewModal'; // New Import
import Toast from './components/shared/Toast'; // Import Toast component
import './App.css';

export type Screen = 'splash' | 'home' | 'history' | 'notifications' | 'search' | 'liveTracking' | 'createCargoAd' | 'createTruckAd' | 'createPost' | 'profileIndividual' | 'profileCompany' | 'editProfileCompany' | 'editProfileIndividual' | 'settings' | 'privacyPolicy' | 'aboutApp' | 'helpCenter' | 'reportProblem' | 'warnings' | 'reportPost' | 'reportProfile' | 'chat' | 'chatList' | 'newChat' | 'fleetManagement' | 'reportChat' | 'voiceCall' | 'videoCall'; // Add videoCall screen
type UserType = 'individual' | 'company';
export type PublishingType = 'idle' | 'post' | 'ad';
export type ToastType = 'success' | 'error';

export interface Vehicle {
    id: string;
    driverName: string;
    vehicleName: string;
    licensePlate: string;
    vehicleType: string;
    color: string;
    model: string;
    imageUrl: string | null;
    currentLocation: string;
    status?: 'متاح' | 'في العمل';
    startLocation?: string;
    destination?: string;
    progress?: number;
}

export interface Company {
  _id: string;
  name: string;
  avatar?: string;
  avatarUrl?: string;
}

// Define a type for the profile cache entry to ensure type safety.
export interface CachedProfileData {
    profile: any;
    vehicles: Vehicle[];
    reviews: any[];
    posts?: any[];
    shipmentAds?: any[];
    emptyTruckAds?: any[];
}

// Generic confirmation modal configuration
interface ConfirmationModalConfig {
  isOpen: boolean;
  title: string;
  message: string;
  confirmButtonText?: string;
  onConfirm: () => void;
}

interface ToastConfig {
    id: number;
    message: string;
    type: ToastType;
}


const App: React.FC = () => {
    const [activeScreen, setActiveScreen] = useState<Screen>('splash');
    const [exitingScreen, setExitingScreen] = useState<Screen | null>(null);
    const [navDirection, setNavDirection] = useState<'forward' | 'backward'>('forward');
    const [user, setUser] = useState<any>(null); // To store logged-in user data
    const [profileVersion, setProfileVersion] = useState(0);
    // Typed the profile cache state to avoid type errors when accessing its properties.
    const [profileCache, setProfileCache] = useState(() => new Map<string, CachedProfileData>());
    const [companiesCache, setCompaniesCache] = useState<Company[] | null>(null);
    const [postsVersion, setPostsVersion] = useState(0);
    const [publishingType, setPublishingType] = useState<PublishingType>('idle');
    const [deletedItemIds, setDeletedItemIds] = useState<Set<string>>(new Set());

    const addDeletedItemId = (itemId: string) => {
        setDeletedItemIds(prev => new Set(prev).add(itemId));
    };
    
    const setScreen = (newScreen: Screen, direction: 'forward' | 'backward' = 'forward') => {
        if (newScreen === activeScreen) return;

        setNavDirection(direction);
        setExitingScreen(activeScreen);
        setActiveScreen(newScreen);

        // Clean up the exiting screen class after the animation completes
        setTimeout(() => {
            setExitingScreen(null);
        }, 400); // Should match animation duration
    };

    const getScreenClassName = (name: Screen) => {
        const isSplash = name === 'splash';
        const baseClass = isSplash ? 'splash-container' : '';

        if (name === activeScreen) {
            return `${baseClass} page-active page-enter-${navDirection}`;
        }
        if (name === exitingScreen) {
            return `${baseClass} page-exit page-exit-${navDirection}`;
        }
        return baseClass;
    };


    const [userType, setUserType] = useState<UserType>('individual'); // Default to 'company' to showcase the new profile
    const [isLoginModalOpen, setLoginModalOpen] = useState(false);
    const [isForgotPasswordModalOpen, setForgotPasswordModalOpen] = useState(false);
    const [isAccountTypeModalOpen, setAccountTypeModalOpen] = useState(false);
    const [isSignUpIndividualModalOpen, setSignUpIndividualModalOpen] = useState(false);
    const [isSignUpCompanyModalOpen, setSignUpCompanyModalOpen] = useState(false);
    const [isCreateAdModalOpen, setCreateAdModalOpen] = useState(false);
    const [isSubscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
    const [isInitialLoad, setIsInitialLoad] = useState(true);
    const [reportedPost, setReportedPost] = useState<any | null>(null);
    const [reportedUser, setReportedUser] = useState<any | null>(null);
    const [chatTarget, setChatTarget] = useState<any | null>(null);
    const [chatOrigin, setChatOrigin] = useState<Screen>('home'); // To handle back navigation from chat
    const [reportOrigin, setReportOrigin] = useState<Screen>('home');
    const [chatReportType, setChatReportType] = useState<string>('');
    const [callTarget, setCallTarget] = useState<any | null>(null); // State for voice call target
    const [videoCallTarget, setVideoCallTarget] = useState<any | null>(null); // State for video call target

    // State for profile navigation
    const [profileTarget, setProfileTarget] = useState<any | null>(null);
    const [profileOrigin, setProfileOrigin] = useState<Screen>('home');


    // New state for ad featuring
    const [coinBalance, setCoinBalance] = useState(0); // Set to 0 to demonstrate modal opening
    const [isAdToBeFeatured, setIsAdToBeFeatured] = useState(false);

    // New state for fleet management
    const [fleet, setFleet] = useState<Vehicle[]>([]);
    const [isAddVehicleModalOpen, setAddVehicleModalOpen] = useState(false);
    const [vehicleToEdit, setVehicleToEdit] = useState<Vehicle | null>(null);
    const [savingState, setSavingState] = useState({ isSaving: false, messages: [] as string[] });


    // Unified state for confirmation modals
    const [confirmationConfig, setConfirmationConfig] = useState<ConfirmationModalConfig>({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => {},
    });
    
    const [isLogoutConfirmModalOpen, setLogoutConfirmModalOpen] = useState(false);

    // State for comments and replies
    const [isCommentSheetOpen, setCommentSheetOpen] = useState(false);
    const [commentPostTarget, setCommentPostTarget] = useState<any | null>(null);
    const [isReplySheetOpen, setReplySheetOpen] = useState(false);
    const [activeCommentForReply, setActiveCommentForReply] = useState<any | null>(null);
    
    // State for Add Review Modal
    const [isAddReviewModalOpen, setAddReviewModalOpen] = useState(false);
    const [reviewTargetProfile, setReviewTargetProfile] = useState<any | null>(null);

    // New state for Delete Review Modal
    const [isDeleteReviewModalOpen, setDeleteReviewModalOpen] = useState(false);
    const [reviewToDelete, setReviewToDelete] = useState<any | null>(null);

    // State for Toast notifications
    const [toasts, setToasts] = useState<ToastConfig[]>([]);

    const modalRoot = document.getElementById('modal-root');

    const showToast = (message: string, type: ToastType = 'success') => {
        const newToast: ToastConfig = {
            id: Date.now(),
            message,
            type,
        };
        setToasts(prevToasts => [...prevToasts, newToast]);
    };

    const removeToast = (id: number) => {
        setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
    };

    useEffect(() => {
        const fetchMyVehicles = async () => {
            const token = localStorage.getItem('authToken');
            if (!token || !user) {
                setFleet([]);
                return;
            }
            
            // فقط الشركات لديها أسطول
            if (userType !== 'company') {
                setFleet([]);
                return;
            }
    
            try {
                const res = await fetch(`${API_BASE_URL}/api/vehicles/my-vehicles`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
    
                if (!res.ok) {
                    console.error("Failed to fetch fleet");
                    return;
                }
    
                const data = await res.json();
                const mappedVehicles: Vehicle[] = data.map((v: any) => ({
                    id: v._id,
                    driverName: v.driverName,
                    vehicleName: v.vehicleName,
                    licensePlate: v.licensePlate,
                    imageUrl: v.imageUrl,
                    vehicleType: v.vehicleType,
                    currentLocation: v.currentLocation,
                    color: v.vehicleColor,
                    model: v.vehicleModel,
                    status: v.status || 'متاح'
                }));
                setFleet(mappedVehicles);
            } catch (error) {
                console.error('Error fetching vehicles:', error);
            }
        };
    
        fetchMyVehicles();
    }, [user, userType]);


    const handleOpenCommentSheet = (post: any) => {
        setCommentPostTarget(post);
        setCommentSheetOpen(true);
    };

    const handleCloseCommentSheet = () => {
        setCommentSheetOpen(false);
    };
    
    const handleCommentAdded = (updatedPost: any) => {
        // Update the target in the sheet to have the latest data
        setCommentPostTarget(updatedPost);
        
        // Trigger a refetch on the home screen to update comment counts etc.
        setPostsVersion(v => v + 1);

        // Also update the profile cache to reflect the new comment without a full refetch on the profile screen
        const profileIdOfPostAuthor = updatedPost.user?._id;
        
        if (profileIdOfPostAuthor) {
            // We need to check if we are updating our own profile ('me') or another user's profile
            const cacheKeyToUpdate = (user?._id === profileIdOfPostAuthor) ? 'me' : profileIdOfPostAuthor;

            setProfileCache(prevCache => {
                const newCache = new Map(prevCache);
                const cachedData = newCache.get(cacheKeyToUpdate) as CachedProfileData | undefined;

                if (cachedData) {
                    const updateItems = (items: any[] | undefined) => 
                        items?.map(item => item._id === updatedPost._id ? updatedPost : item);

                    const updatedCachedData: CachedProfileData = {
                        ...cachedData,
                        posts: updateItems(cachedData.posts),
                        shipmentAds: updateItems(cachedData.shipmentAds),
                        emptyTruckAds: updateItems(cachedData.emptyTruckAds),
                    };
                    newCache.set(cacheKeyToUpdate, updatedCachedData);
                }
                return newCache;
            });
        }
    };

    const handleOpenReplySheet = (comment: any) => {
        setActiveCommentForReply(comment);
        setReplySheetOpen(true);
    };

    const handleCloseReplySheet = () => {
        setReplySheetOpen(false);
    };


    useEffect(() => {
      const validateTokenAndSetScreen = async () => {
        const token = localStorage.getItem('authToken');
        if (token) {
          try {
            // Assuming a /me endpoint exists to get current user
            const res = await fetch(`${API_BASE_URL}/api/v1/users/me`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) {
                throw new Error("Invalid token");
            }
            const userData = await res.json();
            setUser(userData.user); // Assuming user is in user property
            setUserType(userData.user.userType || 'individual');
            setActiveScreen('home');
          } catch(e) {
              localStorage.removeItem('authToken');
              setActiveScreen('splash');
          }
        } else {
            setActiveScreen('splash');
        }
        setTimeout(() => setIsInitialLoad(false), 10);
      };

      validateTokenAndSetScreen();
    }, []);

    const handleLogout = () => {
        setLogoutConfirmModalOpen(true);
    };

    const handleConfirmLogout = () => {
        setLogoutConfirmModalOpen(false);
        localStorage.removeItem('authToken');
        setUser(null);
        setProfileCache(new Map());
        setCompaniesCache(null);
        setDeletedItemIds(new Set());
        setScreen('splash', 'backward');
    };

    const handleSelectIndividual = () => {
        setAccountTypeModalOpen(false);
        setSignUpIndividualModalOpen(true);
    };

    const handleSelectCompany = () => {
        setAccountTypeModalOpen(false);
        setSignUpCompanyModalOpen(true);
    };
    
    const handleAuthSuccess = async (token: string, userId: string, userType: UserType) => {
        // Pre-fetch and cache the user's own profile data to prevent skeleton loader on first visit.
        try {
            const headers = { 'Authorization': `Bearer ${token}` };
    
            const isCompany = userType === 'company';
    
            const profilePromise = fetch(`${API_BASE_URL}/api/v1/profile/me`, { headers });
            
            const vehiclesPromise = isCompany 
                ? fetch(`${API_BASE_URL}/api/vehicles/my-vehicles`, { headers })
                : Promise.resolve(new Response(JSON.stringify([])));
            
            const reviewsPromise = isCompany
                ? fetch(`${API_BASE_URL}/api/reviews/${userId}`, { headers })
                : Promise.resolve(new Response(JSON.stringify({ data: [] })));
    
            const postsPromise = isCompany
                ? fetch(`${API_BASE_URL}/api/v1/posts/user/${userId}`, { headers })
                : Promise.resolve(new Response(JSON.stringify([])));
    
            const shipmentAdsPromise = isCompany
                ? fetch(`${API_BASE_URL}/api/v1/shipmentads/user/${userId}`, { headers })
                : Promise.resolve(new Response(JSON.stringify([])));
    
            const emptyTruckAdsPromise = isCompany
                ? fetch(`${API_BASE_URL}/api/v1/emptytruckads/user/${userId}`, { headers })
                : Promise.resolve(new Response(JSON.stringify([])));
    
            const [
                profileRes, 
                vehiclesRes, 
                reviewsRes,
                postsRes,
                shipmentAdsRes,
                emptyTruckAdsRes
            ] = await Promise.all([
                profilePromise,
                vehiclesPromise,
                reviewsPromise,
                postsPromise,
                shipmentAdsPromise,
                emptyTruckAdsPromise
            ]);
    
            if (!profileRes.ok) {
                 const errorText = await profileRes.text();
                 throw new Error(`Failed to pre-fetch profile data: ${profileRes.status} ${errorText}`);
            }
    
            const newProfileData = await profileRes.json();
            const newVehiclesData = vehiclesRes.ok ? await vehiclesRes.json() : [];
            const newReviewsData = reviewsRes.ok ? (await reviewsRes.json()).data || [] : [];
            const newPostsData = postsRes.ok ? await postsRes.json() : [];
            const newShipmentAdsData = shipmentAdsRes.ok ? await shipmentAdsRes.json() : [];
            const newEmptyTruckAdsData = emptyTruckAdsRes.ok ? await emptyTruckAdsRes.json() : [];
    
            const mappedVehicles: Vehicle[] = newVehiclesData.map((v: any) => ({
                id: v._id,
                driverName: v.driverName,
                vehicleName: v.vehicleName,
                licensePlate: v.licensePlate,
                imageUrl: v.imageUrl,
                vehicleType: v.vehicleType,
                currentLocation: v.currentLocation,
                color: v.vehicleColor,
                model: v.vehicleModel,
                status: v.status || 'متاح'
            }));
    
            const dataToCache: CachedProfileData = {
                profile: newProfileData,
                vehicles: mappedVehicles,
                reviews: newReviewsData,
                posts: newPostsData,
                shipmentAds: newShipmentAdsData,
                emptyTruckAds: newEmptyTruckAdsData,
            };
            
            setProfileCache(prev => new Map(prev).set('me', dataToCache));
    
        } catch (error) {
            console.error("Error pre-fetching profile data:", error);
        }
    };
    
    const handleLoginSuccess = (data: any) => {
        localStorage.setItem('authToken', data.token);
        setUser({
            _id: data._id,
            name: data.name,
            email: data.email,
            userType: data.userType
        });
        setUserType(data.userType);
        setLoginModalOpen(false);
        setScreen('home');
        handleAuthSuccess(data.token, data._id, data.userType);
    };
    
    const handleSignupSuccess = (data: any) => {
        localStorage.setItem('authToken', data.token);
        setUser({
            _id: data._id,
            name: data.name,
            email: data.email,
            userType: data.userType
        });
        setUserType(data.userType);
        setSignUpIndividualModalOpen(false);
        setSignUpCompanyModalOpen(false);
        setScreen('home');
        handleAuthSuccess(data.token, data._id, data.userType);
    };

    const handleOpenNotifications = () => {
        setScreen('notifications');
    };

    const handleOpenSearch = () => {
        setScreen('search');
    };
    
    const handleOpenMyProfile = (origin: Screen) => {
        setProfileTarget(null); // 'null' indicates it's the logged-in user's profile
        setProfileOrigin(origin);
        if (userType === 'individual') {
            setScreen('profileIndividual');
        } else {
            setScreen('profileCompany');
        }
    };

    const handleOpenOtherProfile = (user: any, origin: Screen) => {
        setProfileTarget(user);
        setProfileOrigin(origin);
        if (user.userType === 'individual') {
            setScreen('profileIndividual');
        } else {
            setScreen('profileCompany');
        }
    };

    const handleNavigateBackFromProfile = () => {
        setScreen(profileOrigin, 'backward');
    };


    const handleOpenSettings = () => {
        setScreen('settings');
    };
    
    const handleNavigateToHome = (direction: 'forward' | 'backward' = 'forward') => {
        setScreen('home', direction);
        if (direction === 'backward') {
            setIsAdToBeFeatured(false); // Reset featured status when navigating away from ad creation
        }
    };

    const handleNavigateToHistory = () => {
        setScreen('history');
    };
    
    const handleNavigateToLiveTracking = () => {
        setScreen('liveTracking');
    };

    const handleNavigateToProfileCompany = (refresh: boolean = false) => {
        if (refresh) {
            setProfileVersion(v => v + 1);
        }
        setScreen('profileCompany', 'backward');
    }

    const handleSelectCargoAd = () => {
        setCreateAdModalOpen(false);
        setScreen('createCargoAd');
    };

    const handleSelectTruckAd = () => {
        setCreateAdModalOpen(false);
        setScreen('createTruckAd');
    };

    const handleSelectCreatePost = () => {
        setCreateAdModalOpen(false);
        setScreen('createPost');
    };
    
    const handlePublishPost = async (postData: { text: string; mediaFile: File | null; }) => {
        setPublishingType('post');
        handleNavigateToHome('backward'); // Navigate immediately

        const token = localStorage.getItem('authToken');
        if (!token) {
            showToast('يجب تسجيل الدخول لإنشاء منشور.', 'error');
            setPublishingType('idle');
            return;
        }

        try {
            let mediaPayload = [];
            if (postData.mediaFile) {
                const formData = new FormData();
                formData.append('file', postData.mediaFile);
                
                const uploadRes = await fetch(`${API_BASE_URL}/api/upload/single`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData,
                });
                if (!uploadRes.ok) throw new Error('فشل في تحميل الوسائط.');

                const uploadData = await uploadRes.json();
                mediaPayload.push({
                    url: uploadData.filePath,
                    type: postData.mediaFile.type.startsWith('image') ? 'image' : 'video',
                });
            }

            const finalPostPayload = {
                text: postData.text,
                media: mediaPayload,
            };

            const postRes = await fetch(`${API_BASE_URL}/api/v1/posts`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(finalPostPayload),
            });
            if (!postRes.ok) {
                const errorData = await postRes.json();
                throw new Error(errorData.message || 'فشل في إنشاء المنشور.');
            }
            
            // Invalidate the profile cache to force a refetch on the profile screen.
            setProfileCache(prevCache => {
                const newCache = new Map(prevCache);
                newCache.delete('me');
                return newCache;
            });

            setPostsVersion(v => v + 1);

        } catch (error: any) {
            showToast(error.message, 'error');
            setPublishingType('idle');
        }
    };

    const handlePublishCargoAd = async (adData: { pickupLocation: string; deliveryLocation: string; pickupDate: string; truckType: string; description: string; mediaFile: File | null; }) => {
        setPublishingType('ad');
        handleNavigateToHome('backward');

        const token = localStorage.getItem('authToken');
        if (!token) {
            showToast('يجب تسجيل الدخول لإنشاء إعلان.', 'error');
            setPublishingType('idle');
            return;
        }

        try {
            let mediaPayload = [];
            if (adData.mediaFile) {
                const formData = new FormData();
                formData.append('file', adData.mediaFile);
                const uploadRes = await fetch(`${API_BASE_URL}/api/upload/single`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData,
                });
                if (!uploadRes.ok) {
                    const errorData = await uploadRes.json();
                    throw new Error(errorData.message || 'فشل في تحميل الوسائط.');
                }
                const uploadData = await uploadRes.json();
                mediaPayload.push({ url: uploadData.filePath, type: adData.mediaFile.type.startsWith('image') ? 'image' : 'video' });
            }

            const finalAdPayload = {
                pickupLocation: adData.pickupLocation,
                deliveryLocation: adData.deliveryLocation,
                pickupDate: adData.pickupDate,
                truckType: adData.truckType,
                description: adData.description,
                media: mediaPayload,
            };

            const res = await fetch(`${API_BASE_URL}/api/v1/shipmentads`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(finalAdPayload),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || 'فشل في إنشاء الإعلان.');
            }
            await res.json();
            
            // Invalidate the profile cache to force a refetch on the profile screen.
            setProfileCache(prevCache => {
                const newCache = new Map(prevCache);
                newCache.delete('me');
                return newCache;
            });
            
            setPostsVersion(v => v + 1);
        } catch (error: any) {
            showToast(error.message, 'error');
            setPublishingType('idle');
        }
    };
    
    const handlePublishEmptyTruckAd = async (adData: { currentLocation: string; preferredDestination: string; availabilityDate: string; truckType: string; additionalNotes: string; mediaFile: File | null; }) => {
        setPublishingType('ad');
        handleNavigateToHome('backward');

        const token = localStorage.getItem('authToken');
        if (!token) {
            showToast('يجب تسجيل الدخول لإنشاء إعلان.', 'error');
            setPublishingType('idle');
            return;
        }

        try {
            let mediaPayload = [];
            if (adData.mediaFile) {
                const formData = new FormData();
                formData.append('file', adData.mediaFile);
                const uploadRes = await fetch(`${API_BASE_URL}/api/upload/single`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData,
                });
                if (!uploadRes.ok) {
                    const errorData = await uploadRes.json();
                    throw new Error(errorData.message || 'فشل في تحميل الوسائط.');
                }
                const uploadData = await uploadRes.json();
                mediaPayload.push({ url: uploadData.filePath, type: adData.mediaFile.type.startsWith('image') ? 'image' : 'video' });
            }

            const finalAdPayload = {
                currentLocation: adData.currentLocation,
                preferredDestination: adData.preferredDestination,
                availabilityDate: adData.availabilityDate,
                truckType: adData.truckType,
                additionalNotes: adData.additionalNotes,
                media: mediaPayload,
            };

            const res = await fetch(`${API_BASE_URL}/api/v1/emptytruckads`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(finalAdPayload),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || 'فشل في إنشاء الإعلان.');
            }
            
            await res.json();
            
            // Invalidate the profile cache to force a refetch on the profile screen.
            setProfileCache(prevCache => {
                const newCache = new Map(prevCache);
                newCache.delete('me');
                return newCache;
            });

            setPostsVersion(v => v + 1);
        } catch (error: any) {
            showToast(error.message, 'error');
            setPublishingType('idle');
        }
    };

    const onPublishingComplete = useCallback(() => {
        setPublishingType('idle');
    }, []);

    const handleOpenEditProfile = () => {
        setScreen('editProfileCompany');
    }

    const handleOpenEditProfileIndividual = () => {
        setScreen('editProfileIndividual');
    };

    const handleOpenPrivacyPolicy = () => setScreen('privacyPolicy');
    const handleOpenAboutApp = () => setScreen('aboutApp');
    const handleOpenHelpCenter = () => setScreen('helpCenter');
    const handleOpenReportProblem = () => setScreen('reportProblem');
    const handleOpenWarnings = () => setScreen('warnings');

    const handleNavigateBackToSettings = () => {
        setScreen('settings', 'backward');
    };

    const handleOpenReportPost = (post: any, origin: Screen = 'home') => {
        setReportOrigin(origin);
        setReportedPost(post);
        setReportedUser(null);
        setScreen('reportPost');
    };
    
    const handleOpenReportProfile = (user: any, origin: Screen) => {
        setReportOrigin(origin);
        setReportedUser(user);
        setReportedPost(null);
        setScreen('reportProfile');
    };

    const handleNavigateBackFromReport = () => {
        setScreen(reportOrigin, 'backward');
    };

    const handleOpenSubscriptionModal = () => setSubscriptionModalOpen(true);

    const handleOpenChat = (user: { name: string; avatarUrl: string; }, origin: Screen) => {
        setChatTarget(user);
        setChatOrigin(origin);
        setScreen('chat');
    };
    
    const handleNavigateBackFromChat = () => {
        setScreen(chatOrigin, 'backward');
    };
    
    const handleOpenReportFromChat = (reportType: string) => {
        setChatReportType(reportType);
        setReportOrigin('chat'); // The origin is always the chat screen
        setScreen('reportChat');
    };

    const handleOpenVoiceCall = (user: { name: string; avatarUrl: string; }) => {
        setCallTarget(user);
        setScreen('voiceCall');
    };
    
    const handleEndCall = () => {
        setScreen(chatOrigin, 'backward'); // Return to wherever the call was initiated from (profile or chat)
    };
    
    const handleOpenVideoCall = (user: { name: string; avatarUrl: string; }) => {
        setVideoCallTarget(user);
        setScreen('videoCall');
    };

    const handleEndVideoCall = () => {
        setScreen(chatOrigin, 'backward'); // Return to wherever the call was initiated from (profile or chat)
    };

    const handleOpenChatList = () => {
        setScreen('chatList');
    };
    
    const handleOpenNewChat = () => {
        setScreen('newChat');
    };

    const handleOpenChatFromNew = (user: { name: string; avatarUrl: string; }) => {
        // When starting a chat from the "explore companies" screen, the origin for backing out
        // should be the explore screen itself.
        handleOpenChat(user, 'newChat');
    };

    const handleOpenFleetManagement = () => {
        setScreen('fleetManagement');
    };
    
    const handleOpenAddVehicle = () => {
        setVehicleToEdit(null);
        setAddVehicleModalOpen(true);
    };

    const handleOpenEditVehicle = (vehicle: Vehicle) => {
        setVehicleToEdit(vehicle);
        setAddVehicleModalOpen(true);
    };
    
    const openConfirmationModal = (config: Omit<ConfirmationModalConfig, 'isOpen'>) => {
        setConfirmationConfig({ ...config, isOpen: true });
    };

    const closeConfirmationModal = () => {
        setConfirmationConfig(prev => ({ ...prev, isOpen: false }));
    };

    const handleDeleteVehicle = (vehicleId: string) => {
        openConfirmationModal({
            title: "تأكيد الحذف",
            message: "هل أنت متأكد من رغبتك في حذف هذه المركبة؟ لا يمكن التراجع عن هذا الإجراء.",
            confirmButtonText: "نعم، احذف",
            onConfirm: async () => {
                const token = localStorage.getItem('authToken');
                if (!token) {
                    showToast('يجب تسجيل الدخول أولاً', 'error');
                    return;
                }
        
                let deleteSuccess = false;
        
                setSavingState({ 
                    isSaving: true, 
                    messages: ["جاري الحذف...", "تحديث بيانات الأسطول", "لحظة من فضلك..."],
                });
        
                try {
                    const res = await fetch(`${API_BASE_URL}/api/vehicles/${vehicleId}`, {
                        method: 'DELETE',
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
        
                    if (!res.ok) {
                        throw new Error('فشل في حذف المركبة.');
                    }
                    
                    setFleet(prevFleet => prevFleet.filter(v => v.id !== vehicleId));
        
                    setProfileCache(prevCache => {
                        const newCache = new Map(prevCache);
                        const myProfileCache = newCache.get('me');
                        if (myProfileCache) {
                            const typedMyProfileCache = myProfileCache as CachedProfileData;
                            const updatedVehicles = typedMyProfileCache.vehicles.filter((v: Vehicle) => v.id !== vehicleId);
                            const updatedProfileData = { ...typedMyProfileCache, vehicles: updatedVehicles };
                            newCache.set('me', updatedProfileData);
                        }
                        return newCache;
                    });
                    
                    deleteSuccess = true;
                    showToast('تم حذف المركبة بنجاح.');
                    
                } catch(e: any) {
                    console.error("Error deleting vehicle:", e);
                    showToast(e.message || 'حدث خطأ ما.', 'error');
                } finally {
                    if (deleteSuccess) {
                        handleNavigateToProfileCompany(false);
                        setTimeout(() => {
                            setSavingState({ isSaving: false, messages: [] });
                        }, 500);
                    } else {
                        setSavingState({ isSaving: false, messages: [] });
                    }
                }
            }
        });
    };
    
    const handleSaveVehicle = async (vehicleData: any) => {
        const token = localStorage.getItem('authToken');
        if (!token) {
            showToast('يجب تسجيل الدخول أولاً', 'error');
            return;
        }
    
        // Fix: Define isEditMode before vehicleToEdit is reset.
        const isEditMode = !!vehicleToEdit;
        setAddVehicleModalOpen(false);
        setSavingState({
            isSaving: true,
            messages: ["جاري الحفظ...", "نعزز أسطولك الآن", "نقوي بنيتك"],
        });
    
        try {
            let finalVehicleData = { ...vehicleData };
    
            // Handle image upload if a new image (base64) is present
            if (finalVehicleData.imageUrl && finalVehicleData.imageUrl.startsWith('data:')) {
                const blob = await fetch(finalVehicleData.imageUrl).then(res => res.blob());
                const formData = new FormData();
                formData.append('file', blob);
    
                const uploadRes = await fetch(`${API_BASE_URL}/api/upload/single`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData,
                });
    
                if (!uploadRes.ok) throw new Error('فشل في تحميل صورة المركبة.');
    
                const uploadData = await uploadRes.json();
                finalVehicleData.imageUrl = uploadData.filePath; // Replace base64 with Cloudinary URL
            }
    
            let finalVehicle: Vehicle;
    
            if (vehicleToEdit) {
                const res = await fetch(`${API_BASE_URL}/api/vehicles/${vehicleToEdit.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify(finalVehicleData),
                });
                if (!res.ok) {
                    const errorData = await res.json();
                    throw new Error(errorData.message || 'فشل في تحديث المركبة');
                }
                const savedData = await res.json();
                finalVehicle = {
                    id: savedData._id,
                    status: savedData.status || 'متاح',
                    driverName: savedData.driverName,
                    vehicleName: savedData.vehicleName,
                    licensePlate: savedData.licensePlate,
                    imageUrl: savedData.imageUrl,
                    vehicleType: savedData.vehicleType,
                    currentLocation: savedData.currentLocation,
                    color: savedData.vehicleColor,
                    model: savedData.vehicleModel,
                };
                setFleet(prevFleet => prevFleet.map(v => (v.id === vehicleToEdit.id ? finalVehicle : v)));
            } else {
                const res = await fetch(`${API_BASE_URL}/api/vehicles`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify(finalVehicleData),
                });
                if (!res.ok) {
                    const errorData = await res.json();
                    throw new Error(errorData.message || 'فشل في إضافة المركبة');
                }
                const savedVehicle = await res.json();
                finalVehicle = {
                    id: savedVehicle._id,
                    status: savedVehicle.status || 'متاح',
                    driverName: savedVehicle.driverName,
                    vehicleName: savedVehicle.vehicleName,
                    licensePlate: savedVehicle.licensePlate,
                    imageUrl: savedVehicle.imageUrl,
                    vehicleType: savedVehicle.vehicleType,
                    currentLocation: savedVehicle.currentLocation,
                    color: savedVehicle.vehicleColor,
                    model: savedVehicle.vehicleModel,
                };
                setFleet(prevFleet => [...prevFleet, finalVehicle]);
            }
    
            // Manually update profile cache to prevent skeleton loader for a seamless experience
            setProfileCache(prevCache => {
                const newCache = new Map(prevCache);
                const myProfileCache = newCache.get('me');
                if (myProfileCache) {
                    const typedMyProfileCache = myProfileCache as CachedProfileData;
                    const updatedVehicles = vehicleToEdit
                        ? typedMyProfileCache.vehicles.map((v: Vehicle) => (v.id === vehicleToEdit.id ? finalVehicle : v))
                        : [...typedMyProfileCache.vehicles, finalVehicle];
    
                    const updatedProfileData = { ...typedMyProfileCache, vehicles: updatedVehicles };
                    newCache.set('me', updatedProfileData);
                }
                return newCache;
            });
    
            setVehicleToEdit(null);
            setSavingState({ isSaving: false, messages: [] });
            showToast(isEditMode ? 'تم تحديث المركبة بنجاح.' : 'تمت إضافة المركبة بنجاح.');
            handleNavigateToProfileCompany(false); // Navigate WITHOUT triggering a refresh
    
        } catch (error: any) {
            console.error('Error saving vehicle:', error);
            showToast(error.message || 'حدث خطأ أثناء حفظ المركبة', 'error');
            setSavingState({ isSaving: false, messages: [] });
        }
    };
    

    const handleUpdateProfile = async (profilePayload: any) => {
        const token = localStorage.getItem('authToken');
        if (!token) {
            showToast('يجب تسجيل الدخول أولاً', 'error');
            return;
        }
    
        setSavingState({
            isSaving: true,
            messages: ["يرجى الانتظار...", "نقوم بتحديث هويتك الرقمية", "نجعل ملفك أكثر جاذبية"],
        });
    
        let updateSuccess = false;
        let finalPayload = { ...profilePayload };
    
        try {
            const uploadFile = async (base64Data: string) => {
                const blob = await fetch(base64Data).then((res) => res.blob());
                const formData = new FormData();
                formData.append('file', blob);
                const res = await fetch(`${API_BASE_URL}/api/upload/single`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData,
                });
                if (!res.ok) throw new Error('فشل تحميل الملف.');
                const data = await res.json();
                return data.filePath;
            };
    
            if (finalPayload.avatar && finalPayload.avatar.startsWith('data:')) {
                finalPayload.avatar = await uploadFile(finalPayload.avatar);
            }
    
            if (finalPayload.coverImage && finalPayload.coverImage.startsWith('data:')) {
                finalPayload.coverImage = await uploadFile(finalPayload.coverImage);
            }
    
            if (finalPayload.fleetImages && Array.isArray(finalPayload.fleetImages)) {
                const newImagesBase64 = finalPayload.fleetImages.filter((img: string) => img.startsWith('data:'));
                const existingImageUrls = finalPayload.fleetImages.filter((img: string) => !img.startsWith('data:'));
    
                if (newImagesBase64.length > 0) {
                    const fleetFormData = new FormData();
                    const blobs = await Promise.all(newImagesBase64.map(b64 => fetch(b64).then(res => res.blob())));
                    blobs.forEach(blob => {
                        fleetFormData.append('files', blob);
                    });
    
                    const fleetRes = await fetch(`${API_BASE_URL}/api/upload/multiple`, {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${token}` },
                        body: fleetFormData,
                    });
    
                    if (!fleetRes.ok) throw new Error('فشل في تحميل صور الأسطول.');
    
                    const fleetUploadData = await fleetRes.json();
                    const newUrls = fleetUploadData.filePaths || []; // FIX: Access filePaths property
                    finalPayload.fleetImages = [...existingImageUrls, ...newUrls];
                }
            }
    
            const res = await fetch(`${API_BASE_URL}/api/v1/profile/me`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(finalPayload),
            });
    
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || 'فشل في تحديث الملف الشخصي.');
            }
    
            const updatedProfileData = await res.json();
    
            setProfileCache(prevCache => {
                const newCache = new Map(prevCache);
                const myProfileCache = newCache.get('me');
                if (myProfileCache) {
                    const typedMyProfileCache = myProfileCache as CachedProfileData;
                    const newCachedData = {
                        ...typedMyProfileCache,
                        profile: { ...typedMyProfileCache.profile, ...updatedProfileData },
                    };
                    newCache.set('me', newCachedData);
                } else {
                    newCache.set('me', { profile: updatedProfileData, vehicles: [], reviews: [] });
                }
                return newCache;
            });
    
            updateSuccess = true;
    
        } catch (error: any) {
            console.error('Error updating profile:', error);
            showToast(error.message || 'حدث خطأ أثناء تحديث الملف الشخصي', 'error');
        } finally {
            if (updateSuccess) {
                showToast('تم تحديث الملف الشخصي بنجاح.');
                handleNavigateToProfileCompany(false);
                setTimeout(() => {
                    setSavingState({ isSaving: false, messages: [] });
                }, 500);
            } else {
                setSavingState({ isSaving: false, messages: [] });
            }
        }
    };
    
    const handleUpdateIndividualProfile = async (profilePayload: any) => {
        const token = localStorage.getItem('authToken');
        if (!token) {
            showToast('يجب تسجيل الدخول أولاً', 'error');
            return;
        }

        setSavingState({ isSaving: true, messages: ["جاري حفظ التغييرات..."] });

        let updateSuccess = false;
        let finalPayload = { ...profilePayload };

        try {
            if (finalPayload.avatar && finalPayload.avatar.startsWith('data:')) {
                const blob = await fetch(finalPayload.avatar).then((res) => res.blob());
                const formData = new FormData();
                formData.append('file', blob);
                const res = await fetch(`${API_BASE_URL}/api/upload/single`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData,
                });
                if (!res.ok) throw new Error('فشل تحميل صورة الملف الشخصي.');
                const data = await res.json();
                finalPayload.avatar = data.filePath;
            }

            const res = await fetch(`${API_BASE_URL}/api/v1/profile/me`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(finalPayload),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || 'فشل في تحديث الملف الشخصي.');
            }
            
            const updatedProfileData = await res.json();

            setProfileCache(prevCache => {
                const newCache = new Map(prevCache);
                const myProfileCache = newCache.get('me');
                if (myProfileCache) {
                    const typedMyProfileCache = myProfileCache as CachedProfileData;
                    const newCachedData = {
                        ...typedMyProfileCache,
                        profile: { ...typedMyProfileCache.profile, ...updatedProfileData },
                    };
                    newCache.set('me', newCachedData);
                } else {
                    newCache.set('me', { profile: updatedProfileData, vehicles: [], reviews: [] });
                }
                return newCache;
            });
            
            updateSuccess = true;

        } catch (error: any) {
            console.error('Error updating individual profile:', error);
            showToast(error.message || 'حدث خطأ أثناء تحديث الملف الشخصي', 'error');
        } finally {
            if (updateSuccess) {
                showToast('تم تحديث الملف الشخصي بنجاح.');
                setScreen('profileIndividual', 'backward');
                setTimeout(() => {
                    setSavingState({ isSaving: false, messages: [] });
                }, 500); // Delay to allow screen transition
            } else {
                setSavingState({ isSaving: false, messages: [] });
            }
        }
    };


    const handleCloseVehicleModal = () => {
        setAddVehicleModalOpen(false);
        setVehicleToEdit(null);
    };

    const handleOpenAddReviewModal = (profile: any) => {
        setReviewTargetProfile(profile);
        setAddReviewModalOpen(true);
    };

    const handleCloseAddReviewModal = () => {
        setAddReviewModalOpen(false);
        setReviewTargetProfile(null);
    };
    
    // New handler for Delete Review Modal
    const handleOpenDeleteReviewModal = (review: any) => {
        setReviewToDelete(review);
        setDeleteReviewModalOpen(true);
    };

    const handleCloseDeleteReviewModal = () => {
        setDeleteReviewModalOpen(false);
        setReviewToDelete(null);
    };

    const handleReviewSubmit = async (reviewData: { rating: number; comment: string; media: string | null }) => {
        handleCloseAddReviewModal();

        if (!reviewTargetProfile || !user) {
            showToast("خطأ: لا يمكن تحديد المستخدم أو الملف الشخصي.", 'error');
            return;
        }

        const profileId = reviewTargetProfile._id;
        const tempId = `temp_${Date.now()}`;

        const tempReview = {
            _id: tempId,
            rating: reviewData.rating,
            comment: reviewData.comment,
            media: reviewData.media ? [reviewData.media] : [], // API expects an array
            author: {
                _id: user._id,
                name: user.name,
                avatar: user.avatar,
            },
            profile: profileId,
            createdAt: new Date().toISOString(),
        };

        // Optimistically update cache
        setProfileCache(prev => {
            const newCache = new Map(prev);
            const cachedData = newCache.get(profileId) as CachedProfileData | undefined;
            if (cachedData) {
                const updatedReviews = [tempReview, ...cachedData.reviews];
                const newReviewCount = (cachedData.profile.reviewCount || 0) + 1;
                const totalRating = (cachedData.profile.rating || 0) * (cachedData.profile.reviewCount || 0);
                const newAverageRating = (totalRating + tempReview.rating) / newReviewCount;
                const updatedProfile = {
                    ...cachedData.profile,
                    reviewCount: newReviewCount,
                    rating: newAverageRating,
                };
                newCache.set(profileId, { ...cachedData, profile: updatedProfile, reviews: updatedReviews });
            }
            return newCache;
        });

        const token = localStorage.getItem('authToken');
        if (!token) {
            showToast('يجب تسجيل الدخول لإضافة تقييم.', 'error');
            // Note: In a real app, you'd add logic here to revert the optimistic update.
            return;
        }

        try {
            let finalMediaUrls: string[] = [];
            if (reviewData.media) {
                const blob = await fetch(reviewData.media).then((res) => res.blob());
                const formData = new FormData();
                formData.append('file', blob);

                const uploadRes = await fetch(`${API_BASE_URL}/api/upload/single`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData,
                });
                if (!uploadRes.ok) throw new Error('فشل تحميل صورة التقييم.');
                const uploadData = await uploadRes.json();
                finalMediaUrls.push(uploadData.filePath);
            }

            const response = await fetch(`${API_BASE_URL}/api/reviews/${profileId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({
                    rating: reviewData.rating,
                    comment: reviewData.comment,
                    media: finalMediaUrls,
                }),
            });

            const finalReview = await response.json();
            if (!response.ok) {
                throw new Error(finalReview.message || 'فشل إرسال التقييم.');
            }

            // On success, replace temp review with the final one from the server
            setProfileCache(prev => {
                const newCache = new Map(prev);
                const cachedData = newCache.get(profileId) as CachedProfileData | undefined;
                if (cachedData) {
                    const finalReviews = cachedData.reviews.map(r => (r._id === tempId ? finalReview : r));
                    newCache.set(profileId, { ...cachedData, reviews: finalReviews });
                }
                return newCache;
            });
            showToast('تم نشر تقييمك بنجاح.');

        } catch (err: any) {
            showToast(`فشل نشر التقييم: ${err.message}`, 'error');
            // On failure, revert the optimistic update
            setProfileCache(prev => {
                const newCache = new Map(prev);
                const cachedData = newCache.get(profileId) as CachedProfileData | undefined;
                if (cachedData) {
                    const revertedReviews = cachedData.reviews.filter(r => r._id !== tempId);
                    const newReviewCount = Math.max(0, (cachedData.profile.reviewCount || 1) - 1);
                    const totalRating = (cachedData.profile.rating || 0) * (cachedData.profile.reviewCount || 1);
                    const newAverageRating = newReviewCount > 0 ? (totalRating - tempReview.rating) / newReviewCount : 0;
                    const revertedProfile = {
                        ...cachedData.profile,
                        reviewCount: newReviewCount,
                        rating: newAverageRating,
                    };
                    newCache.set(profileId, { ...cachedData, profile: revertedProfile, reviews: revertedReviews });
                }
                return newCache;
            });
        }
    };


    const screensWithBottomNav: Screen[] = ['home', 'history', 'liveTracking', 'settings'];

    const renderModals = () => (
        <>
            <div className="toast-container">
                {toasts.map(toast => (
                    <Toast
                        key={toast.id}
                        message={toast.message}
                        type={toast.type}
                        onClose={() => removeToast(toast.id)}
                    />
                ))}
            </div>
            {savingState.isSaving && <SavingIndicator messages={savingState.messages} />}
            <LoginModal
                isOpen={isLoginModalOpen}
                onClose={() => setLoginModalOpen(false)}
                onLoginSuccess={handleLoginSuccess}
            />
            <ForgotPasswordModal
                isOpen={isForgotPasswordModalOpen}
                onClose={() => setForgotPasswordModalOpen(false)}
            />
            <AccountTypeSelectionModal
                isOpen={isAccountTypeModalOpen}
                onClose={() => setAccountTypeModalOpen(false)}
                onSelectIndividual={handleSelectIndividual}
                onSelectCompany={handleSelectCompany}
            />
             <SignUpIndividualModal
                isOpen={isSignUpIndividualModalOpen}
                onClose={() => setSignUpIndividualModalOpen(false)}
                onSignupSuccess={handleSignupSuccess}
            />
            <SignUpCompanyModal
                isOpen={isSignUpCompanyModalOpen}
                onClose={() => setSignUpCompanyModalOpen(false)}
                onSignupSuccess={handleSignupSuccess}
            />
             <CreateAdModal
                isOpen={isCreateAdModalOpen}
                onClose={() => setCreateAdModalOpen(false)}
                onSelectCargo={handleSelectCargoAd}
                onSelectTruck={handleSelectTruckAd}
                onSelectPost={handleSelectCreatePost}
            />
            <SubscriptionModal
                isOpen={isSubscriptionModalOpen}
                onClose={() => setSubscriptionModalOpen(false)}
            />
            <AddVehicleModal
                isOpen={isAddVehicleModalOpen}
                onClose={handleCloseVehicleModal}
                onSaveVehicle={handleSaveVehicle}
                vehicleToEdit={vehicleToEdit}
            />
            <ConfirmationModal
                isOpen={confirmationConfig.isOpen}
                onClose={closeConfirmationModal}
                onConfirm={() => {
                    confirmationConfig.onConfirm();
                    closeConfirmationModal();
                }}
                title={confirmationConfig.title}
                message={confirmationConfig.message}
                confirmButtonText={confirmationConfig.confirmButtonText}
            />
             <LogoutConfirmationModal 
                isOpen={isLogoutConfirmModalOpen}
                onClose={() => setLogoutConfirmModalOpen(false)}
                onConfirm={handleConfirmLogout}
            />
            
            <CommentSheet 
                isOpen={isCommentSheetOpen}
                onClose={handleCloseCommentSheet}
                post={commentPostTarget}
                onOpenReplySheet={handleOpenReplySheet}
                user={user}
                onShowToast={showToast}
                onCommentAdded={handleCommentAdded}
            />
            <ReplySheet 
                isOpen={isReplySheetOpen}
                onClose={handleCloseReplySheet}
                comment={activeCommentForReply}
            />
            
            <AddReviewModal 
                isOpen={isAddReviewModalOpen} 
                onClose={handleCloseAddReviewModal}
                onReviewSubmit={handleReviewSubmit}
            />
            <DeleteReviewModal
                isOpen={isDeleteReviewModalOpen}
                onClose={handleCloseDeleteReviewModal}
                review={reviewToDelete}
            />
        </>
    );

    return (
        <>
            <div className={`app-wrapper ${isInitialLoad ? 'initial-load' : ''}`}>
                <SplashScreen
                    className={getScreenClassName('splash')}
                    onOpenAccountTypeModal={() => setAccountTypeModalOpen(true)}
                    onOpenLoginModal={() => setLoginModalOpen(true)}
                    onOpenForgotPasswordModal={() => setForgotPasswordModalOpen(true)}
                />
                <HomeScreen
                    className={getScreenClassName('home')}
                    onOpenNotifications={handleOpenNotifications}
                    onOpenSearch={handleOpenSearch}
                    onOpenCreateAdModal={() => setCreateAdModalOpen(true)}
                    onOpenReportPost={(post) => handleOpenReportPost(post, 'home')}
                    onOpenMyProfile={() => handleOpenMyProfile('home')}
                    onOpenOtherProfile={(user) => handleOpenOtherProfile(user, 'home')}
                    onOpenChat={(user) => handleOpenChat(user, 'home')}
                    onOpenChatList={handleOpenChatList}
                    onOpenCommentSheet={handleOpenCommentSheet}
                    companiesCache={companiesCache}
                    setCompaniesCache={setCompaniesCache}
                    user={user}
                    postsVersion={postsVersion}
                    publishingType={publishingType}
                    onPublishingComplete={onPublishingComplete}
                    onOpenConfirmationModal={openConfirmationModal}
                    deletedItemIds={deletedItemIds}
                    addDeletedItemId={addDeletedItemId}
                    onShowToast={showToast}
                />
                <HistoryScreen
                    className={getScreenClassName('history')}
                />
                <LiveTrackingScreen
                    className={getScreenClassName('liveTracking')}
                />
                <NotificationsScreen
                    className={getScreenClassName('notifications')}
                    onNavigateBack={() => handleNavigateToHome('backward')}
                />
                <SearchScreen
                    className={getScreenClassName('search')}
                    onNavigateBack={() => handleNavigateToHome('backward')}
                />
                <CreateCargoAdScreen
                    className={getScreenClassName('createCargoAd')}
                    onNavigateBack={() => handleNavigateToHome('backward')}
                    onPublishAd={handlePublishCargoAd}
                    coinBalance={coinBalance}
                    isAdToBeFeatured={isAdToBeFeatured}
                    setIsAdToBeFeatured={setIsAdToBeFeatured}
                    onOpenSubscriptionModal={handleOpenSubscriptionModal}
                />
                <CreateTruckAdScreen
                    className={getScreenClassName('createTruckAd')}
                    onNavigateBack={() => handleNavigateToHome('backward')}
                    onPublishAd={handlePublishEmptyTruckAd}
                    coinBalance={coinBalance}
                    isAdToBeFeatured={isAdToBeFeatured}
                    setIsAdToBeFeatured={setIsAdToBeFeatured}
                    onOpenSubscriptionModal={handleOpenSubscriptionModal}
                />
                <CreatePostScreen
                    className={getScreenClassName('createPost')}
                    onNavigateBack={() => handleNavigateToHome('backward')}
                    onPostCreated={handlePublishPost}
                    user={user}
                />
                <ProfileIndividualScreen
                    className={getScreenClassName('profileIndividual')}
                    onNavigateBack={handleNavigateBackFromProfile}
                    onLogout={handleLogout}
                    onOpenEditProfile={handleOpenEditProfileIndividual}
                    profileCache={profileCache}
                    setProfileCache={setProfileCache}
                    profileData={profileTarget}
                    onOpenChat={(user) => handleOpenChat(user, 'profileIndividual')}
                    onOpenVoiceCall={handleOpenVoiceCall}
                    onOpenVideoCall={handleOpenVideoCall}
                    onOpenReportProfile={(user) => handleOpenReportProfile(user, 'profileIndividual')}
                    profileOrigin={profileOrigin}
                />
                <ProfileCompanyScreen
                    key={profileTarget?._id || user?._id || 'me-logged-out'}
                    className={getScreenClassName('profileCompany')}
                    onNavigateBack={handleNavigateBackFromProfile}
                    onEditProfile={handleOpenEditProfile}
                    onLogout={handleLogout}
                    onOpenReportPost={(post) => handleOpenReportPost(post, 'profileCompany')}
                    onOpenReportProfile={(user) => handleOpenReportProfile(user, 'profileCompany')}
                    onOpenChat={(user) => handleOpenChat(user, 'profileCompany')}
                    onOpenVoiceCall={handleOpenVoiceCall}
                    onOpenVideoCall={handleOpenVideoCall}
                    onOpenFleetManagement={handleOpenFleetManagement}
                    onOpenAddReviewModal={handleOpenAddReviewModal}
                    onOpenDeleteReviewModal={handleOpenDeleteReviewModal}
                    profileData={profileTarget}
                    profileOrigin={profileOrigin}
                    profileVersion={profileVersion}
                    profileCache={profileCache}
                    setProfileCache={setProfileCache}
                    onOpenConfirmationModal={openConfirmationModal}
                    addDeletedItemId={addDeletedItemId}
                    onShowToast={showToast}
                    user={user}
                />
                <EditProfileCompanyScreen
                    className={getScreenClassName('editProfileCompany')}
                    onNavigateBack={handleNavigateToProfileCompany}
                    setSavingState={setSavingState}
                    onSave={handleUpdateProfile}
                    profileCache={profileCache}
                />
                <EditProfileIndividualScreen
                    className={getScreenClassName('editProfileIndividual')}
                    onNavigateBack={() => setScreen('profileIndividual', 'backward')}
                    onSave={handleUpdateIndividualProfile}
                    profileCache={profileCache}
                />
                <SettingsScreen
                    className={getScreenClassName('settings')}
                    onNavigateBack={() => handleNavigateToHome('backward')}
                    onOpenPrivacyPolicy={handleOpenPrivacyPolicy}
                    onOpenAboutApp={handleOpenAboutApp}
                    onOpenHelpCenter={handleOpenHelpCenter}
                    onOpenReportProblem={handleOpenReportProblem}
                    onOpenWarnings={handleOpenWarnings}
                    onOpenSubscriptionModal={handleOpenSubscriptionModal}
                />
                <PrivacyPolicyScreen
                    className={getScreenClassName('privacyPolicy')}
                    onNavigateBack={handleNavigateBackToSettings}
                />
                 <AboutAppScreen
                    className={getScreenClassName('aboutApp')}
                    onNavigateBack={handleNavigateBackToSettings}
                />
                 <HelpCenterScreen
                    className={getScreenClassName('helpCenter')}
                    onNavigateBack={handleNavigateBackToSettings}
                />
                <ReportProblemScreen
                    className={getScreenClassName('reportProblem')}
                    onNavigateBack={handleNavigateBackToSettings}
                />
                <WarningsScreen
                    className={getScreenClassName('warnings')}
                    onNavigateBack={handleNavigateBackToSettings}
                />
                <ReportPostScreen 
                    className={getScreenClassName('reportPost')}
                    onNavigateBack={handleNavigateBackFromReport}
                    post={reportedPost}
                />
                <ReportPostScreen 
                    className={getScreenClassName('reportProfile')}
                    onNavigateBack={handleNavigateBackFromReport}
                    user={reportedUser}
                />
                <ChatScreen 
                    className={getScreenClassName('chat')}
                    onNavigateBack={handleNavigateBackFromChat}
                    user={chatTarget}
                    onOpenProfile={(user) => handleOpenOtherProfile(user, 'chat')}
                    onOpenReportFromChat={handleOpenReportFromChat}
                    onOpenVoiceCall={() => handleOpenVoiceCall(chatTarget)}
                    onOpenVideoCall={() => handleOpenVideoCall(chatTarget)}
                    chatOrigin={chatOrigin}
                />
                <ChatListScreen
                    className={getScreenClassName('chatList')}
                    onNavigateBack={() => handleNavigateToHome('backward')}
                    onOpenNewChat={handleOpenNewChat}
                    onOpenChat={(user) => handleOpenChat(user, 'chatList')}
                />
                <NewChatScreen
                    className={getScreenClassName('newChat')}
                    onNavigateBack={() => setScreen('chatList', 'backward')}
                    onOpenChat={handleOpenChatFromNew}
                />
                <FleetManagementScreen
                    className={getScreenClassName('fleetManagement')}
                    onNavigateBack={() => setScreen('profileCompany', 'backward')}
                    fleet={fleet}
                    onOpenAddVehicleModal={handleOpenAddVehicle}
                    onEditVehicle={handleOpenEditVehicle}
                    onDeleteVehicle={handleDeleteVehicle}
                />
                <ReportChatScreen
                    className={getScreenClassName('reportChat')}
                    onNavigateBack={() => setScreen('chat', 'backward')}
                    reportType={chatReportType}
                    user={chatTarget}
                />
                <VoiceCallScreen
                    className={getScreenClassName('voiceCall')}
                    user={callTarget}
                    onEndCall={handleEndCall}
                />
                <VideoCallScreen
                    className={getScreenClassName('videoCall')}
                    user={videoCallTarget}
                    onEndCall={handleEndVideoCall}
                />
            </div>
            {screensWithBottomNav.includes(activeScreen) && (
                <BottomNav
                    activeScreen={activeScreen}
                    onNavigateHome={() => setScreen('home')}
                    onNavigateHistory={() => setScreen('history')}
                    onNavigateLiveTracking={() => setScreen('liveTracking')}
                    onOpenSettings={() => setScreen('settings')}
                />
            )}
            {modalRoot && createPortal(renderModals(), modalRoot)}
        </>
    );
};

export default App;

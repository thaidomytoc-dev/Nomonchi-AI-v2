import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
        import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";
        import { getFirestore, doc, getDoc, setDoc, deleteDoc, collection, getDocs, increment, query, where } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
        import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signInWithEmailAndPassword, createUserWithEmailAndPassword, getAdditionalUserInfo, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

        const firebaseConfig = {
            apiKey: "AIzaSyAP85oducAAiljlcjZpTtEEzZYc9gvWmGo",
            authDomain: "nomonchi-45399.firebaseapp.com",
            projectId: "nomonchi-45399",
            storageBucket: "nomonchi-45399.firebasestorage.app",
            messagingSenderId: "327401984925",
            appId: "1:327401984925:web:a1351e99f7650cd2f01574",
            measurementId: "G-6WTXBH5GQR"
        };

        const app = initializeApp(firebaseConfig);
        try {
            getAnalytics(app);
        } catch (err) {
            // Analytics may be blocked in preview iframes
        }
        const db = getFirestore(app);
        const auth = getAuth(app);
        const googleProvider = new GoogleAuthProvider();

        window.NomonchiAuth = {
            getCurrentUser: () => auth.currentUser,
            async signInWithGoogle() {
                const ua = navigator.userAgent || '';
                const isAndroidWebView = /;\s*wv\)/i.test(ua) || (/\bAndroid\b/i.test(ua) && /\bVersion\/\d/i.test(ua) && !/Chrome\/\d+/i.test(ua));
                if (isAndroidWebView) {
                    const wvErr = new Error('Google Sign-In is blocked inside embedded Android WebView');
                    wvErr.code = 'auth/webview-unsupported';
                    throw wvErr;
                }
                googleProvider.setCustomParameters({ prompt: 'select_account' });
                try {
                    const res = await signInWithPopup(auth, googleProvider);
                    const info = getAdditionalUserInfo(res);
                    return { user: res.user, isNewUser: Boolean(info?.isNewUser) };
                } catch (err) {
                    const redirectFallbackCodes = new Set([
                        'auth/popup-blocked',
                        'auth/operation-not-supported-in-this-environment',
                        'auth/web-storage-unsupported'
                    ]);
                    if (redirectFallbackCodes.has(err?.code)) {
                        let isEmbeddedOrLocalFile = false;
                        try {
                            isEmbeddedOrLocalFile = (window.self !== window.top) || (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1');
                        } catch (e) {
                            isEmbeddedOrLocalFile = true;
                        }
                        if (isEmbeddedOrLocalFile) {
                            const previewErr = new Error('Google Sign-In redirect disabled in preview/iframe');
                            previewErr.code = 'auth/preview-environment';
                            throw previewErr;
                        }
                        await signInWithRedirect(auth, googleProvider);
                        return { redirecting: true };
                    }
                    throw err;
                }
            },
            async checkRedirectResult() {
                const res = await getRedirectResult(auth);
                if (!res || !res.user) return null;
                const info = getAdditionalUserInfo(res);
                return { user: res.user, isNewUser: Boolean(info?.isNewUser) };
            },
            async signInEmail(email, password) {
                const res = await signInWithEmailAndPassword(auth, email, password);
                return res.user;
            },
            async registerEmail(email, password) {
                const res = await createUserWithEmailAndPassword(auth, email, password);
                return res.user;
            },
            async logout() {
                await signOut(auth);
            },
            onChange(cb) {
                return onAuthStateChanged(auth, cb);
            }
        };

        window.NomonchiFirestore = {
            ready: true,
            async saveMemoryBrain(charId, brainData) {
                if (!charId) return false;
                const ref = doc(db, "ai_memory", charId);
                await setDoc(ref, {
                    ...brainData,
                    characterId: charId,
                    updatedAt: new Date().toISOString()
                }, { merge: true });
                return true;
            },
            async incrementCharacterStats(charId, deltas = {}) {
                if (!charId) return false;
                const ref = doc(db, "ai_memory", charId);
                const payload = { updatedAt: new Date().toISOString() };
                if (typeof deltas.chatCount === 'number' && deltas.chatCount !== 0) {
                    payload.chatCount = increment(deltas.chatCount);
                }
                if (typeof deltas.otherUsersChatCount === 'number' && deltas.otherUsersChatCount !== 0) {
                    payload.otherUsersChatCount = increment(deltas.otherUsersChatCount);
                }
                if (typeof deltas.likesCount === 'number' && deltas.likesCount !== 0) {
                    payload.likesCount = increment(deltas.likesCount);
                }
                if (typeof deltas.followersCount === 'number' && deltas.followersCount !== 0) {
                    payload.followersCount = increment(deltas.followersCount);
                }
                await setDoc(ref, payload, { merge: true });
                return true;
            },
            async loadAllMemoryBrains() {
                const snap = await getDocs(collection(db, "ai_memory"));
                const result = {};
                snap.forEach(d => {
                    result[d.id] = d.data();
                });
                return result;
            },
            async saveKeywordsBank(charId, keywords) {
                if (!charId) return false;
                const ref = doc(db, "ai_keywords", charId);
                await setDoc(ref, {
                    characterId: charId,
                    keywords: keywords || [],
                    updatedAt: new Date().toISOString()
                }, { merge: true });
                return true;
            },
            async loadAllKeywordsBanks() {
                const snap = await getDocs(collection(db, "ai_keywords"));
                const result = {};
                snap.forEach(d => {
                    result[d.id] = d.data();
                });
                return result;
            },
            async saveChatHistory(charId, messages, affection, lastDelta = null, uid = null) {
                if (!charId) return false;
                const rawUid = uid || auth.currentUser?.uid || "";
                const safeUid = String(rawUid).trim().replace(/[\/\s]/g, "_");
                if (!safeUid) {
                    // Chưa có uid (khách chưa đăng nhập): không ghi đè vào doc chung của ai_chats
                    return false;
                }
                const docId = `${safeUid}__${charId}`;
                const ref = doc(db, "ai_chats", docId);
                await setDoc(ref, {
                    uid: safeUid,
                    characterId: charId,
                    messages: (messages || []).slice(-200),
                    affection: typeof affection === "number" ? affection : 0,
                    lastDelta: lastDelta,
                    updatedAt: new Date().toISOString()
                }, { merge: true });
                return true;
            },
            async loadAllChatHistories(uid = null) {
                const rawUid = uid || auth.currentUser?.uid || "";
                const safeUid = String(rawUid).trim().replace(/[\/\s]/g, "_");
                if (!safeUid) return {};
                const q = query(collection(db, "ai_chats"), where("uid", "==", safeUid));
                const snap = await getDocs(q);
                const result = {};
                const prefix = `${safeUid}__`;
                snap.forEach(d => {
                    const data = d.data() || {};
                    const cid = data.characterId || (d.id.startsWith(prefix) ? d.id.slice(prefix.length) : d.id);
                    if (cid) result[cid] = data;
                });
                return result;
            },
            async saveUserProfile(userData, uid = null) {
                const docId = uid || auth.currentUser?.uid || userData?.userId;
                if (!docId) return false;
                const ref = doc(db, "ai_user_profile", docId);
                await setDoc(ref, {
                    ...userData,
                    uid: docId,
                    updatedAt: new Date().toISOString()
                }, { merge: true });
                return true;
            },
            async loadUserProfile(uid = null) {
                const docId = uid || auth.currentUser?.uid;
                if (!docId) return null;
                const ref = doc(db, "ai_user_profile", docId);
                const snap = await getDoc(ref);
                return snap.exists() ? snap.data() : null;
            },
            async deleteCharacterDocs(charId, requesterUid = null) {
                const uid = requesterUid || auth.currentUser?.uid;
                if (!charId || !uid) return false;
                try {
                    const snap = await getDoc(doc(db, "ai_memory", charId));
                    if (snap.exists()) {
                        const data = snap.data();
                        if (data.creatorId && data.creatorId !== uid) {
                            return false;
                        }
                    }
                } catch (e) {
                    return false;
                }
                const safeUid = String(uid).trim().replace(/[\/\s]/g, "_");
                await Promise.allSettled([
                    deleteDoc(doc(db, "ai_memory", charId)),
                    deleteDoc(doc(db, "ai_keywords", charId)),
                    deleteDoc(doc(db, "ai_chats", `${safeUid}__${charId}`)),
                    deleteDoc(doc(db, "ai_chats", charId))
                ]);
                return true;
            },
            async registerReferralCode(code, ownerName) {
                if (!code) return false;
                const ref = doc(db, "ai_referrals", code);
                await setDoc(ref, {
                    code,
                    ownerName: ownerName || "Bạn",
                    updatedAt: new Date().toISOString()
                }, { merge: true });
                return true;
            },
            async getReferralDoc(code) {
                if (!code) return null;
                const snap = await getDoc(doc(db, "ai_referrals", code));
                return snap.exists() ? snap.data() : null;
            },
            async creditReferralOwner(code, amount = 100) {
                if (!code) return false;
                const ref = doc(db, "ai_referrals", code);
                await setDoc(ref, {
                    code,
                    pendingBonus: increment(Number(amount) || 0),
                    updatedAt: new Date().toISOString()
                }, { merge: true });
                return true;
            },
            async claimReferralPendingBonus(code) {
                if (!code) return 0;
                const ref = doc(db, "ai_referrals", code);
                const snap = await getDoc(ref);
                if (!snap.exists()) return 0;
                const bonus = snap.data().pendingBonus || 0;
                if (bonus > 0) {
                    await setDoc(ref, { pendingBonus: 0, updatedAt: new Date().toISOString() }, { merge: true });
                }
                return bonus;
            },
            async saveTiktokSubmission(sub) {
                if (!sub || !sub.id) return false;
                await setDoc(doc(db, "tiktok_submissions", sub.id), sub, { merge: true });
                return true;
            },
            async loadUserTiktokSubmissions(userId) {
                const uid = String(userId || "").trim();
                if (!uid) return [];
                const q = query(collection(db, "tiktok_submissions"), where("userId", "==", uid));
                const snap = await getDocs(q);
                const arr = [];
                snap.forEach(d => arr.push(d.data()));
                return arr.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
            },
            async loadAllTiktokSubmissions() {
                const snap = await getDocs(collection(db, "tiktok_submissions"));
                const arr = [];
                snap.forEach(d => arr.push(d.data()));
                return arr.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
            },
            async updateTiktokSubmissionStatus(subId, status) {
                if (!subId) return false;
                await setDoc(doc(db, "tiktok_submissions", subId), {
                    status,
                    reviewedAt: new Date().toISOString()
                }, { merge: true });
                return true;
            },
            async addApprovedTiktokReward(userId, amount) {
                const uid = userId || "default_user";
                const ref = doc(db, "ai_tiktok_rewards", uid);
                await setDoc(ref, {
                    userId: uid,
                    pendingReward: increment(Number(amount) || 0),
                    updatedAt: new Date().toISOString()
                }, { merge: true });
                return true;
            },
            async claimApprovedTiktokRewards(userId) {
                const uid = userId || "default_user";
                const ref = doc(db, "ai_tiktok_rewards", uid);
                const snap = await getDoc(ref);
                if (!snap.exists()) return 0;
                const reward = snap.data().pendingReward || 0;
                if (reward > 0) {
                    await setDoc(ref, { pendingReward: 0, updatedAt: new Date().toISOString() }, { merge: true });
                }
                return reward;
            },
            async sendUserNotification(recipientUid, notif) {
                if (!recipientUid || !notif || !notif.id) return false;
                await setDoc(doc(db, "ai_notifications", notif.id), {
                    ...notif,
                    recipientUid
                }, { merge: true });
                return true;
            },
            async loadUserNotifications(uid) {
                if (!uid) return [];
                const q = query(collection(db, "ai_notifications"), where("recipientUid", "==", uid));
                const snap = await getDocs(q);
                const arr = [];
                snap.forEach(d => {
                    const data = d.data();
                    if (data) arr.push(data);
                });
                return arr.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
            },
            async markNotificationRead(notifId) {
                if (!notifId) return false;
                await setDoc(doc(db, "ai_notifications", notifId), { read: true }, { merge: true });
                return true;
            },
            async saveSystemAnnouncement(ann) {
                if (!ann || !ann.id) return false;
                await setDoc(doc(db, "system_announcements", ann.id), ann, { merge: true });
                return true;
            },
            async loadSystemAnnouncements() {
                const snap = await getDocs(collection(db, "system_announcements"));
                const arr = [];
                snap.forEach(d => arr.push(d.data()));
                return arr.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
            },
            async saveAppFeedback(fb) {
                if (!fb || !fb.id) return false;
                await setDoc(doc(db, "app_feedback", fb.id), fb, { merge: true });
                return true;
            }
        };

        if (typeof window.onFirestoreBridgeReady === "function") {
            window.onFirestoreBridgeReady();
        }

import { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { sendLocalNotification } from '../utils/notifications';
import { setIncomingRequestsCount, setUnreadMatchesCount } from '../features/discovery/discoverySlice';

const useNotificationListeners = () => {
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const requestListenerInitialized = useRef(false);
    const matchListenerInitialized = useRef(false);

    useEffect(() => {
        if (!user) return;

        const requestsQ = query(
            collection(db, 'trade_requests'),
            where('receiverId', '==', user.uid),
            where('status', '==', 'pending')
        );

        const unsubscribeRequests = onSnapshot(requestsQ, (snapshot) => {
            dispatch(setIncomingRequestsCount(snapshot.size));

            if (!requestListenerInitialized.current) {
                requestListenerInitialized.current = true;
                return;
            }

            snapshot.docChanges().forEach((change) => {
                if (change.type === 'added') {
                    const data = change.doc.data();
                    sendLocalNotification(
                        'Yeni Takas İsteği! 📚',
                        `${data.senderName} kitabınla ilgileniyor: ${data.requestedBookTitle}`,
                        { type: 'request', requestId: change.doc.id }
                    );
                }
            });
        });

        const matchesQ = query(
            collection(db, 'matches'),
            where('users', 'array-contains', user.uid),
            where('status', '==', 'active')
        );

        const unsubscribeMatches = onSnapshot(matchesQ, (snapshot) => {
            dispatch(setUnreadMatchesCount(snapshot.size));

            if (!matchListenerInitialized.current) {
                matchListenerInitialized.current = true;
                return;
            }

            snapshot.docChanges().forEach((change) => {
                if (change.type === 'added') {
                    const data = change.doc.data();
                    sendLocalNotification(
                        'Yeni Eşleşme! 🎉',
                        'Tebrikler! Bir kitap takası eşleşmesi yakaladın.',
                        { type: 'match', matchId: change.doc.id }
                    );
                }
            });
        });

        return () => {
            unsubscribeRequests();
            unsubscribeMatches();
            requestListenerInitialized.current = false;
            matchListenerInitialized.current = false;
        };
    }, [user]);
};

export default useNotificationListeners;
